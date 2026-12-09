-- Seed additional buyer-facing catalog categories. Safe to re-run.
insert into public.categories (name, icon, parent_id, sort_order)
select seed.name, seed.icon, null, seed.sort_order
from (values
  ('Kitoblar', '📚', 13),
  ('Mebel', '🪑', 14),
  ('Qurilish mollari', '🧰', 15)
) as seed(name, icon, sort_order)
where not exists (
  select 1
  from public.categories existing
  where lower(existing.name) = lower(seed.name)
);
