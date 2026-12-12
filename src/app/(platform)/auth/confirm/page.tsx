import EmailLink from '@/screens/EmailLink';

export const metadata = { title: 'Emailni tasdiqlash', robots: { index: false, follow: false } };

export default function Page() {
  return <EmailLink type="signup" />;
}
