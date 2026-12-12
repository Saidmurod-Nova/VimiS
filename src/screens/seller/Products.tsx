import { useProductsModel } from '@/features/screens/seller/Products.model';
import { Plus, Tag, Package, Store } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import { SearchBar } from '@/components/vimi/VimiInput';
import { PrimaryButton, SecondaryButton } from '@/components/vimi/VimiButton';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';
import ProductListItem from '@/components/vimi/ProductListItem';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

const SORTS = [
  { value: 'newest', label: 'Yangilari' },
  { value: 'name', label: 'Nomi' },
  { value: 'price', label: 'Narx' },
  { value: 'stock', label: 'Stock' },
  { value: 'lowstock', label: 'Kam qolgan' },
];

export default function Products() {
  const model = useProductsModel();
  if (model.variant === 0) {
    return (
      <div className="workspace-page space-y-5">
        <PageHeader title="Mahsulotlar" />
        <LoadingState />
      </div>
    );
  }
  if (model.variant === 1) {
    return (
      <div className="workspace-page animate-fade-in space-y-4">
        <PageHeader title="Mahsulotlar" />
        <EmptyState
          icon={Store}
          title="Avval biznes yarating"
          description="Mahsulot qo‘shish uchun avval biznes yarating."
          action={
            <PrimaryButton className="h-10" onClick={model.onClickBusiness}>
              <Plus className="mr-1 h-4 w-4" />
              Biznes yaratish
            </PrimaryButton>
          }
        />
      </div>
    );
  }
  const {
    products,
    categories,
    categoryId,
    sort,
    status,
    setCategoryId,
    setSort,
    setStatus,
    search,
    error,
    loadProducts,
    summaryByProduct,
    filtered,
  } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader
        title="Mahsulotlar"
        subtitle={`${products.length} ta mahsulot · ${products.filter((product) => product.is_active).length} ta faol`}
        action={
          <PrimaryButton className="h-10 shrink-0" onClick={model.onClickPrimaryButton}>
            <Plus className="mr-1 h-4 w-4" />
            Mahsulot qo‘shish
          </PrimaryButton>
        }
      />
      <div className="surface-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <SearchBar
          value={search}
          onChange={model.onChangeSearch}
          placeholder="Mahsulot yoki kategoriya qidirish"
          aria-label="Mahsulot qidirish"
          className="min-w-0 flex-1"
        />
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="h-10 min-w-36 rounded-lg bg-card">
              <SelectValue placeholder="Kategoriya" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barcha kategoriyalar</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-10 min-w-32 rounded-lg bg-card">
              <SelectValue placeholder="Holat" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barcha holatlar</SelectItem>
              <SelectItem value="active">Faol</SelectItem>
              <SelectItem value="inactive">Nofaol</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="h-10 min-w-32 rounded-lg bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <SecondaryButton
            className="h-10 px-3"
            onClick={model.onClickSecondaryButton}
            aria-label="Mahsulot kategoriyalarini boshqarish"
          >
            <Tag className="h-4 w-4" />
            <span className="ml-2">Kategoriyalar</span>
          </SecondaryButton>
        </div>
      </div>

      {error ? (
        <ErrorState title={error} onRetry={loadProducts} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title={search || categoryId !== 'all' ? 'Mahsulot topilmadi' : 'Hozircha mahsulotlar yo‘q'}
          description={
            search || categoryId !== 'all'
              ? 'Qidiruv va filtrlarni o‘zgartirib ko‘ring.'
              : 'Mahsulot qo‘shib savdoni boshlang.'
          }
          action={
            !search && categoryId === 'all' ? (
              <PrimaryButton className="h-10" onClick={model.onClickPrimaryButton}>
                <Plus className="mr-1 h-4 w-4" />
                Mahsulot qo‘shish
              </PrimaryButton>
            ) : null
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="hidden grid-cols-[40px_minmax(0,2fr)_minmax(120px,1fr)_minmax(140px,1fr)_minmax(100px,.7fr)] items-center gap-4 border-b border-border bg-muted/60 px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground md:grid">
            <span aria-hidden="true" />
            <span>Mahsulot</span>
            <span>Narx</span>
            <span>Zaxira</span>
            <span>Holat</span>
          </div>
          <div className="divide-y divide-border">
            {filtered.map((p) => (
              <ProductListItem
                key={p.id}
                product={p}
                stockSummary={summaryByProduct[p.id]}
                onClick={model.onClickP(p)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
