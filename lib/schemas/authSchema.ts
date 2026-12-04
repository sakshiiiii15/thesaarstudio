import { z } from "zod";

const signUpSchema = z.object({
  name: z.string().trim().min(2, { message: "Full name is required" }),
  email: z.string().trim().email({ message: "Enter a valid email address" }),
  phone: z
    .string()
    .trim()
    .min(7, { message: "Enter a valid phone or WhatsApp number" })
    .max(20, { message: "Phone number is too long" }),
  addressLine: z.string().trim().min(5, { message: "Full delivery address is required" }),
  city: z.string().trim().min(2, { message: "City is required" }),
  state: z.string().trim().min(2, { message: "State is required" }),
  pincode: z.string().trim().min(4, { message: "PIN / Postal code is required" }).max(12),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
});

type SignUpSchema = z.infer<typeof signUpSchema>;

export { signUpSchema, type SignUpSchema };

const signInSchema = z.object({
  email: z.string().trim().email({ message: "Enter a valid email" }),
  password: z.string().min(1, { message: "Password is required" }),
});

type SignInSchema = z.infer<typeof signInSchema>;

export { signInSchema, type SignInSchema };

const profileSchema = z.object({
  name: z.string().trim().min(2, { message: "Full name is required" }),
  phone: z.string().trim().min(7, { message: "Phone / WhatsApp number is required" }),
  addressLine: z.string().trim().min(5, { message: "Delivery address is required" }),
  city: z.string().trim().min(2, { message: "City is required" }),
  state: z.string().trim().min(2, { message: "State is required" }),
  pincode: z.string().trim().min(4, { message: "PIN / Postal code is required" }),
});

export { profileSchema };
