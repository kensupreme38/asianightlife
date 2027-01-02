// @ts-ignore - generated at build time by @opennextjs/cloudflare
import openNextWorker from "./.open-next/worker.js";

interface D1Binding {
  prepare(sql: string): {
    bind(...args: unknown[]): {
      first<T = Record<string, unknown>>(): Promise<T | null>;
      run(): Promise<unknown>;
    };
  };
}

interface CfEnv {
  DB?: D1Binding;
  STAGING_NOINDEX?: string;
  [key: string]: unknown;
}

const SKIP_PREFIXES = [
  "/api/",
  "/media/",
  "/_next/",
  "/auth",
  "/login",
  "/employee",
  "/dj/profile",
  "/favicon",
  "/robots.txt",
  "/sw.js",
  "/manifest.json",
  "/browse/",
  "/logo",
];

function isCacheablePublicRequest(request: Request, url: URL): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (url.search && url.search.length > 0) return false;
  if (request.headers.get("x-bypass-page-cache") === "1") return false;
  const cookie = request.headers.get("cookie") || "";
  if (cookie.includes("sb-")) return false;
  const p = url.pathname;
  for (const prefix of SKIP_PREFIXES) {
    if (p.startsWith(prefix)) return false;
  }
  if (/\.(?:js|css|png|jpg|jpeg|webp|gif|svg|ico|woff2?|json|txt|map)$/i.test(p)) {
    return false;
  }
  return true;
}

function normalizeCacheKey(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname || "/";
}

async function gzipBytes(input: ArrayBuffer): Promise<Uint8Array> {
  const cs = new CompressionStream("gzip");
  const stream = new Blob([input]).stream().pipeThrough(cs);
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

function isGzipMagic(bytes: Uint8Array): boolean {
  return bytes.byteLength >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
}

function toUint8Array(data: unknown): Uint8Array | null {
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (Array.isArray(data)) return new Uint8Array(data);
  return null;
}

async function saveToPageCache(db: D1Binding, cacheKey: string, res: Response): Promise<void> {
  const ct = res.headers.get("content-type") || "";
  if (res.status !== 200 || (!ct.includes("text/html") && !ct.includes("xml"))) return;
  const enc = (res.headers.get("content-encoding") || "").toLowerCase();
  const rawBuf = await res.arrayBuffer();
  if (rawBuf.byteLength === 0 || rawBuf.byteLength >= 1_500_000) return;
  const rawU8 = new Uint8Array(rawBuf);
  const gz = enc.includes("gzip") || isGzipMagic(rawU8) ? rawU8 : await gzipBytes(rawBuf);
  await db
    .prepare(
      "INSERT OR REPLACE INTO page_cache (cache_key, status, content_type, body, created_at, is_stale) VALUES (?, ?, ?, ?, ?, 0)"
    )
    .bind(cacheKey, 200, ct, gz, Date.now())
    .run();
}

export default {
  async fetch(request: Request, env: CfEnv, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (env.DB && isCacheablePublicRequest(request, url)) {
      const cacheKey = normalizeCacheKey(url.pathname);

      try {
        const cached = await env.DB
          .prepare("SELECT status, content_type, body, created_at, is_stale FROM page_cache WHERE cache_key = ?")
          .bind(cacheKey)
          .first<{ status: number; content_type: string; body: unknown; created_at: number; is_stale?: number }>();

        if (cached && cached.body) {
          const gz = toUint8Array(cached.body);
          if (gz && gz.byteLength > 0) {
            // If marked stale by admin revalidation, serve cached immediately and refresh in background!
            if (cached.is_stale === 1 && request.method === "GET") {
              ctx.waitUntil(
                (async () => {
                  try {
                    const freshRes: Response = await openNextWorker.fetch(request, env, ctx);
                    await saveToPageCache(env.DB!, cacheKey, freshRes);
                  } catch {
                    // Keep stale copy if background refresh fails
                  }
                })()
              );
            }

            const headers = new Headers({
              "Content-Type": cached.content_type || "text/html; charset=utf-8",
              "Cache-Control": "public, s-maxage=300, stale-while-revalidate=86400",
              "X-Page-Cache": cached.is_stale === 1 ? "STALE" : "HIT",
            });
            if (env.STAGING_NOINDEX === "true") {
              headers.set("X-Robots-Tag", "noindex, nofollow");
            }
            if (request.method === "HEAD") {
              return new Response(null, { status: cached.status || 200, headers });
            }
            if (isGzipMagic(gz)) {
              const ds = new DecompressionStream("gzip");
              const plainStream = new Blob([gz]).stream().pipeThrough(ds);
              return new Response(plainStream, { status: cached.status || 200, headers });
            }
            return new Response(gz, { status: cached.status || 200, headers });
          }
        }
      } catch {
        // Fall through to OpenNext SSR
      }

      const res: Response = await openNextWorker.fetch(request, env, ctx);
      if (request.method === "GET" && res.status === 200) {
        const clone = res.clone();
        ctx.waitUntil(saveToPageCache(env.DB, cacheKey, clone).catch(() => {}));
      }
      const outHeaders = new Headers(res.headers);
      outHeaders.set("X-Page-Cache", "MISS");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: outHeaders });
    }

    return openNextWorker.fetch(request, env, ctx);
  },
};
