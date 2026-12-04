import { z } from "zod";

const userSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().email({ message: "Enter a valid email" }),
  password: z
    .string()
    .min(8, { message: "Password must be 8 characters long" }),
  isAdmin: z.boolean().default(false),
});

type UserSchema = z.infer<typeof userSchema>;

export { userSchema, type UserSchema };
