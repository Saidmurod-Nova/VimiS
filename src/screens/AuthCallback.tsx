'use client';

import { useAuthCallbackModel } from '@/features/screens/AuthCallback.model';
import { Loader2, AlertCircle } from 'lucide-react';

export default function AuthCallback() {
  const model = useAuthCallbackModel();
  if (model.variant === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="flex flex-col items-center gap-3 text-center text-sm text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p>Kirishni yakunlayapmiz...</p>
        </div>
      </div>
    );
  }
  if (model.variant === 1) {
    const { error } = model;
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-2xl border border-destructive/20 bg-card p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-3 h-8 w-8 text-destructive" />
          <h1 className="text-xl font-semibold">Kirishda xatolik</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={model.onClickLogin}
            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Login sahifasiga qaytish
          </button>
        </div>
      </div>
    );
  }
  return null;
}
