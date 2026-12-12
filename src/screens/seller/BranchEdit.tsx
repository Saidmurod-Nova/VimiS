import { useBranchEditModel } from '@/features/screens/seller/BranchEdit.model';
import PageHeader from '@/components/vimi/PageHeader';
import BranchForm from '@/components/vimi/BranchForm';
import { LoadingState, EmptyState, ErrorState } from '@/components/vimi/States';

export default function BranchEdit() {
  const model = useBranchEditModel();
  if (model.variant === 0) {
    const { branchId, ownerBusinessId } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Tahrirlash" backTo={`/business/${ownerBusinessId}/branches/${branchId}`} />
        <LoadingState />
      </div>
    );
  }
  if (model.variant === 1) {
    const { branchId, ownerBusinessId, error } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Tahrirlash" backTo={`/business/${ownerBusinessId}/branches/${branchId}`} />
        <ErrorState title={error} />
      </div>
    );
  }
  if (model.variant === 2) {
    const { branchId, ownerBusinessId } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Tahrirlash" backTo={`/business/${ownerBusinessId}/branches/${branchId}`} />
        <EmptyState title="Filial topilmadi" />
      </div>
    );
  }
  const { branchId, ownerBusinessId, branch, loading, saving, onSubmit } = model;
  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title="Filialni tahrirlash" backTo={`/business/${ownerBusinessId}/branches/${branchId}`} />
      <BranchForm initial={branch} onSubmit={onSubmit} loading={saving} submitLabel="Saqlash" />
    </div>
  );
}
