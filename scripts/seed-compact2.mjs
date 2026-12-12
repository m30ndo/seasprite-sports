// Compact loader for products 100+ and all variants (smaller payloads for the hosted SQL API).
import { readFileSync, writeFileSync } from "node:fs";
const dir = new URL("../supabase/seed-parts/", import.meta.url);
const grab = (f) => JSON.parse(readFileSync(new URL(f, dir), "utf8").match(/\$J\$([\s\S]*)\$J\$/)[1]);
const P = [...grab("4.sql"), ...grab("5.sql")];
const V = ["6.sql", "7.sql", "8.sql", "9.sql", "10.sql", "11.sql"].flatMap(grab);
const notes = [...new Set(P.map((p) => p[9]).filter(Boolean))];
const Pc = P.map((p) => [p[0], p[1], p[2], p[3], p[4], p[5], +(p[6] === "true"), +(p[7] === "true"), +p[8], p[9] === null ? null : notes.indexOf(p[9]), +(p[10] === "true"), +p[11]]);
const AV = { in_stock: "i", out_of_stock: "o", special_order: "s", on_request: "r" };
const n = (x) => (x === null ? null : +x);
const groups = new Map();
for (const v of V) {
  if (!groups.has(v[0])) groups.set(v[0], []);
  groups.get(v[0]).push(v);
}
for (const [slug, vs] of groups) vs.forEach((v, i) => { if (+v[12] !== i) throw new Error("sort mismatch " + slug); });
const Vc = [...groups].map(([slug, vs]) => [slug, vs.map((v) => [v[1], v[2], v[3], n(v[4]), n(v[5]), n(v[6]), +(v[7] === "true"), AV[v[8]], +v[9], +v[10], v[11]])]);
const prod = `insert into products (brand_id,category_id,slug,name,description,option_names,special_order,clearance,trade_min_qty,trade_notes,show_retail,sort)
select b.id,c.id,e->>2,e->>3,e->>4,(e->>5)::text[],(e->>6)='1',(e->>7)='1',(e->>8)::int,nt->>((e->>9)::int),(e->>10)='1',(e->>11)::int
from jsonb_array_elements($J$${JSON.stringify(Pc)}$J$::jsonb) e cross join (select $N$${JSON.stringify(notes)}$N$::jsonb nt) n
join brands b on b.slug=e->>0 join categories c on c.brand_id=b.id and c.slug=e->>1;`;
const vsql = (rows) => `insert into variants (product_id,sku,title,options,dealer_pence,trade_pence,rrp_pence,track_stock,availability,stock_on_hand,stock_due,due_note,sort)
select p.id,e->>0,e->>1,e->2,(e->>3)::int,(e->>4)::int,(e->>5)::int,(e->>6)='1',
case e->>7 when 'i' then 'in_stock' when 'o' then 'out_of_stock' when 's' then 'special_order' else 'on_request' end,(e->>8)::int,(e->>9)::int,e->>10,(v.i-1)::int
from jsonb_array_elements($J$${JSON.stringify(rows)}$J$::jsonb) g join products p on p.slug=g->>0
cross join lateral jsonb_array_elements(g->1) with ordinality v(e,i);`;
writeFileSync(new URL("c-products.sql", dir), prod + "\n");
const chunks = [[]]; let size = 0;
for (const g of Vc) { const l = JSON.stringify(g).length; if (size + l > 11000 && chunks.at(-1).length) { chunks.push([]); size = 0; } chunks.at(-1).push(g); size += l; }
chunks.forEach((c, k) => writeFileSync(new URL(`c-variants-${k + 1}.sql`, dir), vsql(c) + "\n"));
console.log(P.length, V.length, Vc.length, notes.length);
