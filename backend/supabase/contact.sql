-- Luxor Création — website contact / quote-request form → admin "Messages".
-- Visitors get NO access to the messages table (they cannot read, change or delete anything).
-- They can only call submit_message(), which checks the fields, limits the volume and adds one message.
-- Run once, after admin_schema.sql (safe to run again):
--   psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f backend/supabase/contact.sql
begin;

alter table public.messages
  add column if not exists phone text not null default '',
  add column if not exists city  text not null default '',
  add column if not exists item  jsonb,   -- older requests (one product); new ones use items
  -- products asked for, as they were that day: name, reference, colour, quantity, prices (set by submit_message only)
  add column if not exists items jsonb not null default '[]',
  -- follow-up by the admin
  add column if not exists status text not null default 'new' check (status in ('new', 'in_progress', 'quote_sent', 'accepted', 'declined'));
create index if not exists messages_created_idx on public.messages(created_at);

-- earlier versions (no product, then one product): replaced by the one below, so that only one public function exists
drop function if exists public.submit_message(text, text, text, text, text, text);
drop function if exists public.submit_message(text, text, text, text, text, text, text, text, integer);

-- p_items = [{"product": "<slug>", "color": "<name>", "quantity": 1}, …] (20 lines at most).
-- The visitor only sends WHICH products, colours and quantities: names, prices and totals always come from the database.
create or replace function public.submit_message(
  p_name text, p_phone text, p_email text default '', p_city text default '', p_subject text default '', p_body text default '',
  p_items jsonb default '[]'
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, '')); v_phone text := btrim(coalesce(p_phone, '')); v_email text := btrim(coalesce(p_email, ''));
  v_digits integer := length(regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g'));
  v_line jsonb; v_product record; v_color record; v_items jsonb := '[]';
begin
  -- the public key can call this directly, so every rule is checked here too (not only in the API)
  if length(v_name) not between 2 and 120
     or length(v_phone) > 40 or v_digits not between 8 and 15 or v_phone !~ '^[0-9+(). /-]+$'
     or length(v_email) > 160 or (v_email <> '' and v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
     or length(coalesce(p_city, '')) > 80 or length(coalesce(p_subject, '')) > 120 or length(coalesce(p_body, '')) > 4000 then
    raise exception 'invalid_message';
  end if;

  -- separate checks: each one is only safe once the previous one has passed
  if p_items is null or pg_catalog.jsonb_typeof(p_items) <> 'array' then raise exception 'invalid_message'; end if;
  if pg_catalog.jsonb_array_length(p_items) > 20 then raise exception 'invalid_message'; end if;
  for v_line in select e.value from pg_catalog.jsonb_array_elements(p_items) as e loop
    if pg_catalog.jsonb_typeof(v_line) <> 'object' then raise exception 'invalid_message'; end if;
    if coalesce(v_line->>'quantity', '') !~ '^[1-9][0-9]?$' then raise exception 'invalid_message'; end if;   -- 1 to 99
    select p.slug, p.name, p.sku, p.price, coalesce(nullif(p.image, ''), p.fallback) as image, c.name as category into v_product
      from public.products p join public.categories c on c.id = p.category where p.slug = v_line->>'product';
    if not found then raise exception 'unavailable_product'; end if;
    select k.name, k.hex into v_color from public.colors k where k.name = v_line->>'color';
    if not found then raise exception 'unavailable_product'; end if;
    v_items := v_items || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
      'slug', v_product.slug, 'name', v_product.name, 'sku', v_product.sku, 'category', v_product.category, 'image', v_product.image,
      'color', v_color.name, 'hex', v_color.hex, 'quantity', (v_line->>'quantity')::integer,
      'unit_price', v_product.price, 'total', v_product.price::bigint * (v_line->>'quantity')::integer));
  end loop;

  -- at most 30 website messages per 10 minutes, all visitors together
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('submit_message'));
  if (select count(*) from public.messages where created_at > pg_catalog.now() - interval '10 minutes') >= 30 then
    raise exception 'too_many_messages';
  end if;

  insert into public.messages (from_name, phone, email, city, subject, body, items)
  values (v_name, v_phone, v_email, btrim(coalesce(p_city, '')), btrim(coalesce(p_subject, '')), btrim(coalesce(p_body, '')), v_items);
end $$;

revoke all on function public.submit_message(text, text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.submit_message(text, text, text, text, text, text, jsonb) to anon;

notify pgrst, 'reload schema';
commit;
