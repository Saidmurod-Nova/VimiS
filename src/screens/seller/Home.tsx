import { useHomeModel } from '@/features/screens/seller/Home.model';
import EarlyOpening from '@/components/vimi/business/EarlyOpening';
import {
  BarChart3,
  Plus,
  ShoppingBag,
  Store,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  PackageCheck,
} from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import DateRangeSelector from '@/components/vimi/seller/DateRangeSelector';
import RecentOrders from '@/components/vimi/seller/RecentOrders';
import InventoryAlerts from '@/components/vimi/seller/InventoryAlerts';
import StatCard from '@/components/vimi/StatCard';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';
import { SecondaryButton } from '@/components/vimi/VimiButton';
import { formatSoM } from '@/lib/business/inventory';

// Seller Home = Business Dashboard, using real records scoped to the current
// business and branch and protected by the backend's existing access policies.
export default function Home() {
  const model = useHomeModel();
  if (model.variant === 0) {
    return <LoadingState />;
  }
  if (model.variant === 1) {
    return (
      <div className="animate-fade-in space-y-4">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Bizneslarim</h1>
        <EmptyState
          icon={Store}
          title="Bizneslar yo'q"
          description="Biznes yaratish uchun yuqoridagi tanlash menyusidan foydalaning."
        />
      </div>
    );
  }
  if (model.variant === 2) {
    return (
      <div className="animate-fade-in space-y-4">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Biznes tanlang</h1>
        <p className="text-sm text-muted-foreground">Boshqaruv panelini ko'rish uchun biznesni tanlang.</p>
      </div>
    );
  }
  const {
    refresh,
    selectedBusiness,
    branchId,
    range,
    from,
    to,
    loading,
    error,
    data,
    businessId,
    fetchDashboard,
    hasNoBranches,
    m,
    onRangeChange,
  } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader
        title="Umumiy ko‘rinish"
        subtitle={selectedBusiness.name}
        backTo="/business"
        action={
          <SecondaryButton className="h-10 shrink-0" onClick={model.onClickSecondaryButton}>
            <BarChart3 className="mr-2 h-4 w-4" />
            Tahlillar
          </SecondaryButton>
        }
      />
      <EarlyOpening business={selectedBusiness} refresh={refresh} />
      <div className="space-y-3">
        {!hasNoBranches && (
          <div className="flex flex-wrap items-center gap-2">
            <DateRangeSelector range={range} from={from} to={to} onChange={onRangeChange} />
            <span className="ml-auto text-xs text-muted-foreground">{data?.range?.label || ''}</span>
          </div>
        )}
      </div>

      {/* No branches onboarding */}
      {hasNoBranches ? (
        <EmptyState
          icon={Store}
          title="Faol filial topilmadi"
          description="Biznes boshqaruvini davom ettirish uchun filial qo‘shing."
          action={
            <SecondaryButton className="h-10" onClick={model.onClickSecondaryButton2}>
              <Plus className="mr-2 h-4 w-4" />
              Filial qo‘shish
            </SecondaryButton>
          }
        />
      ) : error ? (
        <ErrorState
          title="Boshqaruv paneli yuklanmadi"
          description={error || 'Ma’lumotlarni yuklashda xatolik yuz berdi.'}
          onRetry={fetchDashboard}
        />
      ) : loading && !data ? (
        <LoadingState />
      ) : (
        <>
          {/* Pending work banner */}
          {m.pending > 0 && (
            <button
              type="button"
              onClick={model.onClickButton}
              className="flex w-full items-center gap-3 rounded-xl border border-warning/30 bg-warning/10 p-3 text-left transition hover:bg-warning/15"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-warning/20 text-warning">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">
                  {m.pending} ta kutilayotgan buyurtma
                </span>
                <span className="block text-xs text-muted-foreground">Tezroq ko'rib chiqish uchun bosing</span>
              </span>
            </button>
          )}

          {/* Metric cards */}
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
            <StatCard
              label="Sotuv (davr)"
              icon={TrendingUp}
              value={formatSoM(m.totalSales)}
              hint="so‘m · yakunlangan buyurtmalar"
            />
            <StatCard
              label="Buyurtmalar (davr)"
              icon={ShoppingBag}
              value={formatSoM(m.totalOrders)}
              hint="davrda yaratilgan"
            />
            <StatCard label="Kutilmoqda" icon={Clock} value={formatSoM(m.pending)} hint="joriy ish yuki" />
            <StatCard label="Tayyorlanmoqda" icon={PackageCheck} value={formatSoM(m.preparing)} hint="joriy" />
            <StatCard
              label="Faol mahsulotlar"
              icon={Store}
              value={`${formatSoM(m.activeProductCount)} / ${formatSoM(m.productCount)}`}
              hint="faol / jami mahsulot"
            />
            <StatCard label="Yakunlandi" icon={CheckCircle2} value={formatSoM(m.completed)} hint="jami (joriy)" />
            <StatCard label="Bekor" icon={XCircle} value={formatSoM(m.cancelled)} hint="jami (joriy)" />
          </div>

          {/* Quick actions */}
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <QuickAction icon={Plus} label="Yangi mahsulot" onClick={model.onClickQuickAction} />
            <QuickAction icon={ShoppingBag} label="Buyurtmalar" onClick={model.onClickQuickAction2} />
            <QuickAction icon={Store} label="Biznes sozlamalari" onClick={model.onClickQuickAction3} />
            <QuickAction icon={BarChart3} label="Tahlillar" onClick={model.onClickSecondaryButton} />
          </div>

          {/* Recent orders */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold tracking-tight">So‘nggi buyurtmalar</h2>
            </div>
            <RecentOrders
              orders={data?.recentOrders || []}
              businessId={businessId}
              onSeeAll={model.onClickQuickAction2}
            />
          </section>

          {/* Inventory alerts */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold tracking-tight">Zaxira ogohlantirishlari</h2>
              <span className="text-xs text-muted-foreground">
                Chegara: {data?.inventory?.threshold ?? 5} dona
              </span>
            </div>
            <InventoryAlerts inventory={data?.inventory} businessId={selectedBusiness.id} branchId={branchId} />
          </section>
        </>
      )}
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 items-center gap-3 rounded-lg border border-border bg-card px-4 text-left text-sm font-medium transition hover:border-primary/30 hover:bg-secondary/40"
    >
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="text-foreground">{label}</span>
    </button>
  );
}
