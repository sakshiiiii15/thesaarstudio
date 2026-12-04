import prisma from "../../../lib/prisma";
import { userSchema } from "../../../lib/schemas/userSchema";
import ConvertZodErrors from "../../../lib/zod";
import { genSalt, hash } from "bcrypt";
import { NextRequest, NextResponse } from "next/server";
import convertUserData, { getUserValues } from "../../helpers/userHelper";

export async function GET() {
  const users = await prisma.user.findMany({
    select: getUserValues(),
  });

  return NextResponse.json({ data: users }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const data = await req.json();

  const validatedData = userSchema.safeParse(data);

  if (!validatedData.success) {
    return NextResponse.json(
      {
        message: "Validation error",
        errors: ConvertZodErrors(validatedData.error),
      },
      { status: 400 }
    );
  }

  let user = await prisma.user.findFirst({
    where: {
      email: validatedData.data.email,
    },
  });

  if (user) {
    return NextResponse.json(
      {
        message: "Email Taken",
        errors: {
          field: "email",
          message: "Email already taken",
        },
      },
      { status: 400 }
    );
  }

  const salt = await genSalt(10);

  user = await prisma.user.create({
    data: {
      name: validatedData.data.name,
      email: validatedData.data.email,
      password: await hash(validatedData.data.password, salt),
      isAdmin: validatedData.data.isAdmin,
    },
  });

  return NextResponse.json(
    {
      message: "User Created Successfully",
      data: convertUserData(user),
    },
    { status: 200 }
  );
}
