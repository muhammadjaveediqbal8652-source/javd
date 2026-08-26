import "server-only";
import { mkdir, writeFile, readFile } from "fs/promises";
import { randomBytes } from "crypto";
import path from "path";
import { db } from "@/lib/db";

/**
 * Secure file upload service for customer campaign files.
 * Files are stored OUTSIDE the public web root and served only through an
 * authenticated download route.
 */

export const ALLOWED_MIME_TYPES: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "text/csv": [".csv"],
  "text/plain": [".txt"],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
};

export function getMaxUploadBytes(): number {
  const mb = Number(process.env.MAX_UPLOAD_MB || "10");
  return (Number.isFinite(mb) && mb > 0 ? mb : 10) * 1024 * 1024;
}

function getUploadDir(): string {
  return path.resolve(process.cwd(), process.env.UPLOAD_DIR || "./uploads");
}

export type UploadValidationError = { error: string };

export async function saveUploadedFile(
  userId: string,
  file: File,
  fieldKey?: string
): Promise<{ id: string; originalName: string } | UploadValidationError> {
  // Validate size
  if (file.size === 0) return { error: "File is empty." };
  if (file.size > getMaxUploadBytes()) {
    return { error: `File exceeds the ${process.env.MAX_UPLOAD_MB || 10} MB limit.` };
  }

  // Validate type: MIME must be allowlisted AND the extension must match it.
  const allowedExtensions = ALLOWED_MIME_TYPES[file.type];
  if (!allowedExtensions) {
    return { error: "File type not allowed. Allowed: PDF, CSV, TXT, Excel, Word, images." };
  }
  const ext = path.extname(file.name).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    return { error: "File extension does not match its type." };
  }

  // Store under a random name — never trust user-supplied filenames on disk.
  const storedName = `${randomBytes(16).toString("hex")}${ext}`;
  const dir = getUploadDir();
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, storedName), buffer);

  const record = await db.uploadedFile.create({
    data: {
      userId,
      fieldKey: fieldKey?.slice(0, 50),
      originalName: file.name.slice(0, 255),
      storedName,
      mimeType: file.type,
      size: file.size,
    },
  });

  return { id: record.id, originalName: record.originalName };
}

/** Read a stored file from disk (caller must perform authorization first). */
export async function readStoredFile(storedName: string): Promise<Buffer> {
  // storedName is generated server-side (hex + extension), but defend anyway.
  if (!/^[a-f0-9]{32}\.[a-z0-9]+$/.test(storedName)) throw new Error("Invalid file name");
  return readFile(path.join(getUploadDir(), storedName));
}
