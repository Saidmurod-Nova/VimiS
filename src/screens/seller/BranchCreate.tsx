import { useBranchCreateModel } from '@/features/screens/seller/BranchCreate.model';
import PageHeader from '@/components/vimi/PageHeader';
import BranchForm from '@/components/vimi/BranchForm';

export default function BranchCreate() {
  const model = useBranchCreateModel();
  const { ownerBusinessId, loading, onSubmit } = model;
  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title="Yangi filial" backTo={`/business/${ownerBusinessId}/settings`} />
      <BranchForm onSubmit={onSubmit} loading={loading} submitLabel="Filial yaratish" />
    </div>
  );
}
