-- Replace direct business-courier assignment with pending invitation consent.
-- Add the order "delivering" phase controlled by the assigned courier.

do $$
begin
  if to_regclass('public.business_couriers') is null
     or to_regclass('public.courier_profiles') is null
     or to_regclass('public.orders') is null then
    raise exception 'Courier invite prerequisites are missing';
  end if;
end
$$;

alter table public.business_couriers
  add column if not exists status text not null default 'pending'
    check (status in ('pending', 'accepted', 'rejected')),
  add column if not exists responded_at timestamptz;

alter table public.orders
  add column if not exists delivering_at timestamptz;

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check
  check (status in ('pending','accepted','preparing','delivering','completed','cancelled'));

create or replace function public.vimi_business_send_courier_invite(
  p_business_id text,
  p_courier_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_invite public.business_couriers%rowtype;
begin
  if v_uid is null or not public.vimi_owns_business(p_business_id) then
    raise exception using errcode = '42501', message = 'Biznes egasi yoki menejeri ruxsati talab qilinadi';
  end if;
  if p_courier_id is null then
    raise exception using errcode = '22023', message = 'Kuryer tanlanmagan';
  end if;
  if not exists (
    select 1 from public.courier_profiles cp
     where cp.user_id = p_courier_id and cp.status = 'approved'
  ) then
    raise exception using errcode = 'P0002', message = 'Tasdiqlangan kuryer topilmadi';
  end if;

  insert into public.business_couriers (
    business_id, courier_id, is_active, status, responded_at, created_by_id
  ) values (
    p_business_id, p_courier_id, false, 'pending', null, v_uid
  )
  on conflict (business_id, courier_id) do update
    set is_active = false,
        status = 'pending',
        responded_at = null,
        updated_at = now()
  returning * into v_invite;

  return jsonb_build_object(
    'ok', true,
    'business_id', v_invite.business_id,
    'courier_id', v_invite.courier_id,
    'status', v_invite.status
  );
end;
$$;

create or replace function public.vimi_courier_reply_to_business_invite(
  p_business_id text,
  p_response text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_invite public.business_couriers%rowtype;
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Kirish talab qilinadi';
  end if;
  if p_business_id is null or p_response not in ('accepted', 'rejected') then
    raise exception using errcode = '22023', message = 'Biznes yoki javob holati noto‘g‘ri';
  end if;

  update public.business_couriers bc
     set status = p_response,
         is_active = p_response = 'accepted',
         responded_at = now(),
         updated_at = now()
   where bc.business_id = p_business_id
     and bc.courier_id = v_uid
     and bc.status = 'pending'
  returning * into v_invite;
  if not found then
    raise exception using errcode = 'P0002', message = 'Kutilayotgan biznes taklifi topilmadi';
  end if;

  return jsonb_build_object(
    'ok', true,
    'business_id', v_invite.business_id,
    'status', v_invite.status
  );
end;
$$;

create or replace function public.vimi_courier_list_business_invites()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Kirish talab qilinadi';
  end if;

  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'business_id', bc.business_id,
        'business_name', b.name,
        'status', bc.status,
        'created_at', bc.created_at,
        'responded_at', bc.responded_at
      ) order by bc.created_at desc
    )
    from public.business_couriers bc
    join public.businesses b on b.id = bc.business_id
    where bc.courier_id = v_uid
      and bc.status = 'pending'
  ), '[]'::jsonb);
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
      'invite_status', bc.status,
      'is_assigned', coalesce(bc.is_active and bc.status = 'accepted', false)
    ) order by coalesce(p.full_name, '') asc
  ), '[]'::jsonb)
    into v_couriers
    from public.courier_profiles cp
    left join public.profiles p on p.id = cp.user_id
    left join public.business_couriers bc
      on bc.courier_id = cp.user_id
     and bc.business_id = p_business_id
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
begin
  if not p_is_assigned then
    raise exception using errcode = '22023', message = 'Kuryerni jamoadan chiqarish faqat ruxsatdan so‘ng qo‘llab-quvvatlanadi';
  end if;
  return public.vimi_business_send_courier_invite(p_business_id, p_courier_id);
end;
$$;

revoke all on function public.vimi_business_set_courier(text, uuid, boolean) from public, anon, authenticated;
grant execute on function public.vimi_business_set_courier(text, uuid, boolean) to authenticated;

create or replace function public.vimi_courier_set_availability(p_is_available boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.courier_profiles%rowtype;
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Kirish talab qilinadi';
  end if;
  if p_is_available is null then
    raise exception using errcode = '22023', message = 'Onlayn holat belgilanmagan';
  end if;

  select * into v_profile
    from public.courier_profiles
   where user_id = v_uid
     and status = 'approved';
  if not found then
    raise exception using errcode = '42501', message = 'Kuryerlik rejimi administrator tomonidan tasdiqlanishi kerak';
  end if;
  if p_is_available
     and (
       cardinality(coalesce(v_profile.category_ids, '{}'::text[])) = 0
       or not exists (
         select 1
           from jsonb_array_elements(coalesce(v_profile.work_schedule, '[]'::jsonb)) as schedule_item
          where coalesce((schedule_item.value->>'enabled')::boolean, false)
       )
     ) then
    raise exception using errcode = '22023', message = 'Avval kategoriya va ish vaqtini sozlang';
  end if;

  update public.courier_profiles
     set is_available = p_is_available
   where user_id = v_uid
     and status = 'approved';

  return jsonb_build_object('ok', true, 'is_available', p_is_available);
end;
$$;

revoke all on function public.vimi_courier_set_availability(boolean) from public, anon, authenticated;
grant execute on function public.vimi_courier_set_availability(boolean) to authenticated;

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
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Kirish talab qilinadi';
  end if;
  if p_work_schedule is null or jsonb_typeof(p_work_schedule) <> 'array' then
    raise exception using errcode = '22023', message = 'Ish vaqti JSON ro’yxat shaklida bo‘lishi kerak';
  end if;
  if cardinality(coalesce(p_category_ids, '{}'::text[])) = 0 then
    raise exception using errcode = '22023', message = 'Kamida bitta toifa tanlang';
  end if;
  if not exists (
    select 1
      from jsonb_array_elements(p_work_schedule) as schedule_item
     where coalesce((schedule_item.value->>'enabled')::boolean, false)
  ) then
    raise exception using errcode = '22023', message = 'Kamida bitta ish kuni tanlang';
  end if;
  update public.courier_profiles
     set category_ids = coalesce(p_category_ids, '{}'::text[]),
         work_schedule = p_work_schedule
   where user_id = v_uid and status = 'approved';
  if not found then
    raise exception using errcode = '42501', message = 'Kuryerlik profili tasdiqlanmagan';
  end if;
  return jsonb_build_object('ok', true);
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
    'profile_configured', v_profile_configured,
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
  if cardinality(coalesce(v_profile.category_ids, '{}'::text[])) = 0
     or not exists (
       select 1
         from jsonb_array_elements(coalesce(v_profile.work_schedule, '[]'::jsonb)) as schedule_item
        where coalesce((schedule_item.value->>'enabled')::boolean, false)
     ) then
    raise exception using errcode = '22023', message = 'Avval kategoriya va ish vaqtini sozlang';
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
            cardinality(v_profile.category_ids) = 0
            or exists (
              select 1
                from public.order_items oi
                join public.products pr on pr.id = oi.product_id
               where oi.order_id = o.id
                 and pr.category_id = any(v_profile.category_ids)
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
          )
     )
  returning d.* into v_delivery;
  if not found then
    raise exception using errcode = '40001', message = 'Buyurtma mavjud emas yoki kuryerga tegishli emas';
  end if;
  return public.vimi_courier_delivery_payload(v_delivery.id, true);
end;
$$;

create or replace function public.vimi_courier_update_delivery(
  p_delivery_id uuid,
  p_new_status text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_delivery public.courier_deliveries%rowtype;
  v_expected_status text;
  v_now timestamptz := now();
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Kirish talab qilinadi';
  end if;
  select d.* into v_delivery
    from public.courier_deliveries d
   where d.id = p_delivery_id and d.courier_id = v_uid
   for update;
  if not found then
    raise exception using errcode = '42501', message = 'Bu buyurtma sizga biriktirilmagan';
  end if;

  v_expected_status := case v_delivery.status
    when 'accepted' then 'picked_up'
    when 'picked_up' then 'on_the_way'
    when 'on_the_way' then 'delivered'
    else null
  end;
  if v_expected_status is null or p_new_status is distinct from v_expected_status then
    raise exception using errcode = '22023', message = 'Buyurtma holatlari ketma-ketligi noto‘g‘ri';
  end if;

  update public.courier_deliveries
     set status = p_new_status,
         picked_up_at = case when p_new_status = 'picked_up' then v_now else picked_up_at end,
         on_the_way_at = case when p_new_status = 'on_the_way' then v_now else on_the_way_at end,
         delivered_at = case when p_new_status = 'delivered' then v_now else delivered_at end
   where id = v_delivery.id
  returning * into v_delivery;

  if p_new_status = 'on_the_way' then
    update public.orders
       set status = 'delivering',
           delivering_at = v_now
     where id = v_delivery.order_id
       and status = 'preparing';
  elsif p_new_status = 'delivered' then
    update public.orders
       set status = 'completed',
           completed_at = v_now
     where id = v_delivery.order_id
       and status = 'delivering';
    if not found then
      raise exception using errcode = '40001', message = 'Buyurtma yetkazilayotgan holatda emas';
    end if;
  end if;

  return public.vimi_courier_delivery_payload(v_delivery.id, true);
end;
$$;

create or replace function public.vimi_update_order_status(
  p_order_id text,
  p_new_status text,
  p_cancellation_reason text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid text := auth.uid()::text;
  v_order public.orders%rowtype;
  v_item record;
  v_now timestamptz := now();
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Login talab qilinadi';
  end if;
  if p_new_status not in ('accepted','preparing','completed','cancelled') then
    raise exception using errcode = '22023', message = 'Buyurtma holatini bu amal bilan o‘zgartirib bo‘lmaydi';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'Buyurtma topilmadi';
  end if;

  if public.vimi_owns_business(v_order.business_id) then
    if not (
      (v_order.status = 'pending' and p_new_status in ('accepted','cancelled')) or
      (v_order.status = 'accepted' and p_new_status in ('preparing','cancelled'))
    ) then
      raise exception using errcode = '22023', message = 'Kuryer yetkazishini boshlamasdan buyurtmani yakunlab yoki bosqichni o‘zgartirib bo‘lmaydi';
    end if;
  elsif v_order.user_id = v_uid then
    if not (v_order.status = 'pending' and p_new_status = 'cancelled') then
      raise exception using errcode = '42501', message = 'Xaridor faqat kutilayotgan buyurtmani bekor qilishi mumkin';
    end if;
  else
    raise exception using errcode = '42501', message = 'Bu buyurtmani boshqarishga ruxsat yo‘q';
  end if;

  if p_new_status = 'cancelled' then
    for v_item in select product_id, quantity from public.order_items where order_id = v_order.id and product_id is not null
    loop
      update public.branch_inventory
         set stock = stock + v_item.quantity
       where branch_id = v_order.branch_id and product_id = v_item.product_id;
    end loop;
  end if;

  update public.orders set
    status = p_new_status,
    cancellation_reason = case when p_new_status = 'cancelled' then coalesce(p_cancellation_reason, '') else cancellation_reason end,
    accepted_at = case when p_new_status = 'accepted' then v_now else accepted_at end,
    preparing_at = case when p_new_status = 'preparing' then v_now else preparing_at end,
    cancelled_at = case when p_new_status = 'cancelled' then v_now else cancelled_at end
  where id = v_order.id;

  return jsonb_build_object('ok', true, 'order_id', v_order.id, 'status', p_new_status);
end;
$$;

revoke all on function public.vimi_update_order_status(text, text, text) from public, anon, authenticated;
grant execute on function public.vimi_update_order_status(text, text, text) to authenticated;

revoke all on function public.vimi_business_send_courier_invite(text, uuid) from public, anon, authenticated;
revoke all on function public.vimi_courier_reply_to_business_invite(text, text) from public, anon, authenticated;
revoke all on function public.vimi_courier_list_business_invites() from public, anon, authenticated;
revoke all on function public.vimi_business_list_couriers(text) from public, anon, authenticated;
grant execute on function public.vimi_business_send_courier_invite(text, uuid) to authenticated;
grant execute on function public.vimi_courier_reply_to_business_invite(text, text) to authenticated;
grant execute on function public.vimi_courier_list_business_invites() to authenticated;
grant execute on function public.vimi_business_list_couriers(text) to authenticated;

notify pgrst, 'reload schema';
