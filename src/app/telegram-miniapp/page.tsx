import TelegramEntry from './TelegramEntry';

export const metadata = {
  title: 'Telegram mini ilovasi',
  description: 'VireonSpes Telegram mini ilovasi.',
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ bot?: string | string[] }> }) {
  const { bot } = await searchParams;
  return <TelegramEntry botType={bot === 'seller' ? 'seller' : 'buyer'} />;
}
