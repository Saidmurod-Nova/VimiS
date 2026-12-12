import { requireSupabase } from '@/lib/supabase/supabase';
import { marketplaceApi } from '@/lib/api/marketplaceApi';
import type { AppDispatch } from '../store';
import { runRequest } from './runRequest';

export function changeBusinessStatus(id: string, active: boolean, login: string, password: string) {
  return (dispatch: AppDispatch) =>
    dispatch(
      runRequest(`business-status:${id}`, async () => {
        const result = await requireSupabase().rpc('vimis_set_active', {
          bid: id,
          active,
          login: login.trim(),
          password,
        });
        if (result.error || !result.data)
          throw new Error(result.error?.message || 'Shaxsiy biznes logini va parolini tekshiring.');
        dispatch(marketplaceApi.util.invalidateTags(['Catalog', 'Search', 'Product', 'Branch', 'Highlights']));
        return true;
      }),
    );
}
