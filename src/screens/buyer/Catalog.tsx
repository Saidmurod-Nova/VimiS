'use client';

import { useCatalogModel } from '@/features/screens/buyer/Catalog.model';
import CategoryTree from '@/components/vimi/CategoryTree';
import SidebarHighlight from '@/components/vimi/SidebarHighlight';
import { Search, Package } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import ProductCard from '@/components/vimi/ProductCard';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';
import { cn } from '@/lib/utils';

export default function Catalog() {
  const model = useCatalogModel();
  const {
    query,
    categoryId,
    loading,
    loadCatalog,
    error,
    categories,
    selectCategory,
    businessMap,
    filteredProducts,
  } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader
        title="Katalog"
        subtitle="Do‘konlardagi mahsulotlarni ko‘ring."
        backTo="/"
        action={null}
        className=""
      />
      <div className={cn('grid gap-5', categories.length > 0 && 'lg:grid-cols-[250px_minmax(0,1fr)]')}>
        {categories.length > 0 && (
          <aside>
            <section className="lg:sticky lg:top-24 rounded-2xl border border-border bg-card p-4">
              <h2 className="font-display text-lg font-bold">Filtrlar</h2>
              <p className="mb-3 mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Kategoriya
              </p>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={model.onClickSelectCategory}
                  aria-pressed={!categoryId}
                  className={cn(
                    'w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition',
                    !categoryId ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary',
                  )}
                >
                  Barchasi
                </button>
                <CategoryTree categories={categories} selected={categoryId} onSelect={selectCategory} />
              </div>
            </section>
            <SidebarHighlight />
          </aside>
        )}

        <div className="min-w-0 space-y-5">
          <label className="relative block">
            <Search
              className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={model.onChangeQuery}
              placeholder="Mahsulot yoki do‘kon qidirish"
              className="h-12 w-full rounded-xl border border-border bg-card pl-11 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>

          {loading ? (
            <LoadingState className="" />
          ) : error ? (
            <ErrorState title={error} onRetry={loadCatalog} className="" />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={Package}
              title="Mahsulot topilmadi"
              description="Qidiruv yoki kategoriya tanlovini o‘zgartiring."
              action={null}
              className=""
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  name={product.name}
                  price={product.price}
                  image={product.image_url}
                  category={product.category_name || businessMap.get(product.business_id)?.category_name || null}
                  storeName={businessMap.get(product.business_id)?.name || null}
                  description={product.description || null}
                  href={'/product/' + encodeURIComponent(product.id)}
                  onAdd={null}
                  availability={null}
                  className=""
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
