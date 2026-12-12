import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRouter, useParams } from 'next/navigation';
import { getProduct, updateProduct } from '@/lib/supabase/supabaseCatalog';
import { useToast } from '@/components/ui/use-toast';
import { useEffect } from 'react';
import { useBusiness } from '@/lib/providers/BusinessContext';

export function useProductEditModel() {
  const { id } = useParams();
  const router = useRouter();
  const { selectedBusiness } = useBusiness();
  const productsPath = `/business/${selectedBusiness?.id}/products`;
  const { toast } = useToast();
  const [{ product }, { product: setProduct }] = useScreenFields('ProductEdit', {
    product: null,
  });
  const [{ loading }, updateView] = useDraft(
    {
      loading: true,
    },
    'ProductEdit',
  );

  useEffect(() => {
    getProduct(id)
      .then((record) => setProduct(record?.business_id === selectedBusiness?.id ? record : null))
      .catch((error) => {
        console.error('Mahsulotni yuklab bo‘lmadi.', error);
        toast({ title: error?.message || 'Mahsulotni yuklab bo‘lmadi.', variant: 'destructive' });
        setProduct(null);
      })
      .finally(() => updateView({ loading: false }));
  }, [id, selectedBusiness?.id]);

  const submit = async (data) => {
    await updateProduct(id, data);
    toast({ title: 'Mahsulot yangilandi' });
    router.push(`${productsPath}/${id}`);
  };

  if (loading) return { variant: 0 as const, id, productsPath };
  if (!product) return { variant: 1 as const, productsPath };

  return { variant: 2 as const, id, productsPath, product, submit };
}
