import { useLogoUploadModel } from '@/features/components/vimi/LogoUpload.model';
import { Image } from '@/components/ui/image';
import { Upload, Loader2, Store } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LogoUpload(inputProps: Parameters<typeof useLogoUploadModel>[0]) {
  const model = useLogoUploadModel(inputProps);
  const { value, onChange, className, loading, inputRef, handle } = model;
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-secondary">
        {value ? (
          <Image src={value} alt="Logo" fittingType="fill" className="h-full w-full" />
        ) : (
          <Store className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        )}
      </span>
      <div>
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
          ) : (
            <>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Logo yuklash
            </>
          )}
        </button>
        <p className="mt-1 text-xs text-muted-foreground">PNG yoki JPG. Ochiq logo.</p>
        <input ref={inputRef} type="file" accept="image/*" onChange={handle} className="hidden" />
      </div>
    </div>
  );
}
