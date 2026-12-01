-- Luxor Création — create a numbered quote (devis) from a website request.
-- Admins only. The client, the quote, its lines and the link to the request are saved together or not at all,
-- and a request that already has a quote always gives back the same one (no second number).
-- Run once, after contact.sql and quote_items_details.sql (safe to run again):
--   psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f backend/supabase/message_quotes.sql
begin;

alter table public.messages
  add column if not exists quote_id uuid references public.quotes(id) on delete set null;   -- quote deleted: a new one can be created
create unique index if not exists messages_quote_uq on public.messages(quote_id) where quote_id is not null;

-- p_client = existing client, or null to create one from the request.
-- p_prices_include_vat: website prices already include the 20 % VAT (quote lines are stored excl. VAT, in whole MAD).
create or replace function public.create_message_quote(p_message uuid, p_client uuid, p_prices_include_vat boolean) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare m public.messages; v_items jsonb; v_client uuid; v_name text; v_quote uuid;
begin
  if not public.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  if p_prices_include_vat is null then raise exception 'choose_vat'; end if;
  select * into m from public.messages where id = p_message for update;   -- a double click waits here, then gets the same quote
  if not found then raise exception 'message_not_found'; end if;
  if m.quote_id is not null then return m.quote_id; end if;

  v_items := case when pg_catalog.jsonb_array_length(m.items) > 0 then m.items
                  when m.item is not null then pg_catalog.jsonb_build_array(m.item) else '[]'::jsonb end;
  if pg_catalog.jsonb_array_length(v_items) = 0 then raise exception 'no_products'; end if;

  if p_client is null then
    insert into public.clients (name, phone, email, city)
    values (pg_catalog.left(m.from_name, 120), pg_catalog.left(m.phone, 40),
            case when m.email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$' then m.email else '' end, pg_catalog.left(m.city, 80))
    returning id, name into v_client, v_name;
  else
    select c.id, c.name into v_client, v_name from public.clients c where c.id = p_client;
    if not found then raise exception 'client_not_found'; end if;
  end if;

  insert into public.quotes (client_id, title, type, vat, notes)
  values (v_client, pg_catalog.left('Mobilier – ' || v_name, 140), 'catalog', true, 'Dimensions et finitions à confirmer avant la commande.')
  returning id into v_quote;   -- number DEV-YYYY-NNN set by the quotes_number trigger

  insert into public.quote_items (quote_id, label, qty, unit, sort, product_slug, image, description, material, dimensions, color)
  select v_quote, pg_catalog.left((e.value->>'name') || ' (' || (e.value->>'sku') || ')', 200), (e.value->>'quantity')::integer,
         case when p_prices_include_vat then pg_catalog.round((e.value->>'unit_price')::numeric * 5 / 6) else (e.value->>'unit_price')::numeric end::integer,
         (e.ordinality - 1)::integer, pg_catalog.left(e.value->>'slug', 120), pg_catalog.left(coalesce(e.value->>'image', ''), 500),
         coalesce(pg_catalog.left(p.description, 1000), ''), coalesce(pg_catalog.left(p.material, 200), ''),
         case when coalesce(p.dimensions, '') = 'À préciser' then '' else coalesce(pg_catalog.left(p.dimensions, 200), '') end,
         pg_catalog.left(coalesce(e.value->>'color', ''), 200)
  from pg_catalog.jsonb_array_elements(v_items) with ordinality as e(value, ordinality)
  left join public.products p on p.slug = e.value->>'slug';

  update public.messages set quote_id = v_quote where id = m.id;
  return v_quote;
end $$;
revoke all on function public.create_message_quote(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.create_message_quote(uuid, uuid, boolean) to authenticated;

notify pgrst, 'reload schema';
commit;
