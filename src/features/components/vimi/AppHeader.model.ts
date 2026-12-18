import { isSupabaseMode } from '@/lib/supabase/supabase';
import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/lib/providers/AuthContext';
import { useCart } from '@/lib/providers/CartContext';
import { useTheme } from '@/lib/providers/ThemeContext';
import { useBusiness } from '@/lib/providers/BusinessContext';
import { supabase } from '@/lib/supabase/supabase';

export function useAppHeaderModel({
  isSeller,
  isSidebarOpen,
  onToggleSidebar,
  onToggleMobileNav,
  isMobileNavOpen,
  showBusinessSelector = true,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const { theme, toggleTheme, design, toggleDesign } = useTheme();
  const { businesses, selectedBusiness, selectedBranchId, selectBranch } = useBusiness();
  const [
    { query, branches, branchesRetry },
    { query: setQuery, branches: setBranches, branchesRetry: setBranchesRetry },
  ] = useScreenFields('AppHeader', {
    query: searchParams.get('q') || '',
    branches: [],
    branchesRetry: 0,
  });
  const [{ branchesLoading, branchesError }, updateView] = useDraft(
    {
      branchesLoading: false,
      branchesError: false,
    },
    'AppHeader',
  );
  const searchValue = searchParams.get('q') || '';
  const businessBase = selectedBusiness?.id ? `/business/${selectedBusiness.id}` : '/business';
  const profilePath = isSeller ? `${businessBase}/settings` : '/profile';
  const ordersPath = isSeller ? `${businessBase}/orders` : '/orders';

  const displayName = user?.full_name || user?.email || 'Profil';

  useEffect(() => {
    setQuery(searchValue);
  }, [searchValue]);

  useEffect(() => {
    if (!isSeller || !selectedBusiness?.id) {
      setBranches([]);
      updateView({ branchesLoading: false });
      updateView({ branchesError: false });
      return undefined;
    }

    let cancelled = false;
    const loadBranches = async () => {
      updateView({ branchesLoading: true });
      updateView({ branchesError: false });
      try {
        let list;
        if (!supabase) throw new Error('Supabase client is not configured');
        const { data, error } = await supabase.from('branches').select('*').eq('business_id', selectedBusiness.id);
        if (error) throw error;
        list = data || [];
        if (!cancelled) setBranches(list);
      } catch (error) {
        if (!cancelled) {
          setBranches([]);
          updateView({ branchesError: true });
          toast.error(error?.message || 'Filiallarni yuklab bo‘lmadi.');
        }
      } finally {
        if (!cancelled) updateView({ branchesLoading: false });
      }
    };

    loadBranches();
    return () => {
      cancelled = true;
    };
  }, [isSeller, selectedBusiness?.id, branchesRetry]);

  const submitSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/search?q=${encodeURIComponent(value)}` : '/search');
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      toast.error(error?.message || 'Hisobdan chiqib bo‘lmadi. Qayta urinib ko‘ring.');
    }
  };

  const handleBusinessSelect = (id) => {
    if (id !== selectedBusiness?.id) router.push(`/business/${id}`);
  };

  return {
    isSupabaseMode,
    isSeller,
    isSidebarOpen,
    onToggleSidebar,
    onToggleMobileNav,
    isMobileNavOpen,
    showBusinessSelector,
    user,
    totalItems,
    theme,
    toggleTheme,
    design,
    toggleDesign,
    businesses,
    selectedBusiness,
    selectedBranchId,
    selectBranch,
    query,
    branches,
    branchesLoading,
    branchesError,
    profilePath,
    ordersPath,
    displayName,
    submitSearch,
    handleLogout,
    handleBusinessSelect,
    onChangeQuery: (event) => setQuery(event.target.value),
    onClickSearch: () => router.push('/search'),
    onAddBranchBranchSelectorSheet: () => router.push(`${businessBase}/branches/new`),
    onClickSetBranchesRetry: () => setBranchesRetry((retry) => retry + 1),
    onSelectDropdownMenuItem: () => router.push('/'),
  };
}
