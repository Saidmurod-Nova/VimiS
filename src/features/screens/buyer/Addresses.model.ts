import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRouter } from 'next/navigation';
import { deleteAddress, saveAddress } from '@/lib/supabase/supabaseRelations';
import { useAuth } from '@/lib/providers/AuthContext';
import { accountApi } from '@/lib/api/accountApi';
import { useToast } from '@/components/ui/use-toast';

export function useAddressesModel() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const query = accountApi.useAddressesQuery(user?.id || '', { skip: !user?.id });
  const addresses = query.currentData;
  const loading = query.isLoading;
  const error = query.isError && 'Manzillar yuklanmadi';
  const load = query.refetch;
  const [{ removing, defaulting }, updateView] = useDraft(
    {
      removing: false,
      defaulting: null as string | null,
    },
    'Addresses',
  );

  const onRemove = async (id) => {
    updateView({ removing: true });
    try {
      await deleteAddress(id);
      toast({ title: "Manzil o'chirildi" });
      await load();
    } catch (e) {
      toast({ title: e?.response?.data?.error || "O'chirib bo'lmadi", variant: 'destructive' });
    } finally {
      updateView({ removing: false });
    }
  };

  const setDefault = async (a) => {
    updateView({ defaulting: a.id });
    try {
      await saveAddress({ addressId: a.id, ...a, isDefault: true });
      toast({ title: 'Asosiy manzil belgilandi' });
      await load();
    } catch (e) {
      toast({ title: e?.response?.data?.error || 'Yangilanmadi', variant: 'destructive' });
    } finally {
      updateView({ defaulting: null });
    }
  };

  return {
    addresses,
    loading,
    error,
    load,
    removing,
    defaulting,
    onClickAddresses: () => router.push('/addresses/new'),
    onClickSetDefault: (a) => () => setDefault(a),
    onClickAddresses2: (a) => () => router.push(`/addresses/${a.id}/edit`),
    onConfirmA: (a) => () => onRemove(a.id),
  };
}
