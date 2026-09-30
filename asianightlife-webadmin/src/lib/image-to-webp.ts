import sharp from "sharp";

const WEBP_QUALITY = 82;
const MAX_OUTPUT_BYTES = 5 * 1024 * 1024;
const MAX_WIDTH = 1920;

export const WEBP_CONTENT_TYPE = "image/webp";
export const WEBP_EXT = "webp";

export async function convertImageBufferToWebp(input: Buffer): Promise<Buffer | null> {
  try {
    const base = sharp(input, { failOn: "none" }).rotate().resize({
      width: MAX_WIDTH,
      withoutEnlargement: true,
    });

    let quality = WEBP_QUALITY;
    let output = await base.clone().webp({ quality }).toBuffer();

    while (output.length > MAX_OUTPUT_BYTES && quality > 50) {
      quality -= 10;
      output = await base.clone().webp({ quality }).toBuffer();
    }

    if (output.length < 64 || output.length > MAX_OUTPUT_BYTES) return null;
    return output;
  } catch {
    return null;
  }
}
