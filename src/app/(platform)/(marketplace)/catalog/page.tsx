import { connection } from 'next/server';
import Catalog from '@/screens/buyer/Catalog';

export default async function Page() {
  await connection();
  return <Catalog />;
}
