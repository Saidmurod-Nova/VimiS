import { useProductEditModel } from '@/features/screens/seller/ProductEdit.model';
import ProductForm from '@/components/vimi/ProductForm';
import PageHeader from '@/components/vimi/PageHeader';
import { LoadingState, EmptyState } from '@/components/vimi/States';

export default function ProductEdit() {
  const model = useProductEditModel();
  if (model.variant === 0) {
    const { id, productsPath } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Tahrirlash" backTo={`${productsPath}/${id}`} />
        <LoadingState />
      </div>
    );
  }
  if (model.variant === 1) {
    const { productsPath } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Tahrirlash" backTo={productsPath} />
        <EmptyState title="Mahsulot topilmadi" />
      </div>
    );
  }
  const { id, productsPath, product, submit } = model;
  return (
    <ProductForm
      businessId={product.business_id}
      initial={product}
      onSubmit={submit}
      submitLabel="Saqlash"
      backTo={`${productsPath}/${id}`}
    />
  );
}
