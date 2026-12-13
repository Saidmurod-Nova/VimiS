import Spinner from '@/components/Spinner';
import { useCompletedDeliveriesModel } from '@/features/screens/courier/Deliveries.model';
import Link from 'next/link';
import { CheckCheck, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeading, StatusPill } from '@/components/courier/CourierUI';
import BottomSheet from '@/components/vimi/BottomSheet';

export function CompletedDeliveries() {
  const model = useCompletedDeliveriesModel();
  const { loading, error, refresh, filterOpen, setFilterOpen, archiveStatus, completed } = model;
  return (
    <div className="animate-fade-in space-y-5">
      <PageHeading
        title="Arxiv buyurtmalar"
        description="Yakunlangan yoki bekor qilingan buyurtmalar saqlanadi."
        action={
          <button
            type="button"
            onClick={model.onClickSetFilterOpen}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium transition hover:bg-secondary"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filtrlar
          </button>
        }
      />
      <section aria-label="Buyurtmalar holati" className="no-scrollbar flex gap-2 overflow-x-auto">
        {[
          ['all', 'Arxiv'],
          ['completed', 'Yakunlandi'],
          ['cancelled', 'Bekor qilindi'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={model.onClickArchiveStatus(key)}
            aria-pressed={archiveStatus === key}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-medium transition ${archiveStatus === key ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}
          >
            {label}
          </button>
        ))}
      </section>
      <BottomSheet open={filterOpen} onOpenChange={setFilterOpen} title="Tugatilgan buyurtmalar filtrlari">
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm font-medium disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Yangilash
        </button>
      </BottomSheet>
      {loading ? (
        <div
          role="status"
          className="rounded-2xl border border-border bg-card px-5 py-8 text-center text-sm text-muted-foreground"
        >
          <Spinner />Buyurtmalar yuklanmoqda…
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-destructive/20 bg-card px-5 py-8 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <button type="button" className="mt-3 text-sm font-medium underline" onClick={refresh}>
            Qayta urinish
          </button>
        </div>
      ) : completed.length ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {completed.map((delivery) => (
            <article
              key={delivery.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm shadow-black/[0.02] sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">#{delivery.orderNumber || delivery.id}</p>
                  <p className="mt-1 truncate text-sm text-muted-foreground">{delivery.store}</p>
                </div>
                <StatusPill status={delivery.status} />
              </div>
              <p className="mt-4 text-xs text-muted-foreground">Yetkazish manzili</p>
              <p className="mt-1 text-sm font-medium">{delivery.destination}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                <div>
                  <p className="text-xs text-muted-foreground">
                    {delivery.status === 'cancelled' ? 'Bekor qilingan vaqt' : 'Tugatilgan vaqt'}
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {delivery.completedAt || delivery.cancelledAt || delivery.createdAt}
                  </p>
                </div>
                <Button asChild variant="outline" className="h-10 rounded-xl">
                  <Link href={`/courier/orders/${delivery.id}`}>Batafsil</Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-10 text-center">
          <CheckCheck className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 text-sm text-muted-foreground">Arxivda buyurtmalar yo‘q.</p>
        </div>
      )}
    </div>
  );
}
