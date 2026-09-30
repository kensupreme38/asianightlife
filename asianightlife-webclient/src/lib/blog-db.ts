import { createBlogReader } from "@/utils/supabase/blog-reader";
import {
  BLOG_POSTS,
  getBlogPostBySlug as getStaticBlogPostBySlug,
  type BlogPost,
} from "@/lib/blog";

type BlogPostRow = {
  slug: string;
  title: string;
  description?: string | null;
  keywords?: string[] | null;
  category: BlogPost["category"];
  read_time?: string | null;
  published_at?: string | null;
  cover_image?: string | null;
  cover_image_alt?: string | null;
  author?: string | null;
  content?: string | null;
  related_city_slug?: string | null;
};

function mapRowToBlogPost(row: BlogPostRow): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description ?? "",
    keywords: Array.isArray(row.keywords) ? row.keywords : [],
    category: row.category,
    readTime: row.read_time ?? "",
    publishedAt: row.published_at ?? "",
    coverImage: row.cover_image ?? "",
    coverImageAlt: row.cover_image_alt ?? "",
    author: row.author ?? "Asia Night Life Editorial",
    content: row.content ?? "",
    relatedCitySlug: row.related_city_slug ?? undefined,
  };
}

export async function fetchPublishedBlogPosts(): Promise<BlogPost[]> {
  try {
    const supabase = await createBlogReader();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error || !data?.length) return BLOG_POSTS;
    return data.map((row) => mapRowToBlogPost(row as BlogPostRow));
  } catch {
    return BLOG_POSTS;
  }
}

export async function fetchBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
  try {
    const supabase = await createBlogReader();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error || !data) return getStaticBlogPostBySlug(slug);
    return mapRowToBlogPost(data as BlogPostRow);
  } catch {
    return getStaticBlogPostBySlug(slug);
  }
}

export async function fetchRelatedBlogPosts(slug: string, limit = 3): Promise<BlogPost[]> {
  const posts = await fetchPublishedBlogPosts();
  const current = posts.find((p) => p.slug === slug);
  if (!current) return posts.slice(0, limit);

  const scored = posts
    .filter((p) => p.slug !== slug)
    .map((p) => {
      let score = 0;
      if (p.category === current.category) score += 2;
      if (p.relatedCitySlug && p.relatedCitySlug === current.relatedCitySlug) score += 3;
      return { post: p, score };
    });

  return scored
    .sort((a, b) => b.score - a.score || Date.parse(b.post.publishedAt) - Date.parse(a.post.publishedAt))
    .slice(0, limit)
    .map(({ post }) => post);
}

export async function fetchBlogSlugs(): Promise<string[]> {
  const posts = await fetchPublishedBlogPosts();
  return posts.map((p) => p.slug);
}
