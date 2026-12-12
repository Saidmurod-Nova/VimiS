import { Suspense } from 'react';
import { connection } from 'next/server';
import Search from '@/screens/buyer/Search';
import { createPageMetadata } from '@/lib/seo/seo';

export const metadata = createPageMetadata({
  title: 'Do‘kon va mahsulot qidirish',
  description: 'VireonSpes marketplace ichidan do‘kon va mahsulotlarni qidiring.',
  path: '/search',
  noIndex: true,
});

export default async function Page() {
  await connection();
  return (
    <Suspense
      fallback={
        <section className="workspace-page space-y-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Do‘kon va mahsulot qidirish</h1>
          <p className="text-sm text-muted-foreground">
            VireonSpes marketplace ichidan do‘kon va mahsulotlarni qidiring.
          </p>
        </section>
      }
    >
      <Search />
    </Suspense>
  );
}
