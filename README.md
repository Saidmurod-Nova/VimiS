# VimiS

VimiS — Next.js App Router va Supabase asosidagi marketplace. Marshrutlar va umumiy layoutlar `src/app/` ichida, ekran komponentlari `src/screens/` ichida joylashgan.

## Lokal ishga tushirish

Node.js 22 yoki yangiroq versiyada `npm ci` buyrug‘ini bajaring. Loyiha ildizidagi `.env.local` fayliga Supabase loyihangizning ochiq qiymatlarini yozing.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

`npm run dev` Turbopack bilan lokal serverni ishga tushiradi. Brauzerda http://localhost:3000 manzilini oching. Supabase Auth sozlamalarida lokal OAuth callback uchun `http://localhost:3000/auth/callback` manziliga ruxsat bering. Ma’lumotlar bazasi migratsiyalari va Edge Functions `supabase/` ichida.

## Tekshirish va production

`npm run lint` va `npm run typecheck` kodni tekshiradi. Production uchun ochiq muhit qiymatlarini build oldidan sozlang, so‘ng `npm run build` va `npm start` buyruqlarini bajaring.
