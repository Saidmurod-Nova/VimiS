# Vimi Google OAuth hotfix (Supabase)

## Nima sababdan ishlamagan bo‘lishi mumkin?
- Stage 2 kodida `@supabase/supabase-js` import qilingan, lekin `package.json` dependency ro‘yxatiga kiritilmagan edi.

## O‘rnatish
1. Ushbu arxivni Vimi loyihasining nusxasiga oching; original loyihani backup qiling.
2. `.env.local` ichida quyidagilarni tekshiring (qiymatlarni o‘zingiz kiriting):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
   ```
3. Terminalda `npm install` bajaring. Bu Supabase SDK’ni o‘rnatadi va package-lock faylini yangilaydi.
4. Next.js dev serverini to‘xtatib, qayta ishga tushiring: `npm run dev`.
5. Supabase Dashboard → Authentication → URL Configuration’da `http://localhost:3000/**` redirect URL sifatida ruxsat etilganini tekshiring. Google Cloud’dagi OAuth client uchun Supabase ko‘rsatgan callback URL aynan Authorized redirect URIs ichida bo‘lsin.
6. Login sahifasida Google bilan kirishni sinang.

## Muhim cheklov

Hech qachon `service_role`, secret key yoki Google Client Secret’ni frontend `.env.local` ichiga kiritmang. Google Client Secret faqat Supabase Dashboard’da saqlanadi.
