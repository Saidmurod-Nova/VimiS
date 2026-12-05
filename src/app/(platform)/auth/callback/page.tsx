import AuthCallback from '@/screens/AuthCallback';

export const metadata = {
  title: 'Kirishni yakunlash',
  description: 'VireonSpes hisobiga kirish jarayoni.',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <AuthCallback />;
}
