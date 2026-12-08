'use client';

import React, { useState } from "react";
import Link from 'next/link';
import { getAuthErrorMessage, isSupabaseConfigured, supabase } from "@/lib/supabase";
import { signInWithGoogleSupabase } from "@/lib/supabaseOAuth";
import { Label } from "@/components/ui/label";
import { User, Phone, Mail, Lock, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { toast } from "@/components/ui/use-toast";
import { safeReturnTo } from "@/lib/authReturnTo";
import { PrimaryButton, SecondaryButton } from "@/components/vimi/VimiButton";
import { TextInput } from "@/components/vimi/VimiInput";
import { formatUzbekPhone, isValidUzbekPhone, normalizeUzbekPhone } from "@/lib/phone";


export default function Register() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [rawEmail, setEmail] = useState("");
  const email = rawEmail.trim();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const emailParts = email.split("@");
    const validEmail =
      email.length <= 254 &&
      emailParts.length === 2 &&
      emailParts[0].length > 0 &&
      emailParts[0].length <= 64 &&
      /^[A-Za-z0-9.!#$%&'*+/=?^_]+$/.test(emailParts[0]) &&
      emailParts[1].length <= 253 &&
      emailParts[1].split(".").every(
        (label) =>
          label.length > 0 &&
          label.length <= 63 &&
          /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label),
      ) &&
      emailParts[1].includes(".");
    if (!validEmail) {
      setError("Elektron pochta manzili formatini tekshiring.");
      return;
    }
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

      // Free DNS check: confirms that the email domain has a mail route.
      // It cannot confirm that the individual mailbox exists.
      const emailDomain = email.split("@")[1];
      const domainResponse = await fetch("/api/auth/validate-email-domain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: emailDomain }),
      });

      if (domainResponse.status === 503) {
        setError("Email domenini hozir tekshirib bo‘lmadi. Birozdan keyin qayta urinib ko‘ring.");
        return;
      }

      const domainResult = await domainResponse.json();
      if (!domainResponse.ok || !domainResult.valid) {
        setError("Bu email domeni pochta qabul qilishga sozlanmagan yoki mavjud emas. Email manzilini tekshiring.");
        return;
      }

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
        setError(
          "Hisob yaratildi, lekin Supabase email tasdiqlashni talab qilyapti. Kod yuborilmasligi uchun Supabase Dashboard → Authentication → Sign In / Providers → Email bo‘limida Confirm email sozlamasini o‘chiring."
        );
      }
    } catch (err) {
        setError(getAuthErrorMessage(err, "Ro‘yxatdan o‘tish amalga oshmadi. Ma’lumotlarni tekshirib qayta urinib ko‘ring."));
    } finally {
      setLoading(false);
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

  return (
    <AuthLayout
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