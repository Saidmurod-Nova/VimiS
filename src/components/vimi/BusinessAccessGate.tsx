import { useBusinessAccessGateModel } from '@/features/components/vimi/BusinessAccessGate.model';
import Link from 'next/link';
import { BriefcaseBusiness, Clock3 } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '@/components/vimi/States';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import BusinessCredentials, { CredentialForm } from './BusinessCredentials';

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
    const { current } = model;
    return <BusinessCredentials businessId={current.business_id} key={current.business_id} backHref="/business" />;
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
  if (model.variant === 7) {
    const { current, renewing, resume, leave } = model;
    return (
      <Dialog open onOpenChange={model.onOpenChange}>
        <DialogContent
          className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl bg-card sm:rounded-2xl"
          onInteractOutside={model.onInteractOutside}
        >
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Clock3 aria-hidden className="size-6" />
          </div>
          <div className="space-y-2">
            <DialogTitle>{renewing ? 'Kirishni tasdiqlang' : 'Biznes sessiyasi tugadi'}</DialogTitle>
            <DialogDescription className="break-words leading-6">
              {renewing
                ? `“${current.business_name}”da davom etish uchun biznes login va parolingizni kiriting.`
                : `“${current.business_name}” uchun 30 daqiqalik sessiya tugadi. Shu sahifada davom etasizmi?`}
            </DialogDescription>
          </div>
          {renewing ? (
            <CredentialForm entry={{ ...current, unlocked: false }} entries={[]} />
          ) : (
            <button type="button" className="h-11 rounded-xl bg-primary font-medium text-primary-foreground hover:bg-primary/90" onClick={resume}>
              Davom etish
            </button>
          )}
          <button type="button" className="h-11 rounded-xl border text-sm font-medium hover:bg-muted" onClick={leave}>
            Bizneslarimga qaytish
          </button>
        </DialogContent>
      </Dialog>
    );
  }
  return model.children;
}
