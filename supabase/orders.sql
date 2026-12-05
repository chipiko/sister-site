-- შეკვეთების ცხრილი.
-- გაუშვით ერთხელ: Supabase → SQL Editor → New query → ჩასვით ეს ტექსტი → Run.
-- (products.sql უკვე გაშვებული უნდა იყოს. თავიდან გაშვება უსაფრთხოა.)

create table if not exists public.orders (
  id            bigint      generated always as identity (start with 1001) primary key,
  created_at    timestamptz not null default now(),
  user_id       uuid        references auth.users (id) on delete set null,
  customer_name text        not null,
  phone         text        not null,
  email         text        not null default '',
  delivery      text        not null check (delivery in ('pickup', 'courier')),
  address       text        not null default '',
  payment       text        not null check (payment in ('cash', 'transfer')),
  comment       text        not null default '',
  items         jsonb       not null,
  total         numeric(10, 2) not null,
  status        text        not null default 'new' check (status in ('new', 'confirmed', 'completed', 'cancelled')),
  lang          text        not null default 'ka'
);

-- შეკვეთებს ხედავს და ცვლის მხოლოდ ადმინი. ახალი შეკვეთა მხოლოდ place_order ფუნქციით იქმნება.
alter table public.orders enable row level security;

drop policy if exists "orders: admin read"   on public.orders;
drop policy if exists "orders: admin update" on public.orders;

create policy "orders: admin read" on public.orders
  for select to authenticated using ((select public.is_admin()));
create policy "orders: admin update" on public.orders
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.orders from anon, authenticated;
grant select, update (status) on public.orders to authenticated;

-- შეკვეთის გაფორმება. ფასებს ბაზა თვითონ ითვლის — მომხმარებელი ფასს ვერ შეცვლის.
create or replace function public.place_order(
  p_customer_name text,
  p_phone         text,
  p_email         text,
  p_delivery      text,
  p_address       text,
  p_payment       text,
  p_comment       text,
  p_items         jsonb,
  p_lang          text default 'ka'
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  line        jsonb;
  qty         int;
  prod        record;
  order_items jsonb   := '[]'::jsonb;
  order_total numeric := 0;
  new_id      bigint;
begin
  p_customer_name := trim(coalesce(p_customer_name, ''));
  p_phone         := trim(coalesce(p_phone, ''));
  p_email         := trim(coalesce(p_email, ''));
  p_address       := trim(coalesce(p_address, ''));
  p_comment       := trim(coalesce(p_comment, ''));

  if p_customer_name = '' or length(p_customer_name) > 100 then raise exception 'invalid_name'; end if;
  if p_phone !~ '^\+?[0-9 ()-]{6,20}$' then raise exception 'invalid_phone'; end if;
  if length(p_email) > 200 or length(p_address) > 300 or length(p_comment) > 1000 then raise exception 'too_long'; end if;
  if p_delivery not in ('pickup', 'courier') then raise exception 'invalid_delivery'; end if;
  if p_delivery = 'courier' and p_address = '' then raise exception 'address_required'; end if;
  if p_payment not in ('cash', 'transfer') then raise exception 'invalid_payment'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'invalid_items';
  end if;

  for line in select value from jsonb_array_elements(p_items) loop
    qty := (line ->> 'qty')::int;
    if qty is null or qty < 1 or qty > 10 then raise exception 'invalid_items'; end if;

    select id, name_ka, name_en, price into prod
    from public.products
    where id = line ->> 'id' and published and not sold_out and price is not null;
    if not found then raise exception 'unavailable'; end if;

    order_items := order_items || jsonb_build_object(
      'id', prod.id, 'name_ka', prod.name_ka, 'name_en', prod.name_en, 'price', prod.price, 'qty', qty);
    order_total := order_total + prod.price * qty;
  end loop;

  insert into public.orders (user_id, customer_name, phone, email, delivery, address, payment, comment, items, total, lang)
  values (auth.uid(), p_customer_name, p_phone, p_email, p_delivery,
          case when p_delivery = 'courier' then p_address else '' end,
          p_payment, p_comment, order_items, order_total,
          case when p_lang = 'en' then 'en' else 'ka' end)
  returning id into new_id;

  return new_id;
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, text, text, jsonb, text) from public;
grant execute on function public.place_order(text, text, text, text, text, text, text, jsonb, text) to anon, authenticated;
