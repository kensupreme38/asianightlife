import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { BlogDetailClient } from "@/components/blog/BlogDetailClient";
import { fetchBlogPostBySlug, fetchBlogSlugs, fetchRelatedBlogPosts } from "@/lib/blog-db";
import { BLOG_SLUGS } from "@/lib/blog";
import { getLocalizedBlogOverride, getBlogAvailableLocales } from "@/lib/blog-i18n";
import { staticParamsForSlugs } from "@/lib/i18n-static-params";
import { buildLocaleUrl, generatePageMetadata, localeToLanguage, SITE_URL } from "@/lib/seo";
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

  const availableLocales = getBlogAvailableLocales(slug);
  const override = getLocalizedBlogOverride(slug, locale);
  const titleText = override?.title ?? post.title;
  const descText = override?.description ?? post.description;
  const keywordsList = override?.keywords ?? post.keywords;

  const title = titleText.length > 48 ? titleText : `${titleText} | Asia Night Life`;
  return generatePageMetadata({
    locale,
    path: `/blog/${slug}`,
    availableLocales,
    title,
    description: descText,
    keywords: keywordsList.join(", "),
    openGraph: {
      title: titleText,
      description: descText,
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

  const availableLocales = getBlogAvailableLocales(slug);
  const override = getLocalizedBlogOverride(slug, locale);
  const effectiveLocale = availableLocales.includes(locale) ? locale : "en";

  const canonicalUrl = buildLocaleUrl(effectiveLocale, `/blog/${slug}`);

  const relatedPosts = await fetchRelatedBlogPosts(slug);

  const renderedPost = {
    ...post,
    ...(override
      ? {
          title: override.title,
          description: override.description,
          keywords: override.keywords,
          readTime: override.readTime ?? post.readTime,
          content: override.content,
        }
      : {}),
  };

  if (post.slug === "best-ktv-singapore-2026" && renderedPost.content.includes(SINGAPORE_DIRECTORY_MARKER)) {
    const directory = buildSingaporeDirectory(await fetchSingaporeDirectory()).replace(
      /^## [^\n]+/,
      ""
    ).trim();
    renderedPost.content = renderedPost.content.replace(SINGAPORE_DIRECTORY_MARKER, () => directory);
  }

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    inLanguage: localeToLanguage[effectiveLocale] || "en",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: renderedPost.title,
    description: renderedPost.description,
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
