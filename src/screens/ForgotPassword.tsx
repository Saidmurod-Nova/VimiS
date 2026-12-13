'use client';

import AuthCaptcha from '@/components/AuthCaptcha';
import { useForgotPasswordModel } from '@/features/screens/ForgotPassword.model';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, ArrowLeft, Loader2 } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';

export default function ForgotPassword() {
  const model = useForgotPasswordModel();
  const { email, loading, sent, error, handleSubmit } = model;
  return (
    <AuthLayout
      backHref={model.loginHref}
      title="Parolni yangilash"
      subtitle="Parolni tiklash havolasi elektron pochtangizga yuboriladi."
      footer={
        <Link href={model.loginHref} className="text-primary font-medium hover:underline">
          <ArrowLeft className="w-3 h-3 inline mr-1" />
          Kirish sahifasiga qaytish
        </Link>
      }
    >
      {error && <div className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
      {sent ? (
        <p role="status">
          Agar {email} manzilida hisob mavjud bo‘lsa, xatdagi “Yangi parol yaratish” tugmasini bosing.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Elektron pochta</Label>
            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="you@example.com"
                value={email}
                onChange={model.onChangeEmail}
                className="pl-10 h-12"
                required
              />
            </div>
          </div>
          <AuthCaptcha captcha={model.captcha} />
          <Button type="submit" className="w-full h-12 font-medium" disabled={loading || !model.captcha.ready}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Yuborilmoqda...
              </>
            ) : (
              'Havola yuborish'
            )}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
