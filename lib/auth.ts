import { v4 as uuid } from "uuid";
import { encode as defaultEncode } from "next-auth/jwt";
import { compare } from "bcrypt";

import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import prisma from "./prisma";
import { signInSchema } from "./schemas/authSchema";

const adapter = PrismaAdapter(prisma);

export const isGoogleAuthConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
);

const providers = [
  Credentials({
    name: "credentials",
    credentials: {
      email: {},
      password: {},
    },
    authorize: async (credentials) => {
      const result = signInSchema.safeParse(credentials);

      if (!result.success) {
        throw new Error("Invalid credentials", {
          cause: "CustomError",
        });
      }

      const validatedCredentials = result.data;

      const user = await prisma.user.findFirst({
        where: {
          email: validatedCredentials.email.toLowerCase(),
        },
      });

      if (!user) {
        throw new Error("No account found with this email.", {
          cause: "CustomError",
        });
      }

      const isValid = await compare(credentials.password as string, user.password || "");

      if (!isValid) {
        throw new Error("Incorrect password.", {
          cause: "CustomError",
        });
      }

      return user;
    },
  }),
  ...(isGoogleAuthConfigured
    ? [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
      ]
    : []),
];

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter,
  providers,
  pages: {
    signIn: "/sign-in",
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user && user) {
        session.user.id = user.id;
        (session.user as { isAdmin?: boolean }).isAdmin = Boolean(
          (user as { isAdmin?: boolean }).isAdmin
        );
      }
      return session;
    },
    async jwt({ token, account }) {
      if (account?.provider === "credentials") {
        token.credentials = true;
      }
      return token;
    },
  },
  jwt: {
    encode: async function (params) {
      if (params.token?.credentials) {
        const sessionToken = uuid();

        if (!params.token.sub) {
          throw new Error("No user ID found in token", {
            cause: "CustomError",
          });
        }

        const createdSession = await adapter?.createSession?.({
          sessionToken: sessionToken,
          userId: params.token.sub,
          expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });

        if (!createdSession) {
          throw new Error("Failed to create session", {
            cause: "CustomError",
          });
        }

        return sessionToken;
      }
      return defaultEncode(params);
    },
  },
});
