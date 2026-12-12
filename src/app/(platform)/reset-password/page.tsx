import EmailLink from '@/screens/EmailLink';

export const metadata = {
  title: 'Yangi parol o‘rnatish',
  description: 'VireonSpes hisobingiz uchun yangi parol o‘rnating.',
  robots: { index: false, follow: true },
};

export default function Page() {
  return <EmailLink type="recovery" />;
}
