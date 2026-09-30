import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  convertImageBufferToWebp,
  WEBP_CONTENT_TYPE,
  WEBP_EXT,
} from "@/lib/image-to-webp";
import { folderPlaceholderPath } from "@/lib/media-storage";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const DOWNLOAD_TIMEOUT_MS = 20_000;

export async function downloadImage(url: string): Promise<Buffer | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "AsiaNightLife-Admin/1.0",
        Accept: "image/*",
      },
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
    });

    if (!res.ok) return null;

    const contentType = res.headers.get("content-type")?.split(";")[0]?.trim() || "image/jpeg";
    if (!contentType.startsWith("image/")) return null;

    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 64 || buffer.length > MAX_IMAGE_BYTES) return null;

    return convertImageBufferToWebp(buffer);
  } catch {
    return null;
  }
}

function urlHash(url: string): string {
  return createHash("md5").update(url).digest("hex").slice(0, 10);
}

export async function uploadDownloadedImage(
  supabase: SupabaseClient,
  folderPath: string,
  sourceUrl: string,
  index: number
): Promise<string | null> {
  const downloaded = await downloadImage(sourceUrl);
  if (!downloaded) return null;

  const fileName = `import-${index}-${urlHash(sourceUrl)}.${WEBP_EXT}`;
  const filePath = `${folderPath}/${fileName}`;

  const { error } = await supabase.storage.from("admin-media").upload(filePath, downloaded, {
    contentType: WEBP_CONTENT_TYPE,
    upsert: false,
  });

  if (error) return null;

  const { data } = supabase.storage.from("admin-media").getPublicUrl(filePath);
  return data.publicUrl;
}

export async function venueFolderExists(
  supabase: SupabaseClient,
  folderPath: string
): Promise<boolean> {
  const { data, error } = await supabase.storage.from("admin-media").list(folderPath, { limit: 1 });
  if (error) return false;
  return !!(data && data.length > 0);
}

export async function ensureVenueFolder(
  supabase: SupabaseClient,
  folderPath: string
): Promise<void> {
  const exists = await venueFolderExists(supabase, folderPath);
  if (exists) return;

  await supabase.storage.from("admin-media").upload(
    folderPlaceholderPath(folderPath),
    Buffer.from(""),
    { contentType: "text/plain", upsert: false }
  );
}
