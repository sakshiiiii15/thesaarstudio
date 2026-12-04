"use server";

import prisma from "../../lib/prisma";
import convertUserData, { getUserValues } from "../helpers/userHelper";
import { User } from "../models/user";
import { genSalt, hash } from "bcrypt";

export async function getUserFromId(id: string): Promise<User | null> {
  const user = await prisma.user.findFirst({
    where: {
      id: id,
    },
    select: getUserValues(),
  });

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name || "",
    email: user.email || "",
    emailVerifiedAt: user.emailVerified,
    isAdmin: user.isAdmin,
    image: user.image,
  };
}

export default async function getUsers(): Promise<User[]> {
  const users = await prisma.user.findMany({
    select: getUserValues(),
  });

  return users.map((user) => {
    return {
      id: user.id,
      name: user.name || "",
      email: user.email || "",
      emailVerifiedAt: user.emailVerified,
      isAdmin: user.isAdmin,
      image: user.image,
    };
  });
}

export async function postUser(user: User, password: string) {
  let _user = await prisma.user.findFirst({
    where: {
      email: user.email,
    },
  });

  if (_user) {
    return {
      status: 400,
      message: "Email Taken",
      errors: {
        field: "email",
        message: "Email already taken",
      },
    };
  }

  const salt = await genSalt(10);

  _user = await prisma.user.create({
    data: {
      name: user.name,
      email: user.email,
      password: await hash(password, salt),
      isAdmin: user.isAdmin,
    },
  });

  return {
    status: 200,
    message: "User Created Successfully",
    data: convertUserData(_user),
  };
}

export async function updateUser(user: User, password: string) {
  if (user.id == "") {
    return {
      status: 400,
      message: "User Not Found",
      errors: {
        field: "root",
        message: "User not found",
      },
    };
  }

  let _user = await prisma.user.findFirst({
    where: {
      id: user.id,
    },
  });

  if (!_user) {
    return {
      status: 400,
      message: "User Not Found",
      errors: {
        field: "root",
        message: "User not found",
      },
    };
  }

  const salt = await genSalt(10);
  _user = await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      name: user.name,
      password: await hash(password, salt),
      isAdmin: user.isAdmin,
      image: user.image,
      emailVerified: user.emailVerifiedAt,
    },
  });

  return {
    status: 200,
    message: "User Updated Successfully",
    data: convertUserData(_user),
  };
}

export async function deleteUser(id: string) {
  const user = await prisma.user.findFirst({
    where: {
      id: id,
    },
  });

  if (!user) {
    return {
      status: 400,
      message: "User Not Found",
      errors: {
        field: "root",
        message: "User not found",
      },
    };
  }

  await prisma.user.delete({
    where: {
      id: id,
    },
  });

  return {
    status: 200,
    message: "User Deleted Successfully",
  };
}
