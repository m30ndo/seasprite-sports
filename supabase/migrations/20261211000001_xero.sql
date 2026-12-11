-- Xero accounting sync: one connected Xero organisation, a queue of things to send, and a map of what's been sent.

-- OAuth tokens for the connected Xero organisation. Server-only: RLS on, no policies, so only the service role can read it.
create table public.xero_connection (
  id int primary key default 1 check (id = 1),
  tenant_id text not null,
  tenant_name text,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  scopes text,
  connected_by uuid references auth.users on delete set null,
  connected_at timestamptz not null default now(),
  last_error text
);
alter table public.xero_connection enable row level security;

-- What each of our records is called in Xero (contact, invoice, payment, item, credit note).
create table public.xero_links (
  entity text not null check (entity in ('contact', 'invoice', 'payment', 'item', 'credit_note')),
  local_id text not null,                 -- trade account id, customer email, order id, variant id
  xero_id text not null,
  xero_number text,                       -- invoice number / item code as Xero shows it
  xero_status text,                       -- e.g. AUTHORISED, PAID, VOIDED
  amount_due_pence int,
  due_date date,
  hash text,                              -- what we last sent, so unchanged records aren't sent again
  synced_at timestamptz not null default now(),
  primary key (entity, local_id)
);
alter table public.xero_links enable row level security;
create policy staff_all on public.xero_links for all using (public.is_staff()) with check (public.is_staff());

-- Work to do. One live row per thing; enqueueing it again just brings it forward.
create table public.xero_queue (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('contact', 'invoice', 'item')),
  local_id text not null,
  status text not null default 'pending' check (status in ('pending', 'done', 'error', 'skipped')),
  attempts int not null default 0,
  last_error text,
  note text,
  run_after timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index xero_queue_live on public.xero_queue (kind, local_id) where status in ('pending', 'error');
create index xero_queue_due on public.xero_queue (run_after) where status = 'pending';
alter table public.xero_queue enable row level security;
create policy staff_all on public.xero_queue for all using (public.is_staff()) with check (public.is_staff());

create or replace function public.xero_enqueue(p_kind text, p_local_id text)
returns void language sql security definer set search_path = public as $$
  insert into xero_queue (kind, local_id) values (p_kind, p_local_id)
  on conflict (kind, local_id) where status in ('pending', 'error')
  do update set status = 'pending', run_after = now(), updated_at = now();
$$;
revoke all on function public.xero_enqueue(text, text) from public, anon, authenticated;

-- Queue changes automatically, wherever they come from (website, admin, Stripe webhook, stock import).
create or replace function public.xero_track_order() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status or new.total_pence is distinct from old.total_pence then
    perform xero_enqueue('invoice', new.id::text);
  end if;
  return new;
end $$;
create trigger xero_track_order after insert or update on public.orders for each row execute function public.xero_track_order();

create or replace function public.xero_track_account() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'approved' and (tg_op = 'INSERT' or row(new.company_name, new.contact_name, new.email, new.phone, new.vat_number, new.address, new.status, new.payment_terms)
      is distinct from row(old.company_name, old.contact_name, old.email, old.phone, old.vat_number, old.address, old.status, old.payment_terms)) then
    perform xero_enqueue('contact', new.id::text);
  end if;
  return new;
end $$;
create trigger xero_track_account after insert or update on public.trade_accounts for each row execute function public.xero_track_account();

create or replace function public.xero_track_variant() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or row(new.sku, new.title, new.rrp_pence, new.trade_pence, new.active) is distinct from row(old.sku, old.title, old.rrp_pence, old.trade_pence, old.active) then
    perform xero_enqueue('item', new.id::text);
  end if;
  return new;
end $$;
create trigger xero_track_variant after insert or update on public.variants for each row execute function public.xero_track_variant();

-- Defaults staff can change on the Xero page. Account codes are the standard UK chart of accounts.
insert into public.settings (key, value) values ('xero', jsonb_build_object(
  'auto_sync', true,
  'sales_account', '200',
  'shipping_account', '200',
  'payment_account', '',            -- Xero bank/clearing account that Stripe takings are paid into (must allow payments)
  'retail_contact', 'per_customer', -- or 'single' = one "Online shop customers" contact
  'sync_items', true,
  'vat_type', 'OUTPUT2',            -- 20% VAT on income
  'invoice_prefix', 'SS-'
)) on conflict (key) do nothing;
