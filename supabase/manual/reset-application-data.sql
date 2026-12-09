-- Manual only. Save a backup first. Includes categories and geographic reference data.
-- Also removes Auth users. Empty Storage via its dashboard first if users own files.
begin;
do $$
declare tables_to_clear text;
begin
  select string_agg(format('%I.%I', n.nspname, c.relname), ', ')
  into tables_to_clear from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname in ('public','vimis_private') and c.relkind in ('r','p')
    and not c.relispartition
    and not exists (select 1 from pg_depend d where d.classid='pg_class'::regclass
      and d.objid=c.oid and d.deptype='e');
  if tables_to_clear is not null then
    execute 'truncate table ' || tables_to_clear || ' restart identity restrict';
  end if;
end $$;
delete from auth.users;
commit;
