"use server";

import { signIn, signOut } from "../../lib/auth";
import { executeAction } from "../../lib/executeAction";
import prisma from "../../lib/prisma";
import { signUpSchema, SignUpSchema } from "../../lib/schemas/authSchema";
import { genSalt, hash } from "bcrypt";

export async function isGoogleAuthEnabled(): Promise<boolean> {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export const doGoogleLogin = async (): Promise<{
  success: boolean;
  message: string;
}> => {
  if (!(await isGoogleAuthEnabled())) {
    return {
      success: false,
      message: "Google sign-in is not configured yet. Please sign in with email and password.",
    };
  }

  return executeAction({
    actionFn: async () => {
      await signIn("google", {
        redirectTo: "/account",
      });
    },
    successMessage: "Signed in successfully",
  });
};

export const doCredentialsLogin = async (
  email: string,
  password: string
): Promise<{
  success: boolean;
  message: string;
  isAdmin?: boolean;
}> => {
  if (!process.env.DATABASE_URL?.trim()) {
    return {
      success: false,
      message: "Database not connected yet. Add your Supabase DATABASE_URL in .env to enable collector login.",
    };
  }

  const res = await executeAction({
    actionFn: async () => {
      await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password: password,
        redirect: false,
      });
    },
    successMessage: "Welcome back to The Saar Studio",
  });

  if (!res.success) {
    return res;
  }

  const user = await prisma.user.findFirst({
    where: { email: email.trim().toLowerCase() },
    select: { isAdmin: true },
  });

  return {
    ...res,
    isAdmin: Boolean(user?.isAdmin),
  };
};

export const doSignUp = async (input: SignUpSchema) => {
  if (!process.env.DATABASE_URL?.trim()) {
    return {
      success: false,
      message: "Database not connected yet. Add your Supabase DATABASE_URL in .env to save new accounts.",
    };
  }

  return executeAction({
    actionFn: async () => {
      const validatedData = signUpSchema.parse(input);
      const normalizedEmail = validatedData.email.toLowerCase();

      const existing = await prisma.user.findFirst({
        where: {
          email: normalizedEmail,
        },
      });

      if (existing) {
        throw new Error("An account with this email already exists.", {
          cause: "CustomError",
        });
      }

      const salt = await genSalt(10);
      await prisma.user.create({
        data: {
          name: validatedData.name,
          email: normalizedEmail,
          phone: validatedData.phone,
          addressLine: validatedData.addressLine,
          city: validatedData.city,
          state: validatedData.state,
          pincode: validatedData.pincode,
          password: await hash(validatedData.password, salt),
        },
      });

      await signIn("credentials", {
        email: normalizedEmail,
        password: validatedData.password,
        redirect: false,
      });
    },
    successMessage: "Collector account created successfully",
  });
};

export const doSignOut = async () => {
  await signOut({ redirectTo: "/" });
};
