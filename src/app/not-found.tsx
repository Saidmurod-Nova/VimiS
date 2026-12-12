import PageNotFound from '@/screens/PageNotFound';

export const metadata = {
  title: 'Sahifa topilmadi',
  description: 'So‘ralgan sahifa VireonSpes platformasida topilmadi.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <PageNotFound />;
}
