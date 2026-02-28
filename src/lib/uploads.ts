import { randomUUID } from "crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

function uploadsDir() {
  return path.join(process.cwd(), "public", "uploads");
}

function safeExtension(file: File) {
  const fromName = path.extname(file.name || "").toLowerCase();
  if (fromName && fromName.length <= 10) return fromName;
  if (file.type === "image/png") return ".png";
  if (file.type === "image/jpeg") return ".jpg";
  if (file.type === "image/webp") return ".webp";
  if (file.type === "image/gif") return ".gif";
  return "";
}

export async function saveUploadedImage(file: File) {
  if (!file.type?.startsWith("image/")) {
    throw new Error("Only image uploads are allowed");
  }

  // 8MB limit per file
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Image is too large (max 8MB)");
  }

  const dir = uploadsDir();
  await mkdir(dir, { recursive: true });

  const ext = safeExtension(file);
  const filename = `${randomUUID()}${ext}`;
  const absPath = path.join(dir, filename);

  const buf = Buffer.from(await file.arrayBuffer());
  await writeFile(absPath, buf);

  return `/uploads/${filename}`;
}

export async function saveUploadedImages(files: File[]) {
  const urls: string[] = [];
  for (const f of files) {
    urls.push(await saveUploadedImage(f));
  }
  return urls;
}

