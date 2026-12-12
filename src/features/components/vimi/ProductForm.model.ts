import { categoryExamples } from '@/lib/business/categoryExamples';
import { useBusiness } from '@/lib/providers/BusinessContext';
import { useDraft, hasChanges } from '@/lib/store/hooks/useDraft';
import { parsePrice } from '@/lib/business/inventory';

export function useProductFormModel({
  businessId,
  initial = undefined,
  onSubmit,
  submitLabel = 'Mahsulot yaratish',
  backTo,
}) {
  const { businesses } = useBusiness();
  const example = categoryExamples(businesses.find((b) => b.id === businessId)?.category_name);
  const defaults = {
    name: initial?.name || '',
    description: initial?.description || '',
    categoryId: initial?.category_id || '',
    imageUrl: initial?.image_url || '',
    price: initial?.price != null ? String(initial.price) : '',
  };
  const [{ name, description, categoryId, imageUrl, price }, patchDraft] = useDraft(defaults, initial?.id);
  const setCategoryId = (categoryId: typeof defaults.categoryId) => patchDraft({ categoryId });
  const setImageUrl = (imageUrl: typeof defaults.imageUrl) => patchDraft({ imageUrl });
  const [{ loading, error }, updateView] = useDraft(
    {
      loading: false,
      error: '',
    },
    'ProductForm',
  );

  const previewPrice = parsePrice(price);

  const changed =
    !initial ||
    hasChanges(
      { ...defaults, price: initial.price },
      { name, description, categoryId, imageUrl, price: previewPrice },
    );
  const submit = async (e) => {
    e.preventDefault();
    if (!changed || loading) return;
    updateView({ error: '' });
    if (!name.trim()) {
      updateView({ error: 'Mahsulot nomi majburiy' });
      return;
    }
    const numPrice = parsePrice(price);
    if (numPrice === null || numPrice < 0) {
      updateView({ error: "Narx noto'g'ri" });
      return;
    }
    updateView({ loading: true });
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        category_id: categoryId || null,
        image_url: imageUrl || null,
        price: numPrice,
      });
    } catch (err) {
      updateView({ error: err.message || "Ma'lumotlarni tekshirib qayta urinib ko'ring" });
    } finally {
      updateView({ loading: false });
    }
  };

  return {
    example,
    businessId,
    onSubmit,
    submitLabel,
    backTo,
    name,
    description,
    categoryId,
    imageUrl,
    price,
    setCategoryId,
    setImageUrl,
    loading,
    error,
    previewPrice,
    changed,
    submit,
    onChangeName: (e) => patchDraft({ name: e.target.value }),
    onChangeDescription: (e) => patchDraft({ description: e.target.value }),
    onChangePrice: (e) => patchDraft({ price: e.target.value }),
  };
}
