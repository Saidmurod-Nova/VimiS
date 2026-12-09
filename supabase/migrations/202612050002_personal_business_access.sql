create schema if not exists vimis_private;
revoke all on schema vimis_private from public, anon, authenticated;

create table vimis_private.credentials (
  user_id uuid references auth.users on delete cascade,
  business_id text references public.businesses on delete cascade,
  login text not null, hash text not null,
  failures integer not null default 0, retry_after timestamptz,
  primary key (user_id, business_id)
);
create table vimis_private.business_sessions (
  user_id uuid not null, business_id text not null, session_id uuid not null,
  expires_at timestamptz not null,
  primary key (user_id,business_id,session_id),
  foreign key (user_id,business_id) references vimis_private.credentials on delete cascade
);
-- pgcrypto may have been installed into either public or extensions.
do $$
declare ns name;
begin
  select n.nspname into strict ns from pg_extension e join pg_namespace n on n.oid=e.extnamespace where e.extname='pgcrypto';
  execute format('create function vimis_private.password_hash(text,text) returns text language sql volatile set search_path='''' as %L',
    format('select %1$I.crypt($1,coalesce($2,%1$I.gen_salt(''bf'',10)))',ns));
end $$;

create function vimis_private.manager_of(bid text) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.businesses where id=bid and created_by_id=auth.uid()::text)
      or exists(select 1 from public.business_members where business_id=bid and user_id=auth.uid() and role='manager')
$$;
create function vimis_private.assigned(bid text) returns boolean language sql stable security definer set search_path='' as $$
  select vimis_private.manager_of(bid) or exists(
    select 1 from public.business_couriers bc join public.courier_profiles cp on cp.user_id=bc.courier_id
    where bc.business_id=bid and bc.courier_id=auth.uid() and bc.is_active and bc.status='accepted' and cp.status='approved')
$$;
create function vimis_private.unlocked(bid text) returns boolean language sql stable security definer set search_path='' as $$
  select not exists(select 1 from vimis_private.credentials where user_id=auth.uid() and business_id=bid)
      or exists(select 1 from vimis_private.business_sessions where user_id=auth.uid() and business_id=bid
        and session_id=(auth.jwt()->>'session_id')::uuid and expires_at>now())
$$;
create or replace function public.vimi_owns_business(target_business_id text) returns boolean
language sql stable security definer set search_path='' as $$
  select vimis_private.manager_of(target_business_id) and vimis_private.unlocked(target_business_id)
$$;
create function public.vimis_my_access() returns table(business_id text,business_name text,configured boolean,unlocked boolean)
language sql stable security definer set search_path='' as $$
  select b.id,b.name,c.user_id is not null,vimis_private.unlocked(b.id) from public.businesses b
  left join vimis_private.credentials c on c.business_id=b.id and c.user_id=auth.uid()
  where vimis_private.assigned(b.id) order by b.name,b.id
$$;

create function public.vimis_business_access(p_business text,p_action text,p_login text default null,p_password text default null,p_source text default null)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  sid uuid := (auth.jwt()->>'session_id')::uuid;
  cred vimis_private.credentials%rowtype;
  new_login text;
  new_hash text;
begin
  if uid is null or sid is null or not vimis_private.assigned(p_business) then
    raise exception using errcode='42501',message='Bu biznes sizga biriktirilmagan.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
  select * into cred from vimis_private.credentials where user_id=uid and business_id=p_business for update;
  if p_action='unlock' then
    if cred.user_id is null or cred.retry_after>now() then return false; end if;
    if p_password is null or octet_length(p_password)>72 or cred.login is distinct from btrim(p_login)
        or vimis_private.password_hash(p_password,cred.hash) is distinct from cred.hash then
      update vimis_private.credentials set failures=(failures+1)%5,
        retry_after=case when failures>=4 then now()+interval '10 minutes' end
        where user_id=uid and business_id=p_business;
      return false;
    end if;
    update vimis_private.credentials set failures=0,retry_after=null where user_id=uid and business_id=p_business;
  elsif p_action='lock' then
    delete from vimis_private.business_sessions where user_id=uid and business_id=p_business and session_id=sid;
    return true;
  elsif p_action in ('save','copy') then
    if not vimis_private.unlocked(p_business) then raise exception 'Avval biznesga kiring.'; end if;
    if p_action='copy' then
      if p_source=p_business or not vimis_private.assigned(p_source) or not vimis_private.unlocked(p_source) then
        raise exception 'Avval manba biznesga kiring.';
      end if;
      select login,hash into new_login,new_hash from vimis_private.credentials where business_id=p_source and user_id=uid;
      if new_hash is null then raise exception 'Manba biznesda parol o‘rnatilmagan.'; end if;
    else
      new_login:=btrim(p_login);
      if new_login is null or length(new_login) not between 3 and 80 or p_password is null or length(p_password)<10 or octet_length(p_password)>72 then
        raise exception 'Login 3–80 belgi, parol kamida 10 belgi va ko‘pi bilan 72 bayt bo‘lishi kerak.';
      end if;
      new_hash:=vimis_private.password_hash(p_password,null);
    end if;
    insert into vimis_private.credentials(user_id,business_id,login,hash) values(uid,p_business,new_login,new_hash)
      on conflict(user_id,business_id) do update set login=excluded.login,hash=excluded.hash,failures=0,retry_after=null;
    delete from vimis_private.business_sessions where user_id=uid and business_id=p_business;
  else raise exception 'Noma’lum amal.';
  end if;
  insert into vimis_private.business_sessions values(uid,p_business,sid,now()+interval '8 hours')
    on conflict(user_id,business_id,session_id) do update set expires_at=excluded.expires_at;
  return true;
end $$;

-- The original courier RPCs keep their eligibility and order transition rules.
alter function public.vimi_courier_get_state() set schema vimis_private;
alter function public.vimi_courier_accept_delivery(uuid) set schema vimis_private;
alter function public.vimi_courier_update_delivery(uuid,text) set schema vimis_private;
create function vimis_private.delivery_unlocked(did uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.courier_deliveries d join public.orders o on o.id=d.order_id
    where d.id=did and vimis_private.unlocked(o.business_id))
$$;
create function public.vimi_courier_get_state() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; k text;
begin
  result:=vimis_private.vimi_courier_get_state();
  foreach k in array array['available_deliveries','active_deliveries','completed_deliveries'] loop
    result:=jsonb_set(result,array[k],coalesce((select jsonb_agg(row_data order by ordinal)
      from jsonb_array_elements(result->k) with ordinality as items(row_data,ordinal)
      where vimis_private.delivery_unlocked((row_data->>'id')::uuid)), '[]'::jsonb));
  end loop;
  return result;
end $$;
create function public.vimi_courier_accept_delivery(p_delivery_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not vimis_private.delivery_unlocked(p_delivery_id) then raise exception 'Biznesga kiring.'; end if;
  return vimis_private.vimi_courier_accept_delivery(p_delivery_id);
end $$;
create function public.vimi_courier_update_delivery(p_delivery_id uuid,p_new_status text) returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not vimis_private.delivery_unlocked(p_delivery_id) then raise exception 'Biznesga kiring.'; end if;
  return vimis_private.vimi_courier_update_delivery(p_delivery_id,p_new_status);
end $$;
revoke all on function public.vimis_my_access(),public.vimis_business_access(text,text,text,text,text),
  public.vimi_courier_get_state(),public.vimi_courier_accept_delivery(uuid),public.vimi_courier_update_delivery(uuid,text) from public,anon;
grant execute on function public.vimis_my_access(),public.vimis_business_access(text,text,text,text,text),
  public.vimi_courier_get_state(),public.vimi_courier_accept_delivery(uuid),public.vimi_courier_update_delivery(uuid,text) to authenticated;

-- The detail builder is an implementation function for the authorized RPCs.
revoke execute on function public.vimi_courier_delivery_payload(uuid,boolean) from public, anon, authenticated;
create policy vimis_delivery_session on public.courier_deliveries as restrictive for select to authenticated
using (vimis_private.delivery_unlocked(id));
create policy vimis_delivery_event_session on public.courier_delivery_events as restrictive for select to authenticated
using (vimis_private.delivery_unlocked(delivery_id));
create trigger business_session_changed after insert or update or delete on vimis_private.business_sessions
for each row execute function public.vimis_notify_account('Access');
