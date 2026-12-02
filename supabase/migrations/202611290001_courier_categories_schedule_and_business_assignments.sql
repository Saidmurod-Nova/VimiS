-- Courier delivery capabilities, working schedule, and business assignments.

do $$
begin
  if to_regclass('public.courier_profiles') is null
     or to_regclass('public.courier_deliveries') is null
     or to_regclass('public.categories') is null
     or to_regprocedure('public.vimi_owns_business(text)') is null then
    raise exception 'Courier capability prerequisites are missing';
  end if;
end
$$;

alter table public.courier_profiles
  add column if not exists category_ids text[] not null default '{}',
  add column if not exists work_schedule jsonb not null default '[]'::jsonb;

create table if not exists public.business_couriers (
  id uuid primary key default gen_random_uuid(),
  business_id text not null references public.businesses(id) on delete cascade,
  courier_id uuid not null references auth.users(id) on delete cascade,
  is_active boolean not null default true,
  created_by_id uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, courier_id)
);

create index if not exists business_couriers_courier_idx
  on public.business_couriers(courier_id, is_active);
create index if not exists business_couriers_business_idx
  on public.business_couriers(business_id, is_active);

alter table public.business_couriers enable row level security;

drop policy if exists business_couriers_owner_read on public.business_couriers;
create policy business_couriers_owner_read
  on public.business_couriers for select to authenticated
  using (
    courier_id = auth.uid()
    or public.vimi_owns_business(business_id)
    or public.vimi_is_admin()
  );

revoke all on public.business_couriers from public, anon, authenticated;
grant select on public.business_couriers to authenticated;

create or replace function public.vimi_courier_update_profile(
  p_category_ids text[],
  p_work_schedule jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_category_ids text[] := coalesce(p_category_ids, '{}'::text[]);
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Kirish talab qilinadi';
  end if;
  if p_work_schedule is null or jsonb_typeof(p_work_schedule) <> 'array' then
    raise exception using errcode = '22023', message = 'Ish vaqti JSON ro’yxat shaklida bo‘lishi kerak';
  end if;

  update public.courier_profiles
     set category_ids = v_category_ids,
         work_schedule = p_work_schedule
   where user_id = v_uid
     and status = 'approved';
  if not found then
    raise exception using errcode = '42501', message = 'Kuryerlik profili tasdiqlanmagan';
  end if;

  return jsonb_build_object(
    'ok', true,
    'category_ids', v_category_ids,
    'work_schedule', p_work_schedule
  );
end;
$$;

create or replace function public.vimi_business_list_couriers(p_business_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_couriers jsonb;
begin
  if v_uid is null or not public.vimi_owns_business(p_business_id) then
    raise exception using errcode = '42501', message = 'Biznes egasi yoki menejeri ruxsati talab qilinadi';
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'courier_id', cp.user_id,
      'full_name', coalesce(p.full_name, ''),
      'phone', coalesce(p.phone, ''),
      'courier_code', cp.courier_code,
      'status', cp.status,
      'is_available', cp.is_available,
      'active_orders', (
        select count(*)
          from public.courier_deliveries cd
         where cd.courier_id = cp.user_id
           and cd.status in ('accepted', 'picked_up', 'on_the_way')
      ),
      'category_ids', coalesce(cp.category_ids, '{}'::text[]),
      'work_schedule', coalesce(cp.work_schedule, '[]'::jsonb),
      'is_assigned', exists (
        select 1 from public.business_couriers bc
         where bc.business_id = p_business_id
           and bc.courier_id = cp.user_id
           and bc.is_active
      )
    ) order by coalesce(p.full_name, '') asc
  ), '[]'::jsonb)
    into v_couriers
    from public.courier_profiles cp
    left join public.profiles p on p.id = cp.user_id
   where cp.status = 'approved';

  return v_couriers;
end;
$$;

create or replace function public.vimi_business_set_courier(
  p_business_id text,
  p_courier_id uuid,
  p_is_assigned boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not public.vimi_owns_business(p_business_id) then
    raise exception using errcode = '42501', message = 'Biznes egasi yoki menejeri ruxsati talab qilinadi';
  end if;
  if p_courier_id is null or p_is_assigned is null then
    raise exception using errcode = '22023', message = 'Kuryer va holat majburiy';
  end if;

  if not exists (
    select 1 from public.courier_profiles cp
     where cp.user_id = p_courier_id and cp.status = 'approved'
  ) then
    raise exception using errcode = 'P0002', message = 'Tasdiqlangan kuryer topilmadi';
  end if;

  if p_is_assigned then
    insert into public.business_couriers (
      business_id, courier_id, is_active, created_by_id
    ) values (
      p_business_id, p_courier_id, true, v_uid
    )
    on conflict (business_id, courier_id) do update
      set is_active = true,
          updated_at = now();
  else
    delete from public.business_couriers
     where business_id = p_business_id
       and courier_id = p_courier_id;
  end if;

  return jsonb_build_object(
    'ok', true,
    'business_id', p_business_id,
    'courier_id', p_courier_id,
    'is_assigned', p_is_assigned
  );
end;
$$;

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

  select count(*) into v_active_count
    from public.courier_deliveries cd
   where cd.courier_id = v_uid
     and cd.status in ('accepted', 'picked_up', 'on_the_way');

  if v_status = 'approved' and v_is_available then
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
         not exists (
           select 1 from public.business_couriers bc
            where bc.business_id = o.business_id
              and bc.is_active
         )
         or exists (
           select 1 from public.business_couriers bc
            where bc.business_id = o.business_id
              and bc.courier_id = v_uid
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
      order by d.delivered_at desc
    ), '[]'::jsonb)
      into v_completed
      from public.courier_deliveries d
     where d.courier_id = v_uid
       and d.status = 'delivered';
  end if;

  return jsonb_build_object(
    'status', v_status,
    'is_available', v_status = 'approved' and v_is_available,
    'category_ids', v_category_ids,
    'work_schedule', v_work_schedule,
    'active_count', v_active_count,
    'busy', v_active_count > 0,
    'available_deliveries', v_available,
    'active_deliveries', v_active,
    'completed_deliveries', v_completed
  );
end;
$$;

create or replace function public.vimi_courier_accept_delivery(p_delivery_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.courier_profiles%rowtype;
  v_delivery public.courier_deliveries%rowtype;
  v_active_count bigint;
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Kirish talab qilinadi';
  end if;
  select cp.* into v_profile
    from public.courier_profiles cp
   where cp.user_id = v_uid
   for update;
  if not found or v_profile.status <> 'approved' or not v_profile.is_available then
    raise exception using errcode = '42501', message = 'Tasdiqlangan va onlayn kuryer bo‘lish talab qilinadi';
  end if;

  select count(*) into v_active_count
    from public.courier_deliveries cd
   where cd.courier_id = v_uid
     and cd.status in ('accepted', 'picked_up', 'on_the_way');
  if v_active_count > 0 then
    raise exception using errcode = '42501', message = 'Aktiv buyurtmani yakunlamasdan yangi buyurtma qabul qilib bo‘lmaydi';
  end if;

  update public.courier_deliveries d
     set courier_id = v_uid,
         status = 'accepted',
         accepted_at = now()
   where d.id = p_delivery_id
     and d.status = 'available'
     and d.courier_id is null
     and exists (
       select 1 from public.orders o
        where o.id = d.order_id
          and o.status = 'preparing'
          and o.delivery_address is not null
          and (
            not exists (
              select 1 from public.business_couriers bc
               where bc.business_id = o.business_id and bc.is_active
            )
            or exists (
              select 1 from public.business_couriers bc
               where bc.business_id = o.business_id
                 and bc.courier_id = v_uid
                 and bc.is_active
            )
          )
     )
  returning d.* into v_delivery;
  if not found then
    raise exception using errcode = '40001', message = 'Buyurtma mavjud emas, boshqa kuryerga biriktirilgan yoki qabul qilindi';
  end if;

  return public.vimi_courier_delivery_payload(v_delivery.id, true);
end;
$$;

revoke all on function public.vimi_courier_update_profile(text[], jsonb) from public, anon, authenticated;
revoke all on function public.vimi_business_list_couriers(text) from public, anon, authenticated;
revoke all on function public.vimi_business_set_courier(text, uuid, boolean) from public, anon, authenticated;
grant execute on function public.vimi_courier_update_profile(text[], jsonb) to authenticated;
grant execute on function public.vimi_business_list_couriers(text) to authenticated;
grant execute on function public.vimi_business_set_courier(text, uuid, boolean) to authenticated;

notify pgrst, 'reload schema';
