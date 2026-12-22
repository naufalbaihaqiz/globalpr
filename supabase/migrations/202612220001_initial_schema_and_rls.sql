-- Fokus Photo Rental - Skema awal database, RLS, dan Storage bucket item-images
-- Jalankan file ini di Supabase SQL Editor atau melalui Supabase CLI.

create extension if not exists pgcrypto;

-- 1. Tabel kategori
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

-- 2. Tabel barang sewa
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null check (char_length(trim(name)) > 0),
  description text,
  price_per_day integer not null check (price_per_day >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_path text,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists items_category_id_idx
  on public.items (category_id);

create index if not exists items_active_featured_created_idx
  on public.items (is_active, is_featured, created_at desc);

-- 3. Tabel admin (dibuat manual di dashboard Supabase; tidak ada pendaftaran dari web)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- 4. Fungsi helper cek hak admin untuk dipakai di kebijakan RLS
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 5. Aktifkan RLS di semua tabel
alter table public.categories enable row level security;
alter table public.items enable row level security;
alter table public.admins enable row level security;

-- Kebijakan RLS: admins
-- Pengguna terautentikasi hanya boleh memeriksa apakah dirinya sendiri terdaftar sebagai admin.
-- Tidak ada kebijakan INSERT/UPDATE/DELETE agar pengelolaan admin hanya dilakukan manual di Supabase.
drop policy if exists "Users can check own admin status" on public.admins;
create policy "Users can check own admin status"
  on public.admins
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Kebijakan RLS: categories
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Kebijakan RLS: items
drop policy if exists "Public can read active items" on public.items;
create policy "Public can read active items"
  on public.items
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can read all items" on public.items;
create policy "Admins can read all items"
  on public.items
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert items" on public.items;
create policy "Admins can insert items"
  on public.items
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update items" on public.items;
create policy "Admins can update items"
  on public.items
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete items" on public.items;
create policy "Admins can delete items"
  on public.items
  for delete
  to authenticated
  using ((select public.is_admin()));

-- 6. Storage bucket item-images & kebijakan RLS Storage
-- Catatan: storage.objects sudah mengaktifkan RLS secara bawaan di Supabase.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'item-images',
  'item-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view item images" on storage.objects;
create policy "Public can view item images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'item-images');

drop policy if exists "Admins can upload item images" on storage.objects;
create policy "Admins can upload item images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'item-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can update item images" on storage.objects;
create policy "Admins can update item images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'item-images'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'item-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can delete item images" on storage.objects;
create policy "Admins can delete item images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'item-images'
    and (select public.is_admin())
  );
