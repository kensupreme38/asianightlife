import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";
import {
  buildVenueFingerprint,
  collectVenueImageUrls,
  loadKtvData,
} from "@/lib/ktv-data-loader";
import {
  ensureVenueFolder,
  uploadDownloadedImage,
  venueFolderExists,
} from "@/lib/media-import";
import { venueMediaFolder } from "@/lib/media-paths";
import { generateSlug } from "@/lib/slug-utils";

export const maxDuration = 300;
export const runtime = "nodejs";

const DEFAULT_BATCH = 5;
const MAX_BATCH = 20;

type ImportError = { venue: string; slug: string; message: string };

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const supabase = createAdminClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY required for media import" },
        { status: 500 }
      );
    }

    let offset = 0;
    let limit = DEFAULT_BATCH;

    try {
      const body = await request.json();
      if (typeof body?.offset === "number" && body.offset >= 0) offset = body.offset;
      if (typeof body?.limit === "number" && body.limit > 0) {
        limit = Math.min(body.limit, MAX_BATCH);
      }
    } catch {
      // empty body is fine
    }

    const allVenues = await loadKtvData();
    const total = allVenues.length;
    const batch = allVenues.slice(offset, offset + limit);

    const { data: existingRows, error: existingError } = await supabase
      .from("venues")
      .select("id,slug,name,country,address");

    if (existingError) {
      return NextResponse.json(
        { error: "Failed to read venues", details: existingError.message },
        { status: 500 }
      );
    }

    const bySlug = new Map<string, { id: string }>();
    const byFingerprint = new Map<string, { id: string }>();

    for (const row of existingRows || []) {
      const id = String(row.id);
      if (row.slug) bySlug.set(String(row.slug).trim(), { id });
      const fp = buildVenueFingerprint({
        name: row.name,
        country: row.country,
        address: row.address,
      });
      if (fp !== "||") byFingerprint.set(fp, { id });
    }

    let imported = 0;
    let skipped = 0;
    let imagesUploaded = 0;
    let imagesFailed = 0;
    let dbUpdated = 0;
    const errors: ImportError[] = [];

    for (const item of batch) {
      const name = typeof item.name === "string" ? item.name.trim() : "";
      if (!name) continue;

      const slug = generateSlug(name);
      if (!slug) {
        skipped += 1;
        errors.push({ venue: name, slug: "", message: "Invalid slug" });
        continue;
      }

      let folderPath: string;
      try {
        folderPath = venueMediaFolder(slug);
      } catch {
        skipped += 1;
        errors.push({ venue: name, slug, message: "Invalid folder path" });
        continue;
      }

      if (await venueFolderExists(supabase, folderPath)) {
        skipped += 1;
        continue;
      }

      const sourceUrls = collectVenueImageUrls(item.main_image_url, item.images);
      if (sourceUrls.length === 0) {
        skipped += 1;
        errors.push({ venue: name, slug, message: "No image URLs" });
        continue;
      }

      try {
        await ensureVenueFolder(supabase, folderPath);

        const storageUrls: string[] = [];
        for (let i = 0; i < sourceUrls.length; i += 1) {
          const uploaded = await uploadDownloadedImage(supabase, folderPath, sourceUrls[i], i);
          if (uploaded) {
            storageUrls.push(uploaded);
            imagesUploaded += 1;
          } else {
            imagesFailed += 1;
          }
        }

        if (storageUrls.length === 0) {
          errors.push({ venue: name, slug, message: "All image downloads failed" });
          continue;
        }

        imported += 1;

        const mainImageUrl = storageUrls[0];
        const gallery = storageUrls.slice(1);
        const fingerprint = buildVenueFingerprint({
          name,
          country: item.country,
          address: item.address,
        });
        const match = bySlug.get(slug) || byFingerprint.get(fingerprint);

        if (match?.id) {
          const { error: updateError } = await supabase
            .from("venues")
            .update({
              main_image_url: mainImageUrl,
              images: gallery.length > 0 ? gallery : null,
            })
            .eq("id", match.id);

          if (updateError) {
            errors.push({ venue: name, slug, message: updateError.message });
          } else {
            dbUpdated += 1;
          }
        }
      } catch (e: unknown) {
        errors.push({
          venue: name,
          slug,
          message: e instanceof Error ? e.message : "Import failed",
        });
      }
    }

    const processed = batch.length;
    const nextOffset = offset + processed;
    const done = nextOffset >= total;

    return NextResponse.json({
      total,
      offset,
      processed,
      nextOffset: done ? total : nextOffset,
      done,
      imported,
      skipped,
      imagesUploaded,
      imagesFailed,
      dbUpdated,
      errors,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("[import-from-data]", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
