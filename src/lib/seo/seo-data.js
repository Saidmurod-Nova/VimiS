import { createClient } from '@supabase/supabase-js';
import { isIndexableDescription } from '@/lib/seo/seo';

const PAGE_SIZE = 500;

function createPublicSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || url.includes('YOUR_PROJECT_REF') || key.startsWith('YOUR_')) {
    return null;
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

function throwLookupError(label, error) {
  if (error) {
    throw new Error(`${label}: ${error.message}`);
  }
}

export async function getPublicStoreSeoData(storeId) {
  const client = createPublicSupabaseClient();
  if (!client || !storeId) return null;

  const { data, error } = await client
    .from('businesses')
    .select('id,name,description,logo_url,store_id,category_name,is_active,updated_at')
    .eq('store_id', String(storeId).trim().toUpperCase())
    .eq('is_active', true)
    .maybeSingle();
  throwLookupError('Public store SEO lookup failed', error);
  return data || null;
}

export async function getPublicProductSeoData(productId) {
  const client = createPublicSupabaseClient();
  if (!client || !productId) return null;

  const { data: product, error: productError } = await client
    .from('products')
    .select('id,business_id,name,description,image_url,category_name,is_active,updated_at,businesses!inner(id,name,store_id,is_active)')
    .eq('id', String(productId))
    .eq('is_active', true)
    .eq('businesses.is_active', true)
    .maybeSingle();
  throwLookupError('Public product SEO lookup failed', productError);
  if (!product) return null;
  const business = Array.isArray(product.businesses)
    ? product.businesses[0]
    : product.businesses;
  if (!business) return null;
  return {
    id: product.id,
    business_id: product.business_id,
    name: product.name,
    description: product.description,
    image_url: product.image_url,
    category_name: product.category_name,
    is_active: product.is_active,
    updated_at: product.updated_at,
    business,
  };
}

async function loadAllRows(queryFactory, label) {
  const rows = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await queryFactory().range(offset, offset + PAGE_SIZE - 1);
    throwLookupError(label, error);
    rows.push(...(data || []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

export async function getIndexablePublicListings() {
  const client = createPublicSupabaseClient();
  if (!client) return { stores: [], products: [] };

  const [stores, products] = await Promise.all([
    loadAllRows(
      () => client
        .from('businesses')
        .select('store_id,description,updated_at')
        .eq('is_active', true)
        .order('store_id'),
      'Public store sitemap lookup failed',
    ),
    loadAllRows(
      () => client
        .from('products')
        .select('id,description,updated_at,businesses!inner(is_active)')
        .eq('is_active', true)
        .eq('businesses.is_active', true)
        .order('id'),
      'Public product sitemap lookup failed',
    ),
  ]);

  return {
    stores: stores.filter((store) =>
      store.store_id && isIndexableDescription(store.description),
    ),
    products: products.filter((product) =>
      product.id && isIndexableDescription(product.description),
    ),
  };
}
