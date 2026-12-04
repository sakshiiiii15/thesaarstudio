"use server";

import prisma from "../../lib/prisma";
import { Product } from "../models/product";
import path from "path";
import fs from "fs";

const CURATED_GALLERY_FALLBACK: Product[] = [
  {
    id: "art-1",
    name: "Ethereal Harmony",
    description:
      "Original atmospheric impasto oil on stretched Belgian linen, layered in warm umber, sand, and cream tones. 36 × 48 inches.",
    mrp: 32000,
    price: 28500,
    inStock: true,
    isActive: true,
    imageUrls: ["/resources/artworks/ethereal-harmony.jpg"],
    parentCategories: [{ id: "cat-originals", name: "Original Paintings" }],
    rating: 5,
    mostPopular: true,
    heroProduct: true,
  },
  {
    id: "art-2",
    name: "Whispers of Light",
    description:
      "Textured mixed media on linen with delicate mineral earth tones and warm light-catching glazes. 24 × 30 inches.",
    mrp: 24000,
    price: 21000,
    inStock: true,
    isActive: true,
    imageUrls: ["/resources/artworks/whispers-of-light.jpg"],
    parentCategories: [{ id: "cat-originals", name: "Original Paintings" }],
    rating: 5,
    mostPopular: true,
    heroProduct: true,
  },
  {
    id: "art-3",
    name: "Coastal Serenity",
    description:
      "Signed archival Giclée print on 310gsm museum etching cotton rag with natural deckled depth, edition of 50. 18 × 24 inches.",
    mrp: 3800,
    price: 3200,
    inStock: true,
    isActive: true,
    imageUrls: ["/resources/artworks/coastal-serenity.jpg"],
    parentCategories: [{ id: "cat-prints", name: "Fine Art Prints" }],
    rating: 5,
    mostPopular: true,
    heroProduct: true,
  },
  {
    id: "art-4",
    name: "Nocturnal Bloom",
    description:
      "Intimate botanical oil study on cradled wood panel in muted ivory and dusk florals against deep indigo. 12 × 12 inches.",
    mrp: 14500,
    price: 12500,
    inStock: true,
    isActive: true,
    imageUrls: ["/resources/artworks/nocturnal-bloom.jpg"],
    parentCategories: [{ id: "cat-originals", name: "Original Paintings" }],
    rating: 5,
    mostPopular: true,
    heroProduct: true,
  },
  {
    id: "art-5",
    name: "Solitude in Linen",
    description:
      "Sculptural monochrome impasto palette-knife relief study exploring organic texture and daylight. 20 × 26 inches.",
    mrp: 18500,
    price: 16500,
    inStock: true,
    isActive: true,
    imageUrls: ["/resources/artworks/textured-impasto.jpg"],
    parentCategories: [{ id: "cat-textures", name: "Textured Studies" }],
    rating: 5,
    mostPopular: true,
    heroProduct: false,
  },
  {
    id: "art-6",
    name: "Horizon Stillness",
    description:
      "Limited edition archival fine art print on acid-free cotton rag, hand-signed and numbered by Sakshi Tiwari. 16 × 20 inches.",
    mrp: 3200,
    price: 2800,
    inStock: true,
    isActive: true,
    imageUrls: ["/resources/artworks/collection-prints.jpg"],
    parentCategories: [{ id: "cat-prints", name: "Fine Art Prints" }],
    rating: 5,
    mostPopular: true,
    heroProduct: false,
  },
];

export async function getProducts(): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        mrp: true,
        price: true,
        inStock: true,
        isActive: true,
        ProductImages: {
          select: {
            url: true,
          },
        },
        ProductCategory: {
          select: {
            categoryId: true,
            productId: true,
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        Reviews: {
          select: {
            rating: true,
          },
        },

        MostPopular: {
          select: {
            id: true,
          },
        },
        HeroProduct: {
          select: {
            id: true,
          },
        },
      },
    });

    if (products && products.length > 0) {
      return products.map((product) => {
        const ratings = product.Reviews.map((review) => review.rating);
        const avgRating = ratings.length > 0 ? ratings.reduce((acc, curr) => acc + curr, 0) / ratings.length : null;

        return {
          id: product.id,
          name: product.name || "",
          description: product.description || "",
          mrp: product.mrp,
          price: product.price,
          inStock: product.inStock,
          isActive: product.isActive,
          imageUrls: product.ProductImages.map((image) => image.url),
          parentCategories: product.ProductCategory.map((parent) => ({
            id: parent.categoryId,
            name: parent.category.name,
          })),
          rating: avgRating ? parseFloat(avgRating.toFixed(1)) : 0,
          mostPopular: product.MostPopular.length > 0,
          heroProduct: product.HeroProduct.length > 0,
        };
      });
    }
  } catch (error) {
    console.warn("Using curated gallery fallback products:", (error as Error).message);
  }

  return CURATED_GALLERY_FALLBACK;
}

export async function getProductFromId(productId: string): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      where: {
        id: productId,
      },
      select: {
        id: true,
        name: true,
        description: true,
        mrp: true,
        price: true,
        inStock: true,
        isActive: true,
        ProductImages: {
          select: {
            url: true,
          },
        },
        ProductCategory: {
          select: {
            categoryId: true,
            productId: true,
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        Reviews: {
          select: {
            rating: true,
          },
        },

        MostPopular: {
          select: {
            id: true,
          },
        },
        HeroProduct: {
          select: {
            id: true,
          },
        },
      },
    });

    if (products && products.length > 0) {
      return products.map((product) => {
        const ratings = product.Reviews.map((review) => review.rating);
        const avgRating = ratings.length > 0 ? ratings.reduce((acc, curr) => acc + curr, 0) / ratings.length : null;

        return {
          id: product.id,
          name: product.name || "",
          description: product.description || "",
          mrp: product.mrp,
          price: product.price,
          inStock: product.inStock,
          isActive: product.isActive,
          imageUrls: product.ProductImages.map((image) => image.url),
          parentCategories: product.ProductCategory.map((parent) => ({
            id: parent.categoryId,
            name: parent.category.name,
          })),
          rating: avgRating ? parseFloat(avgRating.toFixed(1)) : 0,
          mostPopular: product.MostPopular.length > 0,
          heroProduct: product.HeroProduct.length > 0,
        };
      });
    }
  } catch (error) {
    console.warn("Using curated fallback for product detail:", (error as Error).message);
  }

  return CURATED_GALLERY_FALLBACK.filter((item) => item.id === productId);
}

export async function getProductsSearchQuery(searchQuery: string): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      where: {
        name: {
          contains: searchQuery,
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        mrp: true,
        price: true,
        inStock: true,
        isActive: true,
        ProductImages: {
          select: {
            url: true,
          },
        },
        ProductCategory: {
          select: {
            categoryId: true,
            productId: true,
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        Reviews: {
          select: {
            rating: true,
          },
        },

        MostPopular: {
          select: {
            id: true,
          },
        },
        HeroProduct: {
          select: {
            id: true,
          },
        },
      },
    });

    if (products && products.length > 0) {
      return products.map((product) => {
        const ratings = product.Reviews.map((review) => review.rating);
        const avgRating = ratings.length > 0 ? ratings.reduce((acc, curr) => acc + curr, 0) / ratings.length : null;

        return {
          id: product.id,
          name: product.name || "",
          description: product.description || "",
          mrp: product.mrp,
          price: product.price,
          inStock: product.inStock,
          isActive: product.isActive,
          imageUrls: product.ProductImages.map((image) => image.url),
          parentCategories: product.ProductCategory.map((parent) => ({
            id: parent.categoryId,
            name: parent.category.name,
          })),
          rating: avgRating ? parseFloat(avgRating.toFixed(1)) : 0,
          mostPopular: product.MostPopular.length > 0,
          heroProduct: product.HeroProduct.length > 0,
        };
      });
    }
  } catch (error) {
    console.warn("Using curated fallback for product search:", (error as Error).message);
  }

  const q = decodeURIComponent(searchQuery).toLowerCase();
  return CURATED_GALLERY_FALLBACK.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.parentCategories.some((c) => c.name.toLowerCase().includes(q))
  );
}

export async function getProductsUnderCategory(categoryId: string): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      where: {
        ProductCategory: {
          some: {
            category: {
              id: categoryId,
            },
          },
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        mrp: true,
        price: true,
        inStock: true,
        isActive: true,
        ProductImages: {
          select: {
            url: true,
          },
        },
        ProductCategory: {
          select: {
            categoryId: true,
            productId: true,
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        Reviews: {
          select: {
            rating: true,
          },
        },
        MostPopular: {
          select: {
            id: true,
          },
        },
        HeroProduct: {
          select: {
            id: true,
          },
        },
      },
    });

    if (products && products.length > 0) {
      return products.map((product) => {
        const ratings = product.Reviews.map((review) => review.rating);
        const avgRating = ratings.length > 0 ? ratings.reduce((acc, curr) => acc + curr, 0) / ratings.length : null;

        return {
          id: product.id,
          name: product.name || "",
          description: product.description || "",
          mrp: product.mrp,
          price: product.price,
          inStock: product.inStock,
          isActive: product.isActive,
          imageUrls: product.ProductImages.map((image) => image.url),
          parentCategories: product.ProductCategory.map((parent) => ({
            id: parent.categoryId,
            name: parent.category.name,
          })),
          rating: avgRating ? parseFloat(avgRating.toFixed(1)) : 0,
          mostPopular: product.MostPopular.length > 0,
          heroProduct: product.HeroProduct.length > 0,
        };
      });
    }
  } catch (error) {
    console.warn("Using curated fallback for category products:", (error as Error).message);
  }

  return CURATED_GALLERY_FALLBACK.filter((item) =>
    item.parentCategories.some((cat) => cat.id === categoryId)
  );
}

export async function getProductsHero(): Promise<Product[]> {
  try {
    const heroProducts = await prisma.heroProduct.findMany({
      include: {
        product: {
          select: {
            id: true,
            name: true,
            description: true,
            mrp: true,
            price: true,
            inStock: true,
            isActive: true,
            ProductImages: {
              select: {
                url: true,
              },
            },
            ProductCategory: {
              select: {
                categoryId: true,
                productId: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
            Reviews: {
              select: {
                rating: true,
              },
            },
            MostPopular: {
              select: {
                id: true,
              },
            },
            HeroProduct: {
              select: {
                id: true,
              },
            },
          },
        },
      },
    });

    if (heroProducts && heroProducts.length > 0) {
      const products = heroProducts.map((hero) => hero.product);

      return products.map((product) => {
        const ratings = product.Reviews.map((review) => review.rating);
        const avgRating = ratings.length > 0 ? ratings.reduce((acc, curr) => acc + curr, 0) / ratings.length : null;

        return {
          id: product.id,
          name: product.name || "",
          description: product.description || "",
          mrp: product.mrp,
          price: product.price,
          inStock: product.inStock,
          isActive: product.isActive,
          imageUrls: product.ProductImages.map((image) => image.url),
          parentCategories: product.ProductCategory.map((parent) => ({
            id: parent.categoryId,
            name: parent.category.name,
          })),
          rating: avgRating ? parseFloat(avgRating.toFixed(1)) : 0,
          mostPopular: product.MostPopular.length > 0,
          heroProduct: product.HeroProduct.length > 0,
        };
      });
    }
  } catch (error) {
    console.warn("Using curated fallback hero artworks:", (error as Error).message);
  }

  return CURATED_GALLERY_FALLBACK.filter((item) => item.heroProduct);
}

export async function getProductsMostPopular(): Promise<Product[]> {
  try {
    const mostPopular = await prisma.mostPopular.findMany({
      include: {
        product: {
          select: {
            id: true,
            name: true,
            description: true,
            mrp: true,
            price: true,
            inStock: true,
            isActive: true,
            ProductImages: {
              select: {
                url: true,
              },
            },
            ProductCategory: {
              select: {
                categoryId: true,
                productId: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
            Reviews: {
              select: {
                rating: true,
              },
            },
            MostPopular: {
              select: {
                id: true,
              },
            },
            HeroProduct: {
              select: {
                id: true,
              },
            },
          },
        },
      },
    });

    if (mostPopular && mostPopular.length > 0) {
      const products = mostPopular.map((popular) => popular.product);

      return products.map((product) => {
        const ratings = product.Reviews.map((review) => review.rating);
        const avgRating = ratings.length > 0 ? ratings.reduce((acc, curr) => acc + curr, 0) / ratings.length : null;

        return {
          id: product.id,
          name: product.name || "",
          description: product.description || "",
          mrp: product.mrp,
          price: product.price,
          inStock: product.inStock,
          isActive: product.isActive,
          imageUrls: product.ProductImages.map((image) => image.url),
          parentCategories: product.ProductCategory.map((parent) => ({
            id: parent.categoryId,
            name: parent.category.name,
          })),
          rating: avgRating ? parseFloat(avgRating.toFixed(1)) : 0,
          mostPopular: product.MostPopular.length > 0,
          heroProduct: product.HeroProduct.length > 0,
        };
      });
    }
  } catch (error) {
    console.warn("Using curated gallery fallback artworks:", (error as Error).message);
  }

  return CURATED_GALLERY_FALLBACK;
}

export async function changeMostPopularStatus(productId: string, status: boolean) {
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
    },
  });

  if (!product) {
    return {
      status: 400,
      message: "Invalid Product",
      errors: {
        field: "root",
        message: "Invalid Product",
      },
    };
  }

  if (status) {
    await prisma.mostPopular.create({
      data: {
        productId: productId,
      },
    });
  } else {
    await prisma.mostPopular.deleteMany({
      where: {
        productId: productId,
      },
    });
  }

  return {
    status: 200,
    message: "Most Popular Status Changed Successfully",
  };
}

export async function changeHeroProductStatus(productId: string, status: boolean) {
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
    },
  });

  if (!product) {
    return {
      status: 400,
      message: "Invalid Product",
      errors: {
        field: "root",
        message: "Invalid Product",
      },
    };
  }

  if (status) {
    await prisma.heroProduct.create({
      data: {
        productId: productId,
      },
    });
  } else {
    await prisma.heroProduct.deleteMany({
      where: {
        productId: productId,
      },
    });
  }

  return {
    status: 200,
    message: "Hero Product Status Changed Successfully",
  };
}

export async function postProduct(product: Product) {
  let _product = await prisma.product.findFirst({
    where: {
      name: product.name,
    },
  });

  if (_product) {
    return {
      status: 400,
      message: "Name Taken",
      errors: {
        field: "name",
        message: "Name already taken",
      },
    };
  }

  _product = await prisma.product.create({
    data: {
      name: product.name,
      description: product.description,
      mrp: product.mrp,
      price: product.price,
      inStock: product.inStock,
      isActive: product.isActive,
    },
  });

  return {
    status: 200,
    message: "Product Created Successfully",
  };
}

export async function updateProduct(product: Product) {
  if (product.id == "") {
    return {
      status: 400,
      message: "Product Not Found",
      errors: {
        field: "root",
        message: "Product not found",
      },
    };
  }

  let _product = await prisma.product.findFirst({
    where: {
      id: product.id,
    },
  });

  if (!_product) {
    return {
      status: 400,
      message: "Product Not Found",
      errors: {
        field: "root",
        message: "Product not found",
      },
    };
  }

  _product = await prisma.product.findFirst({
    where: {
      name: product.name,
      AND: {
        NOT: {
          id: product.id,
        },
      },
    },
  });

  if (_product) {
    return {
      status: 400,
      message: "Name Taken",
      errors: {
        field: "name",
        message: "Name already taken",
      },
    };
  }

  _product = await prisma.product.update({
    where: {
      id: product.id,
    },
    data: {
      name: product.name,
      description: product.description,
      mrp: product.mrp,
      price: product.price,
      inStock: product.inStock,
      isActive: product.isActive,
    },
  });

  return {
    status: 200,
    message: "Product Updated Successfully",
  };
}

export async function deleteProduct(id: string) {
  const product = await prisma.product.findFirst({
    where: {
      id: id,
    },
  });

  if (!product) {
    return {
      status: 400,
      message: "Product Not Found",
      errors: {
        field: "root",
        message: "Product not found",
      },
    };
  }

  await prisma.product.delete({
    where: {
      id: id,
    },
  });

  return {
    status: 200,
    message: "Product Deleted Successfully",
  };
}

export async function uploadProductImages(productId: string, images: FileList) {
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

  const product = await prisma.product.findFirst({
    where: {
      id: productId,
    },
  });

  if (!product) {
    return {
      status: 400,
      message: "Invalid Product",
      errors: {
        field: "root",
        message: "Invalid Product",
      },
    };
  }

  const formData = new FormData();
  Array.from(images).forEach((file) => {
    formData.append("images", file);
  });

  const response = await fetch(`${process.env.BASE_URL}/api/images/product/${productId}`, {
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

export async function getProductImages(productId: string) {
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
    },
    select: {
      ProductImages: {
        select: {
          url: true,
        },
      },
    },
  });

  if (!product) {
    return {
      status: 400,
      message: "Invalid Product",
      errors: {
        field: "root",
        message: "Invalid Product",
      },
    };
  }
  const imageUrls = product.ProductImages.map((image) => image.url);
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

export const postProductParentCategories = async (productId: string, parentIds: string[]) => {
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
    },
  });

  if (!product) {
    return {
      status: 400,
      message: "Invalid Product",
      errors: {
        field: "root",
        message: "Invalid Product",
      },
    };
  }

  await prisma.productCategory.deleteMany({
    where: {
      productId: productId,
    },
  });

  await prisma.productCategory.createMany({
    data: parentIds.map((parentId) => ({
      categoryId: parentId,
      productId: productId,
    })),
  });

  return {
    status: 200,
    message: "Products Updated Successfully",
  };
};
