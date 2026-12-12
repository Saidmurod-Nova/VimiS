import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useBusinessHours } from '@/lib/hooks/useBusinessHours';
import { requireSupabase } from '@/lib/supabase/supabase';

export function useEarlyOpeningModel({ business, refresh }) {
  const { canStart } = useBusinessHours(business);
  const [{ confirm }, { confirm: setConfirm }] = useScreenFields('EarlyOpening', {
    confirm: false,
  });
  const [{ busy, error }, updateView] = useDraft(
    {
      busy: false,
      error: '',
    },
    'EarlyOpening',
  );
  if (!business.is_active || !canStart) return { variant: 0 as const };
  return {
    variant: 1 as const,
    business,
    confirm,
    busy,
    error,
    onClickBusy: async () => {
      updateView({ busy: true });
      updateView({ error: '' });
      try {
        const result = await requireSupabase().rpc('vimis_start_today', { bid: business.id });
        if (result.error) throw new Error(result.error.message);
        await refresh();
        setConfirm(false);
      } catch (e) {
        updateView({ error: e instanceof Error ? e.message : 'Ish boshlanmadi.' });
      } finally {
        updateView({ busy: false });
      }
    },
    onClickSetConfirm: () => setConfirm(false),
    onClickSetConfirm2: () => setConfirm(true),
  };
}
