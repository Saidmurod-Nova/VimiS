import { LoaderCircle } from 'lucide-react';

export default function AccountLoader() {
  return (
    <div role="status" className="flex min-h-svh flex-col items-center justify-center gap-3 bg-background">
      <LoaderCircle aria-hidden="true" className="size-9 animate-spin text-primary motion-reduce:animate-none" />
      <span className="text-sm font-medium text-muted-foreground">Hisob tekshirilmoqda…</span>
    </div>
  );
}
