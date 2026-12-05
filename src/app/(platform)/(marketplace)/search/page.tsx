import { connection } from 'next/server';
import Search from '@/screens/buyer/Search';

export default async function Page() {
  await connection();
  return <Search />;
}
