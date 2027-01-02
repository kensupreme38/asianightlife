export default function mediaImageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (!src) return src;
  if (src.startsWith("/media/") && !src.startsWith("/media/__w")) {
    const rel = src.slice("/media/".length);
    const filename = rel.split("/").pop()?.toLowerCase() || "";
    if (!filename.startsWith("logo-")) {
      if (width <= 828) return `/media/__w640/${rel}`;
      if (width <= 1080) return `/media/__w1080/${rel}`;
    }
  }
  return src;
}
