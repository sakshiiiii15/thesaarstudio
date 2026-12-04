import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { auth } from "./auth";
import prisma from "./prisma";

export async function requireAdminApi() {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false as const, status: 401, error: "Unauthorized" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  });

  if (!user?.isAdmin) {
    return { ok: false as const, status: 403, error: "Forbidden" };
  }

  return { ok: true as const };
}

function makeFileName(file: File): string {
  const dotIdx = file.name.lastIndexOf(".");
  const rawExt = dotIdx >= 0 ? file.name.slice(dotIdx + 1).toLowerCase() : "jpg";
  const ext = /^[a-z0-9]{2,5}$/.test(rawExt) ? rawExt : "jpg";
  return `${uuidv4()}-${Date.now()}.${ext}`;
}

/**
 * Stores uploaded artwork/collection files.
 * Uses Supabase Storage when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set (serverless-safe),
 * and falls back cleanly to local public/images/ storage during local development or VPS hosting.
 */
export async function saveUploadedImages(files: File[]): Promise<string[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "studio-media";

  if (supabaseUrl && serviceKey) {
    const uploadedUrls: string[] = [];
    for (const file of files) {
      const fileName = makeFileName(file);
      const objectPath = `uploads/${fileName}`;
      const endpoint = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/${bucket}/${objectPath}`;
      const buffer = Buffer.from(await file.arrayBuffer());

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          "Content-Type": file.type || "image/jpeg",
          "x-upsert": "true",
        },
        body: buffer,
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(`Supabase Storage upload failed: ${msg}`);
      }

      uploadedUrls.push(`${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${objectPath}`);
    }
    return uploadedUrls;
  }

  const imagesDir = path.join(process.cwd(), "public", "images");
  await mkdir(imagesDir, { recursive: true });

  const localPaths: string[] = [];
  for (const file of files) {
    const fileName = makeFileName(file);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(imagesDir, fileName), buffer);
    localPaths.push(`/images/${fileName}`);
  }
  return localPaths;
}

export async function removeOldLocalImages(urls: { url: string }[]) {
  await Promise.all(
    urls.map(async ({ url }) => {
      if (!url.startsWith("/images/")) return;
      const fullPath = path.join(process.cwd(), "public", url);
      await unlink(fullPath).catch(() => {});
    })
  );
}
