create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  keywords text[] not null default '{}',
  category text not null default 'tips',
  read_time text,
  published_at date,
  cover_image text,
  cover_image_alt text,
  author text,
  content text not null default '',
  related_city_slug text,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_status_idx on public.blog_posts(status);
create index if not exists blog_posts_category_idx on public.blog_posts(category);
create index if not exists blog_posts_published_at_idx on public.blog_posts(published_at desc);
create index if not exists blog_posts_created_at_idx on public.blog_posts(created_at desc);

alter table if exists public.blog_posts enable row level security;

drop policy if exists "blog_posts_select_published_public" on public.blog_posts;
create policy "blog_posts_select_published_public"
on public.blog_posts
for select
to anon, authenticated
using (status = 'published');
