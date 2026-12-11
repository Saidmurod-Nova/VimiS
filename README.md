# VimiS

VimiS marketplace ilovasining frontend qismi Rust va Leptos (WebAssembly) bilan ishlaydi. Backend, ma’lumotlar bazasi, autentifikatsiya, migratsiyalar va Edge Functions Supabase’da qoladi. `supabase/` katalogidagi mavjud migratsiyalar yangi frontend bilan birga saqlangan.

## Talablar va sozlash

Rust stable, `wasm32-unknown-unknown` target va Trunk o‘rnating:

```sh
rustup target add wasm32-unknown-unknown
cargo install trunk
```

Loyiha ildizida `.env.local` yarating. Faqat Supabase URL va public/publishable kalitidan foydalaning; `service_role` kalitini brauzer ilovasiga qo‘ymang.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

## Lokal ishga tushirish va production

```sh
trunk serve --open
trunk build --release
```

Build statik saytni `dist/` ichida yaratadi. `dist/` papkasini Netlify yoki boshqa statik hostingga joylashtiring. Supabase Auth URL Configuration’da hosting domeni va callback manzillariga ruxsat bering.

## Ma’lumotlar bazasi

`supabase/migrations/` dagi SQL’ni amaldagi Supabase loyihangizda saqlang. CLI bilan tekshirish/yuborish uchun README’ning avvalgi operatsion yo‘riqnomalari va Supabase CLI’dan foydalaning. Browser frontend faqat publishable kalit bilan ishlaydi; jadval ruxsatlari RLS siyosatlari bilan belgilanadi.

Leptos interfeysi Supabase katalogidagi faol mahsulotlarni qidiradi, email/parol orqali ro‘yxatdan o‘tish va kirishni bajaradi, kirish sessiyasini brauzerda saqlaydi. Kabinet xaridor buyurtmalari, egasi bo‘lgan bizneslar, admin biznes ro‘yxati va kuryer topshiriqlarini tegishli jadvallardan o‘qiydi. Xarid savati/checkout, mahsulot va filiallarni boshqarish, buyurtma holatini yangilash, kuryer topshiriqlarini qabul qilish va admin data manager oqimlari hali ko‘chirilmagan.
