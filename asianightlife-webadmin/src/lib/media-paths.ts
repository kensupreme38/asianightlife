const FOLDER_PLACEHOLDER = ".keep";

/** Root folder for venue images in admin-media bucket */
export const VENUES_MEDIA_ROOT = "venues";

/** Root folder for general web content images (blog, pages, banners, …) */
export const CONTENT_MEDIA_ROOT = "content";

export const MEDIA_LIBRARY_ROOTS = [VENUES_MEDIA_ROOT, CONTENT_MEDIA_ROOT] as const;
export type MediaLibraryRoot = (typeof MEDIA_LIBRARY_ROOTS)[number];

export function isMediaLibraryRoot(value: string): value is MediaLibraryRoot {
  return MEDIA_LIBRARY_ROOTS.includes(value as MediaLibraryRoot);
}

export function sanitizeMediaSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** @deprecated use sanitizeMediaSlug */
export const sanitizeVenueMediaSlug = sanitizeMediaSlug;

export function mediaFolder(root: MediaLibraryRoot, slug: string): string {
  const safe = sanitizeMediaSlug(slug);
  if (!safe) throw new Error("Invalid folder slug");
  return `${root}/${safe}`;
}

export function venueMediaFolder(slug: string): string {
  return mediaFolder(VENUES_MEDIA_ROOT, slug);
}

export function contentMediaFolder(slug: string): string {
  return mediaFolder(CONTENT_MEDIA_ROOT, slug);
}

export function sanitizeMediaFolderPath(raw: string): string | null {
  const normalized = raw.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  if (!normalized || normalized.includes("..")) return null;

  const segments = normalized.split("/").filter(Boolean);
  if (segments.length === 0) return "";

  for (const seg of segments) {
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(seg)) return null;
  }

  if (!isMediaLibraryRoot(segments[0])) return null;
  if (segments.length > 2) return null;

  return segments.join("/");
}

export function isMediaLeafPath(path: string): boolean {
  const segments = path.split("/").filter(Boolean);
  return isMediaLibraryRoot(segments[0] ?? "") && segments.length === 2;
}

export function isFolderPlaceholder(name: string): boolean {
  return name === FOLDER_PLACEHOLDER;
}

export function isStorageFolder(entry: { id?: string | null; metadata?: Record<string, unknown> | null }): boolean {
  return entry.id == null && entry.metadata == null;
}

export { FOLDER_PLACEHOLDER };
