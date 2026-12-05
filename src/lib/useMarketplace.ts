import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { requireSupabase } from './supabase';
import { getPublicProductDetails, getBranchCatalogSupabase, listPublicCategories, listProducts, searchPublicCatalog } from './supabaseCatalog';

export interface Highlight {
  id: string;
  name: string;
  image_url: string | null;
  price: number;
  category_name: string;
}
type Catalog = {
  categories: Awaited<ReturnType<typeof listPublicCategories>>;
  products: Awaited<ReturnType<typeof listProducts>>;
};

function queryError(error: unknown) {
  return { error: { message: error instanceof Error ? error.message : 'Katalogni yuklab bo‘lmadi.' } };
}

export const marketplaceApi = createApi({
  reducerPath: 'marketplace',
  baseQuery: fakeBaseQuery<{ message: string }>(),
  tagTypes: ['Catalog','Highlights','Branch','Product','Search'],
  keepUnusedDataFor: 60,
  endpoints: build => ({
    branchCatalog: build.query<Awaited<ReturnType<typeof getBranchCatalogSupabase>>, string>({
      async queryFn(id) {
        try { return { data: await getBranchCatalogSupabase(id) }; }
        catch (error) { return queryError(error); }
      },
      providesTags: ['Branch'],
    }),
    productDetails: build.query<Awaited<ReturnType<typeof getPublicProductDetails>>, string>({
      async queryFn(id) {
        try { return { data: await getPublicProductDetails(id) }; }
        catch (error) { return queryError(error); }
      },
      providesTags: ['Product'],
    }),
    catalog: build.query<Catalog, void>({
      async queryFn() {
        try {
          const [categories, products] = await Promise.all([listPublicCategories(), listProducts({ limit: 8 })]);
          return { data: { categories: categories.filter(category => !category.parent_id), products } };
        } catch (error) { return queryError(error); }
      },
      providesTags: ['Catalog'],
    }),
    search: build.query<Awaited<ReturnType<typeof searchPublicCatalog>>, string>({
      async queryFn(term) {
        try { return { data: await searchPublicCatalog(term) }; }
        catch (error) { return queryError(error); }
      },
      providesTags: ['Search'],
    }),
    highlights: build.query<Highlight[], void>({
      async queryFn() {
        try {
          const { data, error } = await requireSupabase().rpc('marketplace_highlights');
          if (error) throw new Error(error.message);
          return { data: data as Highlight[] };
        } catch (error) { return queryError(error); }
      },
      providesTags: ['Highlights'],
    }),
  }),
});

export function useMarketplace() {
  const catalog = marketplaceApi.useCatalogQuery();
  const highlights = marketplaceApi.useHighlightsQuery();
  return { catalog, highlights };
}
