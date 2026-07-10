import "server-only";
import { mkdir, unlink, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";
import {
  ACCEPTED_MIME,
  ImageError,
  MAX_UPLOAD_BYTES,
  STORED_NAME,
  newStoredName,
  processImage,
} from "./image-pipeline";

export { ImageError, MAX_UPLOAD_BYTES };

export function uploadDir(): string {
  return path.resolve(env.uploadDir);
}

/**
 * Map a stored basename to an absolute path, refusing anything that is not a
 * name we generated. This is what keeps `../../etc/passwd` out of the reader.
 */
export function resolveStoredPath(filename: string): string | null {
  if (!STORED_NAME.test(filename)) return null;
  const dir = uploadDir();
  const full = path.join(dir, filename);
  // Belt and braces: the join must not escape the upload directory.
  if (path.dirname(full) !== dir) return null;
  return full;
}

export async function saveUpload(file: File): Promise<string> {
  if (!ACCEPTED_MIME.has(file.type)) {
    throw new ImageError(`Unsupported image type: ${file.type || "unknown"}`);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ImageError(
      `Image is larger than ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MB.`,
    );
  }

  const output = await processImage(Buffer.from(await file.arrayBuffer()));

  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  const filename = newStoredName();
  await writeFile(path.join(dir, filename), output);
  return filename;
}

export async function deleteUpload(filename: string): Promise<void> {
  const full = resolveStoredPath(filename);
  if (!full) return;
  try {
    await unlink(full);
  } catch (error) {
    // A missing file is the desired end state; anything else is worth knowing.
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw error;
  }
}

export async function readUpload(filename: string): Promise<Buffer | null> {
  const full = resolveStoredPath(filename);
  if (!full) return null;
  try {
    return await readFile(full);
  } catch {
    return null;
  }
}
