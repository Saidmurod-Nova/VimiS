'use client';

import { useMarketplaceHomeModel } from '@/features/screens/buyer/MarketplaceHome.model';
import { ArrowRight, ChevronRight, Heart, MapPin, Search as SearchIcon, Store } from 'lucide-react';
import CategoryIcon from '@/components/vimi/CategoryIcon';
import SavedStoreCard from '@/components/vimi/SavedStoreCard';
import ProductCard from '@/components/vimi/ProductCard';
import LocationSheet from '@/components/vimi/LocationSheet';
import FeaturedCarousel from '@/components/vimi/FeaturedCarousel';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';
import { PrimaryButton } from '@/components/vimi/VimiButton';
import { TextInput } from '@/components/vimi/VimiInput';

export default function MarketplaceHome() {
  const model = useMarketplaceHomeModel();
  const {
    stores,
    loading,
    catalog,
    highlights,
    storeCode,
    connecting,
    locationOpen,
    openCategory,
    closingCategory,
    openCategoryOffset,
    setLocationOpen,
    categoryStripRef,
    dragHandlers,
    categories,
    products,
    favorites,
    recentlyVisited,
    locationLabel,
    submitStoreCode,
    removeStore,
  } = model;
  return (
    <>
      <FeaturedCarousel items={highlights.data || []} />
      <div className="workspace-page animate-fade-in space-y-6 px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        {highlights.isError && (
          <ErrorState title="Mashhur mahsulotlarni yuklab bo‘lmadi" onRetry={model.onRetryHighlights} />
        )}

        <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">VireonSpes savdo maydoni</p>
            <h1 className="mt-1 max-w-3xl font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Mahalliy do‘konlar va mahsulotlarni kashf eting
            </h1>
          </div>
          <button
            type="button"
            onClick={model.onClickSetLocationOpen}
            className="inline-flex max-w-[40vw] items-center gap-1.5 rounded-full bg-secondary px-3 py-2 text-sm font-medium text-foreground"
          >
            <MapPin className="h-4 w-4 text-primary" />
            <span className="truncate">{locationLabel}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        </header>

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
          <button type="button" onClick={model.onClickSearch} className="relative block w-full self-start">
            <SearchIcon className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <div className="flex h-12 w-full items-center rounded-lg border border-border bg-card pl-11 text-left text-muted-foreground transition hover:border-primary/40">
              Do‘kon yoki mahsulot qidirish
            </div>
          </button>

          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm font-semibold">Do‘kon ID orqali kirish</p>
            <p className="mt-1 text-xs text-muted-foreground">Do‘kon ID sini kiriting va do‘konga o‘ting.</p>
            <form className="mt-3 flex gap-2" onSubmit={submitStoreCode}>
              <TextInput
                placeholder="Do‘kon ID"
                value={storeCode}
                onChange={model.onChangeStoreCode}
                className="min-w-0 flex-1"
              />
              <PrimaryButton type="submit" className="h-11 shrink-0 px-3" disabled={connecting}>
                <ArrowRight className="mr-1 h-4 w-4" /> Kirish
              </PrimaryButton>
            </form>
          </div>
        </div>

        {loading ? (
          <LoadingState />
        ) : (
          <>
            {recentlyVisited.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-sm font-semibold">So‘nggi tashriflar</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                  {recentlyVisited.slice(0, 10).map((entry) => (
                    <SavedStoreCard
                      key={entry.saved.id}
                      entry={entry}
                      onView={model.onViewStore(entry)}
                      onRemove={removeStore}
                      className="w-full"
                    />
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Sevimli do‘konlar</h2>
                {favorites.length > 0 && (
                  <button type="button" onClick={model.onClickSearch} className="text-xs font-medium text-primary">
                    Barchasi
                  </button>
                )}
              </div>
              {favorites.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="Hozircha sevimli do‘konlar yo‘q"
                  description="Qidirish orqali do‘konlarni sevimlilarga qo‘shing."
                  action={
                    <PrimaryButton onClick={model.onClickSearch} className="h-10">
                      Do‘kon qidirish
                    </PrimaryButton>
                  }
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                  {favorites.slice(0, 10).map((entry) => (
                    <SavedStoreCard
                      key={entry.favorite_id}
                      entry={{ ...entry, saved: { id: entry.favorite_id } }}
                      onView={model.onViewStore(entry)}
                      showRemove={false}
                      className="w-full"
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-semibold">Saqlangan do‘konlar</h2>
              {stores.items.length === 0 ? (
                <EmptyState
                  icon={Store}
                  title="Hozircha do‘konlar yo‘q"
                  description="Do‘kon ID orqali ulanib, shu yerda saqlang."
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                  {stores.items.map((entry) => (
                    <SavedStoreCard
                      key={entry.saved.id}
                      entry={entry}
                      onView={model.onViewStore(entry)}
                      onRemove={removeStore}
                      className="w-full"
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {categories.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold">Kategoriyalar</h2>
            <div
              ref={categoryStripRef}
              className="category-scroll-strip flex w-full cursor-grab select-none flex-col gap-2 overflow-x-auto overflow-y-hidden active:cursor-grabbing"
              {...dragHandlers}
              role="region"
              aria-label="Mahsulot kategoriyalari"
            >
              <div className="flex w-max flex-nowrap items-center gap-3">
                {categories
                  .filter((category) => !category.parent_id)
                  .map((category) => {
                    const children = categories.filter((child) => child.parent_id === category.id);
                    const hasChildren = children.length > 0;
                    const open = openCategory === category.id;
                    return (
                      <button
                        key={category.id}
                        type="button"
                        aria-expanded={hasChildren ? open : undefined}
                        onClick={model.onClickClosingCategory(hasChildren, open, category)}
                        className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
                      >
                        <CategoryIcon icon={category.icon} />
                        {category.name}
                        {hasChildren && (
                          <ChevronRight className={`h-4 w-4 transition-transform ${open ? 'rotate-90' : ''}`} />
                        )}
                      </button>
                    );
                  })}
              </div>
              <div
                aria-hidden={!openCategory}
                className={
                  'grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ' +
                  (openCategory ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')
                }
              >
                <div className="min-h-0 overflow-hidden">
                  <div
                    className="flex w-max flex-nowrap items-center gap-2 py-0.5"
                    style={{
                      marginLeft: openCategoryOffset,
                      transition: 'transform 300ms ease, opacity 300ms ease',
                      opacity: openCategory ? 1 : 0,
                    }}
                  >
                    {categories
                      .filter((child) => child.parent_id === (openCategory || closingCategory))
                      .map((child) => (
                        <button
                          key={child.id}
                          type="button"
                          tabIndex={openCategory ? 0 : -1}
                          onClick={model.onClickCatalog(child)}
                          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-secondary/70 px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                        >
                          <CategoryIcon icon={child.icon} />
                          {child.name}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Tavsiya etilgan mahsulotlar</h2>
            <button type="button" onClick={model.onClickSearch} className="text-xs font-medium text-primary">
              Barchasi
            </button>
          </div>
          {catalog.error ? (
            <ErrorState title={catalog.error.message} onRetry={model.onRetryCatalog} />
          ) : products.length === 0 ? (
            <EmptyState
              title="Hozircha mahsulotlar yo‘q"
              description="Do‘konlar mahsulot qo‘shganda shu yerda paydo bo‘ladi."
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  name={product.name}
                  price={product.price}
                  image={product.image_url}
                  category={product.category_name || null}
                  description={product.description || null}
                  onClick={model.onClickProductName(product)}
                />
              ))}
            </div>
          )}
        </section>

        <LocationSheet open={locationOpen} onOpenChange={setLocationOpen} />
      </div>
    </>
  );
}
