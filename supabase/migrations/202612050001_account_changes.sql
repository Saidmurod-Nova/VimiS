-- Broadcast only an invalidation tag. Clients read the rows through their usual RLS policies.
create policy vimis_own_account_events on realtime.messages for select to authenticated
using (extension = 'broadcast' and realtime.topic() = 'account:' || (select auth.uid())::text);

create function public.vimis_notify_account() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  row_data jsonb;
  recipient text;
begin
  for row_data in select distinct value from jsonb_array_elements(
    jsonb_build_array(to_jsonb(old), to_jsonb(new))) where value <> 'null'::jsonb
  loop
    if tg_table_name = 'cart_items' then
      select c.user_id into recipient from public.carts c where c.id = row_data->>'cart_id';
    elsif tg_table_name='notifications' then
      recipient:=row_data->>'recipient_id';
    else
      recipient := row_data->>'user_id';
    end if;
    if recipient is not null then
      perform realtime.send('{}'::jsonb, tg_argv[0], 'account:' || recipient, true);
    end if;
  end loop;
  return null;
end $$;
revoke all on function public.vimis_notify_account() from public;
create trigger cart_changes after insert or update or delete on public.carts
for each row execute function public.vimis_notify_account('Cart');
create trigger cart_item_changes after insert or update or delete on public.cart_items
for each row execute function public.vimis_notify_account('Cart');
create trigger saved_changes after insert or update or delete on public.saved_stores
for each row execute function public.vimis_notify_account('Stores');
create trigger favorite_changes after insert or update or delete on public.favorite_stores
for each row execute function public.vimis_notify_account('Stores');
create trigger address_changes after insert or update or delete on public.addresses
for each row execute function public.vimis_notify_account('Addresses');
create trigger membership_changes after insert or update or delete on public.business_members
for each row execute function public.vimis_notify_account('Businesses');

create trigger branch_catalog_changes after insert or update or delete on public.branches
for each statement execute function public.notify_marketplace_change();
create trigger inventory_catalog_changes after insert or update or delete on public.branch_inventory
for each statement execute function public.notify_marketplace_change();

create function public.vimis_order_changed() returns trigger language plpgsql security definer set search_path='' as $$
declare recipient text; order_row public.orders%rowtype;
begin
  if tg_table_name='orders' then
    if tg_op='DELETE' then order_row:=old; else order_row:=new; end if;
  else
    select * into order_row from public.orders where id=coalesce(new.order_id,old.order_id);
  end if;
  for recipient in
    select order_row.user_id union
    select created_by_id from public.businesses where id=order_row.business_id union
    select user_id::text from public.business_members where business_id=order_row.business_id
  loop
    if recipient is not null then perform realtime.send('{}'::jsonb,'Orders','account:'||recipient,true); end if;
  end loop;
  return null;
end $$;
revoke all on function public.vimis_order_changed() from public;
create trigger order_accounts after insert or update or delete on public.orders
for each row execute function public.vimis_order_changed();
create trigger item_accounts after insert or update or delete on public.order_items
for each row execute function public.vimis_order_changed();

create trigger courier_account_changed after insert or update or delete on public.courier_profiles
for each row execute function public.vimis_notify_account('Courier');

create trigger category_catalog_changes after insert or update or delete on public.product_categories
for each statement execute function public.notify_marketplace_change();

create policy vimis_admin_events on realtime.messages for select to authenticated
using (extension='broadcast' and realtime.topic()='vimis-admin' and public.vimi_is_admin());

create function public.vimis_admin_table_changed() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  perform realtime.send(jsonb_build_object('table',tg_table_name),'changed','vimis-admin',true);
  return null;
end $$;
revoke all on function public.vimis_admin_table_changed() from public;
do $$
declare relation text;
begin
  foreach relation in array array['geo_areas','categories','businesses','branches','product_categories','products','branch_inventory','addresses','carts','cart_items','orders','order_items','favorite_stores','saved_stores','notifications','business_members','courier_profiles','courier_deliveries','courier_delivery_events','profiles'] loop
    execute format('create trigger admin_table_change after insert or update or delete on public.%I for each statement execute function public.vimis_admin_table_changed()',relation);
  end loop;
end $$;

create trigger notification_account after insert or update or delete on public.notifications
for each row execute function public.vimis_notify_account('Notifications');
create function public.vimis_assignment_changed() returns trigger language plpgsql security definer set search_path='' as $$
declare recipient text;
begin
  for recipient in
    select old.courier_id::text union select new.courier_id::text union
    select b.created_by_id from public.businesses b where b.id in(old.business_id,new.business_id) union
    select bm.user_id::text from public.business_members bm where bm.business_id in(old.business_id,new.business_id)
  loop
    if recipient is not null then perform realtime.send('{}'::jsonb,'CourierAssignments','account:'||recipient,true); end if;
  end loop;
  return null;
end $$;
revoke all on function public.vimis_assignment_changed() from public;
create trigger courier_assignment_changed after insert or update or delete on public.business_couriers
for each row execute function public.vimis_assignment_changed();
