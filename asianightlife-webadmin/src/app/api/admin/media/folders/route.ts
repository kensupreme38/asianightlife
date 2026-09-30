import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";
import {
  contentMediaFolder,
  isMediaLeafPath,
  isMediaLibraryRoot,
  sanitizeMediaFolderPath,
  venueMediaFolder,
  type MediaLibraryRoot,
} from "@/lib/media-paths";
import { folderPlaceholderPath, listAllObjectPaths } from "@/lib/media-storage";

function resolveFolderPath(body: {
  media_root?: unknown;
  folder_slug?: unknown;
  venue_slug?: unknown;
  path?: unknown;
}): string | null {
  const rawRoot = typeof body.media_root === "string" ? body.media_root : "";
  const slug =
    (typeof body.folder_slug === "string" ? body.folder_slug : "") ||
    (typeof body.venue_slug === "string" ? body.venue_slug : "");

  if (slug) {
    const root: MediaLibraryRoot = isMediaLibraryRoot(rawRoot)
      ? rawRoot
      : "venues";
    try {
      return root === "content" ? contentMediaFolder(slug) : venueMediaFolder(slug);
    } catch {
      return null;
    }
  }

  const rawPath = typeof body.path === "string" ? body.path : "";
  return sanitizeMediaFolderPath(rawPath);
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const supabase = createAdminClient();
    if (!supabase) {
      return NextResponse.json({ error: "Service role key required" }, { status: 500 });
    }

    const body = await request.json();
    const folderPath = resolveFolderPath(body);

    if (!folderPath || !isMediaLeafPath(folderPath)) {
      return NextResponse.json(
        { error: "Folder must be under venues/{slug} or content/{slug}" },
        { status: 400 }
      );
    }

    const placeholderPath = folderPlaceholderPath(folderPath);
    const { data: existing } = await supabase.storage.from("admin-media").list(folderPath, { limit: 1 });

    if (existing && existing.length > 0) {
      return NextResponse.json({ path: folderPath, created: false, message: "Folder already exists" });
    }

    const { error } = await supabase.storage.from("admin-media").upload(
      placeholderPath,
      Buffer.from(""),
      { contentType: "text/plain", upsert: false }
    );

    if (error) {
      return NextResponse.json({ error: "Failed to create folder", details: error.message }, { status: 500 });
    }

    return NextResponse.json({ path: folderPath, created: true }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/** Rename media folder (moves all files to new slug path) */
export async function PUT(request: NextRequest) {
  try {
    await requireAuth();

    const supabase = createAdminClient();
    if (!supabase) {
      return NextResponse.json({ error: "Service role key required" }, { status: 500 });
    }

    const body = await request.json();
    const oldPath = sanitizeMediaFolderPath(typeof body.path === "string" ? body.path : "");
    const newSlugRaw = typeof body.new_slug === "string" ? body.new_slug : "";

    if (!oldPath || !isMediaLeafPath(oldPath)) {
      return NextResponse.json({ error: "Invalid folder path" }, { status: 400 });
    }

    const root = oldPath.split("/")[0];
    let newPath: string;
    try {
      newPath = root === "content" ? contentMediaFolder(newSlugRaw) : venueMediaFolder(newSlugRaw);
    } catch {
      return NextResponse.json({ error: "Invalid new slug" }, { status: 400 });
    }

    if (oldPath === newPath) {
      return NextResponse.json({ path: newPath, renamed: false });
    }

    const { data: destExists } = await supabase.storage.from("admin-media").list(newPath, { limit: 1 });
    if (destExists && destExists.length > 0) {
      return NextResponse.json({ error: "Destination folder already exists" }, { status: 400 });
    }

    const filePaths = await listAllObjectPaths(supabase, oldPath);
    if (filePaths.length === 0) {
      await supabase.storage.from("admin-media").upload(
        folderPlaceholderPath(newPath),
        Buffer.from(""),
        { contentType: "text/plain", upsert: false }
      );
    } else {
      for (const fromPath of filePaths) {
        const fileName = fromPath.slice(oldPath.length + 1);
        const toPath = `${newPath}/${fileName}`;
        const { error: moveError } = await supabase.storage.from("admin-media").move(fromPath, toPath);
        if (moveError) {
          return NextResponse.json(
            { error: "Failed to rename folder", details: moveError.message },
            { status: 500 }
          );
        }
      }
    }

    return NextResponse.json({ path: newPath, old_path: oldPath, renamed: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/** Delete media folder and all files inside */
export async function DELETE(request: NextRequest) {
  try {
    await requireAuth();

    const supabase = createAdminClient();
    if (!supabase) {
      return NextResponse.json({ error: "Service role key required" }, { status: 500 });
    }

    const { searchParams } = new URL(request.url);
    const pathParam = searchParams.get("path") || "";
    const folderPath = sanitizeMediaFolderPath(pathParam);

    if (!folderPath || !isMediaLeafPath(folderPath)) {
      return NextResponse.json({ error: "Invalid folder path" }, { status: 400 });
    }

    const filePaths = await listAllObjectPaths(supabase, folderPath);
    const placeholder = folderPlaceholderPath(folderPath);
    const pathsToDelete = [...new Set([...filePaths, placeholder])];

    const { error } = await supabase.storage.from("admin-media").remove(pathsToDelete);
    if (error) {
      return NextResponse.json({ error: "Failed to delete folder", details: error.message }, { status: 500 });
    }

    const { data: remaining } = await supabase.storage.from("admin-media").list(folderPath, { limit: 1 });
    if (remaining && remaining.length > 0) {
      return NextResponse.json(
        { error: "Folder still contains files", details: `${remaining.length} item(s) remaining` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, deleted: pathsToDelete.length });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
