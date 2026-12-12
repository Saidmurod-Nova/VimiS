import { useInventoryEditSheetModel } from '@/features/components/vimi/InventoryEditSheet.model';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { PrimaryButton } from '@/components/vimi/VimiButton';
import Price from '@/components/vimi/Price';

export default function InventoryEditSheet(inputProps: Parameters<typeof useInventoryEditSheetModel>[0]) {
  const model = useInventoryEditSheetModel(inputProps);
  if (model.variant === 0) {
    return null;
  }
  const {
    open,
    onOpenChange,
    branch,
    product,
    stock,
    override,
    available,
    setAvailable,
    saving,
    error,
    changed,
    submit,
    effective,
  } = model;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Stockni yangilash</DialogTitle>
          <DialogDescription>
            {product.name} · {branch.name}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label>Stock (dona)</Label>
            <Input
              type="number"
              min="0"
              inputMode="numeric"
              value={stock}
              onChange={model.onChangeStock}
              className="h-12 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label>Narx (ixtiyoriy — so'm)</Label>
            <Input
              type="number"
              min="0"
              inputMode="numeric"
              value={override}
              onChange={model.onChangeOverride}
              placeholder={`${product.price} (standart narx)`}
              className="h-12 rounded-xl"
            />
            <p className="text-xs text-muted-foreground">Bo'sh qoldirsangiz, biznes narxidan foydalaniladi.</p>
            <div className="rounded-xl bg-secondary/60 p-2.5">
              <span className="text-xs text-muted-foreground">Mijoz ko'radi: </span>
              <Price value={effective} size="sm" className="inline-flex" />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border p-3">
            <div>
              <p className="text-sm font-medium">Sotuvda mavjud</p>
              <p className="text-xs text-muted-foreground">Filialda sotishni yoqish/o'chirish</p>
            </div>
            <Switch checked={available} onCheckedChange={setAvailable} />
          </div>
          {error && <div className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
          <DialogFooter>
            <PrimaryButton type="submit" className="h-11 w-full" disabled={saving || !changed}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saqlanmoqda...
                </>
              ) : (
                'Saqlash'
              )}
            </PrimaryButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
