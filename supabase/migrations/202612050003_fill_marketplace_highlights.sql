create or replace function public.marketplace_highlights()
returns table(id text, name text, image_url text, price bigint, category_name text)
language sql stable security definer set search_path = '' as $$
  with sales as (
    select i.product_id, sum(i.quantity) as units
    from public.order_items i
    join public.orders o on o.id = i.order_id
    where o.status = 'completed'
    group by i.product_id
  ), ranked as (
    select p.id, p.name, p.image_url, p.price, p.created_at,
      coalesce(c.name, 'Boshqa mahsulotlar') as category_name,
      coalesce(s.units, 0) as units,
      sum(coalesce(s.units, 0)) over (partition by c.id) as category_units,
      row_number() over (partition by c.id order by coalesce(s.units, 0) desc, p.created_at desc, p.id) as position
    from public.products p
    join public.businesses b on b.id = p.business_id and b.is_active
    left join public.categories c on c.id = b.category_id
    left join sales s on s.product_id = p.id
    where p.is_active and exists (
      select 1 from public.branch_inventory inv
      join public.branches branch on branch.id = inv.branch_id and branch.is_active
      where inv.product_id = p.id and branch.business_id = b.id
        and inv.business_id = b.id and inv.is_available and inv.stock > 0
    )
  )
  select r.id, r.name, r.image_url, r.price, r.category_name
  from ranked r
  order by (r.position = 1) desc,
    case when r.position = 1 then r.category_units end desc nulls last,
    r.units desc, r.created_at desc, r.id
  limit 5
$$;
