-- Luxor Création — colour versions of one product, each with its own photo.
-- products.variants = [{"color": "Vert émeraude", "hex": "#1F4A3A", "image": "<file or URL>", "card": "<file or URL>"}, …]
-- A product with versions offers only those colours (on the website and in quote requests);
-- a product without versions ([]) keeps offering the shared colours of public.colors.
-- Run once, after contact.sql (safe to run again):
--   psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f backend/supabase/product_variants.sql
begin;

create or replace function public.product_variants_ok(v jsonb) returns boolean
language plpgsql immutable set search_path = '' as $$
declare e jsonb; names text[] := '{}';
begin
  if v is null or pg_catalog.jsonb_typeof(v) <> 'array' or pg_catalog.jsonb_array_length(v) > 12 then return false; end if;
  for e in select x.value from pg_catalog.jsonb_array_elements(v) as x loop
    if pg_catalog.jsonb_typeof(e) <> 'object'
       or coalesce(e->>'color', '') !~ '^\S.{0,39}$'
       or coalesce(e->>'hex', '') !~ '^#[0-9A-Fa-f]{6}$'
       or length(coalesce(e->>'image', '')) not between 1 and 500
       or length(coalesce(e->>'card', '')) > 500
       or (e->>'color') = any(names) then
      return false;
    end if;
    names := names || (e->>'color');
  end loop;
  return true;
end $$;

alter table public.products add column if not exists variants jsonb not null default '[]';
alter table public.products drop constraint if exists products_variants_ok;
alter table public.products add constraint products_variants_ok check (public.product_variants_ok(variants));

-- quote requests: same rules as contact.sql, except the colour check uses the product's own versions when it has some
create or replace function public.submit_message(
  p_name text, p_phone text, p_email text default '', p_city text default '', p_subject text default '', p_body text default '',
  p_items jsonb default '[]'
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, '')); v_phone text := btrim(coalesce(p_phone, '')); v_email text := btrim(coalesce(p_email, ''));
  v_digits integer := length(regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g'));
  v_line jsonb; v_product record; v_items jsonb := '[]';
  v_color text; v_hex text; v_image text;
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
    select p.slug, p.name, p.sku, p.price, coalesce(nullif(p.image, ''), p.fallback) as image, p.variants, c.name as category into v_product
      from public.products p join public.categories c on c.id = p.category where p.slug = v_line->>'product';
    if not found then raise exception 'unavailable_product'; end if;
    v_color := null;
    if pg_catalog.jsonb_array_length(v_product.variants) > 0 then
      select x.value->>'color', x.value->>'hex', coalesce(nullif(x.value->>'card', ''), x.value->>'image') into v_color, v_hex, v_image
        from pg_catalog.jsonb_array_elements(v_product.variants) as x where x.value->>'color' = v_line->>'color';
    else
      select k.name, k.hex, v_product.image into v_color, v_hex, v_image from public.colors k where k.name = v_line->>'color';
    end if;
    if v_color is null then raise exception 'unavailable_product'; end if;
    v_items := v_items || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
      'slug', v_product.slug, 'name', v_product.name, 'sku', v_product.sku, 'category', v_product.category, 'image', v_image,
      'color', v_color, 'hex', v_hex, 'quantity', (v_line->>'quantity')::integer,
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
revoke all on function public.product_variants_ok(jsonb) from public, anon, authenticated;
grant execute on function public.product_variants_ok(jsonb) to anon, authenticated;   -- used by the check on products

notify pgrst, 'reload schema';
commit;
