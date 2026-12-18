'use client';

import Spinner from '@/components/Spinner';
import { landingSections } from '@/lib/hooks/useLandingNavigation';
import ProductCard from '@/components/vimi/ProductCard';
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
  Palette,
} from 'lucide-react';
import PlatformAccountMenu from '@/components/vimi/PlatformAccountMenu';
import SiteFooter from '@/components/vimi/SiteFooter';
import VimiLogo from '@/components/vimi/VimiLogo';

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
  const { theme, toggleTheme, design, toggleDesign } = model;
  return (
    <div ref={model.landingRef} className="landing-home min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background">
        <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center gap-2 px-3 py-3 xl:flex-nowrap sm:px-6 lg:px-8">
          <Link href="/" aria-label="VireonSpes bosh sahifasi" className="shrink-0">
            <VimiLogo />
          </Link>
          <nav
            className="category-scroll-strip relative isolate order-last flex w-full items-center overflow-x-auto rounded-full bg-secondary/50 p-1 xl:order-none xl:ml-auto xl:w-auto"
            aria-label="Asosiy navigatsiya"
          >
            <span
              data-pill
              aria-hidden="true"
              className="absolute inset-y-1 left-0 -z-10 rounded-full bg-primary/15 ring-1 ring-inset ring-primary/20 motion-safe:transition-[width,transform] motion-safe:duration-300"
            />
            {landingSections.map(([id, label]) => (
              <a
                key={id}
                href={'#' + id}
                className="shrink-0 rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary aria-[current=location]:text-primary"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 lg:ml-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card"
              aria-label="Mavzuni almashtirish"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={toggleDesign}
              className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card"
              aria-label={design === 'design' ? 'Joriy ko‘rinishga o‘tish' : 'DESIGN.md ko‘rinishiga o‘tish'}
              title={design === 'design' ? 'Joriy ko‘rinish' : 'DESIGN.md ko‘rinishi'}
            >
              <Palette className="h-5 w-5" aria-hidden="true" />
            </button>
            {model.dashboard ? (
              <>
                <Link
                  prefetch={model.signedIn}
                  href={model.dashboard}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-3 text-sm font-semibold text-primary-foreground"
                >
                  Dashboard <ArrowRight className="hidden size-4 sm:block" />
                </Link>
                {model.signedIn && <PlatformAccountMenu experience="landing" />}
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-border/40">
          <div data-progress className="h-full origin-left [transform:scaleX(0)] bg-primary" />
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
                <a
                  href="#biznes"
                  className="inline-flex h-12 items-center rounded-lg border border-border bg-card px-5 font-semibold"
                >
                  Biznes uchun
                </a>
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
                  <a href="#kuryer" className={`${cardClass} flex items-center gap-4 sm:col-span-2`}>
                    <Truck className="h-8 w-8 shrink-0 text-primary" />
                    <span>
                      <span className="block font-semibold">Yetkazib berish tizimi</span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        Buyurtmalarni kuryerlar orqali kuzatish.
                      </span>
                    </span>
                    <ChevronRight className="ml-auto h-5 w-5 text-primary" />
                  </a>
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
            <div className="mt-8 grid gap-4 grid-cols-2 lg:grid-cols-4">
              {model.products.map((product) => (
                <ProductCard
                  key={product.id}
                  href={'/product/' + encodeURIComponent(product.id)}
                  name={product.name}
                  image={product.image_url}
                  price={product.price}
                  category={product.category_name}
                />
              ))}
              {!model.products.length && (
                <p role="status" className="col-span-full text-sm text-muted-foreground">
                  {model.loading && <Spinner />}
                  {model.loading
                    ? 'Mahsulotlar yuklanmoqda…'
                    : model.failed
                      ? 'Mahsulotlarni yuklab bo‘lmadi.'
                      : 'Hozircha mahsulotlar yo‘q.'}
                </p>
              )}
            </div>
            <Link className="mt-6 inline-flex items-center gap-2 font-semibold text-primary" href="/catalog">
              Barcha mahsulotlar <ArrowRight className="size-4" />
            </Link>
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
                href={model.signedIn ? '/business' : '/login'}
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
                  href={model.signedIn ? '/courier' : '/login'}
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

      <SiteFooter />
    </div>
  );
}
