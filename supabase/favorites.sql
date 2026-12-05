-- რჩეული ნივთების ცხრილი.
-- გაუშვით ერთხელ: Supabase → SQL Editor → New query → ჩასვით ეს ტექსტი → Run.

create table if not exists public.favorites (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  product_id text        not null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- დაცვა: თითოეული მომხმარებელი მხოლოდ საკუთარ რჩეულებს ხედავს და ცვლის.
alter table public.favorites enable row level security;

drop policy if exists "favorites: read own"   on public.favorites;
drop policy if exists "favorites: add own"    on public.favorites;
drop policy if exists "favorites: remove own" on public.favorites;

create policy "favorites: read own" on public.favorites
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "favorites: add own" on public.favorites
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "favorites: remove own" on public.favorites
  for delete to authenticated using ((select auth.uid()) = user_id);

-- მხოლოდ შესულ მომხმარებლებს აქვთ წვდომა; ანონიმურ სტუმრებს — არა.
revoke all on public.favorites from anon, authenticated;
grant select, insert, delete on public.favorites to authenticated;
