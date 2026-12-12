import { useBusinessProfileModel } from '@/features/screens/seller/BusinessProfile.model';
import BusinessCredentials from '@/components/vimi/BusinessCredentials';
import { Plus } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import BusinessHeader from '@/components/vimi/business/BusinessHeader';
import BranchesTab from '@/components/vimi/business/BranchesTab';
import SettingsTab from '@/components/vimi/business/SettingsTab';
import CouriersTab from '@/components/vimi/business/CouriersTab';
import { SecondaryButton } from '@/components/vimi/VimiButton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { LoadingState, EmptyState, ErrorState } from '@/components/vimi/States';

export default function BusinessProfile() {
  const model = useBusinessProfileModel();
  if (model.variant === 0) {
    return (
      <div className="space-y-4">
        <PageHeader title="Biznes" subtitle="" action={null} backTo="/business" className="" />
        <LoadingState className="" />
      </div>
    );
  }
  if (model.variant === 1) {
    const { error, loadBusiness } = model;
    return (
      <div className="space-y-4">
        <PageHeader title="Biznes" subtitle="" action={null} backTo="/business" className="" />
        {error ? (
          <ErrorState title={error} description="" onRetry={loadBusiness} className="" />
        ) : (
          <EmptyState icon={undefined} title="Biznes topilmadi" description="" action={null} className="" />
        )}
      </div>
    );
  }
  const { businessId, targetBusinessId, searchParams, business, branches, setBusiness } = model;
  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Biznes sozlamalari"
        subtitle={business.name}
        backTo={`/business/${targetBusinessId}`}
        className=""
        action={
          <SecondaryButton className="h-10" onClick={model.onClickBusiness}>
            <Plus className="mr-1 h-4 w-4" />
            Filial
          </SecondaryButton>
        }
      />

      <BusinessHeader business={business} branchCount={branches.length} />
      <Tabs
        value={
          searchParams.get('tab') === 'branches'
            ? 'branches'
            : searchParams.get('tab') === 'couriers'
              ? 'couriers'
              : 'settings'
        }
        onValueChange={model.onValueChangeCouriersSettings}
      >
        <TabsList className="grid h-auto w-full grid-cols-3 rounded-xl p-1 sm:max-w-md">
          <TabsTrigger value="settings">Sozlamalar</TabsTrigger>
          <TabsTrigger value="branches">Filiallar</TabsTrigger>
          <TabsTrigger value="couriers">Kuryerlar</TabsTrigger>
        </TabsList>
        <TabsContent
          value="branches"
          className="mt-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6"
        >
          <BranchesTab businessId={targetBusinessId} branches={branches} />
        </TabsContent>
        <TabsContent
          value="couriers"
          className="mt-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6"
        >
          <CouriersTab businessId={targetBusinessId} />
        </TabsContent>
        <TabsContent value="settings" className="mt-5 space-y-6">
          <SettingsTab business={business} onUpdated={setBusiness} />
          <BusinessCredentials businessId={targetBusinessId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
