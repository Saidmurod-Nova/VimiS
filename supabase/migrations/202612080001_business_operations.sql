create function public.vimis_create_business_with_access(p_name text,
  p_description text,
  p_logo_url text,
  p_category_id text,
  p_store_id text,
  p_phone text,
  p_working_hours text,
  p_geo_area_id text,
  p_country text,
  p_region text,
  p_city text,
  p_district text,
  p_address text,
  p_latitude double precision,
  p_longitude double precision, p_login text, p_password text, p_hours boolean default false, p_open time default '07:00', p_close time default '21:00')
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
  if p_district = p_city and exists(select 1 from public.geo_areas where id=p_geo_area_id and type='city') then p_district := null; end if;
  result := public.vimi_create_business_with_branch(p_name, p_description, p_logo_url, p_category_id, p_store_id, p_phone, p_working_hours, p_geo_area_id, p_country, p_region, p_city, p_district, p_address, p_latitude, p_longitude);
  perform public.vimis_business_access(result->'business'->>'id','save',p_login,p_password);
  update public.businesses set hours_enabled=p_hours, opens_at=p_open, closes_at=p_close where id=result->'business'->>'id';
  return jsonb_set(result,'{business}',result->'business' || jsonb_build_object('hours_enabled',p_hours,'opens_at',p_open,'closes_at',p_close));
end $$;
revoke execute on function public.vimi_create_business_with_branch(text, text, text, text, text, text, text, text, text, text, text, text, text, double precision, double precision) from authenticated;
revoke all on function public.vimis_create_business_with_access(text, text, text, text, text, text, text, text, text, text, text, text, text, double precision, double precision, text, text, boolean, time, time) from public, anon;
grant execute on function public.vimis_create_business_with_access(text, text, text, text, text, text, text, text, text, text, text, text, text, double precision, double precision, text, text, boolean, time, time) to authenticated;

alter table public.businesses
  add column hours_enabled boolean not null default false,
  add column opens_at time not null default '07:00',
  add column closes_at time not null default '21:00',
  add column early_open_date date,
  add constraint business_hours_distinct check (not hours_enabled or opens_at <> closes_at);

create function vimis_private.guard_business_changes() returns trigger language plpgsql as $$
begin
  if not old.is_active and new.is_active and current_setting('vimis.reactivate',true) is distinct from old.id then
    raise exception 'Faollashtirish uchun biznes login va parolini kiriting.';
  end if;
  if new.early_open_date is distinct from old.early_open_date
      and current_setting('vimis.start_early',true) is distinct from old.id then
    raise exception 'Ishni boshqaruv panelidan boshlang.';
  end if;
  return new;
end $$;
create trigger guard_business_changes before update on public.businesses for each row execute function vimis_private.guard_business_changes();

create function public.vimis_set_active(bid text, active boolean, login text, password text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if not vimis_private.manager_of(bid) then raise exception 'Biznesni boshqarish huquqi yo‘q.'; end if;
  if not exists(select 1 from vimis_private.credentials where business_id=bid and user_id=auth.uid()) then
    raise exception 'Avval biznes sozlamalarida shaxsiy login va parol yarating.';
  end if;
  if active then
    if not public.vimis_business_access(bid,'unlock',login,password) then return false; end if;
    perform set_config('vimis.reactivate',bid,true);
  elsif not vimis_private.unlocked(bid) then raise exception 'Avval biznesga kiring.';
  end if;
  update public.businesses set is_active=active where id=bid;
  return true;
end $$;

create function public.vimis_start_today(bid text) returns void language plpgsql security definer set search_path='' as $$
declare local_now timestamp := now() at time zone 'Asia/Tashkent';
begin
  if not public.vimi_owns_business(bid) then raise exception 'Biznesga kiring.'; end if;
  perform set_config('vimis.start_early',bid,true);
  update public.businesses set early_open_date=local_now::date
  where id=bid and is_active and hours_enabled and local_now::time < opens_at
    and (opens_at < closes_at or local_now::time >= closes_at);
  if not found then raise exception 'Hozir ishni erta boshlash mumkin emas.'; end if;
end $$;

create function vimis_private.check_order_time() returns trigger language plpgsql security definer set search_path='' as $$
declare b public.businesses%rowtype; local_now timestamp := clock_timestamp() at time zone 'Asia/Tashkent'; t time := local_now::time;
begin
  select * into strict b from public.businesses where id=new.business_id for share;
  if not b.is_active then raise exception 'Biznes hozir faol emas.'; end if;
  if b.hours_enabled and not (
    case when b.opens_at < b.closes_at then t < b.closes_at and (t >= b.opens_at or b.early_open_date is not distinct from local_now::date)
      else t >= b.opens_at or t < b.closes_at or b.early_open_date is not distinct from local_now::date end
  ) then raise exception 'Hozir ish vaqtimiz emas. Har kuni % dan % gacha ishlaymiz (Toshkent vaqti).',to_char(b.opens_at,'HH24:MI'),to_char(b.closes_at,'HH24:MI'); end if;
  return new;
end $$;
create trigger check_order_time before insert on public.orders for each row execute function vimis_private.check_order_time();

do $$
declare tab text;
begin
  foreach tab in array array['products','branches','branch_inventory','product_categories'] loop
    execute format('create policy visible_business on public.%I as restrictive for select to anon, authenticated using
      (exists(select 1 from public.businesses b where b.id=business_id and b.is_active) or public.vimi_owns_business(business_id))',tab);
  end loop;
end $$;
revoke all on function public.vimis_set_active(text,boolean,text,text),public.vimis_start_today(text) from public,anon;
grant execute on function public.vimis_set_active(text,boolean,text,text),public.vimis_start_today(text) to authenticated;
notify pgrst,'reload schema';

-- Only the authenticated assignee can inspect the result for their own credential.
create function public.vimis_unlock_reason(bid text, login_name text, pass text) returns text
language plpgsql security definer set search_path='' as $$
declare c vimis_private.credentials%rowtype;
begin
  if public.vimis_business_access(bid,'unlock',login_name,pass) then return 'ok'; end if;
  select * into c from vimis_private.credentials where user_id=auth.uid() and business_id=bid;
  if c.retry_after > now() then return '10 daqiqadan keyin qayta urinib ko‘ring.'; end if;
  if c.login is distinct from btrim(login_name) then return 'Shaxsiy biznes logini noto‘g‘ri.'; end if;
  return 'Biznes paroli noto‘g‘ri.';
end $$;
revoke all on function public.vimis_unlock_reason(text,text,text) from public,anon;
grant execute on function public.vimis_unlock_reason(text,text,text) to authenticated;

-- An assigned manager needs to see the business in the account list even after the session expires.
create policy manager_lists_inactive_business on public.businesses for select to authenticated
using (not is_active and vimis_private.manager_of(id));

create function vimis_private.profile_changed() returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform realtime.send('{}'::jsonb,'Profile','account:' || new.id::text,true);
  return null;
end $$;
create trigger profile_preferences_changed after update of phone,selected_location on public.profiles
for each row execute function vimis_private.profile_changed();
