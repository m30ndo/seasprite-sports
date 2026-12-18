-- Longer product write-up shown under the product: an ordered list of blocks
-- ({type:"text",heading,body} | {type:"specs",rows,head} | {type:"images",images} | {type:"video",youtube}).
alter table public.products add column if not exists details jsonb not null default '[]'::jsonb;
