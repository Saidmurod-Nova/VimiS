import { useFeaturedCarouselModel } from '@/features/components/vimi/FeaturedCarousel.model';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';

const arrowClass =
  'absolute top-1/2 z-10 grid -translate-y-1/2 size-9 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground shadow-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:size-11';

export default function FeaturedCarousel(inputProps: Parameters<typeof useFeaturedCarouselModel>[0]) {
  const model = useFeaturedCarouselModel(inputProps);
  if (model.variant === 0) {
    return null;
  }
  const { items, ref, active } = model;
  return (
    <section
      aria-label="Mashhur mahsulotlar"
      onMouseEnter={model.onMouseEnterHovered}
      onMouseLeave={model.onMouseLeaveHovered}
      onFocus={model.onFocusFocused}
      onBlur={model.onBlurFocused}
      className="marketplace-hero relative mx-auto mt-24 w-[calc(100%-2rem)] max-w-[1440px]"
    >
      {items.length > 1 && (
        <button
          type="button"
          aria-label="Oldingi mahsulot"
          className={arrowClass + ' left-2 sm:left-5'}
          onClick={model.onClickButton}
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
      )}
      <div className="relative w-full overflow-hidden rounded-2xl bg-card">
        <div ref={ref} className="overflow-hidden">
          <div className="flex touch-pan-y">
            {items.map((item) => (
              <article
                key={item.id}
                className="relative isolate flex min-h-[calc(30dvh+5px)] min-w-0 flex-[0_0_100%] items-end overflow-hidden bg-secondary bg-center bg-no-repeat"
                style={
                  item.image_url
                    ? {
                        backgroundImage: `url(${JSON.stringify(item.image_url)})`,
                        backgroundSize: '100% 100%',
                      }
                    : undefined
                }
              >
                {!item.image_url && (
                  <ShoppingBag
                    aria-hidden="true"
                    className="absolute right-[20%] -z-20 size-20 text-muted-foreground/50"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-card via-card/90 to-transparent sm:bg-gradient-to-r sm:from-card sm:via-card/80 sm:to-transparent"
                />
                <div className="w-full space-y-3 px-12 pb-12 pt-4 sm:w-[72%] sm:px-20 lg:w-[62%] lg:px-24">
                  <p className="text-xs font-bold uppercase tracking-widest text-primary">{item.category_name}</p>
                  <h2 className="break-words font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                    {item.name}
                  </h2>
                  <p className="pb-2 text-lg font-semibold tabular-nums">
                    {Number(item.price).toLocaleString('uz-UZ')} so‘m
                  </p>
                  <Link
                    href={'/product/' + item.id}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    <ShoppingBag className="size-4 shrink-0" aria-hidden="true" /> Sotib olish
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
        {items.length > 1 && (
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-card/90 px-2 shadow-sm">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-label={item.name}
                aria-current={active === i}
                onClick={model.onClickI(i)}
                className="group grid h-9 min-w-6 place-items-center rounded-lg focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className={
                    'h-2 rounded-full transition-all motion-reduce:transition-none ' +
                    (active === i ? 'w-6 bg-primary' : 'w-2 bg-muted-foreground')
                  }
                />
              </button>
            ))}
          </div>
        )}
      </div>
      {items.length > 1 && (
        <button
          type="button"
          aria-label="Keyingi mahsulot"
          className={arrowClass + ' right-2 sm:right-5'}
          onClick={model.onClickButton2}
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
