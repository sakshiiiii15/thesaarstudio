import prisma from "../../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import convertUserData, { getUserValues } from "../../../helpers/userHelper";
import { userSchema } from "../../../../lib/schemas/userSchema";
import ConvertZodErrors from "../../../../lib/zod";
import { genSalt, hash } from "bcrypt";

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  const userId = params.userId;

  const user = await prisma.user.findFirst({
    where: {
      id: userId,
    },
    select: getUserValues(),
  });

  if (!user) {
    return NextResponse.json(
      {
        errors: "User not found",
      },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      data: user,
    },
    { status: 200 }
  );
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { userId: string } }
) {
  const userId = params.userId;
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
      AND: {
        NOT: {
          id: userId,
        },
      },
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
  user = await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      name: validatedData.data.name,
      email: validatedData.data.email,
      password: await hash(validatedData.data.password, salt),
      isAdmin: validatedData.data.isAdmin,
    },
  });

  return NextResponse.json(
    {
      message: "User Updated Successfully",
      data: convertUserData(user),
    },
    { status: 200 }
  );
}
