import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { MapPin, ChevronDown } from 'lucide-react';

export function useBranchSelectorSheetModel({
  branches,
  selectedId,
  onSelect,
  onAddBranch,
  disabled,
  triggerClassName,
}) {
  const [{ open }, { open: setOpen }] = useScreenFields('BranchSelectorSheet', {
    open: false,
  });
  const selected = selectedId === 'all' || !selectedId ? null : (branches || []).find((b) => b.id === selectedId);

  const trigger = (
    <button
      type="button"
      disabled={disabled}
      aria-label={`Filialni tanlash: ${selected ? selected.name : 'Barcha filiallar'}`}
      className={`flex min-w-0 items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-left text-sm transition active:scale-[0.99] disabled:opacity-50 ${triggerClassName || ''}`}
    >
      <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium text-foreground">
          {selected ? selected.name : 'Barcha filiallar'}
        </span>
      </span>
      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );

  return {
    branches,
    selectedId,
    onAddBranch,
    open,
    setOpen,
    trigger,
    onClickSetOpen: () => {
      onSelect('all');
      setOpen(false);
    },
    onClickSetOpen2: (b) => () => {
      onSelect(b.id);
      setOpen(false);
    },
    onClickSetOpen3: () => {
      setOpen(false);
      onAddBranch();
    },
  };
}
