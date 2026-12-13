import { redirect } from 'next/navigation';
import Register from '@/screens/Register';

export const metadata = { title: 'Elektron pochtani tasdiqlash', robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ step: string }> }) {
  const { step: segment } = await params;
  const step = segment.replace(/^verificationspep%3d/i, 'verificationspep=');
  if (!/^verificationspep=[a-f0-9]{32}$/.test(step)) redirect('/register');
  return <Register step={step} />;
}
