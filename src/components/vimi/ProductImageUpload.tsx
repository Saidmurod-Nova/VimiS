import { useProductImageUploadModel } from '@/features/components/vimi/ProductImageUpload.model';
import { Image } from '@/components/ui/image';
import { Upload, Loader2, Package, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import HoldToDeleteButton from './HoldToDeleteButton';

export default function ProductImageUpload(inputProps: Parameters<typeof useProductImageUploadModel>[0]) {
  const model = useProductImageUploadModel(inputProps);
  const { value, onChange, className, loading, inputRef, handle } = model;
  return (
    <div className={cn('space-y-2', className)}>
      <div className="relative aspect-square w-full max-w-[200px] overflow-hidden rounded-2xl border border-border bg-secondary">
        {value ? (
          <>
            <Image src={value} alt="Mahsulot rasmi" fittingType="fill" className="h-full w-full" />
            <HoldToDeleteButton
              onConfirm={model.onConfirmHoldToDeleteButton}
              ariaLabel="Mahsulot rasmini o‘chirish uchun bosib ushlab turing"
              iconOnly
              className="absolute right-2 top-2 h-8 w-8 min-h-8 rounded-full bg-background/90 p-0 text-foreground shadow-sm hover:bg-background"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </HoldToDeleteButton>
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Package className="h-8 w-8 text-muted-foreground/50" aria-hidden="true" />
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={model.onClickButton}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium transition active:scale-95 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Yuklanmoqda...
          </>
        ) : value ? (
          <>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Rasmni almashtirish
          </>
        ) : (
          <>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Rasm yuklash
          </>
        )}
      </button>
      <p className="text-xs text-muted-foreground">PNG yoki JPG. Kvadrat rasm tavsiya etiladi.</p>
      <input ref={inputRef} type="file" accept="image/*" onChange={handle} className="hidden" />
    </div>
  );
}
