-- ახალი შეკვეთისას შეტყობინება Telegram-ზე.
-- გაუშვით ერთხელ: Supabase → SQL Editor → New query → ჩასვით ეს ტექსტი → Run.
-- (orders.sql უკვე გაშვებული უნდა იყოს. თავიდან გაშვება უსაფრთხოა.)
--
-- ბოტის ტოკენი და ჩატის ნომრები აქ არ იწერება — ისინი ცალკე ბრძანებით ემატება
-- (ტოკენი Supabase Vault-ში დაშიფრულად ინახება და საიტის კოდში არ ჩანს).

-- ბაზიდან ინტერნეტში მოთხოვნის გაგზავნა (Telegram-ისთვის).
create extension if not exists pg_net;

-- ვის მოუვიდეს შეტყობინება (Telegram-ის chat id). საიტიდან ამ ცხრილს ვერავინ ხედავს.
create table if not exists public.telegram_chats (
  chat_id text primary key,
  note    text not null default ''
);
alter table public.telegram_chats enable row level security;
revoke all on public.telegram_chats from anon, authenticated;

-- ტოკენის შენახვა/შეცვლა: select public.telegram_set_token('ტოკენი');
create or replace function public.telegram_set_token(new_token text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  secret_id uuid;
begin
  select id into secret_id from vault.secrets where name = 'telegram_bot_token';
  if secret_id is null then
    perform vault.create_secret(new_token, 'telegram_bot_token', 'Leville: Telegram bot token');
  else
    perform vault.update_secret(secret_id, new_token);
  end if;
  return 'ტოკენი შენახულია';
end;
$$;

-- შეტყობინების გაგზავნა ყველა მიმღებთან.
create or replace function public.telegram_send(message text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  token text;
  chat  record;
  sent  integer := 0;
begin
  select decrypted_secret into token from vault.decrypted_secrets where name = 'telegram_bot_token';
  if token is null then
    return 0;
  end if;
  for chat in select chat_id from public.telegram_chats loop
    perform net.http_post(
      url  := 'https://api.telegram.org/bot' || token || '/sendMessage',
      body := jsonb_build_object('chat_id', chat.chat_id, 'text', message, 'disable_web_page_preview', true)
    );
    sent := sent + 1;
  end loop;
  return sent;
end;
$$;

-- სატესტო შეტყობინება: select public.telegram_test();
create or replace function public.telegram_test()
returns integer
language sql
security definer
set search_path = ''
as $$
  select public.telegram_send('✅ Leville: შეკვეთების შეტყობინებები ჩართულია.');
$$;

-- მიმღების ავტომატური პოვნა (ვინც ბოტს მისწერა):
--   1) select public.telegram_fetch_updates();   2) რამდენიმე წამში: select public.telegram_save_chats();
create or replace function public.telegram_fetch_updates()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  token text;
begin
  select decrypted_secret into token from vault.decrypted_secrets where name = 'telegram_bot_token';
  if token is null then
    return 'ჯერ ტოკენი შეინახეთ: select public.telegram_set_token(...)';
  end if;
  perform net.http_get('https://api.telegram.org/bot' || token || '/getUpdates');
  return 'მოთხოვნა გაიგზავნა — 5 წამში გაუშვით: select public.telegram_save_chats();';
end;
$$;

create or replace function public.telegram_save_chats()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  body  jsonb;
  names text;
begin
  select r.content::jsonb into body
    from net._http_response r
   where r.content like '{"ok":true,"result":[%'
   order by r.created desc
   limit 1;
  if body is null or not coalesce((body ->> 'ok')::boolean, false) then
    return 'პასუხი ჯერ არ მოსულა ან ტოკენი არასწორია. სცადეთ თავიდან telegram_fetch_updates().';
  end if;

  insert into public.telegram_chats (chat_id, note)
  select distinct on (u -> 'message' -> 'chat' ->> 'id')
         u -> 'message' -> 'chat' ->> 'id',
         coalesce(u -> 'message' -> 'chat' ->> 'first_name', '')
    from jsonb_array_elements(body -> 'result') as t(u)
   where u -> 'message' -> 'chat' ->> 'id' is not null
  on conflict (chat_id) do nothing;

  select string_agg(coalesce(nullif(note, ''), chat_id), ', ') into names from public.telegram_chats;
  if names is null then
    return 'ვერავინ ვიპოვე — ბოტს Telegram-ში მისწერეთ და თავიდან სცადეთ.';
  end if;
  return 'შეტყობინებებს მიიღებს: ' || names;
end;
$$;

-- ახალი შეკვეთის ტექსტი.
create or replace function public.notify_new_order()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  items_text text;
  msg        text;
begin
  select string_agg(
           '• ' || (i ->> 'name_ka')
             || case when (i ->> 'qty')::int > 1 then ' ×' || (i ->> 'qty') else '' end
             || ' — ' || trim_scale((i ->> 'price')::numeric * (i ->> 'qty')::int)::text || ' ₾',
           E'\n')
    into items_text
    from jsonb_array_elements(new.items) as t(i);

  msg := concat_ws(E'\n',
    '🛍 ახალი შეკვეთა #' || new.id,
    '',
    '👤 ' || new.customer_name,
    '📞 ' || new.phone,
    case when new.email <> '' then '✉️ ' || new.email end,
    case when new.delivery = 'courier' then '🚚 კურიერით: ' || new.address else '🏬 მაღაზიიდან გატანა' end,
    case when new.payment = 'cash' then '💵 გადახდა ადგილზე' else '🏦 საბანკო გადარიცხვა' end,
    case when new.comment <> '' then '📝 ' || new.comment end,
    '',
    items_text,
    '💰 ჯამი: ' || trim_scale(new.total)::text || ' ₾',
    '',
    'https://leville.ge/#/admin'
  );

  perform public.telegram_send(msg);
  return new;
exception when others then
  -- შეტყობინების შეცდომამ შეკვეთა არ უნდა ჩააგდოს
  raise warning 'Telegram შეტყობინება ვერ გაიგზავნა: %', sqlerrm;
  return new;
end;
$$;

drop trigger if exists orders_notify_telegram on public.orders;
create trigger orders_notify_telegram
  after insert on public.orders
  for each row execute function public.notify_new_order();

-- ეს ფუნქციები მხოლოდ SQL Editor-იდან გამოიყენება — საიტიდან მათ ვერავინ გამოიძახებს.
revoke all on function public.telegram_set_token(text) from public, anon, authenticated;
revoke all on function public.telegram_send(text)      from public, anon, authenticated;
revoke all on function public.telegram_test()          from public, anon, authenticated;
revoke all on function public.telegram_fetch_updates() from public, anon, authenticated;
revoke all on function public.telegram_save_chats()    from public, anon, authenticated;
revoke all on function public.notify_new_order()       from public, anon, authenticated;
