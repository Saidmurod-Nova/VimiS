import { useStatisticsModel } from '@/features/screens/seller/Statistics.model';
import { TrendingUp, ShoppingBag, CheckCircle2, XCircle, Package, Receipt } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import DateRangeSelector from '@/components/vimi/seller/DateRangeSelector';
import RevenueChart from '@/components/vimi/seller/RevenueChart';
import OrderTrendChart from '@/components/vimi/seller/OrderTrendChart';
import BranchComparison from '@/components/vimi/seller/BranchComparison';
import ProductPerformance from '@/components/vimi/seller/ProductPerformance';
import StatCard from '@/components/vimi/StatCard';
import { ErrorState, LoadingState } from '@/components/vimi/States';
import { formatSoM } from '@/lib/business/inventory';

// Dedicated statistics screen. All metrics derived from real aggregated order
// data; revenue uses completed orders only, AOV guards divide-by-zero, product
// performance uses immutable OrderItem snapshots.
export default function Statistics() {
  const model = useStatisticsModel();
  if (model.variant === 0) {
    return (
      <div className="animate-fade-in space-y-4">
        <PageHeader title="Tahlillar" />
        <p className="text-sm text-muted-foreground">Avval biznes tanlang.</p>
      </div>
    );
  }
  const { businessId, range, from, to, loading, error, data, fetchStats, c, onRangeChange, showComparison } =
    model;
  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader title="Tahlillar" subtitle="Tanlangan biznesning real buyurtma va savdo ko‘rsatkichlari." />

      <div className="flex flex-wrap items-center gap-2">
        <DateRangeSelector range={range} from={from} to={to} onChange={onRangeChange} />
        <span className="ml-auto text-xs text-muted-foreground">{data?.range?.label || ''}</span>
      </div>

      {error ? (
        <ErrorState onRetry={fetchStats} />
      ) : loading && !data ? (
        <LoadingState />
      ) : (
        <>
          {/* Core metrics */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
            <StatCard
              label="Daromad"
              icon={TrendingUp}
              value={formatSoM(c.completedRevenue)}
              hint="so‘m · yakunlangan"
            />
            <StatCard
              label="Buyurtmalar"
              icon={ShoppingBag}
              value={formatSoM(c.orderCount)}
              hint="davrda yaratilgan"
            />
            <StatCard
              label="Yakunlangan"
              icon={CheckCircle2}
              value={formatSoM(c.completedCount)}
              hint="davrda yakunlangan"
            />
            <StatCard
              label="Bekor"
              icon={XCircle}
              value={formatSoM(c.cancelledCount)}
              hint="davrda bekor qilingan"
            />
            <StatCard
              label="O‘rtacha chek"
              icon={Receipt}
              value={formatSoM(c.avgOrderValue)}
              hint="so‘m · yakunlangan buyurtma"
            />
            <StatCard
              label="Sotilgan mahsulot"
              icon={Package}
              value={formatSoM(c.productsSold)}
              hint="dona · yakunlangan"
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <section className="surface-card space-y-3 p-4">
              <h2 className="font-display text-base font-semibold tracking-tight">Daromad dinamikasi</h2>
              <RevenueChart data={data?.revenueTrend || []} />
            </section>

            <section className="surface-card space-y-3 p-4">
              <h2 className="font-display text-base font-semibold tracking-tight">Buyurtmalar dinamikasi</h2>
              <OrderTrendChart data={data?.orderTrend || []} />
            </section>
          </div>

          {/* Branch comparison */}
          {showComparison && (
            <section className="surface-card space-y-3 p-4">
              <h2 className="font-display text-base font-semibold tracking-tight">Filiallar taqqoslashi</h2>
              <BranchComparison branches={data.branchComparison} businessId={businessId} />
            </section>
          )}

          {/* Product performance */}
          <section className="space-y-3">
            <h2 className="font-display text-base font-semibold tracking-tight">Mahsulotlar statistikasi</h2>
            <ProductPerformance products={data?.productPerformance || []} businessId={businessId} />
          </section>
        </>
      )}
    </div>
  );
}
