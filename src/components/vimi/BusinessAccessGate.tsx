import React from "react";
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { BriefcaseBusiness } from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/components/vimi/States";
import { useAuth } from "@/lib/AuthContext";
import { accountApi } from "@/lib/accountApi";
import BusinessCredentials from "./BusinessCredentials";
import { useBusiness } from "@/lib/BusinessContext";

export default function BusinessAccessGate({ children }) {
  const { id, businessId } = useParams();
  const { businesses, loading, error, refresh } = useBusiness();
  const business = businesses.find((item) => item.id === (businessId || id));

  const { user } = useAuth();
  const access = accountApi.useAccessQuery(user?.id || "", { skip: !user, pollingInterval: 60000, refetchOnMountOrArgChange: true });
  const current = access.currentData?.find(item => item.business_id === (businessId || id));
  if (access.isLoading) return <LoadingState className="" />;
  if (access.isError) return <ErrorState title="Biznesga kirishni tekshirib bo‘lmadi." onRetry={access.refetch} className="" />;
  if (current?.configured && !current.unlocked) {
    return (
      <BusinessCredentials businessId={current.business_id} backHref="/business" />
    );
  }
  if (loading) return <LoadingState className="" />;
  if (error) return <ErrorState title={error} onRetry={refresh} className="" />;
  if (!business) {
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
  return children;
}
