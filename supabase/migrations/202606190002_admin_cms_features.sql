-- Venue reviews
create table if not exists public.venue_reviews (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid references public.venues(id) on delete cascade,
  venue_slug text,
  author text not null,
  rating smallint not null check (rating >= 1 and rating <= 5),
  review_text text not null,
  source text not null default 'verified',
  status text not null default 'published',
  review_date date default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists venue_reviews_venue_slug_idx on public.venue_reviews(venue_slug);
create index if not exists venue_reviews_venue_id_idx on public.venue_reviews(venue_id);
create index if not exists venue_reviews_status_idx on public.venue_reviews(status);

-- Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  phone text,
  city_name text,
  city_slug text,
  venue_id uuid references public.venues(id) on delete set null,
  venue_name text,
  booking_date date,
  booking_time text,
  pax integer,
  referral_code text,
  status text not null default 'pending',
  whatsapp_sent boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bookings_status_idx on public.bookings(status);
create index if not exists bookings_created_at_idx on public.bookings(created_at desc);

-- Site settings (concierge prompt, rules, etc.)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}',
  description text,
  updated_at timestamptz not null default now()
);

-- Translation overrides (merged with static messages/*.json on webclient)
create table if not exists public.site_translations (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  message_key text not null,
  value text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (locale, message_key)
);

create index if not exists site_translations_locale_idx on public.site_translations(locale);
create index if not exists site_translations_key_idx on public.site_translations(message_key);

-- Default concierge settings
insert into public.site_settings (key, value, description)
values
  (
    'concierge_gemini_prompt',
    to_jsonb(''::text),
    'Override Gemini system prompt (empty = use built-in default)'
  ),
  (
    'concierge_custom_rules',
    '[]'::jsonb,
    'Fallback rules: [{ "keywords": ["book"], "response": "..." }]'
  ),
  (
    'concierge_gemini_enabled',
    'true'::jsonb,
    'Enable Gemini for AI concierge'
  )
on conflict (key) do nothing;

-- RLS
alter table if exists public.venue_reviews enable row level security;
alter table if exists public.bookings enable row level security;
alter table if exists public.site_settings enable row level security;
alter table if exists public.site_translations enable row level security;

drop policy if exists "venue_reviews_select_published" on public.venue_reviews;
create policy "venue_reviews_select_published"
on public.venue_reviews for select to anon, authenticated
using (status = 'published');

drop policy if exists "venue_reviews_insert_pending" on public.venue_reviews;
create policy "venue_reviews_insert_pending"
on public.venue_reviews for insert to anon, authenticated
with check (status = 'pending');

drop policy if exists "bookings_insert_public" on public.bookings;
create policy "bookings_insert_public"
on public.bookings for insert to anon, authenticated
with check (true);

drop policy if exists "site_translations_select_public" on public.site_translations;
create policy "site_translations_select_public"
on public.site_translations for select to anon, authenticated
using (true);

drop policy if exists "site_settings_select_concierge" on public.site_settings;
create policy "site_settings_select_concierge"
on public.site_settings for select to anon, authenticated
using (key like 'concierge_%');

-- Admin media storage bucket
insert into storage.buckets (id, name, public)
values ('admin-media', 'admin-media', true)
on conflict (id) do nothing;

drop policy if exists "admin_media_public_read" on storage.objects;
create policy "admin_media_public_read"
on storage.objects for select to anon, authenticated
using (bucket_id = 'admin-media');
