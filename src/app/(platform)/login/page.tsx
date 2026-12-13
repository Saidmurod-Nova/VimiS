import { matchesAuthError } from '@/lib/auth/authFlowUrl';
import Login from '@/screens/Login';

export const metadata = {
  title: 'Kirish',
  description: 'VireonSpes hisobingizga kiring.',
  robots: { index: false, follow: true },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return <Login denied={matchesAuthError((await searchParams).error, 'access_denied')} />;
}
