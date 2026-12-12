import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useTableRevision } from '@/lib/store/hooks/useTableRevision';
import { useCallback, useEffect } from 'react';
import { categoryExamples } from '@/lib/business/categoryExamples';
import { useBusiness } from '@/lib/providers/BusinessContext';
import {
  createProductCategory,
  deleteProductCategory,
  updateProductCategory,
} from '@/lib/supabase/supabaseRelations';
import { listProductCategories, listProducts } from '@/lib/supabase/supabaseCatalog';
import { useToast } from '@/components/ui/use-toast';

export function useCategoriesModel() {
  const revision = useTableRevision('product_categories', 'products');
  const { selectedBusiness: biz, loading: bizLoading } = useBusiness();
  const { toast } = useToast();
  const [{ categories, products }, { categories: setCategories, products: setProducts }] = useScreenFields(
    'Categories',
    {
      categories: [],
      products: [],
    },
  );
  const [{ loading, creating, savingId, error }, updateView] = useDraft(
    {
      loading: true,
      creating: false,
      savingId: null as string | null,
      error: '',
    },
    'Categories',
  );
  const [{ newName, editingId, editName }, update] = useDraft(
    { newName: '', editingId: null as string | null, editName: '' },
    biz?.id,
  );
  const productsPath = biz ? `/business/${biz.id}/products` : '/business';

  const load = useCallback(async () => {
    if (!biz?.id) {
      setCategories([]);
      setProducts([]);
      updateView({ loading: false });
      return;
    }
    updateView({ loading: true });
    updateView({ error: '' });
    try {
      const [c, p] = await Promise.all([
        listProductCategories(biz.id),
        listProducts({ businessId: biz.id, includeInactive: true, limit: 200 }),
      ]);
      setCategories(c || []);
      setProducts(p || []);
    } catch (loadError) {
      console.error('Mahsulot kategoriyalarini yuklab bo‘lmadi.', loadError);
      updateView({ error: loadError?.message || 'Mahsulot kategoriyalarini yuklab bo‘lmadi.' });
      setCategories([]);
      setProducts([]);
    } finally {
      updateView({ loading: false });
    }
  }, [biz?.id]);

  useEffect(() => {
    load();
  }, [load, revision]);

  const countByCategory = (catId) => products.filter((p) => p.category_id === catId).length;

  const create = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    if (
      categories.some(
        (category) => category.name.localeCompare(newName.trim(), undefined, { sensitivity: 'base' }) === 0,
      )
    ) {
      toast({ title: 'Bu kategoriya allaqachon mavjud', variant: 'destructive' });
      return;
    }
    updateView({ creating: true });
    try {
      const created = await createProductCategory(biz.id, newName);
      setCategories((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
      update({ newName: '' });
    } catch (err) {
      toast({ title: err.message || 'Kategoriya yaratilmadi', variant: 'destructive' });
    } finally {
      updateView({ creating: false });
    }
  };

  const saveEdit = async (catId) => {
    if (savingId || !editName.trim() || editName.trim() === categories.find((c) => c.id === catId)?.name.trim())
      return;
    updateView({ savingId: catId });
    try {
      await updateProductCategory(catId, editName);
      setCategories((prev) => prev.map((c) => (c.id === catId ? { ...c, name: editName.trim() } : c)));
      update({ editingId: null });
    } catch (err) {
      toast({ title: err.message || 'Yangilanmadi', variant: 'destructive' });
    } finally {
      updateView({ savingId: null });
    }
  };

  const remove = async (cat) => {
    const count = countByCategory(cat.id);
    if (count > 0) {
      toast({
        title: 'Bu kategoriyada mahsulotlar mavjud',
        description: "Avval mahsulotlarni boshqa kategoriyaga o'tkazing.",
        variant: 'destructive',
      });
      return;
    }
    try {
      await deleteProductCategory(cat.id);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    } catch (err) {
      toast({ title: err.message || "O'chirilmadi", variant: 'destructive' });
    }
  };

  if (bizLoading || loading) return { variant: 0 as const, productsPath };
  if (!biz) return { variant: 1 as const, productsPath };

  return {
    example: categoryExamples(biz.category_name),
    variant: 2 as const,
    categories,
    creating,
    savingId,
    error,
    newName,
    editingId,
    editName,
    productsPath,
    load,
    countByCategory,
    create,
    onChangeNewName: (e) => update({ newName: e.target.value }),
    onChangeEditName: (e) => update({ editName: e.target.value }),
    onClickSaveEdit: (c) => () => saveEdit(c.id),
    onClickEditingId: (c) => () => {
      update({ editingId: c.id, editName: c.name });
    },
    onConfirmC: (c) => () => remove(c),
  };
}
