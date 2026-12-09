import { useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import type { Highlight } from '@/lib/useMarketplace';

const arrowClass = "absolute top-1/2 z-10 grid -translate-y-1/2 size-9 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground shadow-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:size-11";

export default function FeaturedCarousel({ items }: { items: Highlight[] }) {
  const [ref, api] = useEmblaCarousel({ loop: true });
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  useEffect(() => {
    if (!api) return;
    const sync = () => setActive(api.selectedScrollSnap());
    sync();
    api.on('select', sync).on('reInit', sync);
    return () => { api.off('select', sync).off('reInit', sync); };
  }, [api]);
  useEffect(() => {
    if (!api || paused || items.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => { if (!document.hidden) api.scrollNext(); }, 6000);
    return () => clearInterval(timer);
  }, [api, paused, items.length, active]);
  if (!items.length) return null;
  return <section aria-label="Mashhur mahsulotlar" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
    className="marketplace-hero relative w-full">
    {items.length > 1 && (
      <button type="button" aria-label="Oldingi mahsulot" className={arrowClass + ' left-2 sm:left-5'} onClick={() => api?.scrollPrev()}>
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
    )}
    <div className="relative w-full overflow-hidden bg-card">
      <div ref={ref} className="overflow-hidden"><div className="flex touch-pan-y">
        {items.map(item => <article
          key={item.id}
          className="relative isolate flex min-h-[100dvh] min-w-0 flex-[0_0_100%] items-end overflow-hidden bg-secondary bg-center bg-no-repeat"
          style={item.image_url ? {
            backgroundImage: `url(${JSON.stringify(item.image_url)})`,
            backgroundSize: '100% 100%',
          } : undefined}
        >
          {!item.image_url && <ShoppingBag aria-hidden="true" className="absolute right-[20%] -z-20 size-20 text-muted-foreground/50" />}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-card via-card/90 to-transparent sm:bg-gradient-to-r sm:from-card sm:via-card/80 sm:to-transparent" />
          <div className="w-full space-y-3 px-12 pb-44 pt-28 sm:w-[62%] sm:px-20 lg:px-24">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">{item.category_name}</p>
            <h2 className="break-words font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">{item.name}</h2>
            <p className="pb-2 text-lg font-semibold tabular-nums">{Number(item.price).toLocaleString('uz-UZ')} so‘m</p>
            <Link href={'/product/' + item.id} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              <ShoppingBag className="size-4 shrink-0" aria-hidden="true" /> Sotib olish
            </Link>
          </div>
        </article>)}
      </div></div>
      {items.length > 1 && (
        <div className="absolute bottom-24 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-card/90 px-2 shadow-sm">
          {items.map((item, i) => (
            <button key={item.id} type="button" aria-label={item.name} aria-current={active === i}
              onClick={() => api?.scrollTo(i)}
              className="group grid h-9 min-w-6 place-items-center rounded-lg focus-visible:ring-2 focus-visible:ring-ring">
              <span className={'h-2 rounded-full transition-all motion-reduce:transition-none ' + (active === i ? 'w-6 bg-primary' : 'w-2 bg-muted-foreground')} />
            </button>
          ))}
        </div>
      )}
    </div>
    {items.length > 1 && (
      <button type="button" aria-label="Keyingi mahsulot" className={arrowClass + ' right-2 sm:right-5'} onClick={() => api?.scrollNext()}>
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    )}
  </section>;
}
