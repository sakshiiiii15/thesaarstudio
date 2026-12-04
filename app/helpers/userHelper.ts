import { User } from "../../prisma/generated/client";

export default function convertUserData(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isAdmin: user.isAdmin,
    emailVerified: user.emailVerified,
    image: user.image,
  };
}

export function getUserValues() {
  return {
    id: true,
    name: true,
    email: true,
    isAdmin: true,
    emailVerified: true,
    image: true,
  };
}
