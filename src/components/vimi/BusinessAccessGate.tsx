import { useBusinessAccessGateModel } from '@/features/components/vimi/BusinessAccessGate.model';
import Link from 'next/link';
import { BriefcaseBusiness } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';
import BusinessCredentials from './BusinessCredentials';

export default function BusinessAccessGate(inputProps: Parameters<typeof useBusinessAccessGateModel>[0]) {
  const model = useBusinessAccessGateModel(inputProps);
  if (model.variant === 0) {
    return <LoadingState className="" />;
  }
  if (model.variant === 1) {
    const { access } = model;
    return <ErrorState title="Biznesga kirishni tekshirib bo‘lmadi." onRetry={access.refetch} className="" />;
  }
  if (model.variant === 2) {
    const { businessId, current } = model;
    return <BusinessCredentials businessId={current.business_id} backHref="/business" />;
  }
  if (model.variant === 3) {
    return <LoadingState className="" />;
  }
  if (model.variant === 4) {
    const { error, refresh } = model;
    return <ErrorState title={error} onRetry={refresh} className="" />;
  }
  if (model.variant === 5) {
    return (
      <EmptyState
        icon={BriefcaseBusiness}
        title="Biznes topilmadi yoki ruxsat yo‘q"
        description="Bu biznes boshqaruviga faqat egasi yoki ruxsat etilgan menejer kira oladi."
        className=""
        action={
          <Link href="/business" className="text-sm font-medium text-primary hover:underline">
            Bizneslarimga qaytish
          </Link>
        }
      />
    );
  }
  const { children } = model;
  return children;
}
