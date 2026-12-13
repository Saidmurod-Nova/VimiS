import React, {
  createContext,
  useContext,
  useEffect,
  useCallback,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { preferences } from '@/lib/store/slices/preferences';
import { type State, type AppDispatch } from '@/lib/store/store';
import { accountApi } from '@/lib/api/accountApi';
import { supabase } from '@/lib/supabase/supabase';
import { useAuth } from '@/lib/providers/AuthContext';

const BuyerContext = createContext(null);
const LOC_KEY = 'vimi:selectedLocation';

export function BuyerProvider({ children }) {
  const allowed=useSelector((state:State)=>state.preferences.consent==='all');
  const { user, updateUser } = useAuth();
  const selectedLocation = useSelector(
    (state: State) => state.preferences.location,
  );
  const userId = user?.id || '';
  const dispatch = useDispatch<AppDispatch>();
  const storeQuery = accountApi.useStoresQuery(userId, { skip: !userId });
  const stores = storeQuery.currentData || { items: [], favorites: [] };
  const loading = storeQuery.isFetching;
  const refresh = useCallback(async () => {
    if (userId) await storeQuery.refetch();
  }, [userId, storeQuery.refetch]);
  const setStores = useCallback(
    (recipe) => {
      if (userId)
        dispatch(accountApi.util.updateQueryData('stores', userId, recipe));
    },
    [dispatch, userId],
  );
  useEffect(() => {
    let location = user?.selected_location || null;
    if (!userId && allowed) {
      try {
        location = JSON.parse(localStorage.getItem(LOC_KEY) || 'null');
      } catch {
        location = null;
      }
    }
    dispatch(preferences.actions.selectLocation(location));
  }, [dispatch, userId, user?.selected_location,allowed]);

  const setLocation = useCallback(
    async (loc) => {
      if (user) await updateUser({ selected_location: loc });
      dispatch(preferences.actions.selectLocation(loc));
      if (!user && allowed) {
        if (loc) localStorage.setItem(LOC_KEY, JSON.stringify(loc));
        else localStorage.removeItem(LOC_KEY);
      }
    },
    [dispatch, user, updateUser,allowed],
  );

  const connectStore = useCallback(
    async (storeId) => {
      if (!user) throw new Error('Authentication required');
      let lookup = await supabase
        .from('businesses')
        .select('id')
        .eq('id', storeId)
        .maybeSingle();
      if (lookup.error) throw lookup.error;
      if (!lookup.data) {
        lookup = await supabase
          .from('businesses')
          .select('id')
          .eq('store_id', storeId)
          .maybeSingle();
        if (lookup.error) throw lookup.error;
      }
      if (!lookup.data) throw new Error('Do‘kon topilmadi');
      const { data, error } = await supabase
        .from('saved_stores')
        .upsert(
          { user_id: user.id, business_id: lookup.data.id },
          { onConflict: 'user_id,business_id' },
        )
        .select('id,business_id')
        .single();
      if (error) throw error;
      await refresh();
      return data;
    },
    [refresh, user],
  );

  const markVisited = useCallback(
    async (businessId) => {
      try {
        if (!user) return;
        const { error } = await supabase.from('saved_stores').upsert(
          {
            user_id: user.id,
            business_id: businessId,
            last_visited_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,business_id' },
        );
        if (error) throw error;
      } catch {}
      // Refresh in background so recently-visited ordering stays current.
      refresh();
    },
    [refresh, user],
  );

  const isFavorite = useCallback(
    (businessId) => stores.favorites.some((f) => f.business.id === businessId),
    [stores],
  );

  const toggleFavorite = useCallback(
    async (businessId, businessObj) => {
      const existing = stores.favorites.find(
        (f) => f.business.id === businessId,
      );
      // Optimistic update for immediate UI feedback.
      setStores((prev) => {
        if (existing)
          return {
            ...prev,
            favorites: prev.favorites.filter(
              (f) => f.business.id !== businessId,
            ),
          };
        const biz =
          businessObj ||
          prev.favorites.find((f) => f.business.id === businessId)?.business ||
          prev.items.find((i) => i.business.id === businessId)?.business;
        return biz
          ? {
              ...prev,
              favorites: [
                ...prev.favorites,
                {
                  business: biz,
                  favorite_id: 'temp',
                  location: '',
                  branch_count: 0,
                  has_new: false,
                  is_favorite: true,
                },
              ],
            }
          : prev;
      });
      try {
        if (existing && 'favorite_id' in existing) {
          const { error } = await supabase
            .from('favorite_stores')
            .delete()
            .eq('id', existing.favorite_id)
            .eq('user_id', user.id);
          if (error) throw error;
        } else if (user) {
          const { error } = await supabase
            .from('favorite_stores')
            .insert({ user_id: user.id, business_id: businessId });
          if (error) throw error;
        }
      } catch (e) {
        await refresh(); // revert optimistic change
        throw e;
      }
      await refresh();
    },
    [stores, user, refresh],
  );

  const removeSavedStore = useCallback(
    async (savedId) => {
      setStores((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.saved.id !== savedId),
      }));
      try {
        const { error } = await supabase
          .from('saved_stores')
          .delete()
          .eq('id', savedId)
          .eq('user_id', user.id);
        if (error) throw error;
      } catch (e) {
        await refresh();
        throw e;
      }
      await refresh();
    },
    [refresh, user],
  );

  return (
    <BuyerContext.Provider
      value={{
        selectedLocation,
        setLocation,
        stores,
        loading,
        refresh,
        connectStore,
        markVisited,
        isFavorite,
        toggleFavorite,
        removeSavedStore,
      }}
    >
      {children}
    </BuyerContext.Provider>
  );
}

export const useBuyer = () => useContext(BuyerContext);
