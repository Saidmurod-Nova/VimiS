'use client';

import { authLink } from '@/lib/auth/authReturnTo';
import AuthCaptcha from '@/components/AuthCaptcha';
import { useLoginModel } from '@/features/screens/Login.model';
import Link from 'next/link';
import { Mail, Lock, Loader2, ShieldCheck } from 'lucide-react';
import GoogleIcon from '@/components/GoogleIcon';
import AuthLayout from '@/components/AuthLayout';
import { PrimaryButton, SecondaryButton } from '@/components/vimi/VimiButton';
import { TextInput } from '@/components/vimi/VimiInput';

export default function Login({denied}:{denied:boolean}) {
  const model = useLoginModel(denied);
  const {
    rawEmail,
    error,
    loading,
    password,
    returnTo,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
    handleGoogle,
  } = model;
  return (
    <AuthLayout
      backHref="/"
      title="Hisobingizga kiring"
      subtitle="Davom etish uchun elektron pochta manzilingiz va parolingizni kiriting."
      footer={
        <>
          Hisobingiz yo'qmi?{' '}
          <Link
            href={authLink('/register', returnTo)}
            className="font-semibold text-primary hover:underline"
          >
            Ro'yxatdan o'tish
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <SecondaryButton type="button" className="h-12 w-full" onClick={handleGoogle} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon className="mr-2 h-5 w-5" />}
          {loading ? 'Kirilmoqda...' : 'Google bilan davom etish'}
        </SecondaryButton>

        <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          YOKI EMAIL ORQALI
          <span className="h-px flex-1 bg-border" />
        </div>

        {error && (
          <div
            role="alert"
            className="border-l-2 border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-semibold text-foreground">
              Elektron pochta
            </label>
            <TextInput
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={rawEmail}
              onChange={handleEmailChange}
              icon={Mail}
              className="w-full"
              inputClassName="text-sm"
              required
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="password" className="text-sm font-semibold text-foreground">
                Parol
              </label>
              <Link href={authLink('/forgot-password', returnTo)} className="text-xs font-semibold text-primary hover:underline">
                Parolni unutdingiz?
              </Link>
            </div>
            <TextInput
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Parolingizni kiriting"
              value={password}
              onChange={handlePasswordChange}
              icon={Lock}
              className="w-full"
              inputClassName="text-sm"
              required
            />
          </div>
          <AuthCaptcha captcha={model.captcha} />
          <PrimaryButton
            type="submit"
            className="mt-2 h-11 w-full rounded-lg text-sm font-semibold"
            disabled={loading || !model.captcha.ready}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Kirilmoqda...
              </>
            ) : (
              'Kirish'
            )}
          </PrimaryButton>
        </form>
      </div>
      <p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
        Hisobingiz xavfsiz himoyalangan
      </p>
    </AuthLayout>
  );
}
