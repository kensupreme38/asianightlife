import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";
import { convertImageBufferToWebp, WEBP_CONTENT_TYPE, WEBP_EXT } from "@/lib/image-to-webp";
import { sanitizeMediaFolderPath } from "@/lib/media-paths";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const supabase = createAdminClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Service role key required for media upload" },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const rawFolder = (formData.get("folder") as string) || "";

    let folder = "uploads";
    if (rawFolder) {
      const sanitized = sanitizeMediaFolderPath(rawFolder);
      if (sanitized === null) {
        return NextResponse.json({ error: "Invalid folder path" }, { status: 400 });
      }
      folder = sanitized;
    }

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files allowed" }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
    }

    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${WEBP_EXT}`;
    const filePath = `${folder}/${safeName}`;
    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const buffer = await convertImageBufferToWebp(rawBuffer);

    if (!buffer) {
      return NextResponse.json({ error: "Failed to convert image to WebP" }, { status: 400 });
    }

    const { error } = await supabase.storage.from("admin-media").upload(filePath, buffer, {
      contentType: WEBP_CONTENT_TYPE,
      upsert: false,
    });

    if (error) {
      return NextResponse.json({ error: "Upload failed", details: error.message }, { status: 500 });
    }

    const { data: urlData } = supabase.storage.from("admin-media").getPublicUrl(filePath);

    return NextResponse.json({
      url: urlData.publicUrl,
      path: filePath,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
