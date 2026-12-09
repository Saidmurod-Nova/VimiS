-- Keep completed and cancelled orders permanently, but move them to an archive.

alter table public.orders
  add column if not exists archived_at timestamptz;

create index if not exists orders_archived_idx
  on public.orders(status, archived_at, created_at desc)
  where status in ('completed', 'cancelled');

update public.orders
   set archived_at = coalesce(completed_at, cancelled_at, updated_at, now())
 where status in ('completed', 'cancelled')
   and archived_at is null;

create or replace function public.vimi_archive_terminal_order()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status in ('completed', 'cancelled') then
    new.archived_at := coalesce(new.archived_at, now());
  elsif new.status not in ('completed', 'cancelled') then
    new.archived_at := null;
  end if;
  return new;
end;
$$;

revoke all on function public.vimi_archive_terminal_order() from public, anon, authenticated;

drop trigger if exists orders_archive_terminal_status on public.orders;
create trigger orders_archive_terminal_status
  before insert or update of status on public.orders
  for each row execute function public.vimi_archive_terminal_order();

create or replace function public.vimi_courier_get_state()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_status text := 'not_requested';
  v_is_available boolean := false;
  v_category_ids text[] := '{}'::text[];
  v_work_schedule jsonb := '[]'::jsonb;
  v_profile_configured boolean := false;
  v_active_count bigint := 0;
  v_available jsonb := '[]'::jsonb;
  v_active jsonb := '[]'::jsonb;
  v_completed jsonb := '[]'::jsonb;
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Kirish talab qilinadi';
  end if;

  select cp.status, cp.is_available, coalesce(cp.category_ids, '{}'::text[]),
         coalesce(cp.work_schedule, '[]'::jsonb)
    into v_status, v_is_available, v_category_ids, v_work_schedule
    from public.courier_profiles cp
   where cp.user_id = v_uid;
  v_status := coalesce(v_status, 'not_requested');
  v_is_available := coalesce(v_is_available, false);
  v_profile_configured :=
    cardinality(v_category_ids) > 0
    and exists (
      select 1
        from jsonb_array_elements(v_work_schedule) as schedule_item
       where coalesce((schedule_item.value->>'enabled')::boolean, false)
    );

  select count(*) into v_active_count
    from public.courier_deliveries cd
   where cd.courier_id = v_uid
     and cd.status in ('accepted', 'picked_up', 'on_the_way');

  if v_status = 'approved' and v_is_available and v_profile_configured then
    select coalesce(jsonb_agg(
      public.vimi_courier_delivery_payload(d.id, false)
      order by o.created_at desc
    ), '[]'::jsonb)
      into v_available
      from public.courier_deliveries d
      join public.orders o on o.id = d.order_id
     where d.status = 'available'
       and o.status = 'preparing'
       and d.courier_id is null
       and (
         cardinality(v_category_ids) = 0
         or exists (
           select 1
             from public.order_items oi
             join public.products pr on pr.id = oi.product_id
            where oi.order_id = o.id
              and pr.category_id = any(v_category_ids)
         )
       )
       and (
         not exists (
           select 1 from public.business_couriers bc
            where bc.business_id = o.business_id
              and bc.status = 'accepted'
              and bc.is_active
         )
         or exists (
           select 1 from public.business_couriers bc
            where bc.business_id = o.business_id
              and bc.courier_id = v_uid
              and bc.status = 'accepted'
              and bc.is_active
         )
       );
  end if;

  if v_status = 'approved' or v_status = 'suspended' then
    select coalesce(jsonb_agg(
      public.vimi_courier_delivery_payload(d.id, true)
      order by o.created_at desc
    ), '[]'::jsonb)
      into v_active
      from public.courier_deliveries d
      join public.orders o on o.id = d.order_id
     where d.courier_id = v_uid
       and d.status in ('accepted', 'picked_up', 'on_the_way');

    select coalesce(jsonb_agg(
      public.vimi_courier_delivery_payload(d.id, true)
      order by coalesce(d.delivered_at, d.cancelled_at, d.updated_at) desc
    ), '[]'::jsonb)
      into v_completed
      from public.courier_deliveries d
     where d.courier_id = v_uid
       and d.status in ('delivered', 'cancelled');
  end if;

  return jsonb_build_object(
    'status', v_status,
    'is_available', v_status = 'approved' and v_is_available,
    'category_ids', v_category_ids,
    'work_schedule', v_work_schedule,
    'profile_configured', v_profile_configured,
    'active_count', v_active_count,
    'busy', v_active_count > 0,
    'available_deliveries', v_available,
    'active_deliveries', v_active,
    'completed_deliveries', v_completed
  );
end;
$$;

revoke all on function public.vimi_courier_get_state() from public, anon;
grant execute on function public.vimi_courier_get_state() to authenticated;

notify pgrst, 'reload schema';
