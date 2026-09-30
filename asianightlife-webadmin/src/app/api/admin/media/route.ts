import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";
import {
  isFolderPlaceholder,
  isStorageFolder,
  sanitizeMediaFolderPath,
  sanitizeVenueMediaSlug,
  CONTENT_MEDIA_ROOT,
  VENUES_MEDIA_ROOT,
  isMediaLeafPath,
} from "@/lib/media-paths";
import { generateSlug } from "@/lib/slug-utils";

const MAX_LIST = 1000;
const DEFAULT_PAGE_SIZE = 24;
const MAX_PAGE_SIZE = 100;

type MediaEntry = { name: string; path: string };
type MediaFileEntry = MediaEntry & {
  url: string;
  size?: number;
  created_at?: string;
};

function parsePage(value: string | null): number {
  const page = parseInt(value || "1", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

function parseLimit(value: string | null): number {
  const limit = parseInt(value || String(DEFAULT_PAGE_SIZE), 10);
  if (!Number.isFinite(limit) || limit < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(limit, MAX_PAGE_SIZE);
}

function paginate<T>(items: T[], page: number, limit: number) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

async function buildVenueNameMap(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<Map<string, string>> {
  const { data } = await supabase.from("venues").select("name, slug");
  const map = new Map<string, string>();
  for (const row of data || []) {
    if (!row.slug || !row.name) continue;
    map.set(sanitizeVenueMediaSlug(String(row.slug)), String(row.name));
    map.set(sanitizeVenueMediaSlug(generateSlug(String(row.name))), String(row.name));
  }
  return map;
}

function sanitizeMediaFilePath(raw: string): string | null {
  const normalized = raw.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  if (!normalized || normalized.includes("..")) return null;
  const segments = normalized.split("/").filter(Boolean);
  if (segments.length === 0) return null;
  for (const seg of segments) {
    if (!/^[a-z0-9._-]+$/i.test(seg)) return null;
  }
  return segments.join("/");
}

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const rawFolder = searchParams.get("folder") ?? "";
    const page = parsePage(searchParams.get("page"));
    const limit = parseLimit(searchParams.get("limit"));
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const folder = rawFolder === "" ? "" : sanitizeMediaFolderPath(rawFolder);
    if (rawFolder !== "" && folder === null) {
      return NextResponse.json({ error: "Invalid folder path" }, { status: 400 });
    }

    const supabase = createAdminClient() || (await createClient());
    const { data, error } = await supabase.storage.from("admin-media").list(folder || undefined, {
      limit: MAX_LIST,
      sortBy: { column: "name", order: "asc" },
    });

    if (error) {
      return NextResponse.json({ error: "Failed to list media", details: error.message }, { status: 500 });
    }

    const allFolders: MediaEntry[] = [];
    const allFiles: MediaFileEntry[] = [];

    for (const entry of data || []) {
      if (!entry.name) continue;
      if (entry.name.startsWith(".") && !isFolderPlaceholder(entry.name)) continue;

      const entryPath = folder ? `${folder}/${entry.name}` : entry.name;

      if (isStorageFolder(entry)) {
        allFolders.push({ name: entry.name, path: entryPath });
        continue;
      }

      if (isFolderPlaceholder(entry.name)) continue;

      const { data: urlData } = supabase.storage.from("admin-media").getPublicUrl(entryPath);
      allFiles.push({
        name: entry.name,
        path: entryPath,
        url: urlData.publicUrl,
        size: entry.metadata?.size as number | undefined,
        created_at: entry.created_at ?? undefined,
      });
    }

    let folders = allFolders;
    if ((folder === VENUES_MEDIA_ROOT || folder === CONTENT_MEDIA_ROOT) && search) {
      if (folder === VENUES_MEDIA_ROOT) {
        const venueNames = await buildVenueNameMap(supabase);
        folders = allFolders.filter((item) => {
          const slug = item.name.toLowerCase();
          const name = (venueNames.get(item.name) || item.name).toLowerCase();
          return slug.includes(search) || name.includes(search);
        });
      } else {
        folders = allFolders.filter((item) => item.name.toLowerCase().includes(search));
      }
    }

    const folderPage = paginate(folders, page, limit);
    const filePage = paginate(allFiles, page, limit);

    const isMediaRoot = folder === VENUES_MEDIA_ROOT || folder === CONTENT_MEDIA_ROOT;
    const isMediaLeaf = isMediaLeafPath(folder);

    return NextResponse.json({
      folder: folder ?? "",
      folders: isMediaRoot ? folderPage.items : [],
      files: isMediaLeaf ? filePage.items : [],
      total: isMediaLeaf ? filePage.total : folderPage.total,
      page: isMediaLeaf ? filePage.page : folderPage.page,
      limit,
      totalPages: isMediaLeaf ? filePage.totalPages : folderPage.totalPages,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const path = searchParams.get("path");
    if (!path) {
      return NextResponse.json({ error: "Path required" }, { status: 400 });
    }

    const sanitized = sanitizeMediaFilePath(path);
    if (!sanitized) {
      return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    }

    const supabase = createAdminClient() || (await createClient());
    const { error } = await supabase.storage.from("admin-media").remove([sanitized]);

    if (error) {
      return NextResponse.json({ error: "Failed to delete", details: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
