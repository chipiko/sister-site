-- ნივთების ცხრილი, ფოტოების საცავი და ადმინისტრატორები.
-- გაუშვით ერთხელ: Supabase → SQL Editor → New query → ჩასვით ეს ტექსტი → Run.
-- (თავიდან გაშვება უსაფრთხოა — არსებულ ნივთებს არ წაშლის.)

-- 1) ადმინისტრატორები — ვისაც შეუძლია ნივთების დამატება/შეცვლა.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2) ნივთები.
create table if not exists public.products (
  id         text        primary key default gen_random_uuid()::text,
  category   text,
  name_ka    text        not null,
  name_en    text        not null default '',
  purity_ka  text        not null default '',
  purity_en  text        not null default '',
  price      numeric(10, 2),
  old_price  numeric(10, 2),
  image_url  text,
  sold_out   boolean     not null default false,
  published  boolean     not null default true,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "products: read"         on public.products;
drop policy if exists "products: admin insert" on public.products;
drop policy if exists "products: admin update" on public.products;
drop policy if exists "products: admin delete" on public.products;

-- ყველა ხედავს გამოქვეყნებულ ნივთებს; ადმინი — დამალულებსაც.
create policy "products: read" on public.products
  for select to anon, authenticated using (published or (select public.is_admin()));
create policy "products: admin insert" on public.products
  for insert to authenticated with check ((select public.is_admin()));
create policy "products: admin update" on public.products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "products: admin delete" on public.products
  for delete to authenticated using ((select public.is_admin()));

revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

-- 3) ფოტოების საცავი: ყველას შეუძლია ნახვა, ატვირთვა — მხოლოდ ადმინს.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 10485760, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "product images: admin insert" on storage.objects;
drop policy if exists "product images: admin update" on storage.objects;
drop policy if exists "product images: admin delete" on storage.objects;

create policy "product images: admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and (select public.is_admin()));
create policy "product images: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));
create policy "product images: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and (select public.is_admin()));

-- 4) არსებული ნივთები (უკვე რომ არის საიტზე).
insert into public.products (id, category, name_ka, name_en, purity_ka, purity_en, price, old_price, image_url, created_at) values
  ('heart-necklace', 'womens-necklaces', 'ყელსაბამი გულით', 'Heart necklace',
   '925 სინჯი ვერცხლი', '925 sterling silver', 54, 64, '/images/heart-necklace.png', now()),
  ('tamar-cross', 'womens-necklaces', 'თამარ მეფის ჯვარი მარგალიტის ყელსაბამთან', 'Queen Tamar cross on a pearl necklace',
   '925 სინჯი, 750 სინჯის ოქროში ამოვლებული', '925 silver, plated with 750 gold', 259, null, '/images/king-tamar.png', now() - interval '1 minute'),
  ('mens-silver-bracelet', 'mens-bracelets', 'მამაკაცის ვერცხლის სამაჯური', 'Men''s silver bracelet',
   '', '', null, null, '/images/mens-bracelets.png', now() - interval '2 minutes'),
  ('yellow-stone-ring', 'rings', 'ბეჭედი ყვითელი ქვით', 'Ring with a yellow stone',
   '', '', null, null, '/images/ring.png', now() - interval '3 minutes'),
  ('tennis-bracelet', null, 'ტენისის სამაჯური', 'Tennis bracelet',
   '', '', 234, null, null, now() - interval '4 minutes')
on conflict (id) do nothing;

-- 5) ადმინის დანიშვნა: ჩაწერეთ იმ ანგარიშის ელფოსტა, რომლითაც საიტზეა დარეგისტრირებული
--    (ანგარიში ჯერ საიტზე უნდა შექმნათ). რამდენიმე ადამიანისთვის — გაიმეორეთ ეს ხაზი.
insert into public.admins (user_id)
select id from auth.users where email = 'ჩაწერეთ-ელფოსტა-აქ'
on conflict do nothing;
