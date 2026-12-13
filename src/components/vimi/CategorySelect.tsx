import Spinner from '@/components/Spinner';
import { useCategorySelectModel } from '@/features/components/vimi/CategorySelect.model';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export default function CategorySelect(inputProps: Parameters<typeof useCategorySelectModel>[0]) {
  const model = useCategorySelectModel(inputProps);
  const { value, label, id, items, loading, error } = model;
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label} <span aria-hidden="true">*</span>
      </Label>
      {error ? (
        <div className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          <p role="alert">{error}</p>
          <button type="button" className="mt-2 font-medium underline" onClick={model.onClickSetReloadKey}>
            Qayta urinish
          </button>
        </div>
      ) : (
        <Select value={value} disabled={loading || items.length === 0} onValueChange={model.onValueChangeValue}>
          <SelectTrigger
            id={id}
            aria-required="true"
            className="h-12 rounded-xl border-transparent bg-secondary/70"
          >
            {loading && <Spinner />}
            <SelectValue placeholder={loading ? 'Yuklanmoqda...' : 'Kategoriyani tanlang'} />
          </SelectTrigger>
          <SelectContent>
            {items.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
