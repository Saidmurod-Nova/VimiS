import PlatformPlaceholder from '@/screens/PlatformPlaceholder';

export const metadata = {
  title: 'Xizmatlar',
  description:
    'VireonSpes xizmatlar katalogi hali tayyorlanmoqda. Hozircha mahsulotlar katalogini ko‘ring.',
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <PlatformPlaceholder
    title="Xizmatlar"
    description="Xizmatlar katalogi hali tayyorlanmoqda. Hozircha mahsulotlar va do‘konlarni Savdo maydonidan ko‘rishingiz mumkin."
    linkTo="/catalog"
    linkLabel="Mahsulotlarni ko‘rish"
  />
  );
}
