import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRouter } from 'next/navigation';
import { List, Map as MapIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function useBranchesTabModel({ businessId, branches }) {
  const router = useRouter();
  const [{ view }, updateView] = useDraft(
    {
      view: 'list',
    },
    'BranchesTab',
  );
  const newTo = `/business/${businessId}/branches/new`;
  const detail = (bid) => `/business/${businessId}/branches/${bid}`;

  const toggle = (v) => (
    <button
      type="button"
      onClick={() => updateView({ view: v })}
      className={cn(
        view === v
          ? 'rounded-full bg-background px-3 py-1 text-xs font-medium'
          : 'px-3 py-1 text-xs text-muted-foreground',
      )}
    >
      {v === 'list' ? <List className="h-4 w-4" /> : <MapIcon className="h-4 w-4" />}
    </button>
  );

  return {
    branches,
    view,
    toggle,
    onClickPrimaryButton: () => router.push(newTo),
    onSelectMapView: (b) => router.push(detail(b.id)),
    onClickB: (b) => () => router.push(detail(b.id)),
  };
}
