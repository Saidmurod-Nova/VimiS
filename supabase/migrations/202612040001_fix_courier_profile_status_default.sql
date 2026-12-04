-- Courier applications insert only user_id and rely on this default.
alter table public.courier_profiles
  alter column status set default 'pending';
