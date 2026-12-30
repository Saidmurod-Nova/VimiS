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

`next start` orqali ishlaydigan production server HTML va statik CSS/JS javoblarini gzip bilan avtomatik siqadi (`next.config.mjs` dagi `compress: true`). Agar reverse proxy yoki CDN ham siqishni bajarsa, siqishni shu qatlamda sozlang va javobda takroriy compression bo‘lmasligini tekshiring. Brauzer Network panelida javobning `Content-Encoding` sarlavhasini ko‘rish mumkin.

## Email, jonli yangilanishlar va biznesga kirish

Node.js 22+ bilan VS Code terminalida `npm ci`, `npm run typecheck`, `npm run lint` va `npm run build` buyruqlarini bajaring. Lokal server uchun `npm run dev` ishlatiladi.

1. Supabase CLI kerakli loyihaga ulanganini tekshiring. `npx supabase migration list --remote=vqlfxrcqvwknmxhnopbc` va `npx supabase db push --remote=vqlfxrcqvwknmxhnopbc --dry-run` kutilayotgan o‘zgarishlarni ko‘rsatadi. Ro‘yxat to‘g‘ri bo‘lsa, `npx supabase db push --remote=vqlfxrcqvwknmxhnopbc` orqali yuboring. Karusel, akkaunt yangilanishlari va shaxsiy biznes loginlari mos ravishda `202612040002`, `202612050001`, `202612050002` migratsiyalariga bog‘liq.
2. Supabase Authentication sozlamalarida Email va Confirm email parametrlarini yoqing. Email OTP uzunligini **6** qiling. Email Templates ichidagi **Confirm signup** shabloniga [tasdiqlash xati](supabase/templates/confirmation.html) mazmunini qo‘ying.
3. Supabase Authentication email sozlamalaridagi **Custom SMTP** bo‘limiga provayder bergan host, port, username, password va tasdiqlangan sender emailni kiriting. SMTP paroli Supabase’da saqlanadi. URL Configuration bo‘limida Site URL uchun haqiqiy saytni, Redirect URLs uchun lokal va production saytlardagi `/auth/callback` va `/reset-password` manzillarini kiriting.
4. Karusel ommaviy `public-marketplace` Broadcast kanalidan, shaxsiy ma’lumotlar `account:<user-id>` yopiq kanalidan foydalanadi. Realtime sozlamalarida public kanallar yoqilgan bo‘lishi kerak. Shaxsiy kanalning o‘qish siyosatini migratsiya yaratadi.
5. Chrome’da `localhost` yoki HTTPS orqali saytni oching. Manzil tugmasi bosilganda saytga Location ruxsatini bering. Registratsiyani o‘zingiz nazorat qiladigan email bilan tekshiring, xatdagi kodni kiriting, hisobdan chiqib email va parol bilan qayta kiring.
6. Admin va kuryer panellaridagi **Biznesga shaxsiy kirish** bo‘limida biriktirilgan biznesni tanlang. Parol o‘rnatilgach boshqa Supabase sessiyasida biznesga kirish uchun shu login-parol kerak. Ochilgan biznesdan o‘zingizga biriktirilgan boshqa biznesga rekvizitlarni nusxalash mumkin. Har bir ochilgan sessiya 8 soat amal qiladi.

## Ko‘cha va mahallani aniqlash

GPS orqali hudud aniqlanganda ko‘cha yoki mahalla ma’lumoti OpenStreetMap Nominatim’dan olinadi; koordinata ushbu xizmatga yuboriladi va natija OSM xarita qamroviga bog‘liq bo‘lgani uchun doim ham mavjud bo‘lmasligi yoki taxminiy chiqishi mumkin. Nominatim ma’lumotlari ko‘rsatilgan joyda OpenStreetMap attribution’i beriladi. Ommaviy Nominatim xizmati butun ilova bo‘yicha soniyasiga ko‘pi bilan bitta so‘rovga ruxsat beradi; trafik oshsa, o‘z proxy/cache’ingiz yoki tijoriy geokodlash xizmatidan foydalaning.

Checkout ochilganda joriy GPS manzili bir martalik yetkazib berish manzili sifatida tanlanadi; saqlangan manzillar undan pastda ko‘rsatiladi va xohlasa tanlanishi mumkin. Bir martalik manzil profil manzillari ro‘yxatiga saqlanmaydi. Buning uchun `202612080002_checkout_temporary_address.sql` migratsiyasini Supabase’ga qo‘llang.

### Landing sahifa va sessiyalar

- `/` ochiq sahifa. Kirgan foydalanuvchi **Dashboard** orqali o‘zining `/<userId>` sahifasiga o‘tadi. Begona ID login sahifasiga yo‘naltiriladi. Ma’lumotlarga ruxsatni Supabase RLS siyosatlari belgilaydi.
- Next.js serveri va brauzer bir domenda ishlashi kerak. `/api/session` uchun POST so‘rovlari, Origin, Host va Set-Cookie sarlavhalari proksi orqali saqlanishi kerak. Production saytda HTTPS ishlating.
- Server sessiyani faqat refresh token orqali tiklaydi. Hisobga oid ma’lumotlardan faqat access token `localStorage` ichidagi `accesToken` kalitiga yoziladi. Profil alohida saqlanmaydi. Brauzerdagi nusxa hisobga kirish uchun ishlatilmaydi. HttpOnly cookie 30 kunga yoziladi va yangilanganda muddati uzayadi. Supabase sessiyasi undan avval ham tugashi mumkin. Eski localStorage sessiyalari ko‘chirilmaydi. Yangilanishdan so‘ng bir marta qayta kiring.
- Supabase Auth uchun tasdiqlash va parol tiklash xatlarida `supabase/templates/confirmation.html` va `supabase/templates/recovery.html` fayllaridagi havolalarni ishlating. Google OAuth callback manzili `/auth/callback`.
- Mavzu, dizayn va rozilik tanlovi `localStorage` ichida `vimi:theme`, `vimi:design` va `vimis-consent` kalitlarida saqlanadi. `DESIGN.md` ko‘rinishi standart; u kosmik fon va komiks halftone aksentlarini birlashtiradi, yorug‘/qorong‘i mavzu esa alohida tanlanadi. Eski standart ko‘rinish saqlangan brauzerlarda bir marta `DESIGN.md` ko‘rinishiga yangilanadi; keyin ko‘rinishni foydalanuvchi o‘zi o‘zgartirishi mumkin. Mobil pastki navigatsiyada savdo, biznes va kuryer bo‘limlari Glisse TabBar’dan foydalanadi. Rad etilganda mehmon manzili saqlanmaydi. Tanlovni qayta ochish uchun `vimis-consent` kalitini o‘chirib, sahifani yangilang.
