// Builds a compact JSON version of supabase/seed.sql (same rows) for loading through the Supabase SQL API.
// Usage: node scripts/build-seed-json.mjs  -> supabase/seed-parts/*.sql
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
const sql = readFileSync(new URL("../supabase/seed.sql", import.meta.url), "utf8");
const un = (s) => s === "null" ? null : s.startsWith("'") ? s.slice(1, -1).replace(/''/g, "'") : s;
// split a SQL values list into tokens, respecting quotes
const toks = (s) => { const r = []; let cur = "", q = false; for (let i = 0; i < s.length; i++) { const c = s[i];
  if (q) { cur += c; if (c === "'" && s[i + 1] === "'") { cur += "'"; i++; } else if (c === "'") q = false; }
  else if (c === "'") { q = true; cur += c; } else if (c === ",") { r.push(cur.trim()); cur = ""; } else cur += c; }
  r.push(cur.trim()); return r; };
const B = [], C = [], P = [], V = [];
for (const m of sql.matchAll(/insert into brands \(slug, name, tagline, sort\) values \((.*)\);/g)) B.push(toks(m[1]).map(un));
for (const m of sql.matchAll(/insert into categories \(brand_id, slug, name, sort\) select id, (.*) from brands where slug = '(.*)';/g)) C.push([m[2], ...toks(m[1]).map(un)]);
for (const m of sql.matchAll(/select b\.id, c\.id, ([\s\S]*?)\nfrom brands b join categories c on c\.brand_id = b\.id and c\.slug = '(.*?)' where b\.slug = '(.*?)';/g)) P.push([m[3], m[2], ...toks(m[1]).map(un)]);
for (const m of sql.matchAll(/select id, ('.*?'), ('.*?'|null), '(.*?)'::jsonb, (.*) from products where slug = '(.*?)';/g)) {
  const rest = toks(m[4]).map(un); V.push([m[5], un(m[1]), un(m[2]), JSON.parse(m[3].replace(/''/g, "'")), ...rest]); }
console.log(B.length, C.length, P.length, V.length);
const lit = (o) => "$J$" + JSON.stringify(o) + "$J$";
mkdirSync(new URL("../supabase/seed-parts/", import.meta.url), { recursive: true });
const parts = [];
const psql = (rows) => `insert into products (brand_id,category_id,slug,name,description,option_names,special_order,clearance,trade_min_qty,trade_notes,show_retail,sort)
select b.id,c.id,e->>2,e->>3,e->>4,(e->>5)::text[],(e->>6)::boolean,(e->>7)::boolean,(e->>8)::int,e->>9,(e->>10)::boolean,(e->>11)::int
from jsonb_array_elements(${lit(rows)}::jsonb) e join brands b on b.slug=e->>0 join categories c on c.brand_id=b.id and c.slug=e->>1;`;
parts.push(`insert into brands (slug,name,tagline,sort) select e->>0,e->>1,e->>2,(e->>3)::int from jsonb_array_elements(${lit(B)}::jsonb) e;
insert into categories (brand_id,slug,name,sort) select b.id,e->>1,e->>2,(e->>3)::int from jsonb_array_elements(${lit(C)}::jsonb) e join brands b on b.slug=e->>0;`);
const vsql = (rows) => `insert into variants (product_id,sku,title,options,dealer_pence,trade_pence,rrp_pence,track_stock,availability,stock_on_hand,stock_due,due_note,sort)
select p.id,e->>1,e->>2,e->3,(e->>4)::int,(e->>5)::int,(e->>6)::int,(e->>7)::boolean,e->>8,(e->>9)::int,(e->>10)::int,e->>11,(e->>12)::int
from jsonb_array_elements(${lit(rows)}::jsonb) e join products p on p.slug=e->>0;`;
for (let i = 0; i < P.length; i += 50) parts.push(psql(P.slice(i, i + 50)));
for (let i = 0; i < V.length; i += 80) parts.push(vsql(V.slice(i, i + 80)));
parts.push(sql.slice(sql.indexOf("insert into stock_movements"), sql.lastIndexOf("commit;")));
parts.forEach((p, i) => writeFileSync(new URL(`../supabase/seed-parts/${i + 1}.sql`, import.meta.url), p + "\n"));
