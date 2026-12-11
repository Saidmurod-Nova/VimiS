'use client';

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { getAuthErrorMessage, isSupabaseConfigured, supabase } from "@/lib/supabase";
import { signInWithGoogleSupabase } from "@/lib/supabaseOAuth";
import { Label } from "@/components/ui/label";
import { User, Phone, Mail, Lock, Loader2 } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { toast } from "@/components/ui/use-toast";
import { safeReturnTo } from "@/lib/authReturnTo";
import { PrimaryButton, SecondaryButton } from "@/components/vimi/VimiButton";
import { TextInput } from "@/components/vimi/VimiInput";
import { formatUzbekPhone, isValidUzbekPhone, normalizeUzbekPhone } from "@/lib/phone";

const resendDelay = 60_000;

const pendingKey = "vimis:pending-signup";
export default function Register({ step }: { step?: string }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [rawEmail, setEmail] = useState("");
  const email = rawEmail.trim();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState("");

  const [resendAt, setResendAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [resending, setResending] = useState(false);
  const resendLock = useRef(false);

  useEffect(() => {
    if (!step) return;
    try {
      const pending = JSON.parse(sessionStorage.getItem(pendingKey) || "null");
      if (pending?.step === step && typeof pending.email === "string") {
        setEmail(pending.email);
        setFullName(pending.fullName);
        setPhone(pending.phone);
        const until = Number(sessionStorage.getItem(step)) || pending.resendAt;
        setResendAt(until);
        setSecondsLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
        setShowOtp(true);
        return;
      }
    } catch { /* Return to registration if the saved step is unavailable. */ }
    router.replace("/register" + window.location.search);
  }, [step, router]);

  function startResendTimer() {
    if (step) sessionStorage.setItem(step, String(Date.now() + resendDelay));
    setResendAt(Date.now() + resendDelay);
    setSecondsLeft(60);
  }

  useEffect(() => {
    if (!resendAt) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (!remaining) setResendAt(0);
    };
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [resendAt]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Elektron pochta manzilini to‘liq kiriting."); return; }
    if (password !== confirmPassword) {
      setError("Parollar mos kelmadi");
      return;
    }
    if (!isValidUzbekPhone(phone)) {
      setError("Telefon raqamini +998 formatida to‘liq kiriting.");
      return;
    }
    setLoading(true);
    try {
      if (!isSupabaseConfigured) throw new Error("Supabase konfiguratsiyasi topilmadi.");
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone: normalizeUzbekPhone(phone) } },
      });
      if (signUpError) throw signUpError;
      if (data.session) {
          const { error: profileError } = await supabase.from('profiles')
            .update({ full_name: fullName.trim(), phone: normalizeUzbekPhone(phone) })
            .eq('id', data.user.id);
          if (profileError) throw profileError;
        window.location.assign(safeReturnTo());
      } else {
        const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
        const nextStep = "verificationspep=" + id;
        sessionStorage.setItem(pendingKey, JSON.stringify({step: nextStep, email, fullName, phone, resendAt: Date.now() + resendDelay}));
        const destination = safeReturnTo();
        router.push("/register/" + nextStep + (destination === "/" ? "" : "?returnTo=" + encodeURIComponent(destination)));
      }
    } catch (err) {
        setError(getAuthErrorMessage(err, "Ro‘yxatdan o‘tish amalga oshmadi. Ma’lumotlarni tekshirib qayta urinib ko‘ring."));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError("");
    setLoading(true);
    try {
      const { data, error: verifyError } = await supabase.auth.verifyOtp({ email, token: otpCode, type: 'signup' });
      if (verifyError) throw verifyError;
      if (data.user) {
        const { error: profileError } = await supabase.from('profiles')
          .update({ full_name: fullName.trim(), phone: normalizeUzbekPhone(phone) })
          .eq('id', data.user.id);
        if (profileError) throw profileError;
      }
      sessionStorage.removeItem(pendingKey);
      if (step) sessionStorage.removeItem(step);
      window.location.assign(safeReturnTo());
    } catch (err) {
        setError(getAuthErrorMessage(err, "Tasdiqlash kodi noto‘g‘ri yoki muddati tugagan."));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendLock.current || loading || Date.now() < resendAt) return;
    resendLock.current = true;
    setResending(true);
    setError("");
    try {
      const { error: resendError } = await supabase.auth.resend({ type: 'signup', email });
      if (resendError) {
        if (resendError.status === 429) startResendTimer();
        throw resendError;
      }
      setOtpCode("");
      startResendTimer();
      toast({ title: "Kod yuborildi", description: "Elektron pochtangizni tekshiring." });
    } catch (err) {
      setError(getAuthErrorMessage(err, "Kodni qayta yuborib bo‘lmadi. Birozdan keyin qayta urinib ko‘ring."));
    } finally {
      resendLock.current = false;
      setResending(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    try {
      await signInWithGoogleSupabase(safeReturnTo());
    } catch (err) {
      setError(err?.message || "Google orqali kirish amalga oshmadi");
    }
  };

  if (step && !showOtp) return <p role="status">Yuklanmoqda…</p>;
  if (step && showOtp) {
    return (
      <AuthLayout backHref="/register" title="Elektron pochtangizni tasdiqlang" subtitle={`Biz ${email} ga kod yubordik`}>
        {error && <div className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
        <div className="mb-6 flex justify-center">
          <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        <PrimaryButton className="mt-4 h-12 w-full" onClick={handleVerify} disabled={loading || resending || otpCode.length < 6}>
          {loading ? (
            <>
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
              Tasdiqlanmoqda...
            </>
          ) : (
            "Tasdiqlash"
          )}
        </PrimaryButton>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Kod kelmadi?{" "}
          <button type="button" onClick={handleResend} disabled={loading || resending || secondsLeft > 0}
            className="font-medium text-primary enabled:hover:underline disabled:text-muted-foreground">
            {resending ? "Yuborilmoqda…" : secondsLeft > 0 ? `Qayta yuborish (${secondsLeft} soniya)` : "Qayta yuborish"}
          </button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      backHref="/login"
      title="Hisob yaratish"
      subtitle="Boshlash uchun ro'yxatdan o'ting"
      footer={
        <>
          Hisobingiz bormi?{" "}
          <Link
            href={"/login" + (safeReturnTo() !== "/" ? "?returnTo=" + encodeURIComponent(safeReturnTo()) : "")}
            className="font-medium text-primary hover:underline"
          >
            Kirish
          </Link>
        </>
      }
    >
      <SecondaryButton className="h-12 w-full" onClick={handleGoogle}>
        <GoogleIcon className="mr-2 w-5 h-5" />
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

      {error && <div className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">To'liq ism</Label>
          <TextInput
            id="fullName"
            autoComplete="name"
            placeholder="Ism Familiya"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            icon={User}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Telefon raqam</Label>
          <TextInput
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+998 90 123 45 67"
            value={phone}
            onChange={(e) => setPhone(formatUzbekPhone(e.target.value))}
            icon={Phone}
            maxLength={17}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Elektron pochta</Label>
          <TextInput
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={rawEmail}
            onChange={(e) => setEmail(e.target.value)}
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
            onChange={(e) => setPassword(e.target.value)}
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
            onChange={(e) => setConfirmPassword(e.target.value)}
            icon={Lock}
            required
          />
        </div>
        <PrimaryButton type="submit" className="h-12 w-full" disabled={loading}>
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