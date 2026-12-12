import { useRouter } from 'next/navigation';

export function useBranchComparisonModel({ branches, businessId }) {
  const router = useRouter();
  if (!branches || branches.length === 0) {
    return { variant: 0 as const };
  }
  return {
    variant: 1 as const,
    branches,
    onClickBusiness: (b) => () => router.push(`/business/${businessId}/branches/${b.branchId}`),
  };
}
