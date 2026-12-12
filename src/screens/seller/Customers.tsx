import { useCustomersModel } from '@/features/screens/seller/Customers.model';
import { Users } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import { SearchBar } from '@/components/vimi/VimiInput';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';

export default function Customers() {
  const model = useCustomersModel();
  const { loading, error, search, loadCustomers, customers, filteredCustomers } = model;
  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader
        title="Mijozlar"
        subtitle="Ushbu biznesga buyurtma bergan mijozlar. Faqat mavjud buyurtma ma’lumotlari ko‘rsatiladi."
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{customers.length} ta mijoz</p>
        <SearchBar
          value={search}
          onChange={model.onChangeSearch}
          placeholder="Ism yoki telefon bo‘yicha qidirish"
          aria-label="Mijozlarni qidirish"
          className="w-full sm:max-w-sm"
        />
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState title={error} onRetry={loadCustomers} />
      ) : filteredCustomers.length === 0 ? (
        <EmptyState
          icon={Users}
          title={search ? 'Mijoz topilmadi' : 'Hozircha mijozlar yo‘q'}
          description={
            search
              ? 'Qidiruv so‘zini o‘zgartirib ko‘ring.'
              : 'Biznesga buyurtma berilganida mijozlar shu yerda ko‘rinadi.'
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(140px,1fr)_120px_180px] gap-4 border-b border-border bg-muted/60 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid">
            <span>Mijoz</span>
            <span>Telefon</span>
            <span>Buyurtmalar</span>
            <span>So‘nggi buyurtma</span>
          </div>
          <ul className="divide-y divide-border">
            {filteredCustomers.map((customer) => (
              <li
                key={customer.key}
                className="grid gap-2 px-4 py-4 md:grid-cols-[minmax(0,1.5fr)_minmax(140px,1fr)_120px_180px] md:items-center md:gap-4 md:px-5"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{customer.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground md:hidden">
                    {customer.phone || 'Telefon ko‘rsatilmagan'}
                  </span>
                </span>
                <span className="hidden truncate text-sm text-muted-foreground md:block">
                  {customer.phone || '—'}
                </span>
                <span className="text-sm tabular-nums">{customer.orderCount}</span>
                <time className="text-xs text-muted-foreground" dateTime={customer.lastOrderAt}>
                  {customer.lastOrderAt ? new Date(customer.lastOrderAt).toLocaleDateString() : '—'}
                </time>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
