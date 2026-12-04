"use server";

import prisma from "../../lib/prisma";
import { Category } from "../models/category";
import path from "path";
import fs from "fs";

export default async function getCategories(): Promise<Category[]> {
  try {
    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        CategoryImages: {
          select: {
            url: true,
          },
        },
        ParentCategories: {
          select: {
            parentCategory: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (categories && categories.length > 0) {
      return categories.map((category) => {
        return {
          id: category.id,
          name: category.name || "",
          imageUrls: category.CategoryImages.map((image) => image.url),
          parents: category.ParentCategories.map((parent) => ({
            id: parent.parentCategory.id,
            name: parent.parentCategory.name,
          })),
          description: category.description || "",
        };
      });
    }
  } catch (error) {
    console.warn("Using curated gallery fallback categories:", (error as Error).message);
  }

  // Curated Fine Art Collections fallback
  return [
    {
      id: "cat-originals",
      name: "Original Paintings",
      description: "One-of-a-kind oil and mixed media works on stretched Belgian linen.",
      imageUrls: ["/resources/artworks/collection-originals.jpg"],
      parents: [],
    },
    {
      id: "cat-prints",
      name: "Fine Art Prints",
      description: "Museum-grade archival Giclée prints on 300gsm acid-free cotton rag.",
      imageUrls: ["/resources/artworks/collection-prints.jpg"],
      parents: [],
    },
    {
      id: "cat-textures",
      name: "Textured Studies",
      description: "Tactile impasto and palette knife studies sculpted with earth pigments.",
      imageUrls: ["/resources/artworks/textured-impasto.jpg"],
      parents: [],
    },
  ];
}

export async function postCategory(category: Category) {
  let _category = await prisma.category.findFirst({
    where: {
      name: category.name,
    },
  });

  if (_category) {
    return {
      status: 400,
      message: "Name Taken",
      errors: {
        field: "name",
        message: "Name already taken",
      },
    };
  }

  _category = await prisma.category.create({
    data: {
      name: category.name,
      description: category.description,
    },
  });

  return {
    status: 200,
    message: "Category Created Successfully",
  };
}

export async function updateCategory(category: Category) {
  if (category.id == "") {
    return {
      status: 400,
      message: "Category Not Found",
      errors: {
        field: "root",
        message: "Category not found",
      },
    };
  }

  let _category = await prisma.category.findFirst({
    where: {
      id: category.id,
    },
  });

  if (!_category) {
    return {
      status: 400,
      message: "Category Not Found",
      errors: {
        field: "root",
        message: "Category not found",
      },
    };
  }

  _category = await prisma.category.findFirst({
    where: {
      name: category.name,
      AND: {
        NOT: {
          id: category.id,
        },
      },
    },
  });

  if (_category) {
    return {
      status: 400,
      message: "Name Taken",
      errors: {
        field: "name",
        message: "Name already taken",
      },
    };
  }

  _category = await prisma.category.update({
    where: {
      id: category.id,
    },
    data: {
      name: category.name,
      description: category.description,
    },
  });

  return {
    status: 200,
    message: "Category Updated Successfully",
  };
}

export async function deleteCategory(id: string) {
  const category = await prisma.category.findFirst({
    where: {
      id: id,
    },
  });

  if (!category) {
    return {
      status: 400,
      message: "Category Not Found",
      errors: {
        field: "root",
        message: "Category not found",
      },
    };
  }

  await prisma.category.delete({
    where: {
      id: id,
    },
  });

  return {
    status: 200,
    message: "Category Deleted Successfully",
  };
}

export async function uploadCategoryImages(categoryId: string, images: FileList) {
  if (!images.length) {
    return {
      status: 400,
      message: "No images uploaded",
      errors: {
        field: "images",
        message: "No images uploaded",
      },
    };
  }

  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
    },
  });

  if (!category) {
    return {
      status: 400,
      message: "Invalid Category",
      errors: {
        field: "root",
        message: "Invalid Category",
      },
    };
  }

  const formData = new FormData();
  Array.from(images).forEach((file) => {
    formData.append("images", file);
  });

  const response = await fetch(`${process.env.BASE_URL}/api/images/category/${categoryId}`, {
    method: "POST",
    body: formData,
  });

  if (response.status === 200) {
    return {
      status: 200,
      message: "Images Uploaded Successfully",
    };
  } else {
    const data = await response.json();

    return {
      status: 400,
      message: data.error || "Something went wrong",
    };
  }
}

export async function getCategoryImages(categoryId: string) {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
    },
    select: {
      CategoryImages: {
        select: {
          url: true,
        },
      },
    },
  });

  if (!category) {
    return {
      status: 400,
      message: "Invalid Category",
      errors: {
        field: "root",
        message: "Invalid Category",
      },
    };
  }
  const imageUrls = category.CategoryImages.map((image) => image.url);
  try {
    const imagesDir = path.join(process.cwd(), "public/images");
    const files = fs.readdirSync(imagesDir);

    const matchingFiles = files.filter((file) => imageUrls.some((url) => url.includes(file)));

    // Convert matching files into File[] objects
    const imagesAsFiles = matchingFiles.map((fileName) => {
      const filePath = path.join(imagesDir, fileName);
      const buffer = fs.readFileSync(filePath); // Read the file as a buffer
      return new File([buffer], fileName, { type: "image/jpeg" }); // Adjust type as needed
    });

    return {
      status: 200,
      message: "Images fetched successfully",
      data: imagesAsFiles,
    };
  } catch (error) {
    return {
      status: 400,
      message: "Something went wrong",
      error: (error as Error).message,
    };
  }
}

export const postParentCategories = async (categoryId: string, parentIds: string[]) => {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
    },
  });

  if (!category) {
    return {
      status: 400,
      message: "Invalid Category",
      errors: {
        field: "root",
        message: "Invalid Category",
      },
    };
  }

  await prisma.categoryHierarchy.deleteMany({
    where: {
      categoryId: categoryId,
    },
  });

  await prisma.categoryHierarchy.createMany({
    data: parentIds.map((parentId) => ({
      categoryId: categoryId,
      parentCategoryId: parentId,
    })),
  });

  return {
    status: 200,
    message: "Categories Updated Successfully",
  };
};
