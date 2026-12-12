import { useCategoryIconModel } from '@/features/components/vimi/CategoryIcon.model';

export default function CategoryIcon(inputProps: Parameters<typeof useCategoryIconModel>[0]) {
  const model = useCategoryIconModel(inputProps);
  const { Icon } = model;
  return <Icon aria-hidden="true" className="inline-block size-4 shrink-0 align-text-bottom" />;
}
