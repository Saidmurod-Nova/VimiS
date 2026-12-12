import { useBranchesTabModel } from '@/features/components/vimi/business/BranchesTab.model';
import { Plus, Store } from 'lucide-react';
import BranchListItem from '../BranchListItem';
import dynamic from 'next/dynamic';
import { PrimaryButton } from '../VimiButton';
import { EmptyState } from '../States';
const MapView = dynamic(() => import('../MapView'), { ssr: false });

export default function BranchesTab(inputProps: Parameters<typeof useBranchesTabModel>[0]) {
  const model = useBranchesTabModel(inputProps);
  const { branches, view, toggle } = model;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{branches.length} ta filial</p>
        <div className="inline-flex rounded-full bg-secondary p-1">
          {toggle('list')}
          {toggle('map')}
        </div>
      </div>
      {branches.length === 0 ? (
        <EmptyState
          icon={Store}
          title="Filiallar yo'q"
          description="Birinchi filialni qo'shing."
          action={
            <PrimaryButton className="h-10" onClick={model.onClickPrimaryButton}>
              <Plus className="mr-1 h-4 w-4" />
              Filial qo'shish
            </PrimaryButton>
          }
        />
      ) : view === 'map' ? (
        <MapView branches={branches} onSelect={model.onSelectMapView} />
      ) : (
        <div className="space-y-2">
          {branches.map((b) => (
            <BranchListItem key={b.id} branch={b} onClick={model.onClickB(b)} />
          ))}
        </div>
      )}
    </div>
  );
}
