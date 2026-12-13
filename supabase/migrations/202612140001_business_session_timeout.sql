create or replace function public.vimis_business_access(p_business text,p_action text,p_login text default null,p_password text default null,p_source text default null)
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
    if p_password is null or cred.login is distinct from btrim(p_login)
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
      if new_login is null or new_login='' or p_password is null or p_password='' then
        raise exception 'Login va parolni kiriting.';
      end if;
      new_hash:=vimis_private.password_hash(p_password,null);
    end if;
    insert into vimis_private.credentials(user_id,business_id,login,hash) values(uid,p_business,new_login,new_hash)
      on conflict(user_id,business_id) do update set login=excluded.login,hash=excluded.hash,failures=0,retry_after=null;
    delete from vimis_private.business_sessions where user_id=uid and business_id=p_business;
  else raise exception 'Noma’lum amal.';
  end if;
  insert into vimis_private.business_sessions values(uid,p_business,sid,now()+interval '30 minutes')
    on conflict(user_id,business_id,session_id) do update set expires_at=excluded.expires_at;
  return true;
end $$;

-- Preserve the original sign-in time of sessions issued with the former 8-hour TTL.
update vimis_private.business_sessions
set expires_at = expires_at - interval '7 hours 30 minutes'
where expires_at > now();

-- A changed table return type requires recreating the RPC.
drop function public.vimis_my_access();
create function public.vimis_my_access()
returns table(business_id text, business_name text, configured boolean, unlocked boolean, remaining_ms bigint)
language sql stable security definer set search_path='' as $$
  select b.id, b.name, c.user_id is not null, vimis_private.unlocked(b.id),
    greatest(0, floor(extract(epoch from (s.expires_at - now())) * 1000)::bigint)
  from public.businesses b
  left join vimis_private.credentials c on c.business_id=b.id and c.user_id=auth.uid()
  left join vimis_private.business_sessions s on s.business_id=b.id and s.user_id=auth.uid()
    and s.session_id=(auth.jwt()->>'session_id')::uuid
  where vimis_private.assigned(b.id) order by b.name,b.id
$$;
revoke all on function public.vimis_my_access() from public, anon;
grant execute on function public.vimis_my_access() to authenticated;
