-- Team logins: super admin, admin and look-only demo logins, each with its own list of back-office sections.
-- super_admin: everything, including Team logins. admin: the ticked sections. demo: look at the ticked sections, change nothing.

alter table public.staff drop constraint if exists staff_role_check;
update public.staff set role = 'super_admin' where role = 'admin';
update public.staff set role = 'admin' where role = 'staff';
alter table public.staff alter column role set default 'admin';
alter table public.staff add constraint staff_role_check check (role in ('super_admin','admin','demo'));

alter table public.staff
  add column if not exists sections text[] not null default '{}',
  add column if not exists active boolean not null default true,
  add column if not exists expires_at timestamptz,
  add column if not exists created_by uuid references auth.users on delete set null;

-- Logins made before this keep everything they had.
update public.staff set sections = array['overview','orders','customers','stock','products','catalogs','website','trade','xero','settings','hq']
  where role = 'admin' and sections = '{}';

-- The app talks to the database on the server with the service role. Direct (browser-token) database access
-- is now only for super admins, so an admin or demo login can't get round their section list.
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.staff
    where user_id = auth.uid() and role = 'super_admin' and active and (expires_at is null or expires_at > now())
  );
$$;

-- Every login may read its own staff row (the site checks it on each back-office page).
drop policy if exists self_read on public.staff;
create policy self_read on public.staff for select to authenticated using (user_id = auth.uid());
