'use client';

import { useCategoriesModel } from '@/features/screens/buyer/Categories.model';
import CategoryTree from '@/components/vimi/CategoryTree';
import Link from 'next/link';
import { LayoutGrid } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';

export default function Categories() {
  const model = useCategoriesModel();
  const { categories, loading, error } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader
        title="Kategoriyalar"
        subtitle="Mahsulotlarni yo‘nalishlar bo‘yicha toping."
        backTo="/"
        action={null}
        className=""
      />

      {loading ? (
        <LoadingState className="" />
      ) : error ? (
        <ErrorState title={error} onRetry={model.onRetrySetReloadKey} className="" />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Kategoriyalar hali mavjud emas"
          description="Mahsulot katalogiga o‘tib, barcha mahsulotlarni ko‘rishingiz mumkin."
          className=""
          action={
            <Link href="/catalog" className="text-sm font-medium text-primary hover:underline">
              Mahsulotlarni ko‘rish
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-card p-2">
          <CategoryTree categories={categories} onSelect={model.onSelectCatalog} />
        </div>
      )}
    </div>
  );
}
