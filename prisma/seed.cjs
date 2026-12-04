const { PrismaClient } = require("./generated/client");

const prisma = new PrismaClient();

const CATEGORIES = [
  {
    id: "cat-originals",
    name: "Original Paintings",
    description: "One-of-a-kind oil and mixed media works on stretched Belgian linen.",
    imageUrl: "/resources/artworks/collection-originals.jpg",
  },
  {
    id: "cat-prints",
    name: "Fine Art Prints",
    description: "Museum-grade archival Giclée prints on 300gsm acid-free cotton rag.",
    imageUrl: "/resources/artworks/collection-prints.jpg",
  },
  {
    id: "cat-textures",
    name: "Textured Studies",
    description: "Tactile impasto and palette knife studies sculpted with earth pigments.",
    imageUrl: "/resources/artworks/textured-impasto.jpg",
  },
];

const ARTWORKS = [
  {
    id: "art-1",
    name: "Ethereal Harmony",
    description:
      "Original atmospheric impasto oil on stretched Belgian linen, layered in warm umber, sand, and cream tones. 36 × 48 inches.",
    mrp: 32000,
    price: 28500,
    inStock: true,
    isActive: true,
    imageUrl: "/resources/artworks/ethereal-harmony.jpg",
    categoryId: "cat-originals",
    hero: true,
    popular: true,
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
    imageUrl: "/resources/artworks/whispers-of-light.jpg",
    categoryId: "cat-originals",
    hero: true,
    popular: true,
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
    imageUrl: "/resources/artworks/coastal-serenity.jpg",
    categoryId: "cat-prints",
    hero: true,
    popular: true,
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
    imageUrl: "/resources/artworks/nocturnal-bloom.jpg",
    categoryId: "cat-originals",
    hero: true,
    popular: true,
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
    imageUrl: "/resources/artworks/textured-impasto.jpg",
    categoryId: "cat-textures",
    hero: false,
    popular: true,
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
    imageUrl: "/resources/artworks/collection-prints.jpg",
    categoryId: "cat-prints",
    hero: false,
    popular: true,
  },
];

async function main() {
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {
        name: cat.name,
        description: cat.description,
      },
      create: {
        id: cat.id,
        name: cat.name,
        description: cat.description,
      },
    });

    const existingImg = await prisma.categoryImages.findFirst({
      where: { categoryId: cat.id },
    });
    if (!existingImg) {
      await prisma.categoryImages.create({
        data: { categoryId: cat.id, url: cat.imageUrl },
      });
    }
  }

  for (const art of ARTWORKS) {
    await prisma.product.upsert({
      where: { id: art.id },
      update: {
        name: art.name,
        description: art.description,
        mrp: art.mrp,
        price: art.price,
        inStock: art.inStock,
        isActive: art.isActive,
      },
      create: {
        id: art.id,
        name: art.name,
        description: art.description,
        mrp: art.mrp,
        price: art.price,
        inStock: art.inStock,
        isActive: art.isActive,
      },
    });

    const existingImg = await prisma.productImages.findFirst({
      where: { productId: art.id },
    });
    if (!existingImg) {
      await prisma.productImages.create({
        data: { productId: art.id, url: art.imageUrl },
      });
    }

    await prisma.productCategory.upsert({
      where: {
        productId_categoryId: {
          productId: art.id,
          categoryId: art.categoryId,
        },
      },
      update: {},
      create: {
        productId: art.id,
        categoryId: art.categoryId,
      },
    });

    if (art.popular) {
      const existingPopular = await prisma.mostPopular.findFirst({
        where: { productId: art.id },
      });
      if (!existingPopular) {
        await prisma.mostPopular.create({ data: { productId: art.id } });
      }
    }

    if (art.hero) {
      const existingHero = await prisma.heroProduct.findFirst({
        where: { productId: art.id },
      });
      if (!existingHero) {
        await prisma.heroProduct.create({ data: { productId: art.id } });
      }
    }
  }

  console.log("Seeded categories and artworks successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
