import { useBranchAssignSheetModel } from '@/features/components/vimi/BranchAssignSheet.model';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import { PrimaryButton } from '@/components/vimi/VimiButton';

// Assign a product to selected branches (creates inventory with stock 0).
export default function BranchAssignSheet(inputProps: Parameters<typeof useBranchAssignSheetModel>[0]) {
  const model = useBranchAssignSheetModel(inputProps);
  if (model.variant === 0) {
    return null;
  }
  const { open, onOpenChange, product, selected, saving, error, submit, available } = model;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Mahsulotni filiallarga qo'shish</DialogTitle>
          <DialogDescription>{product.name}</DialogDescription>
        </DialogHeader>
        {available.length === 0 ? (
          <p className="rounded-xl bg-secondary/60 p-4 text-sm text-muted-foreground">
            Barcha faol filiallarda allaqachon qo'shilgan.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="space-y-1.5">
              {available.map((b) => (
                <label
                  key={b.id}
                  className="flex items-center gap-3 rounded-xl border border-border p-3 cursor-pointer"
                >
                  <Checkbox checked={selected.includes(b.id)} onCheckedChange={model.onCheckedChangeBId(b)} />
                  <span className="text-sm font-medium">{b.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{b.city}</span>
                </label>
              ))}
            </div>
            {error && <div className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <DialogFooter>
              <PrimaryButton type="submit" className="h-11 w-full" disabled={saving || !selected.length}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Qo'shilmoqda...
                  </>
                ) : (
                  'Saqlash'
                )}
              </PrimaryButton>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
