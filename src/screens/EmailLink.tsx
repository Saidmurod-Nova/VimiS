'use client';

import Spinner from '@/components/Spinner';
import { useEmailLinkModel } from '@/features/screens/EmailLink.model';
import Link from 'next/link';
import AuthLayout from '@/components/AuthLayout';
import ResetPassword from './ResetPassword';

export default function EmailLink(inputProps: Parameters<typeof useEmailLinkModel>[0]) {
  const model = useEmailLinkModel(inputProps);
  if (model.variant === 0) {
    return <ResetPassword recovery={model.recovery} />;
  }
  const { type, failed } = model;
  return (
    <AuthLayout title={failed ? 'Havolani tasdiqlab bo‘lmadi' : 'Havola tekshirilmoqda…'}>
      {!failed && (
        <div role="status" className="flex justify-center py-3">
          <Spinner className="size-8 text-primary" />
          <span className="sr-only">Havola tekshirilmoqda…</span>
        </div>
      )}
      {failed && (
        <p role="alert">
          Havola ishlatilgan yoki muddati tugagan bo‘lishi mumkin.{' '}
          <Link className="text-primary underline" href={type === 'signup' ? '/register' : '/forgot-password'}>
            Yangi havola so‘rash
          </Link>
        </p>
      )}
    </AuthLayout>
  );
}
