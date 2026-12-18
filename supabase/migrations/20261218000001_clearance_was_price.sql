-- Clearance: a "was" price per variant (inc VAT), shown crossed out next to the RRP on the shop.
alter table public.variants add column if not exists was_pence int check (was_pence is null or was_pence > 0);
comment on column public.variants.was_pence is 'Old price inc VAT, shown struck through when higher than rrp_pence (clearance / sale).';

-- Categories for clearance lines copied from the old Shopify shop (Dec 2026).
insert into public.categories (brand_id, slug, name, sort)
select b.id, c.slug, c.name, c.sort from public.brands b
join (values ('av-boards', 'foil-boards', 'Foil boards', 1), ('av-boards', 'clothing', 'Clothing', 2), ('rrd', 'windsurf-boards', 'Windsurf boards', 2)) as c(brand, slug, name, sort)
  on c.brand = b.slug
on conflict (brand_id, slug) do nothing;
