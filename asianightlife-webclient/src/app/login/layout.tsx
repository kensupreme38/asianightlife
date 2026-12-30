export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/seo";
import { RootShell } from "@/components/layout/RootShell";

export const metadata: Metadata = privatePageMetadata(
  "Login | Asia Night Life",
  "Sign in to your Asia Night Life account"
);

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
