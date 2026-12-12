insert into public.categories (name, icon, parent_id, sort_order)
select seed.name, '🏷️', null, seed.sort_order from (values
  ('Gullar va ko‘chatlar', 16),
  ('Kanselyariya', 17),
  ('Uy hayvonlari', 18),
  ('Zargarlik buyumlari', 19),
  ('Sumka va aksessuarlar', 20),
  ('Musiqa asboblari', 21),
  ('Uy tekstili', 22),
  ('Idish-tovoqlar', 23),
  ('Yoritish jihozlari', 24),
  ('Hunarmandchilik', 25),
  ('Sovg‘alar', 26),
  ('Qandolatchilik', 27),
  ('Non va pishiriqlar', 28),
  ('Dehqonchilik', 29),
  ('Sayohat anjomlari', 30),
  ('Velosipedlar', 31),
  ('Tozalash vositalari', 32),
  ('Tikuvchilik', 33)
) as seed(name,sort_order)
where not exists (select 1 from public.categories c where lower(c.name)=lower(seed.name));
