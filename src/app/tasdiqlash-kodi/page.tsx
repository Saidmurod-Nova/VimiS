'use client';

import { useEffect, useState } from 'react';

export default function ConfirmationCode() {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    const fragment = window.location.hash.slice(1);
    if (/^\d{6}$/.test(fragment)) setCode(fragment);
    if (fragment) window.history.replaceState(null, '', window.location.pathname);
  }, []);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage('Kod nusxalandi. Ro‘yxatdan o‘tish oynasiga qaytib, kodni kiriting.');
    } catch {
      setMessage('Kodni belgilab, qurilmangizdagi «Nusxalash» buyrug‘ini tanlang.');
    }
  }

  return <main className="grid min-h-screen place-items-center bg-background p-5">
    <section className="w-full max-w-md space-y-5 rounded-2xl border bg-card p-7 text-card-foreground">
      <img src="/Logo.png" width="48" height="48" alt="VimiS" />
      <h1 className="text-2xl font-semibold">Tasdiqlash kodingiz</h1>
      {code ? <>
        <p className="select-all font-mono text-4xl tracking-widest">{code}</p>
        <button type="button" onClick={copyCode} className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground">Kodni nusxalash</button>
      </> : <p>Kodni olish uchun tasdiqlash xatingizni oching.</p>}
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
    </section>
  </main>;
}
