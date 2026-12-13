'use client';

import AuthCaptcha from '@/components/AuthCaptcha';
import Spinner from '@/components/Spinner';
import { useRegisterModel } from '@/features/screens/Register.model';
import Link from 'next/link';
import { Label } from '@/components/ui/label';
import { User, Phone, Mail, Lock, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import GoogleIcon from '@/components/GoogleIcon';
import { authLink, safeReturnTo } from '@/lib/auth/authReturnTo';
import { PrimaryButton, SecondaryButton } from '@/components/vimi/VimiButton';
import { TextInput } from '@/components/vimi/VimiInput';

export default function Register(inputProps: Parameters<typeof useRegisterModel>[0]) {
  const loginHref = authLink('/login', safeReturnTo());
  const model = useRegisterModel(inputProps);
  if (model.variant === 0) {
    return <p role="status"><Spinner />Yuklanmoqda…</p>;
  }
  if (model.variant === 1) {
    const { error, loading, secondsLeft, resending, email, handleResend } = model;
    return (
      <AuthLayout
        backHref={authLink('/register', safeReturnTo())}
        title="Elektron pochtangizni tasdiqlang"
        subtitle={`${email} manziliga kelgan xatdagi “Emailni tasdiqlash” tugmasini bosing. Xat ko‘rinmasa, spam jildini tekshiring.`}
      >
        {error && (
          <div role="alert" className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Hisobingizni tasdiqlagan bo‘lsangiz,{' '}
          <Link href={loginHref} className="text-primary underline">
            hisobingizga kiring
          </Link>
          .
        </p>
        <AuthCaptcha captcha={model.captcha} />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Xat kelmadi?{' '}
          <button
            type="button"
            onClick={handleResend}
            disabled={loading || resending || secondsLeft > 0 || !model.captcha.ready}
            className="font-medium text-primary enabled:hover:underline disabled:text-muted-foreground"
          >
            {resending && <Spinner />}
            {resending
              ? 'Yuborilmoqda…'
              : secondsLeft > 0
                ? `Qayta yuborish (${secondsLeft} soniya)`
                : 'Qayta yuborish'}
          </button>
        </p>
      </AuthLayout>
    );
  }
  const { fullName, phone, rawEmail, error, loading, password, confirmPassword, handleSubmit, handleGoogle } =
    model;
  return (
    <AuthLayout
      backHref={loginHref}
      title="Hisob yaratish"
      subtitle="Boshlash uchun ro'yxatdan o'ting"
      footer={
        <>
          Hisobingiz bormi?{' '}
          <Link
            href={loginHref}
            className="font-medium text-primary hover:underline"
          >
            Kirish
          </Link>
        </>
      }
    >
      <SecondaryButton className="h-12 w-full" onClick={handleGoogle} disabled={loading}>
        {loading ? <Spinner /> : <GoogleIcon className="mr-2 w-5 h-5" />}
        Google bilan davom etish
      </SecondaryButton>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-3 text-muted-foreground">yoki</span>
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">To'liq ism</Label>
          <TextInput
            id="fullName"
            autoComplete="name"
            placeholder="Ism Familiya"
            value={fullName}
            onChange={model.onChangeFullName}
            icon={User}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Telefon raqam</Label>
          <div className="relative">
            <TextInput
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+998 90 123 45 67"
              value={phone}
              onChange={model.onChangePhone}
              icon={Phone}
              inputClassName="pr-11"
              aria-describedby="phone-status"
              aria-invalid={model.phoneStatus === 'invalid'}
              required
            />
            <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
              {model.phoneStatus === 'checking' && <Spinner className="size-5 text-primary" />}
              {model.phoneStatus === 'valid' && <CheckCircle2 className="size-5 text-primary" />}
              {model.phoneStatus === 'invalid' && <AlertCircle className="size-5 text-destructive" />}
            </span>
          </div>
          <p id="phone-status" role="status" className="text-xs text-muted-foreground">
            {model.phoneStatus === 'checking' && 'Raqam tekshirilmoqda…'}
            {model.phoneStatus === 'valid' && 'Telefon raqami formati to‘g‘ri.'}
            {model.phoneStatus === 'local' && 'Raqam ro‘yxatdan o‘tishda mahalliy qoidalar bilan tekshiriladi.'}
            {model.phoneStatus === 'invalid' && <span className="text-destructive">Raqam noto‘g‘ri. +998 kodini va raqamni tekshiring.</span>}
            {model.phoneStatus === 'idle' && 'Raqam formati Veriphone orqali tekshiriladi. SMS yuborilmaydi.'}
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Elektron pochta</Label>
          <TextInput
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={rawEmail}
            onChange={model.onChangeEmail}
            icon={Mail}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Parol</Label>
          <TextInput
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={password}
            onChange={model.onChangePassword}
            icon={Lock}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Parolni tasdiqlang</Label>
          <TextInput
            id="confirm"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={model.onChangeConfirm}
            icon={Lock}
            required
          />
        </div>
        <AuthCaptcha captcha={model.captcha} />
        <PrimaryButton type="submit" className="h-12 w-full" disabled={loading || !model.captcha.ready || !model.phoneReady}>
          {loading ? (
            <>
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
              Yaratilmoqda...
            </>
          ) : (
            "Ro'yxatdan o'tish"
          )}
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
