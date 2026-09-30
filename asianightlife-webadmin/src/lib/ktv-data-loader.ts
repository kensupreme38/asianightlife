import { readFile } from "node:fs/promises";
import path from "node:path";

export type KtvDataVenue = {
  name?: string;
  slug?: string;
  main_image_url?: string;
  images?: string[];
  address?: string;
  country?: string;
  city?: string;
};

export async function loadKtvData(): Promise<KtvDataVenue[]> {
  const dataFile = path.resolve(process.cwd(), "../asianightlife-webclient/src/lib/data.ts");
  const source = await readFile(dataFile, "utf-8");
  const executableSource = source.replace("export const ktvData =", "const ktvData =");
  const loader = new Function(`${executableSource}\nreturn ktvData;`);
  const loaded = loader();

  if (!Array.isArray(loaded)) {
    throw new Error("Invalid ktvData format");
  }

  return loaded as KtvDataVenue[];
}

export function collectVenueImageUrls(main?: string, gallery?: unknown): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  const add = (url: unknown) => {
    if (typeof url !== "string") return;
    const trimmed = url.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    result.push(trimmed);
  };

  add(main);
  if (Array.isArray(gallery)) {
    for (const item of gallery) add(item);
  }

  return result;
}

export function buildVenueFingerprint(item: {
  name?: string | null;
  country?: string | null;
  address?: string | null;
}): string {
  return `${(item.name || "").trim().toLowerCase()}|${(item.country || "").trim().toLowerCase()}|${(item.address || "")
    .trim()
    .toLowerCase()}`;
}
