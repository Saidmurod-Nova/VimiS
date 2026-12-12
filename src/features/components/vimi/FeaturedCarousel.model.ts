import { useDraft } from '@/lib/store/hooks/useDraft';
import { useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import type { Highlight } from '@/lib/api/marketplaceApi';

export function useFeaturedCarouselModel({ items }: { items: Highlight[] }) {
  const [ref, api] = useEmblaCarousel({ loop: true });
  const [{ active, hovered, focused }, updateView] = useDraft(
    {
      active: 0,
      hovered: false,
      focused: false,
    },
    'FeaturedCarousel',
  );
  const paused = hovered || focused;
  useEffect(() => {
    if (!api) return;
    const sync = () => updateView({ active: api.selectedScrollSnap() });
    sync();
    api.on('select', sync).on('reInit', sync);
    return () => {
      api.off('select', sync).off('reInit', sync);
    };
  }, [api]);
  useEffect(() => {
    if (!api || paused || items.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      if (!document.hidden) api.scrollNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [api, paused, items.length, active]);
  if (!items.length) return { variant: 0 as const };
  return {
    variant: 1 as const,
    items,
    ref,
    active,
    onMouseEnterHovered: () => updateView({ hovered: true }),
    onMouseLeaveHovered: () => updateView({ hovered: false }),
    onFocusFocused: () => updateView({ focused: true }),
    onBlurFocused: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) updateView({ focused: false });
    },
    onClickButton: () => api?.scrollPrev(),
    onClickI: (i) => () => api?.scrollTo(i),
    onClickButton2: () => api?.scrollNext(),
  };
}
