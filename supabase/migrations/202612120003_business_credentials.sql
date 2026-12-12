-- Prehash new passwords to avoid bcrypt truncation. Verify existing bcrypt hashes unchanged.
do $migration$
declare ns name;
begin
  select n.nspname into strict ns from pg_extension e join pg_namespace n on n.oid=e.extnamespace where e.extname='pgcrypto';
  execute format('create or replace function vimis_private.password_hash(text,text) returns text language sql volatile set search_path='''' as %L',
    format($body$
      select case
        when $2 is null or left($2,7)='sha256:' then
          'sha256:' || %1$I.crypt(encode(sha256(convert_to($1,'UTF8')),'hex'),
            coalesce(substr($2,8),%1$I.gen_salt('bf',10)))
        when octet_length($1)<=72 then %1$I.crypt($1,$2)
      end
    $body$,ns));
end $migration$;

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
  insert into vimis_private.business_sessions values(uid,p_business,sid,now()+interval '8 hours')
    on conflict(user_id,business_id,session_id) do update set expires_at=excluded.expires_at;
  return true;
end $$;
