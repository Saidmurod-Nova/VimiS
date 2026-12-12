export function useBranchSelectSheetModel({ branches, selectedId, onSelect, locationFilter }) {
  const list = (branches || []).filter((b) => b.is_active);
  const filtered = locationFilter
    ? [
        ...list.filter((b) => b.city === locationFilter.city && locationFilter.city),
        ...list.filter((b) => !(b.city === locationFilter.city && locationFilter.city)),
      ]
    : list;

  if (list.length === 0) {
    return { variant: 0 as const };
  }

  return { variant: 1 as const, selectedId, filtered, onClickB: (b) => () => onSelect(b) };
}
