import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .min(1, { message: "Collection name is required" })
    .max(255, { message: "Collection name must not exceed 255 characters" }),
  description: z
    .string()
    .max(2000, { message: "Description must not exceed 2000 characters" })
    .optional(),
  parentCategoryIds: z.array(z.string()).optional(),
  imageUrls: z.array(z.string()).optional(),
});
