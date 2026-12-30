import { RootShell } from "@/components/layout/RootShell";

export default function LegacyDJLayout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
