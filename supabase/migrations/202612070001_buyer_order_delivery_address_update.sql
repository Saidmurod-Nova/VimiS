create or replace function public.vimi_buyer_update_order_delivery_address(
  p_order_id text,
  p_address_id text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid text := auth.uid()::text;
  v_order public.orders%rowtype;
  v_address public.addresses%rowtype;
  v_delivery public.courier_deliveries%rowtype;
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Kirish talab qilinadi';
  end if;

  select * into v_order
    from public.orders
   where id = p_order_id
     and user_id = v_uid
   for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'Buyurtma topilmadi';
  end if;

  if v_order.status not in ('pending', 'accepted', 'preparing') then
    raise exception using errcode = '22023', message = 'Yetkazib berish boshlanganidan keyin manzilni o‘zgartirib bo‘lmaydi';
  end if;

  select * into v_address
    from public.addresses
   where id = p_address_id
     and user_id = v_uid;
  if not found or nullif(btrim(v_address.address), '') is null then
    raise exception using errcode = '22023', message = 'O‘zingizga tegishli saqlangan manzilni tanlang';
  end if;

  if v_order.status = 'preparing' then
    select * into v_delivery
      from public.courier_deliveries
     where order_id = v_order.id
     for update;
    if found and (v_delivery.status <> 'available' or v_delivery.courier_id is not null) then
      raise exception using errcode = '22023', message = 'Kuryer buyurtmani qabul qilganidan keyin manzilni o‘zgartirib bo‘lmaydi';
    end if;
  end if;

  update public.orders
     set delivery_address = v_address.address,
         delivery_latitude = v_address.latitude,
         delivery_longitude = v_address.longitude
   where id = v_order.id;

  return jsonb_build_object('ok', true, 'order_id', v_order.id);
end;
$$;

revoke all on function public.vimi_buyer_update_order_delivery_address(text, text) from public, anon, authenticated;
grant execute on function public.vimi_buyer_update_order_delivery_address(text, text) to authenticated;
