import { useRouter } from 'next/navigation';
import { createProduct } from '@/lib/supabase/supabaseCatalog';
import { useBusiness } from '@/lib/providers/BusinessContext';
import { useToast } from '@/components/ui/use-toast';

export function useProductCreateModel() {
  const router = useRouter();
  const { selectedBusiness: biz } = useBusiness();
  const productsPath = biz ? `/business/${biz.id}/products` : '/business';
  const { toast } = useToast();

  if (!biz) return { variant: 0 as const, productsPath };

  const submit = async (data) => {
    const product = await createProduct({ business_id: biz.id, ...data });
    toast({ title: 'Mahsulot yaratildi' });
    router.push(`${productsPath}/${product.id}`);
  };

  return { variant: 1 as const, biz, productsPath, submit };
}
