import { useProductCreateModel } from '@/features/screens/seller/ProductCreate.model';
import ProductForm from '@/components/vimi/ProductForm';
import PageHeader from '@/components/vimi/PageHeader';
import { EmptyState } from '@/components/vimi/States';

export default function ProductCreate() {
  const model = useProductCreateModel();
  if (model.variant === 0) {
    const { productsPath } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Yangi mahsulot" backTo={productsPath} />
        <EmptyState title="Avval biznes tanlang" />
      </div>
    );
  }
  const { biz, productsPath, submit } = model;
  return (
    <ProductForm businessId={biz.id} onSubmit={submit} submitLabel="Mahsulot yaratish" backTo={productsPath} />
  );
}
