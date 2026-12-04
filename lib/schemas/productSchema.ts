import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .min(1, { message: "Artwork title is required" })
    .max(255, { message: "Artwork title must not exceed 255 characters" }),
  description: z.string().max(2000, { message: "Description must not exceed 2000 characters" }).optional(),
  mrp: z.number().multipleOf(0.01).min(1, { message: "MRP must be greater than ₹1" }),
  price: z.number().multipleOf(0.01).min(1, { message: "Price must be greater than ₹1" }),
  inStock: z.boolean().default(true),
  isActive: z.boolean().default(true),
  parentProductIds: z.array(z.string()).optional(),
  imageUrls: z.array(z.string()).optional(),
  heroProduct: z.boolean().optional(),
  mostPopular: z.boolean().optional(),
  rating: z.number().optional(),
});
