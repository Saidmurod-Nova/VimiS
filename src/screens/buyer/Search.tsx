'use client';

import React, { useEffect, useMemo, useState } from "react";
import { useQueryParams } from '@/hooks/use-query-params';
import { useRouter } from 'next/navigation';
import { Search as SearchIcon, X } from "lucide-react";
import PageHeader from "@/components/vimi/PageHeader";
import SearchStoreCard from "@/components/vimi/SearchStoreCard";
import SearchProductCard from "@/components/vimi/SearchProductCard";
import { EmptyState, ErrorState } from "@/components/vimi/States";
import { marketplaceApi } from "@/lib/useMarketplace";
import { cn } from "@/lib/utils";

const FILTERS = [
  { id: "all", label: "Barchasi" },
  { id: "stores", label: "Do'konlar" },
  { id: "products", label: "Mahsulotlar" }
];

export default function Search() {
  const router = useRouter();
  const [params, setParams] = useQueryParams();
  const query = params.get("q") || "";
  const categoryId = params.get("categoryId") || "";
  const categoryCatalog = marketplaceApi.useCatalogQuery();
  const selectedCategory = categoryCatalog.data?.categories?.find((category) => String(category.id) === categoryId);
  const [filter, setFilter] = useState("all");
  const [term, setTerm] = useState(query.trim());
  useEffect(() => {
    const timer = setTimeout(() => setTerm(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);
  const result = marketplaceApi.useSearchQuery({ term, categoryId }, { skip: !term && !categoryId });
  const data = result.currentData || { businesses: [], products: [] };
  const loading = term !== query.trim() || result.isFetching;
  const error = result.isError ? "Qidiruvda xatolik" : "";

  const counts = useMemo(() => ({ all: data.businesses.length + data.products.length, stores: data.businesses.length, products: data.products.length }), [data]);
  const showStores = filter === "all" || filter === "stores";
  const showProducts = filter === "all" || filter === "products";
  const hasResults = counts.all > 0;
  const hasQuery = !!query.trim();
  const hasCategory = !!categoryId;

  return (
    <div className="workspace-page animate-fade-in space-y-4">
      <PageHeader title="Qidirish" backTo="/" />

      <div className="relative">
        <SearchIcon className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          id="marketplace-search-query"
          aria-label="Do‘kon yoki mahsulot qidiring"
          autoFocus
          value={query}
          onChange={(e) => { setParams(e.target.value ? { q: e.target.value } : {}, { replace: true }); }}
          placeholder="Do'kon yoki mahsulot qidiring"
          className="h-12 w-full rounded-xl border border-transparent bg-secondary/70 pl-11 pr-10 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring"
        />
        {query && (
          <button type="button" onClick={() => { setParams({}, { replace: true }); }} aria-label="Tozalash" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {hasCategory && (
        <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-sm">
          <span className="min-w-0 truncate">Kategoriya: <strong>{selectedCategory?.name || "Tanlangan kategoriya"}</strong></span>
          <button type="button" onClick={() => setParams(query.trim() ? { q: query } : {}, { replace: true })} className="ml-3 shrink-0 text-primary hover:underline">Tozalash</button>
        </div>
      )}

      {(hasQuery || hasCategory) && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={cn(
                "shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition",
                filter === f.id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {f.label}{counts[f.id] > 0 ? ` · ${counts[f.id]}` : ""}
            </button>
          ))}
        </div>
      )}

      {!hasQuery && !hasCategory ? (
        <EmptyState icon={SearchIcon} title="Qidirishni boshlang" description="Do'kon nomi, ID, mahsulot yoki kategoriya bo'yicha qidiring." />
      ) : error ? (
        <ErrorState title={error} onRetry={() => result.refetch()} />
      ) : loading ? (
        <div className="space-y-3">
          <div className="h-16 rounded-2xl bg-secondary animate-pulse" />
          <div className="h-16 rounded-2xl bg-secondary animate-pulse" />
          <div className="h-16 rounded-2xl bg-secondary animate-pulse" />
        </div>
      ) : !hasResults ? (
        <EmptyState icon={SearchIcon} title="Natija topilmadi" description="Boshqa so'rov bilan urinib ko'ring." />
      ) : (
        <div className="space-y-5">
          {showStores && data.businesses.length > 0 && (
            <section className="space-y-2">
              {filter === "all" && <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Do'konlar</h2>}
              {data.businesses.map((b) => (
                <SearchStoreCard key={b.id} business={b} onView={() => router.push(`/store/${b.store_id}`)} />
              ))}
            </section>
          )}
          {showProducts && data.products.length > 0 && (
            <section className="space-y-2">
              {filter === "all" && <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mahsulotlar</h2>}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {data.products.map((p) => (
                  <SearchProductCard key={p.product_id} product={p} onView={() => router.push(`/product/${p.product_id}`)} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}