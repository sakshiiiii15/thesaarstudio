import prisma from "../../../../../lib/prisma";
import { removeOldLocalImages, requireAdminApi, saveUploadedImages } from "../../../../../lib/image-upload";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ categoryId: string }> }
) {
  const adminCheck = await requireAdminApi();
  if (!adminCheck.ok) {
    return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
  }

  const { categoryId } = await params;

  const category = await prisma.category.findFirst({ where: { id: categoryId } });
  if (!category) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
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

    const prevPaths = await prisma.categoryImages.findMany({
      where: { categoryId },
      select: { url: true },
    });
    await removeOldLocalImages(prevPaths);

    await prisma.categoryImages.deleteMany({ where: { categoryId } });
    await prisma.categoryImages.createMany({
      data: filePaths.map((url) => ({ url, categoryId })),
    });

    return NextResponse.json(
      { message: "Collection cover updated successfully", paths: filePaths },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "Could not upload collection image" },
      { status: 400 }
    );
  }
}
