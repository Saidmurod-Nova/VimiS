import { notFound } from 'next/navigation';
import Dashboard from '@/screens/buyer/Dashboard';

export const metadata = { title: 'Bosh sahifa', robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(userId)) notFound();
  return <Dashboard userId={userId} />;
}
