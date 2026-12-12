'use client';

import { useConfirmationCodeModel } from '@/features/app/tasdiqlash-kodi/page.model';

export default function ConfirmationCode() {
  const model = useConfirmationCodeModel();
  const { code, message, copyCode } = model;
  return (
    <main className="grid min-h-screen place-items-center bg-background p-5">
      <section className="w-full max-w-md space-y-5 rounded-2xl border bg-card p-7 text-card-foreground">
        <img src="/Logo.png" width="48" height="48" alt="VimiS" />
        <h1 className="text-2xl font-semibold">Tasdiqlash kodingiz</h1>
        {code ? (
          <>
            <p className="select-all font-mono text-4xl tracking-widest">{code}</p>
            <button
              type="button"
              onClick={copyCode}
              className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground"
            >
              Kodni nusxalash
            </button>
          </>
        ) : (
          <p>Kodni olish uchun tasdiqlash xatingizni oching.</p>
        )}
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      </section>
    </main>
  );
}
