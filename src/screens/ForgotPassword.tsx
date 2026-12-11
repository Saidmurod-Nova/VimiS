'use client';

import React, { useState } from "react";
import Link from 'next/link';
import { getAuthErrorMessage, isSupabaseConfigured, supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowLeft, Loader2 } from "lucide-react";
import ResetPassword from "./ResetPassword";
import AuthLayout from "@/components/AuthLayout";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [code,setCode] = useState("");
  const [verified,setVerified] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (!isSupabaseConfigured) throw new Error("Supabase konfiguratsiyasi topilmadi.");
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) throw resetError;
      setSent(true);
    } catch (err) {
        setError(getAuthErrorMessage(err, "Tiklash xatini yuborib bo‘lmadi. Emailni tekshiring va qayta urinib ko‘ring."));
    } finally {
      setLoading(false);
    }
  };

  async function verify(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true); setError("");
    try {
      const {data,error} = await supabase.auth.verifyOtp({type:"recovery",email:email.trim(),token:code.trim()});
      if (error || !data.session) throw error || new Error("Tasdiqlash amalga oshmadi.");
      setVerified(true);
    } catch(e) { setError(getAuthErrorMessage(e,"Kod yaroqsiz yoki muddati tugagan.")); }
    finally { setLoading(false); }
  }

  if (verified) return <ResetPassword email={email.trim()} />;
  return (
    <AuthLayout
      backHref="/login"
      title="Parolni yangilash"
      subtitle={sent ? `${email} manziliga yuborilgan kodni kiriting.` : "Elektron pochtangizga tiklash kodini yuboramiz."}
      footer={
        <Link href="/login" className="text-primary font-medium hover:underline">
          <ArrowLeft className="w-3 h-3 inline mr-1" />Kirish sahifasiga qaytish
        </Link>
      }
    >
      {error && <div className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
      {sent ? (
        <form onSubmit={verify} className="space-y-4">
          <Label htmlFor="recovery-code">Tiklash kodi</Label>
          <Input id="recovery-code" autoFocus autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value)} />
          <Button disabled={loading || code.length !== 6} className="w-full">Kodni tasdiqlash</Button>
          <button type="button" disabled={loading} onClick={() => {setSent(false);setCode("");setError("");}}>Emailni o‘zgartirish yoki yangi kod so‘rash</button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Elektron pochta</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-12"
                required
              />
            </div>
          </div>
          <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Yuborilmoqda...
              </>
            ) : (
              "Kod yuborish"
            )}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
