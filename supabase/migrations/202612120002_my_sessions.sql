-- Return only this user's devices. Never expose refresh tokens or other auth fields.
create or replace function public.vimis_my_sessions()
returns table (id uuid, user_agent text, last_seen_at timestamptz, "isCurrent" boolean)
language sql stable security definer set search_path = '' as $$
  select s.id, s.user_agent, coalesce(s.refreshed_at, s.updated_at, s.created_at),
         s.id = (auth.jwt()->>'session_id')::uuid
  from auth.sessions s
  where s.user_id = auth.uid()
    and (s.not_after is null or s.not_after > now())
    and exists (
      select 1 from auth.sessions caller
      where caller.id = (auth.jwt()->>'session_id')::uuid and caller.user_id = auth.uid()
        and (caller.not_after is null or caller.not_after > now())
    )
  order by 4 desc, 3 desc;
$$;

-- Limit revocation to a different session of the same authenticated user.
create or replace function public.vimis_revoke_my_session(target_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  caller_id uuid := (auth.jwt()->>'session_id')::uuid;
begin
  if caller_id is null or target_id = caller_id or not exists (
    select 1 from auth.sessions where id = caller_id and user_id = auth.uid()
      and (not_after is null or not_after > now())
  ) then return false; end if;
  delete from auth.sessions where id = target_id and user_id = auth.uid();
  return found;
end;
$$;

revoke all on function public.vimis_my_sessions() from public, anon;
revoke all on function public.vimis_revoke_my_session(uuid) from public, anon;
grant execute on function public.vimis_my_sessions() to authenticated;
grant execute on function public.vimis_revoke_my_session(uuid) to authenticated;
