import { useSidebarHighlightModel } from '@/features/components/vimi/SidebarHighlight.model';

export default function SidebarHighlight() {
  const model = useSidebarHighlightModel();
  const { marker } = model;
  return <span hidden ref={marker} />;
}
