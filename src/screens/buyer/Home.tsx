'use client';

import { useHomeModel } from '@/features/screens/buyer/Home.model';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Boxes,
  ChevronRight,
  CircleUserRound,
  Laptop,
  Lock,
  Moon,
  Search,
  Store,
  Sun,
  Truck,
  Utensils,
  Watch,
  Dumbbell,
  Shirt,
  PackageCheck,
} from 'lucide-react';
import VimiLogo from '@/components/vimi/VimiLogo';

const navItems = [
  { href: '#bosh-sahifa', label: 'Bosh sahifa' },
  { href: '/catalog', label: 'Katalog' },
  { href: '#kategoriyalar', label: 'Kategoriyalar' },
  { href: '#biznes', label: 'Biznes uchun' },
  { href: '#platforma-haqida', label: 'Platforma haqida' },
];

const categories = [
  { icon: Laptop, title: 'Elektronika', text: 'Qurilmalar va gadjetlar' },
  { icon: Shirt, title: 'Kiyim-kechak', text: 'Kundalik va mavsumiy kiyimlar' },
  { icon: Boxes, title: 'Uy-ro‘zg‘or', text: 'Uy va ofis uchun jihozlar' },
  { icon: Utensils, title: 'Oziq-ovqat', text: 'Kundalik iste’mol mahsulotlari' },
  { icon: Dumbbell, title: 'Sport va dam olish', text: 'Mashg‘ulot va sayohat anjomlari' },
  { icon: Watch, title: 'Aksessuarlar', text: 'Soatlar, sumkalar va qo‘shimchalar' },
];

const cardClass =
  'rounded-2xl border border-border/80 bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/50';

export default function Home() {
  const model = useHomeModel();
  const { theme, toggleTheme } = model;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="VireonSpes bosh sahifasi" className="shrink-0">
            <VimiLogo />
          </Link>
          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Asosiy navigatsiya">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card"
              aria-label="Mavzuni almashtirish"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <Link
              href="/login"
              className="hidden h-10 items-center rounded-lg border border-border bg-card px-4 text-sm font-semibold sm:inline-flex"
            >
              Kirish
            </Link>
            <Link
              href="/register"
              className="inline-flex h-10 items-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_hsl(var(--primary)/0.25)] sm:px-4"
            >
              Ro‘yxatdan o‘tish
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section
          id="bosh-sahifa"
          className="border-b border-border bg-[radial-gradient(circle_at_78%_30%,hsl(var(--primary)/0.16),transparent_34%),linear-gradient(135deg,hsl(var(--background)),hsl(var(--card)))] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="flex flex-col items-start gap-6 lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <span className="h-2 w-2 rounded-full bg-primary" />
                VireonSpes ekotizimi
              </span>
              <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Biznes va xaridlar uchun <span className="text-primary">yagona platforma</span>
              </h1>
              <p className="max-w-xl text-lg leading-8 text-muted-foreground">
                Kerakli mahsulot va do‘konlarni toping, biznesingizni boshqaring va buyurtmalaringizni bir
                platformada nazorat qiling.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/catalog"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground shadow-[0_0_28px_hsl(var(--primary)/0.24)]"
                >
                  Katalogni ko‘rish <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="#biznes"
                  className="inline-flex h-12 items-center rounded-lg border border-border bg-card px-5 font-semibold"
                >
                  Biznes uchun
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-primary/20 bg-card p-5 shadow-[0_24px_80px_hsl(var(--primary)/0.12)] sm:p-6">
                <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
                  <div className="flex items-center gap-2">
                    <Search className="h-5 w-5 text-primary" />
                    <span className="font-semibold">Marketplace ko‘rinishi</span>
                  </div>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    Katalog
                  </span>
                </div>
                <div className="mb-4 flex h-12 items-center gap-3 rounded-lg border border-border bg-background px-4 text-sm text-muted-foreground">
                  <Search className="h-5 w-5" /> Mahsulot, kategoriya yoki do‘kon qidirish
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className={cardClass}>
                    <Store className="mb-3 h-6 w-6 text-primary" />
                    <h2 className="font-semibold">Katalog va qidiruv</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Mahsulot va do‘konlarni ro‘yxatdan o‘tmasdan ko‘ring.
                    </p>
                  </div>
                  <div className={cardClass}>
                    <Lock className="mb-3 h-6 w-6 text-primary" />
                    <h2 className="font-semibold">Biznes va filiallar</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Sotuvchilar uchun mahsulot va buyurtmalar boshqaruvi.
                    </p>
                  </div>
                  <Link href="#kuryer" className={`${cardClass} flex items-center gap-4 sm:col-span-2`}>
                    <Truck className="h-8 w-8 shrink-0 text-primary" />
                    <span>
                      <span className="block font-semibold">Yetkazib berish tizimi</span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        Buyurtmalarni kuryerlar orqali kuzatish.
                      </span>
                    </span>
                    <ChevronRight className="ml-auto h-5 w-5 text-primary" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="katalog" className="border-b border-border py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-3xl font-bold sm:text-4xl">Kerakli mahsulotlarni toping</h2>
                <p className="mt-3 text-muted-foreground">
                  Mahsulot va do‘konlarni katalog, kategoriyalar yoki qidiruv orqali kashf eting.
                </p>
              </div>
              <Link
                href="/search"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold"
              >
                <Search className="h-4 w-4 text-primary" /> Qidirish
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Simsiz quloqchinlar', 'Zamonaviy elektronika', 'Mahsulot', Laptop],
                ['Kundalik kiyimlar', 'Shahar uslubidagi qulay kiyim-kechak', 'Mahsulot', Shirt],
                ['TechHub do‘koni', 'Elektronika va texnika do‘koni', 'Do‘kon', Store],
                ['Uymarket do‘koni', 'Uy-ro‘zg‘or va kundalik ehtiyojlar', 'Do‘kon', Boxes],
              ].map(([title, text, type, Icon]) => (
                <article
                  key={title as string}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-primary/50"
                >
                  <div className="grid h-40 place-items-center bg-[linear-gradient(135deg,hsl(var(--secondary)),hsl(var(--primary)/0.14))]">
                    {typeof Icon === 'function' && <Icon className="h-16 w-16 text-primary" />}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs font-bold text-primary">{type as string}</span>
                    <h3 className="mt-2 font-semibold">{title as string}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{text as string}</p>
                    <Link
                      href="/catalog"
                      className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary"
                    >
                      Ko‘rish <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="kategoriyalar"
          className="border-b border-border bg-[linear-gradient(145deg,hsl(var(--background)),hsl(var(--card)))] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold sm:text-4xl">Mahsulotlarni kategoriyalar orqali toping</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Katalogdagi yo‘nalishlar bo‘yicha tezkor saralash va o‘tish.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map(({ icon: Icon, title, text }) => (
                <Link key={title} href="/catalog" className={cardClass}>
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </span>
                  <span className="mt-4 block font-semibold">{title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{text}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="biznes" className="border-b border-border py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="flex flex-col items-start gap-6 lg:col-span-6">
              <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-primary">
                Avtorizatsiya talab qilinadi
              </span>
              <h2 className="text-3xl font-bold sm:text-4xl">Biznesingizni VimiS orqali boshqaring</h2>
              <p className="text-muted-foreground">
                Biznesingiz, filiallaringiz, mahsulotlaringiz va buyurtmalaringizni yagona platformada boshqaring.
              </p>
              <div className="grid w-full gap-4 sm:grid-cols-2">
                {[
                  [Store, 'Biznes boshqaruvi', 'Tashkilot profili va asosiy sozlamalar nazorati.'],
                  [PackageCheck, 'Filiallarni boshqarish', 'Savdo nuqtalari va manzillarni tartibga solish.'],
                  [Boxes, 'Mahsulotlar katalogi', 'Mahsulot qo‘shish va ma’lumotlarni yangilash.'],
                  [BarChart3, 'Buyurtmalar', 'Kelib tushgan buyurtmalarni qabul qilish va kuzatish.'],
                ].map(([Icon, title, text]) => (
                  <article key={title as string} className={cardClass}>
                    {typeof Icon === 'function' && <Icon className="mb-3 h-6 w-6 text-primary" />}
                    <h3 className="font-semibold">{title as string}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{text as string}</p>
                  </article>
                ))}
              </div>
              <Link
                href="/login"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground"
              >
                Biznes uchun <Lock className="h-5 w-5" />
              </Link>
            </div>
            <div className="lg:col-span-6">
              <div className="h-full rounded-3xl border border-primary/20 bg-card p-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div className="flex items-center gap-2 font-semibold">
                    <CircleUserRound className="h-6 w-6 text-primary" /> Sotuvchilar hududi
                  </div>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
                    Himoyalangan
                  </span>
                </div>
                <div className="mt-5 space-y-3">
                  {[
                    'Biznes va filiallar ro‘yxati',
                    'Mahsulotlar katalogi boshqaruvi',
                    'Buyurtmalar holati va nazorat',
                  ].map((title) => (
                    <div
                      key={title}
                      className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-4"
                    >
                      <span className="font-medium">{title}</span>
                      <Lock className="ml-auto h-4 w-4 text-muted-foreground" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="kuryer" className="border-b border-border py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 rounded-3xl border border-primary/20 bg-card p-6 sm:p-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <span className="text-xs font-bold text-primary">Avtorizatsiya talab qilinadi</span>
                <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Yetkazib berish tizimi</h2>
                <p className="mt-3 max-w-2xl text-muted-foreground">
                  Kuryerlar uchun buyurtmalar holati, manzil va yetkazib berish jarayonini boshqarish imkoniyati.
                </p>
              </div>
              <div className="lg:col-span-4">
                <Link
                  href="/login"
                  className="flex items-center gap-4 rounded-2xl border border-border bg-muted/40 p-5"
                >
                  <Truck className="h-8 w-8 text-primary" />
                  <span>
                    <span className="block font-semibold">Kuryer bo‘limi</span>
                    <span className="mt-1 block text-sm text-muted-foreground">Kirish va hisob ma’lumotlari.</span>
                  </span>
                  <ChevronRight className="ml-auto h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="platforma-haqida" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold sm:text-4xl">VimiS qanday ishlaydi?</h2>
            <p className="mt-3 text-muted-foreground">
              Xarid qilish va do‘konlarni kashf etish uchta oddiy bosqichdan iborat.
            </p>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {[
                [
                  '01',
                  'Mahsulot yoki do‘konni toping.',
                  'Katalog, kategoriyalar yoki qidiruv orqali kerakli yo‘nalishni ko‘zdan kechiring.',
                ],
                [
                  '02',
                  'Kerakli mahsulotni tanlang.',
                  'Mavjud mahsulot va do‘kon ma’lumotlari bilan tanishib, mosini belgilang.',
                ],
                [
                  '03',
                  'Buyurtma jarayonini boshlang.',
                  'Hisobingizga kiring yoki ro‘yxatdan o‘tib, buyurtmangizni rasmiylashtiring.',
                ],
              ].map(([number, title, text]) => (
                <article key={number} className={cardClass}>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {number}
                  </span>
                  <h3 className="mt-5 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/40 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <VimiLogo />
              <p className="mt-3 max-w-xs text-sm text-muted-foreground">
                VireonSpes ekotizimi tarkibidagi zamonaviy marketplace va biznes boshqaruv platformasi.
              </p>
            </div>
            <div>
              <h2 className="font-semibold">Platforma</h2>
              <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                <Link href="#platforma-haqida" className="hover:text-primary">
                  Platforma haqida
                </Link>
                <Link href="/catalog" className="hover:text-primary">
                  Katalog
                </Link>
                <Link href="#kategoriyalar" className="hover:text-primary">
                  Kategoriyalar
                </Link>
                <Link href="#biznes" className="hover:text-primary">
                  Biznes uchun
                </Link>
              </div>
            </div>
            <div>
              <h2 className="font-semibold">Hisob</h2>
              <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                <Link href="/login" className="hover:text-primary">
                  Kirish
                </Link>
                <Link href="/register" className="hover:text-primary">
                  Ro‘yxatdan o‘tish
                </Link>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">VimiS — VireonSpes. Barcha huquqlar himoyalangan.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
