import { useEffect } from "react";
import { ArrowUpRight, Bot, Boxes, Store, Truck } from "lucide-react";
import { Link } from "react-router-dom";

const sections = [
  {
    icon: Boxes,
    title: "Xaridorlar uchun",
    description:
      "Mahsulot va do‘konlarni katalog, kategoriya yoki qidiruv orqali topish, mavjud ommaviy ma’lumotlarni ko‘rish mumkin.",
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
      "Sotuvchilar biznes va filiallarini, mahsulotlarini hamda buyurtmalarini boshqarish uchun tizimdan foydalanadi. Boshqaruv bo‘limlari hisobga kirishni talab qiladi.",
    links: [{ label: "Kirish", to: "/login" }],
  },
  {
    icon: Truck,
    title: "Yetkazib berish",
    description:
      "Platformada kuryerlar uchun yetkazib berish buyurtmalarini ko‘rish va boshqarish bo‘limi ham mavjud; bu bo‘lim avtorizatsiya talab qiladi.",
    links: [{ label: "Kuryer bo‘limi", to: "/courier" }],
  },
];

export default function AiInfo() {
  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector('meta[name="description"]');
    const previousDescription = description?.getAttribute("content");

    document.title = "VimiS haqida — AI uchun sayt ma’lumoti";
    description?.setAttribute(
      "content",
      "VimiS — mahsulot va do‘konlarni kashf etish, biznes hamda buyurtmalarni boshqarish uchun marketplace platformasi.",
    );

    return () => {
      document.title = previousTitle;
      if (description && previousDescription !== null) {
        description.setAttribute("content", previousDescription);
      }
    };
  }, []);

  return (
    <main className="min-h-screen bg-background px-5 py-12 text-foreground sm:px-8 sm:py-16">
      <article className="mx-auto max-w-4xl">
        <header className="border-b border-border pb-8">
          <Link to="/" className="text-sm font-semibold tracking-wide text-primary">
            VimiS
          </Link>
          <div className="mt-8 flex items-center gap-3 text-primary">
            <Bot aria-hidden="true" className="h-6 w-6" />
            <p className="text-sm font-medium">Sayt haqida qisqacha ma’lumot</p>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            VimiS — marketplace va biznes platformasi
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
            VimiS foydalanuvchilarga mahsulot va do‘konlarni topishga, sotuvchilarga
            esa o‘z biznesi, mahsulotlari, filiallari va buyurtmalarini boshqarishga
            yordam beradi. Sayt interfeysi o‘zbek tilida.
          </p>
        </header>

        <section aria-labelledby="platform-sections" className="py-8">
          <h2 id="platform-sections" className="text-xl font-semibold">
            Platforma bo‘limlari
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {sections.map(({ icon: Icon, title, description, links }) => (
              <section key={title} className="rounded-xl border border-border bg-card p-5">
                <Icon aria-hidden="true" className="h-5 w-5 text-primary" />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                <ul className="mt-4 space-y-2">
                  {links.map(({ label, to }) => (
                    <li key={to}>
                      <Link
                        to={to}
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

        <section className="rounded-xl bg-secondary/60 p-5 sm:p-6">
          <h2 className="font-semibold">Ommaviylik va ma’lumotlarning dolzarbligi</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Ushbu sahifa statik ma’lumotdan tuzilgan: uni ko‘rish uchun hisobga
            kirish shart emas va sahifaning o‘zi ma’lumotlar bazasiga so‘rov yubormaydi.
            Katalogdagi mahsulot va do‘kon ma’lumotlari esa o‘zgarishi mumkin.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Mashina o‘qishi uchun matnli tavsif:{" "}
            <a href="/llms.txt" className="font-medium text-primary hover:underline">
              /llms.txt
            </a>
          </p>
        </section>

        <footer className="mt-8 border-t border-border pt-5 text-sm text-muted-foreground">
          <Link to="/" className="font-medium text-primary hover:underline">
            VimiS bosh sahifasiga qaytish
          </Link>
        </footer>
      </article>
    </main>
  );
}
