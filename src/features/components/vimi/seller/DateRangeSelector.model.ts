import { useDraft } from '@/lib/store/hooks/useDraft';

export function useDateRangeSelectorModel({ range, from, to, onChange, className = undefined }) {
  const [{ open }, updateView] = useDraft(
    {
      open: false,
    },
    'DateRangeSelector',
  );
  const [{ dFrom, dTo }, setDates] = useDraft({ dFrom: from || '', dTo: to || '' });

  const unchanged = range === 'custom' && from === dFrom && to === dTo;
  const applyCustom = () => {
    if (unchanged || !dFrom || !dTo) return;
    onChange({ range: 'custom', from: dFrom, to: dTo });
    updateView({ open: false });
  };

  return {
    range,
    onChange,
    className,
    open,
    dFrom,
    dTo,
    unchanged,
    applyCustom,
    onClickP: (p) => () => onChange({ range: p.key, from: null, to: null }),
    onOpenChangeOpen: (v) => {
      updateView({ open: v });
      if (v) {
        setDates({ dFrom: from || '', dTo: to || '' });
      }
    },
    onChangeDFrom: (e) => setDates({ dFrom: e.target.value }),
    onChangeDTo: (e) => setDates({ dTo: e.target.value }),
  };
}
