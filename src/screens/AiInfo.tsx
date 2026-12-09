import { ArrowUpRight, Bot, Boxes, MapPin, Search, ShoppingBag, Store, Truck } from "lucide-react";
import Link from 'next/link';

const sections = [
  {
    icon: Search,
    title: "Xaridorlar uchun",
    description:
      "Katalog, toifalar va qidiruv orqali do‘konlar hamda mahsulotlarni toping. Mahsulot sahifasida filialni tanlab, joriy mavjudlikni tekshirish mumkin.",
    features: [
      "Mahsulotni savatga qo‘shish va buyurtma tarkibini ko‘rish.",
      "Yetkazib berish uchun manzilni saqlash va buyurtma holatini kuzatish.",
      "Mahsulot narxi va mavjudligi filialga qarab farq qilishi mumkin.",
    ],
    links: [
      { label: "Katalog", to: "/catalog" },
      { label: "Kategoriyalar", to: "/categories" },
      { label: "Qidiruv", to: "/search" },
    ],
  },
  {
    icon: Store,
    title: "Bizneslar uchun",
    description:
      "Sotuvchilar biznes va filiallarini boshqarib, mahsulotlarini xaridorlarga taqdim etadi.",
    features: [
      "Biznes profili va filial ma’lumotlarini yuritish.",
      "Mahsulotlar, filialdagi zaxira va mavjudlikni boshqarish.",
      "Buyurtmalar va savdo ko‘rsatkichlarini kuzatish.",
    ],
    links: [
      { label: "Biznes bo‘limi", to: "/business" },
      { label: "Kirish", to: "/login" },
    ],
  },
  {
    icon: Truck,
    title: "Yetkazib berish",
    description:
      "Kuryerlar ruxsat etilgan hisob orqali yetkazib berish takliflarini ko‘radi va qabul qilingan buyurtma holatlarini yangilaydi.",
    features: [
      "Kuryerlik rejimini yoqish yoki o‘chirish.",
      "Ish kunlari, vaqt oralig‘i va xizmat toifalarini sozlash.",
      "Buyurtmani qabul qilishdan yetkazilgan deb belgilashgacha bo‘lgan bosqichlar.",
    ],
    links: [{ label: "Kuryer bo‘limi", to: "/courier" }],
  },
];

const orderSteps = [
  {
    title: "Mahsulot va filialni tanlang",
    description:
      "Katalog yoki qidiruvdan mahsulot toping. Mahsulot sahifasida kerakli filialni tanlang va mavjudligini tekshiring.",
  },
  {
    title: "Savat va manzilni tekshiring",
    description:
      "Mahsulotlarni savatga qo‘shing, so‘ng yetkazib berish manzilini tanlang yoki yangisini kiriting. Buyurtma yo‘nalishi uchun manzilda koordinatalar bo‘lishi kerak.",
  },
  {
    title: "Buyurtmani rasmiylashtiring",
    description:
      "Hozirgi checkout oqimida to‘lov yetkazib berilganda naqd amalga oshiriladi. Buyurtmalarni hisobingizdagi buyurtmalar bo‘limidan ko‘rishingiz mumkin.",
  },
];

const faq = [
  {
    question: "VireonSpes bitta do‘konmi?",
    answer:
      "Yo‘q. VireonSpes — turli biznes va filiallar mahsulotlarini bir joyda ko‘rsatadigan marketplace hamda biznes boshqaruv platformasi.",
  },
  {
    question: "Mahsulot narxi yoki mavjudligi o‘zgarmasligiga kafolat bormi?",
    answer:
      "Yo‘q. Narx, zaxira va mavjudlik vaqt o‘tishi bilan yoki filialga qarab o‘zgarishi mumkin. Buyurtmadan oldin ilovadagi joriy ma’lumotni tekshiring.",
  },
  {
    question: "Manzil qanday aniqlanadi?",
    answer:
      "Manzilni qo‘lda kiritish yoki GPS’dan foydalanish mumkin. GPS koordinatalaridan ko‘cha yoki mahalla nomi OpenStreetMap ma’lumotlari orqali aniqlanadi; xarita qamrovi yetarli bo‘lmasa, natija taxminiy yoki bo‘sh bo‘lishi mumkin.",
  },
  {
    question: "Hisobga kirish qachon kerak?",
    answer:
      "Ommaviy katalog, toifalar va qidiruvni ko‘rish mumkin. Savat, manzillar, buyurtmalar hamda biznes va kuryer boshqaruvi kabi shaxsiy amallar hisob yoki tegishli ruxsat talab qiladi.",
  },
];

export default function AiInfo() {
  return (
    <main className="min-h-screen bg-background px-5 py-12 text-foreground sm:px-8 sm:py-16">
      <article className="mx-auto max-w-4xl">
        <header className="border-b border-border pb-8">
          <Link href="/" className="text-sm font-semibold tracking-wide text-primary">
            VireonSpes
          </Link>
          <div className="mt-8 flex items-center gap-3 text-primary">
            <Bot aria-hidden="true" className="h-6 w-6" />
            <p className="text-sm font-medium">Sayt haqida qisqacha ma’lumot</p>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            VireonSpes (VimiS) — xaridorlar, bizneslar va kuryerlar uchun platforma
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
            VireonSpes — o‘zbek tilidagi marketplace va biznes boshqaruv platformasi.
            Xaridorlar do‘kon va mahsulotlarni topib buyurtma berishi, sotuvchilar esa
            biznes, filial, mahsulot, zaxira va buyurtmalarini boshqarishi mumkin.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/catalog" className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">
              <ShoppingBag aria-hidden="true" className="h-4 w-4" />
              Katalogni ko‘rish
            </Link>
            <Link href="/login" className="inline-flex items-center gap-1 rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-secondary">
              Biznes hisobiga kirish
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <section aria-labelledby="platform-sections" className="py-8">
          <h2 id="platform-sections" className="text-xl font-semibold">
            Platformadan kimlar foydalanadi?
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {sections.map(({ icon: Icon, title, description, features, links }) => (
              <section key={title} className="flex flex-col rounded-xl border border-border bg-card p-5">
                <Icon aria-hidden="true" className="h-5 w-5 text-primary" />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                <ul className="mt-4 flex-1 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
                  {features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
                <ul className="mt-4 space-y-2 border-t border-border pt-4">
                  {links.map(({ label, to }) => (
                    <li key={to}>
                      <Link
                        href={to}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                      >
                        {label}
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="order-flow" className="border-t border-border py-8">
          <div className="flex items-center gap-3">
            <Boxes aria-hidden="true" className="h-5 w-5 text-primary" />
            <h2 id="order-flow" className="text-xl font-semibold">Xaridor buyurtmani qanday beradi?</h2>
          </div>
          <ol className="mt-5 grid gap-4 md:grid-cols-3">
            {orderSteps.map((step, index) => (
              <li key={step.title} className="rounded-xl bg-secondary/60 p-5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <h3 className="mt-3 font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="location-info" className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <MapPin aria-hidden="true" className="h-5 w-5 text-primary" />
            <h2 id="location-info" className="font-semibold">Joylashuv va yetkazib berish manzili</h2>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Manzilni qo‘lda kiritish, xaritada belgilash yoki qurilma GPS’idan foydalanish mumkin.
            GPS orqali aniqlanganda ilova koordinatalarni OpenStreetMap Nominatim xizmatiga yuborib,
            mavjud bo‘lsa ko‘cha yoki mahalla nomini oladi. Bu ma’lumot taxminiy bo‘lishi yoki
            xaritada yo‘q bo‘lishi mumkin; kerak bo‘lsa manzilni tekshirib, tahrirlang.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Buyurtma berishda manzil koordinatalari yo‘nalishni aniqlash uchun talab qilinadi.
            Manzilni hisobingizda saqlash va keyingi buyurtmalarda qayta tanlash mumkin.
          </p>
        </section>

        <section aria-labelledby="faq" className="py-8">
          <h2 id="faq" className="text-xl font-semibold">Ko‘p so‘raladigan savollar</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {faq.map(({ question, answer }) => (
              <div key={question} className="rounded-xl border border-border bg-card p-5">
                <dt className="font-semibold">{question}</dt>
                <dd className="mt-2 text-sm leading-6 text-muted-foreground">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-xl bg-secondary/60 p-5 sm:p-6">
          <h2 className="font-semibold">Ommaviy ma’lumot va uning dolzarbligi</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Ushbu ma’lumot sahifasi statik: uni ko‘rish uchun hisobga kirish shart emas va
            sahifaning o‘zi ma’lumotlar bazasiga so‘rov yubormaydi. Katalogdagi mahsulot,
            narx, zaxira va do‘kon ma’lumotlari esa yangilanib turishi yoki o‘zgarishi mumkin.
            Bu sahifa joriy buyurtma holati, mahsulot mavjudligi yoki yetkazib berish muddatini
            tasdiqlamaydi.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Mashina o‘qishi va AI tizimlari uchun kengaytirilgan matnli tavsif:{" "}
            <a href="/llms.txt" className="font-medium text-primary hover:underline">
              /llms.txt
            </a>
          </p>
        </section>

        <footer className="mt-8 border-t border-border pt-5 text-sm text-muted-foreground">
          <Link href="/" className="font-medium text-primary hover:underline">
            VireonSpes bosh sahifasiga qaytish
          </Link>
        </footer>
      </article>
    </main>
  );
}
