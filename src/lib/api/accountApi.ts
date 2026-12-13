import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { getCourierState } from '@/lib/supabase/supabaseCourier';
import { listBusinessAccess } from '@/lib/business/businessAccess';
import { getCart } from '@/lib/supabase/supabaseCart';
import { listBuyerOrders, listBusinessOrders } from '@/lib/supabase/supabaseOrders';
import { getBuyerOrder, getSellerOrder, listAddresses } from "@/lib/supabase/supabaseRelations";
import { listBuyerStores, listMyBusinesses } from '@/lib/supabase/supabaseCatalog';
import { getAuthErrorMessage } from '@/lib/supabase/supabase';

export const accountApi = createApi({
  reducerPath: 'accountApi',
  baseQuery: fakeBaseQuery<{ message: string }>(),
  tagTypes: ['Cart', 'Businesses', 'Stores', 'Addresses', 'Access', 'Orders', 'Courier'],
  keepUnusedDataFor: 0,
  endpoints: build => ({
    buyerOrders: build.query<Awaited<ReturnType<typeof listBuyerOrders>>, string>({
      async queryFn(arg) {
        try { return { data: await listBuyerOrders(arg) }; }
        catch (error) { return { error: { message: getAuthErrorMessage(error, 'Buyurtmalar yuklanmadi.') } }; }
      },
      providesTags: (_, __, arg) => [{ type: 'Orders', id: arg }],
    }),
    businessOrders: build.query<Awaited<ReturnType<typeof listBusinessOrders>>, {userId:string;businessId:string;branchId:string}>({
      async queryFn(arg) {
        try { return { data: await listBusinessOrders(arg) }; }
        catch (error) { return { error: { message: getAuthErrorMessage(error, 'Buyurtmalar yuklanmadi.') } }; }
      },
      providesTags: (_, __, arg) => [{ type: 'Orders', id: arg.userId }],
    }),
    buyerOrder: build.query<Awaited<ReturnType<typeof getBuyerOrder>>, {userId:string;id:string}>({
      async queryFn(arg) {
        try { return { data: await getBuyerOrder(arg.id) }; }
        catch (error) { return { error: { message: getAuthErrorMessage(error, 'Buyurtmalar yuklanmadi.') } }; }
      },
      providesTags: (_, __, arg) => [{ type: 'Orders', id: arg.userId }],
    }),
    sellerOrder: build.query<Awaited<ReturnType<typeof getSellerOrder>>, {userId:string;id:string;businessId:string}>({
      async queryFn(arg) {
        try { return { data: await getSellerOrder(arg.id) }; }
        catch (error) { return { error: { message: getAuthErrorMessage(error, 'Buyurtmalar yuklanmadi.') } }; }
      },
      providesTags: (_, __, arg) => [{ type: 'Orders', id: arg.userId }],
    }),
    courier: build.query<Awaited<ReturnType<typeof getCourierState>>, string>({
      async queryFn() {
        try { return { data: await getCourierState() }; }
        catch (error) { return { error: { message: getAuthErrorMessage(error, 'Kuryer ma’lumotlari yuklanmadi.') } }; }
      },
      providesTags: (_, __, id) => [{ type: 'Courier', id }],
    }),
    access: build.query<Awaited<ReturnType<typeof listBusinessAccess>>, string>({
      async queryFn(userId) {
        try { return { data: await listBusinessAccess(userId) }; }
        catch (error) { return { error: { message: error instanceof Error ? error.message : 'Bizneslarni yuklab bo‘lmadi.' } }; }
      },
      providesTags: (_, __, id) => [{ type: 'Access', id }],
    }),
    stores: build.query<Awaited<ReturnType<typeof listBuyerStores>>, string>({
      async queryFn(userId) {
        try { return { data: await listBuyerStores(userId) }; }
        catch (error) { return { error: { message: getAuthErrorMessage(error, 'Ma’lumotlar yuklanmadi.') } }; }
      },
      providesTags: (_, __, userId) => [{ type: 'Stores', id: userId }],
    }),
    addresses: build.query<Awaited<ReturnType<typeof listAddresses>>, string>({
      async queryFn(userId) {
        try { return { data: await listAddresses() }; }
        catch (error) { return { error: { message: getAuthErrorMessage(error, 'Ma’lumotlar yuklanmadi.') } }; }
      },
      providesTags: (_, __, userId) => [{ type: 'Addresses', id: userId }],
    }),
    cart: build.query<Awaited<ReturnType<typeof getCart>>, string>({
      async queryFn() {
        try { return { data: await getCart() }; }
        catch (error) { return { error: { message: getAuthErrorMessage(error, 'Savat yuklanmadi.') } }; }
      },
      providesTags: (_, __, userId) => [{ type: 'Cart', id: userId }],
    }),
    businesses: build.query<Awaited<ReturnType<typeof listMyBusinesses>>, string>({
      async queryFn() {
        try { return { data: await listMyBusinesses() }; }
        catch (error) { return { error: { message: getAuthErrorMessage(error, 'Bizneslar yuklanmadi.') } }; }
      },
      providesTags: (_, __, userId) => [{ type: 'Businesses', id: userId }],
    }),
  }),
});
