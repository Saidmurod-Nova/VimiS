import ResetPassword from '@/screens/ResetPassword';

export const metadata = {
  title: 'Yangi parol o‘rnatish',
  description: 'VireonSpes hisobingiz uchun yangi parol o‘rnating.',
  robots: { index: false, follow: true },
};

export default function Page() {
  return <ResetPassword />;
}
