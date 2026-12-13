import { getUser } from '@/lib/auth/browserSession';
import { requireSupabase } from '@/lib/supabase/supabase';

/**
 * Supabase RPC wrappers for order operations.
 *
 * These functions work only after:
 * 1) the Supabase schema and migration 003 are applied (plus migration
 *    202612080002 for one-time GPS checkout),
 * 2) the user is authenticated through Supabase,
 * 3) the cart/address data already exists in Supabase.
 *
 */
export async function checkoutSupabase({
  cartId,
  addressId,
  paymentMethod = 'cash_on_delivery',
  notes = '',
}) {
  if (!cartId || !addressId) {
    throw new Error('Savat va manzil tanlanishi kerak.');
  }

  const client = requireSupabase();
  const { data: { user }, error: userError } = await getUser(client);
  if (userError || !user) {
    throw new Error('Buyurtma berish uchun Supabase hisobiga kiring.');
  }

  const { data, error } = await client.rpc('vimi_checkout', {
    p_cart_id: String(cartId),
    p_address_id: String(addressId),
    p_payment_method: paymentMethod,
    p_notes: notes,
  });
  if (error) throw new Error(error.message || 'Buyurtma yaratilmadi.');
  if (!data?.ok || !data?.order_id) {
    throw new Error('Buyurtma yaratilgani tasdiqlanmadi.');
  }
  return data;
}

export async function checkoutWithLocationSupabase({
  cartId,
  address,
  latitude,
  longitude,
  notes = '',
}: {
  cartId: string;
  address: string;
  latitude: number;
  longitude: number;
  notes?: string;
}) {
  if (!cartId || !address.trim()) {
    throw new Error('Savat va yetkazib berish manzili majburiy.');
  }
  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error('Joylashuv koordinatasi noto‘g‘ri.');
  }

  const client = requireSupabase();
  const { data: { user }, error: userError } = await getUser(client);
  if (userError || !user) {
    throw new Error('Buyurtma berish uchun Supabase hisobiga kiring.');
  }

  const { data, error } = await client.rpc('vimi_checkout_with_location', {
    p_cart_id: String(cartId),
    p_delivery_address: address.trim(),
    p_latitude: latitude,
    p_longitude: longitude,
    p_notes: notes,
  });
  if (error) throw new Error(error.message || 'Buyurtma yaratilmadi.');
  if (!data?.ok || !data?.order_id) {
    throw new Error('Buyurtma yaratilgani tasdiqlanmadi.');
  }
  return data;
}

export async function updateOrderStatusSupabase({
  orderId,
  status,
  cancellationReason = '',
}) {
  if (!orderId || !status) throw new Error('Buyurtma va yangi holat majburiy.');

  const client = requireSupabase();
  const { data: { user }, error: userError } = await getUser(client);
  if (userError || !user) {
    throw new Error('Buyurtmani boshqarish uchun Supabase hisobiga kiring.');
  }

  const { data, error } = await client.rpc('vimi_update_order_status', {
    p_order_id: String(orderId),
    p_new_status: status,
    p_cancellation_reason: cancellationReason,
  });
  if (error) throw new Error(error.message || 'Buyurtma holatini o‘zgartirib bo‘lmadi.');
  if (!data?.ok) throw new Error('Buyurtma holati o‘zgargani tasdiqlanmadi.');
  return data;
}

export async function updateOrderDeliveryAddressSupabase({ orderId, addressId }) {
  if (!orderId || !addressId) throw new Error('Buyurtma va manzil majburiy.');

  const client = requireSupabase();
  const { data: { user }, error: userError } = await getUser(client);
  if (userError || !user) {
    throw new Error('Buyurtma manzilini o‘zgartirish uchun hisobingizga kiring.');
  }

  const { data, error } = await client.rpc('vimi_buyer_update_order_delivery_address', {
    p_order_id: String(orderId),
    p_address_id: String(addressId),
  });
  if (error) throw new Error(error.message || 'Yetkazib berish manzilini o‘zgartirib bo‘lmadi.');
  if (!data?.ok) throw new Error('Yetkazib berish manzili o‘zgargani tasdiqlanmadi.');
  return data;
}

export async function listBuyerOrders(userId: string) {
  const { data, error } = await requireSupabase().from('orders')
    .select('id,order_number,status,archived_at,total,subtotal,delivery_fee,item_count,business_name,branch_name,delivery_address,payment_method,created_at')
    .eq('user_id', userId).order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function listBusinessOrders({businessId, branchId}: {businessId:string; branchId:string}) {
  let query = requireSupabase().from('orders')
    .select('id,order_number,status,archived_at,buyer_name_snapshot,branch_name,item_count,created_at,total,payment_method,delivery_address')
    .eq('business_id', businessId).order('created_at', { ascending: false });
  if (branchId !== 'all') query = query.eq('branch_id', branchId);
  const {data, error} = await query;
  if (error) throw error;
  return (data || []).map(order => ({...order, created_date: order.created_at}));
}
