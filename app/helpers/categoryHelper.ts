import { Category } from "../../prisma/generated/client";

export default function convertCategoryData(
  category: Category & {
    CategoryImages: { url: string }[];
    ParentCategories: { parentCategory: Category }[];
  }
) {
  return {
    id: category.id,
    name: category.name,
    description: category.description,
    imageUrls: category.CategoryImages.map((image: { url: string }) => image.url),
    parents: category.ParentCategories.map((child: { parentCategory: Category }) => ({
      id: child.parentCategory.id,
      name: child.parentCategory.name,
    })),
  };
}
