-- Only public product details leave this function. Order rows stay private.
create or replace function public.marketplace_highlights()
returns table(id text, name text, image_url text, price bigint, category_name text)
language sql stable security definer set search_path = '' as $$
  with sales as (
    select i.product_id, sum(i.quantity) as units
    from public.order_items i join public.orders o on o.id = i.order_id
    where o.status = 'completed' group by i.product_id
  ), ranked as (
    select p.id, p.name, p.image_url, p.price, c.name as category_name,
      row_number() over (partition by c.id order by s.units desc nulls last, p.created_at desc, p.id) as position,
      sum(coalesce(s.units, 0)) over (partition by c.id) as category_units
    from public.products p join public.businesses b on b.id = p.business_id
    join public.categories c on c.id = b.category_id
    left join sales s on s.product_id = p.id
    where p.is_active and b.is_active
  )
  select r.id, r.name, r.image_url, r.price, r.category_name from ranked r
  where r.position = 1 order by r.category_units desc, r.category_name, r.id limit 5
$$;
revoke all on function public.marketplace_highlights() from public;
grant execute on function public.marketplace_highlights() to anon, authenticated;

create function public.notify_marketplace_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(jsonb_build_object('table',tg_table_name), 'changed', 'public-marketplace', false);
  return null;
end $$;
revoke all on function public.notify_marketplace_change() from public;
do $$
declare relation text;
begin
  foreach relation in array array['products','businesses','categories','orders','order_items'] loop
    execute format('create trigger notify_marketplace_change after insert or update or delete on public.%I for each statement execute function public.notify_marketplace_change()', relation);
  end loop;
end $$;
