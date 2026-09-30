import type { LocaleSEOMap } from "./types";

/** Merge multiple locale maps keyed by entity id (country id, city slug, etc.) */
export function mergeLocaleMaps(
  ...sources: Record<string, LocaleSEOMap>[]
): Record<string, LocaleSEOMap> {
  const out: Record<string, LocaleSEOMap> = {};
  for (const src of sources) {
    for (const [id, locales] of Object.entries(src)) {
      out[id] = { ...(out[id] ?? {}), ...locales };
    }
  }
  return out;
}
