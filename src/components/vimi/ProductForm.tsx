import { useProductFormModel } from '@/features/components/vimi/ProductForm.model';
import { Loader2 } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import ProductImageUpload from '@/components/vimi/ProductImageUpload';
import ProductCategorySelect from '@/components/vimi/ProductCategorySelect';
import { TextInput } from '@/components/vimi/VimiInput';
import { PrimaryButton } from '@/components/vimi/VimiButton';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import Price from '@/components/vimi/Price';

// Shared create/edit form. Handles name, description, image, category, price.
// Stock and active status are managed elsewhere (inventory + archive action).
export default function ProductForm(inputProps: Parameters<typeof useProductFormModel>[0]) {
  const model = useProductFormModel(inputProps);
  const {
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
  } = model;
  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title={submitLabel} backTo={backTo} />
      <form
        onSubmit={submit}
        className="grid gap-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[280px_minmax(0,1fr)] lg:p-6"
      >
        <div className="space-y-2 md:self-start">
          <Label>Mahsulot rasmi</Label>
          <ProductImageUpload value={imageUrl} onChange={setImageUrl} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
          <div className="space-y-2">
            <Label>Mahsulot nomi</Label>
            <TextInput
              value={name}
              onChange={model.onChangeName}
              placeholder={model.example.product}
              autoFocus
              required
            />
          </div>

          <ProductCategorySelect businessId={businessId} value={categoryId} onChange={setCategoryId} />

          <div className="space-y-2 sm:col-span-2">
            <Label>Tavsif</Label>
            <Textarea
              value={description}
              onChange={model.onChangeDescription}
              placeholder={model.example.description}
              rows={4}
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label>Narx (so'm)</Label>
            <Input
              type="number"
              min="0"
              inputMode="numeric"
              value={price}
              onChange={model.onChangePrice}
              placeholder={model.example.price}
              className="h-12 rounded-xl"
              required
            />
            {previewPrice !== null && (
              <div className="text-sm text-muted-foreground">
                Ko'rinish: <Price value={previewPrice} size="sm" className="inline-flex" />
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive sm:col-span-2">{error}</div>
          )}

          <div className="sm:col-span-2 sm:flex sm:justify-end">
            <PrimaryButton
              type="submit"
              className="h-12 w-full sm:w-auto sm:min-w-40"
              disabled={loading || !changed}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saqlanmoqda...
                </>
              ) : (
                submitLabel
              )}
            </PrimaryButton>
          </div>
        </div>
      </form>
    </div>
  );
}
