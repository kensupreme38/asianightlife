import { BlogIndexClient } from "@/components/blog/BlogIndexClient";
import { fetchPublishedBlogPosts } from "@/lib/blog-db";
import { generatePageMetadata } from "@/lib/seo";
import { getStaticPageSEO } from "@/lib/seo-i18n/static-pages";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = getStaticPageSEO("blog", locale);
  return generatePageMetadata({
    locale,
    path: "/blog",
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
  });
}

export default async function BlogPage() {
  const posts = await fetchPublishedBlogPosts();
  return <BlogIndexClient posts={posts} />;
}
