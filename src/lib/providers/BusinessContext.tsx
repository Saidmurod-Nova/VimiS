import React, { createContext, useContext, useEffect, useCallback } from "react";
import { usePathname } from 'next/navigation';
import { useAuth } from "@/lib/providers/AuthContext";
import { accountApi } from "@/lib/api/accountApi";
import { useDispatch, useSelector } from "react-redux";
import { preferences } from '@/lib/store/slices/preferences';
import { type State, type AppDispatch } from '@/lib/store/store';

const BusinessContext = createContext(null);

export function BusinessProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const userId = user?.id || "";
  const dispatch = useDispatch<AppDispatch>();
  const query = accountApi.useBusinessesQuery(userId, { skip: !isAuthenticated || !userId });
  const businesses = query.currentData || [];
  const loading = query.isFetching;
  const error = query.error && 'message' in query.error ? query.error.message : "";
  const selectedBranchId = useSelector((state: State) => state.preferences.branchId);
  const setSelectedBranchId = useCallback((id: string) => dispatch(preferences.actions.selectBranch(id)), [dispatch]);

  const workspaceId = pathname.match(/^\/business\/([^/]+)/)?.[1];
  const activeBusinessId = workspaceId && workspaceId !== "new" ? workspaceId : null;

  useEffect(() => {
    setSelectedBranchId("all");
  }, [activeBusinessId, user?.id, setSelectedBranchId]);

  const refresh = async () => userId ? (await query.refetch()).data || [] : [];
  const rememberBusiness = useCallback((business) => {
    if (!business?.id || !userId) return;
    dispatch(accountApi.util.updateQueryData("businesses", userId, current => [
      business, ...current.filter(item => item.id !== business.id),
    ]));
  }, [dispatch, userId]);

  const selectedBusiness = businesses.find((b) => b.id === activeBusinessId) || null;

  return (
    <BusinessContext.Provider
      value={{
        businesses,
        loading,
        error,
        selectedBusiness,
        workspaceId: workspaceId === "new" ? null : workspaceId,
        rememberBusiness,
        selectedBranchId,
        selectBranch: setSelectedBranchId,
        refresh,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
}

export const useBusiness = () => useContext(BusinessContext);