import Link from "next/link";
import type { Metadata } from "next";
import { RootShell } from "@/components/layout/RootShell";

export const metadata: Metadata = {
  title: "404 - Page Not Found | Asia Night Life",
  description:
    "The page you are looking for does not exist. Return to Asia Night Life to discover KTVs, Clubs, and Live Houses.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <RootShell lang="en">
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center px-4">
          <h1 className="mb-4 text-6xl md:text-8xl font-bold text-foreground">
            404
          </h1>
          <h2 className="mb-4 text-2xl md:text-3xl font-semibold text-foreground/80">
            Page Not Found
          </h2>
          <p className="mb-8 text-lg text-muted-foreground max-w-md mx-auto">
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors"
            >
              Return to Homepage
            </Link>
            <Link
              href="/dj"
              className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-foreground bg-secondary hover:bg-secondary/80 rounded-lg transition-colors border border-border"
            >
              Browse DJs
            </Link>
          </div>
        </div>
      </div>
    </RootShell>
  );
}
