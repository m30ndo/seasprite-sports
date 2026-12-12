insert into stock_movements (variant_id, on_hand_delta, due_delta, reason, note)
select id, stock_on_hand, stock_due, 'import', 'Opening stock from Google Sheet, 10 Dec 2026' from variants where stock_on_hand <> 0 or stock_due <> 0;
insert into catalogs (name, description) values ('Windsurf hardware', 'Ezzy, Chinook, MK Booms and Seasprite masts'), ('Atan boots', 'Atan wetsuit shoes and boots');
insert into catalog_brands select c.id, b.id from catalogs c, brands b where c.name = 'Windsurf hardware' and b.slug in ('ezzy','chinook','mk-booms','seasprite');
insert into catalog_brands select c.id, b.id from catalogs c, brands b where c.name = 'Atan boots' and b.slug = 'atan';

