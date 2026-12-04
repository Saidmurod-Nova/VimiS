import TelegramMiniApp from '@/screens/TelegramMiniApp';

export default async function Page({ searchParams }) {
  const { bot } = await searchParams;
  return <TelegramMiniApp botType={bot === 'seller' ? 'seller' : 'buyer'} />;
}
