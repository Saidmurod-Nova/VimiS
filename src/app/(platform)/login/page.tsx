import Login from '@/screens/Login';

export const metadata = {
  title: 'Kirish',
  description: 'VireonSpes hisobingizga kiring.',
  robots: { index: false, follow: true },
};

export default function Page() {
  return <Login />;
}
