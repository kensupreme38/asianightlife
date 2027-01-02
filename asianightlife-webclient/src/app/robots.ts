import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { routing } from "@/i18n/routing";

export const dynamic = "force-dynamic";

const privateDisallow = [
  "/api/",
  "/auth/",
  "/employee",
  "/login",
  "/dj/profile/",
  ...routing.locales.flatMap((locale) => [
    `/${locale}/employee`,
    `/${locale}/login`,
    `/${locale}/dj/profile/`,
  ]),
];

const aiAndSearchAgents = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
];

export default function robots(): MetadataRoute.Robots {
  if (process.env.STAGING_NOINDEX === "true") {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: privateDisallow,
      },
      ...aiAndSearchAgents.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: privateDisallow,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
