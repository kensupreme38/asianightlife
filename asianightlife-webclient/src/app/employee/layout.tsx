export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/seo";
import { RootShell } from "@/components/layout/RootShell";

export const metadata: Metadata = privatePageMetadata(
  "Employee Portal | Asia Night Life",
  "Employee profile management"
);

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
