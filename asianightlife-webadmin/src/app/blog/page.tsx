import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { BlogTable } from "@/components/dashboard/tables/blog-table";
import type { BlogPostRow } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

export default async function BlogPage() {
  const supabase = await createClient();
  const { data, count, error } = await supabase
    .from("blog_posts")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, 9);

  if (error) {
    console.error("Error fetching blog posts:", error);
  }

  const initialData: BlogPostRow[] = (data || []).map((post: any) => ({
    id: String(post.id),
    slug: post.slug,
    title: post.title,
    description: post.description ?? "",
    keywords: Array.isArray(post.keywords) ? post.keywords : [],
    category: post.category ?? "tips",
    read_time: post.read_time,
    published_at: post.published_at,
    cover_image: post.cover_image,
    cover_image_alt: post.cover_image_alt,
    author: post.author,
    content: post.content ?? "",
    related_city_slug: post.related_city_slug,
    status: post.status,
    created_at: post.created_at,
    updated_at: post.updated_at,
  }));

  return (
    <DashboardLayout>
      <BlogTable initialData={initialData} initialTotal={count || 0} />
    </DashboardLayout>
  );
}
