'use client';

import { useResetPasswordModel } from '@/features/screens/ResetPassword.model';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Lock, Loader2 } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { TextInput } from '@/components/vimi/VimiInput';

export default function ResetPassword(inputProps: Parameters<typeof useResetPasswordModel>[0]) {
  const model = useResetPasswordModel(inputProps);
  const { newPassword, confirmPassword, error, loading, handleSubmit } = model;
  return (
    <AuthLayout backHref="/login" title="Yangi parol" subtitle="Yangi parolingizni kiriting">
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}{' '}
        <Link href="/forgot-password" className="underline">Yangi havola so‘rash</Link>
      </div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">Yangi parol</Label>
          <TextInput
            id="password"
            type="password"
            autoComplete="new-password"
            autoFocus
            placeholder="••••••••"
            value={newPassword}
            onChange={model.onChangePassword}
            icon={Lock}
            className="w-full"
            inputClassName="h-12"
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
            className="w-full"
            inputClassName="h-12"
            required
          />
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Yangilanmoqda...
            </>
          ) : (
            'Yangi parolni saqlash'
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
