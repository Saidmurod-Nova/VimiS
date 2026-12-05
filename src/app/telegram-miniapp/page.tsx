import TelegramEntry from './TelegramEntry';

export default async function Page({ searchParams }: { searchParams: Promise<{ bot?: string | string[] }> }) {
  const { bot } = await searchParams;
  return <TelegramEntry botType={bot === 'seller' ? 'seller' : 'buyer'} />;
}
