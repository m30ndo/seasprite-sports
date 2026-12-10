-- Seasprite Sports: catalogue, stock, trade (B2B), API access, orders, CRM.
-- Money is stored in pence. Trade/dealer prices are ex VAT; RRP is inc VAT.

create extension if not exists pgcrypto;

-- ---------- Staff ----------
create table public.staff (
  user_id uuid primary key references auth.users on delete cascade,
  full_name text,
  role text not null default 'staff' check (role in ('admin','staff')),
  created_at timestamptz not null default now()
);

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where user_id = auth.uid());
$$;

-- ---------- Catalogue ----------
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text,
  description text,
  logo_url text,
  hero_url text,
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands on delete cascade,
  slug text not null,
  name text not null,
  sort int not null default 0,
  unique (brand_id, slug)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands on delete restrict,
  category_id uuid references public.categories on delete set null,
  slug text not null unique,
  name text not null,
  description text,
  image_url text,
  option_names text[] not null default '{}',     -- e.g. {Size,Colour}
  status text not null default 'active' check (status in ('active','draft','archived')),
  show_retail boolean not null default true,      -- visible on the public shop
  show_trade boolean not null default true,       -- visible in the trade portal / API
  special_order boolean not null default false,
  clearance boolean not null default false,
  trade_min_qty int not null default 1,
  trade_notes text,                               -- e.g. "Dealer price on 3+ booms"
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.products (brand_id);
create index on public.products (category_id);

create table public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  sku text not null unique,
  title text not null,                             -- e.g. "4.7 / Green"
  options jsonb not null default '{}'::jsonb,      -- {"Size":"4.7","Colour":"Green"}
  rrp_pence int,                                   -- inc VAT
  trade_pence int,                                 -- ex VAT (STD Trade)
  dealer_pence int,                                -- ex VAT (Dealer / volume)
  track_stock boolean not null default true,       -- false = no count kept, use availability
  availability text not null default 'in_stock' check (availability in ('in_stock','out_of_stock','special_order','on_request')),
  stock_on_hand int not null default 0,
  stock_due int not null default 0,
  due_date date,
  due_note text,                                   -- free text, e.g. "End Nov", "Early Jan"
  active boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
create index on public.variants (product_id);
create index on public.variants (updated_at);

-- Every stock change is logged; variants hold the running totals.
create table public.stock_movements (
  id bigint generated always as identity primary key,
  variant_id uuid not null references public.variants on delete cascade,
  on_hand_delta int not null default 0,
  due_delta int not null default 0,
  reason text not null check (reason in ('import','adjustment','sale','trade_order','delivery','return','cancel')),
  reference text,
  note text,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index on public.stock_movements (variant_id, created_at desc);

create or replace function public.apply_stock_movement(
  p_variant uuid, p_on_hand int, p_due int, p_reason text, p_reference text default null, p_note text default null, p_user uuid default null
) returns public.variants
language plpgsql security definer set search_path = public as $$
declare v public.variants;
begin
  insert into stock_movements (variant_id, on_hand_delta, due_delta, reason, reference, note, created_by)
  values (p_variant, coalesce(p_on_hand,0), coalesce(p_due,0), p_reason, p_reference, p_note, coalesce(p_user, auth.uid()));
  update variants
     set stock_on_hand = stock_on_hand + coalesce(p_on_hand,0),
         stock_due = greatest(0, stock_due + coalesce(p_due,0)),
         updated_at = now()
   where id = p_variant
  returning * into v;
  return v;
end $$;
revoke execute on function public.apply_stock_movement from public, anon, authenticated;

-- ---------- Trade (B2B) ----------
create table public.catalogs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_at timestamptz not null default now()
);
-- A catalog includes whole brands and/or individual products.
create table public.catalog_brands (
  catalog_id uuid references public.catalogs on delete cascade,
  brand_id uuid references public.brands on delete cascade,
  primary key (catalog_id, brand_id)
);
create table public.catalog_products (
  catalog_id uuid references public.catalogs on delete cascade,
  product_id uuid references public.products on delete cascade,
  primary key (catalog_id, product_id)
);

create table public.trade_accounts (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text,
  email text not null,
  phone text,
  website text,
  vat_number text,
  address jsonb not null default '{}'::jsonb,
  price_tier text not null default 'trade' check (price_tier in ('trade','dealer')),
  extra_discount_pct numeric(5,2) not null default 0,
  payment_terms text not null default 'proforma' check (payment_terms in ('proforma','net30','card')),
  status text not null default 'pending' check (status in ('pending','approved','suspended','rejected')),
  all_catalogs boolean not null default false,     -- true = sees every trade product
  notes text,
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

create table public.trade_users (
  user_id uuid primary key references auth.users on delete cascade,
  account_id uuid not null references public.trade_accounts on delete cascade,
  created_at timestamptz not null default now()
);

create table public.account_catalogs (
  account_id uuid references public.trade_accounts on delete cascade,
  catalog_id uuid references public.catalogs on delete cascade,
  primary key (account_id, catalog_id)
);

create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.trade_accounts on delete cascade,
  name text not null,
  prefix text not null,                -- first chars shown in the UI, e.g. "ss_live_ab12"
  key_hash text not null unique,       -- sha256 hex of the full key
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.webhooks (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.trade_accounts on delete cascade,
  url text not null,
  secret text not null,
  active boolean not null default true,
  last_status int,
  last_sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.api_requests (
  id bigint generated always as identity primary key,
  api_key_id uuid references public.api_keys on delete cascade,
  path text not null,
  status int not null,
  created_at timestamptz not null default now()
);
create index on public.api_requests (api_key_id, created_at desc);

-- Products a trade account may see: whole-brand rules + single products, or everything.
create or replace function public.account_product_ids(p_account uuid)
returns table (product_id uuid) language sql stable security definer set search_path = public as $$
  select p.id from products p
  join trade_accounts a on a.id = p_account
  where p.status = 'active' and p.show_trade
    and (a.all_catalogs
      or exists (select 1 from account_catalogs ac join catalog_brands cb on cb.catalog_id = ac.catalog_id
                 where ac.account_id = a.id and cb.brand_id = p.brand_id)
      or exists (select 1 from account_catalogs ac join catalog_products cp on cp.catalog_id = ac.catalog_id
                 where ac.account_id = a.id and cp.product_id = p.id));
$$;
revoke execute on function public.account_product_ids from public, anon, authenticated;

-- ---------- Customers & orders ----------
create table public.customers (
  user_id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text,
  address jsonb not null default '{}'::jsonb,
  marketing_consent boolean not null default false,
  created_at timestamptz not null default now()
);

create sequence public.order_number_seq start 10001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number int not null unique default nextval('public.order_number_seq'),
  channel text not null check (channel in ('retail','trade')),
  status text not null default 'pending_payment' check (status in
    ('pending_payment','paid','submitted','confirmed','picking','shipped','completed','cancelled','refunded')),
  user_id uuid references auth.users on delete set null,
  account_id uuid references public.trade_accounts on delete set null,
  email text not null,
  name text,
  phone text,
  shipping_address jsonb not null default '{}'::jsonb,
  subtotal_pence int not null default 0,
  shipping_pence int not null default 0,
  vat_pence int not null default 0,
  total_pence int not null default 0,
  prices_include_vat boolean not null default true,
  customer_ref text,                     -- trade PO number
  notes text,
  staff_note text,
  stripe_session_id text unique,
  stripe_payment_intent text,
  stock_applied boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.orders (created_at desc);
create index on public.orders (account_id);
create index on public.orders (user_id);

create table public.order_lines (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders on delete cascade,
  variant_id uuid references public.variants on delete set null,
  sku text not null,
  name text not null,
  qty int not null check (qty > 0),
  unit_pence int not null,
  line_pence int not null
);
create index on public.order_lines (order_id);

-- ---------- CRM ----------
create table public.activities (
  id bigint generated always as identity primary key,
  account_id uuid references public.trade_accounts on delete cascade,
  customer_id uuid references public.customers(user_id) on delete cascade,
  order_id uuid references public.orders on delete cascade,
  kind text not null default 'note' check (kind in ('note','call','email','meeting','system')),
  body text not null,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index on public.activities (account_id, created_at desc);

create table public.settings (
  key text primary key,
  value jsonb not null
);
insert into public.settings (key, value) values
  ('shipping', '{"free_over_pence": 5000, "flat_pence": 795}'),
  ('trade', '{"auto_approve": false}');

-- ---------- updated_at ----------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
create trigger variants_touch before update on public.variants for each row execute function public.touch_updated_at();
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

-- ---------- RLS ----------
-- The app reads catalogue data on the server with the service role, so it can choose which
-- price columns leave the server. Browsers only ever get staff/self access below.
do $$
declare t text;
begin
  foreach t in array array['staff','brands','categories','products','variants','stock_movements','catalogs',
    'catalog_brands','catalog_products','trade_accounts','trade_users','account_catalogs','api_keys','webhooks',
    'api_requests','customers','orders','order_lines','activities','settings']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy staff_all on public.%I for all to authenticated using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;

create policy self_read on public.customers for select to authenticated using (user_id = auth.uid());
create policy self_upsert on public.customers for insert to authenticated with check (user_id = auth.uid());
create policy self_update on public.customers for update to authenticated using (user_id = auth.uid());
create policy own_orders on public.orders for select to authenticated using (user_id = auth.uid());
create policy own_lines on public.order_lines for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy own_trade_user on public.trade_users for select to authenticated using (user_id = auth.uid());
