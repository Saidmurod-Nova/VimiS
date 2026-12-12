import { useProtectedRouteModel } from '@/features/components/ProtectedRoute.model';

import UserNotRegisteredError from '@/components/UserNotRegisteredError';

const DefaultFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);

export default function ProtectedRoute(inputProps: Parameters<typeof useProtectedRouteModel>[0]) {
  const model = useProtectedRouteModel(inputProps);
  if (model.variant === 0) {
    const { fallback } = model;
    return fallback === undefined ? <DefaultFallback /> : fallback;
  }
  if (model.variant === 1) {
    return <UserNotRegisteredError />;
  }
  if (model.variant === 2) {
    const { unauthenticatedElement } = model;
    return unauthenticatedElement;
  }
  if (model.variant === 3) {
    const { unauthenticatedElement } = model;
    return unauthenticatedElement;
  }
  const { children } = model;
  return children;
}
