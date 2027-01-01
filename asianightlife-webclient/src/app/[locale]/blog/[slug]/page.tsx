import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { BlogDetailClient } from "@/components/blog/BlogDetailClient";
import { fetchBlogPostBySlug, fetchBlogSlugs, fetchRelatedBlogPosts } from "@/lib/blog-db";
import { BLOG_SLUGS } from "@/lib/blog";
import { staticParamsForSlugs } from "@/lib/i18n-static-params";
import { generatePageMetadata, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import {
  buildSingaporeDirectory,
  fetchSingaporeDirectory,
  SINGAPORE_DIRECTORY_MARKER,
} from "@/lib/singapore-directory";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string; locale: string }> };

export async function generateStaticParams() {
  const slugs = await fetchBlogSlugs();
  const merged = Array.from(new Set([...slugs, ...BLOG_SLUGS]));
  return staticParamsForSlugs(merged);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const post = await fetchBlogPostBySlug(slug);
  if (!post) return { title: "Not Found" };

  const title = post.title.length > 48 ? post.title : `${post.title} | Asia Night Life`;
  return generatePageMetadata({
    locale,
    path: `/blog/${slug}`,
    englishOnlyContent: true,
    title,
    description: post.description,
    keywords: post.keywords.join(", "),
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      images: [post.coverImage],
    },
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const post = await fetchBlogPostBySlug(slug);
  if (!post) notFound();

  const canonicalUrl = `${SITE_URL}/blog/${slug}`;

  const relatedPosts = await fetchRelatedBlogPosts(slug);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    image: [post.coverImage],
    author: {
      "@type": "Organization",
      name: post.author,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "Asia Night Life",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.jpg`,
      },
    },
  };

  const renderedPost = { ...post };
  if (post.slug === "best-ktv-singapore-2026" && post.content.includes(SINGAPORE_DIRECTORY_MARKER)) {
    const directory = buildSingaporeDirectory(await fetchSingaporeDirectory()).replace(
      /^## [^\n]+/,
      ""
    ).trim();
    renderedPost.content = post.content.replace(SINGAPORE_DIRECTORY_MARKER, () => directory);
  }

  return (
    <>
      <BlogDetailClient post={renderedPost} relatedPosts={relatedPosts} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
    </>
  );
}
