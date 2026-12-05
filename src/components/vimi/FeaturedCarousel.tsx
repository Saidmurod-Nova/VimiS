import { useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import type { Highlight } from '@/lib/useMarketplace';

export default function FeaturedCarousel({ items }: { items: Highlight[] }) {
  const [ref, api] = useEmblaCarousel({ loop: true });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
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
  return <section aria-label="Mashhur mahsulotlar" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
    onFocus={() => setPaused(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); }}
    className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
    <div ref={ref} className="overflow-hidden"><div className="flex touch-pan-y">
      {items.map(item => <Link key={item.id} href={'/product/' + item.id} className="grid min-w-0 flex-[0_0_100%] grid-cols-[3fr_2fr] items-stretch">
        <div className="my-auto space-y-3 p-5 sm:p-10">
          <p className="text-sm font-medium text-primary">{item.category_name}</p>
          <h2 className="font-display text-2xl font-semibold sm:text-4xl">{item.name}</h2>
          <p>{Number(item.price).toLocaleString('uz-UZ')} so‘m</p>
        </div>
        <div className="grid h-44 place-items-center bg-secondary sm:h-64">
          {item.image_url ? <img src={item.image_url} alt="" className="h-full w-full object-cover" /> : <ShoppingBag aria-hidden="true" />}
        </div>
      </Link>)}
    </div></div>
    {items.length > 1 && <div className="flex justify-center gap-1 py-1">{items.map((item, i) =>
      <button key={item.id} aria-label={item.name} aria-current={active === i} onClick={() => api?.scrollTo(i)} className="grid h-9 min-w-7 place-items-center">
        <span className={'h-2 rounded-full transition-all motion-reduce:transition-none ' + (active === i ? 'w-6 bg-primary' : 'w-2 bg-muted-foreground')} />
      </button>)}</div>}
  </section>;
}
