-- Use a temporary address row to reuse the existing atomic checkout RPC.
-- The order snapshots its delivery address before this row is deleted.
create or replace function public.vimi_checkout_with_location(
  p_cart_id text,
  p_delivery_address text,
  p_latitude double precision,
  p_longitude double precision,
  p_notes text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid text := auth.uid()::text;
  v_address_id text;
  v_result jsonb;
  v_address text := btrim(coalesce(p_delivery_address, ''));
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Login talab qilinadi';
  end if;
  if p_cart_id is null or v_address = '' or length(v_address) > 500 then
    raise exception using errcode = '22023', message = 'Savat va manzil majburiy';
  end if;
  if p_latitude is null or p_latitude < -90 or p_latitude > 90
     or p_longitude is null or p_longitude < -180 or p_longitude > 180 then
    raise exception using errcode = '22023', message = 'Joylashuv koordinatasi noto‘g‘ri';
  end if;

  insert into public.addresses (
    user_id, title, address, latitude, longitude, is_default, created_by_id
  ) values (
    v_uid, 'Vaqtinchalik checkout', v_address, p_latitude, p_longitude, false, v_uid
  ) returning id into v_address_id;

  v_result := public.vimi_checkout(
    p_cart_id,
    v_address_id,
    'cash_on_delivery',
    coalesce(p_notes, '')
  );

  delete from public.addresses
   where id = v_address_id and user_id = v_uid;

  return v_result;
end;
$$;

revoke all on function public.vimi_checkout_with_location(text, text, double precision, double precision, text)
  from public, anon;
grant execute on function public.vimi_checkout_with_location(text, text, double precision, double precision, text)
  to authenticated;
