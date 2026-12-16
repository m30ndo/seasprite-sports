-- Stock webhooks: resend updates that a trade client's server didn't accept.
-- One pending retry per webhook; new failures are merged into it (SKUs are
-- re-read fresh at resend time, so the client always gets current stock).
create table public.webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  webhook_id uuid not null references public.webhooks on delete cascade,
  skus text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'delivered', 'failed')),
  attempts int not null default 1,          -- the first (live) attempt already failed
  next_attempt_at timestamptz not null default now() + interval '1 minute',
  last_status int,                          -- HTTP status, 0 = no answer / timeout
  last_error text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create unique index webhook_deliveries_one_pending on public.webhook_deliveries (webhook_id) where status = 'pending';
create index on public.webhook_deliveries (status, next_attempt_at);

alter table public.webhook_deliveries enable row level security;
create policy staff_all on public.webhook_deliveries for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- When deliveries started failing in a row (null = last delivery worked).
alter table public.webhooks add column failing_since timestamptz;

create or replace function public.queue_webhook_retry(p_webhook uuid, p_skus text[], p_status int, p_error text)
returns void language sql security definer set search_path = public as $$
  insert into webhook_deliveries (webhook_id, skus, last_status, last_error)
  values (p_webhook, p_skus, p_status, p_error)
  on conflict (webhook_id) where status = 'pending'
  do update set skus = array(select distinct unnest(webhook_deliveries.skus || excluded.skus)),
                last_status = excluded.last_status, last_error = excluded.last_error;
$$;
revoke all on function public.queue_webhook_retry(uuid, text[], int, text) from public, anon, authenticated;
