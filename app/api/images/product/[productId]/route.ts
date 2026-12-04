import prisma from "../../../../../lib/prisma";
import { removeOldLocalImages, requireAdminApi, saveUploadedImages } from "../../../../../lib/image-upload";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  const adminCheck = await requireAdminApi();
  if (!adminCheck.ok) {
    return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
  }

  const { productId } = await params;

  const product = await prisma.product.findFirst({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: "Artwork not found" }, { status: 404 });
  }

  try {
    const formData = await req.formData();
    const files = formData
      .getAll("images")
      .filter((f): f is File => f instanceof File && f.size > 0);

    if (files.length === 0) {
      return NextResponse.json({ error: "No images selected" }, { status: 400 });
    }

    const filePaths = await saveUploadedImages(files);

    const prevPaths = await prisma.productImages.findMany({
      where: { productId },
      select: { url: true },
    });
    await removeOldLocalImages(prevPaths);

    await prisma.productImages.deleteMany({ where: { productId } });
    await prisma.productImages.createMany({
      data: filePaths.map((url) => ({ url, productId })),
    });

    return NextResponse.json(
      { message: "Artwork images uploaded successfully", paths: filePaths },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "Could not upload artwork images" },
      { status: 400 }
    );
  }
}
