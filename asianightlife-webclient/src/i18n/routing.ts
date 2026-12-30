import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

export const routing = defineRouting({
  locales: ["en", "vi", "zh", "id", "ja", "ko", "ru", "th"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: true,
  alternateLinks: false,
});

export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);
