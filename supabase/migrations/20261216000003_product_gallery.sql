-- Extra product photos (shown as a gallery on the product page). image_url stays the main photo.
alter table public.products add column if not exists images text[] not null default '{}';
