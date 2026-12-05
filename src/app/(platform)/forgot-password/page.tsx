import ForgotPassword from '@/screens/ForgotPassword';

export const metadata = {
  title: 'Parolni tiklash',
  description: 'VireonSpes hisobingiz parolini tiklash uchun email yuboring.',
  robots: { index: false, follow: true },
};

export default function Page() {
  return <ForgotPassword />;
}
