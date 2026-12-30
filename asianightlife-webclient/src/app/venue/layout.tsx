import { RootShell } from "@/components/layout/RootShell";

export default function LegacyVenueLayout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
