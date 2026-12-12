import { useScreenFields } from '@/lib/store/hooks/useScreenFields';

export type Category = { id: string; name: string; icon?: string | null; parent_id?: string | null };

export function useCategoryTreeModel({
  categories,
  selected,
  onSelect,
}: {
  categories: Category[];
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const [{ expanded }, { expanded: setExpanded }] = useScreenFields('CategoryTree', {
    expanded: undefined as string | undefined,
  });
  const parent = categories.find((category) => category.id === selected)?.parent_id;
  const expandedId = expanded ?? parent ?? selected;
  return {
    categories,
    selected,
    expandedId,
    onOpenChangeOpen: (category) => (next) => setExpanded(next ? category.id : ''),
    onClickSetExpanded: (category) => () => {
      setExpanded(category.id);
      onSelect(category.id);
    },
    onClickChild: (child) => () => onSelect(child.id),
  };
}
