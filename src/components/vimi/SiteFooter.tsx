import Link from 'next/link';
import { ArrowUpRight, Instagram, Send, Youtube, MapPin } from 'lucide-react';
import VimiLogo from './VimiLogo';

const sections = [
  {
    title: 'Xaridorlarga',
    links: [
      ['Mahsulotlar katalogi', '/catalog'],
      ['Qidiruv', '/search'],
      ['Buyurtmalarim', '/orders'],
      ['Yetkazib berish', '#'],
    ],
  },
  {
    title: 'Hamkorlarga',
    links: [
      ['Do‘kon ochish', '#'],
      ['Sotuvchilar uchun', '#'],
      ['Kuryerlik', '#'],
      ['Hamkorlik shartlari', '#'],
    ],
  },
  {
    title: 'VimiS haqida',
    links: [
      ['Platforma haqida', '#'],
      ['Ko‘p so‘raladigan savollar', '#'],
      ['Yordam markazi', '#'],
      ['Biz bilan aloqa', '#'],
    ],
  },
];
const networks = [
  { name: 'Telegram', Icon: Send },
  { name: 'Instagram', Icon: Instagram },
  { name: 'YouTube', Icon: Youtube },
];

export default function SiteFooter() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-border bg-card text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 -top-56 -z-10 size-[34rem] rounded-full bg-primary/10 blur-3xl"
      />
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:py-16">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link href="/" aria-label="VimiS bosh sahifasi">
              <VimiLogo />
            </Link>
            <p className="mt-4 max-w-64 text-sm leading-6 text-muted-foreground">
              Yaqin atrofdagi do‘konlarni toping, mahsulotlarni solishtiring va uydan chiqmay buyurtma bering.
            </p>
            <div className="mt-5 flex gap-2">
              {networks.map(({ name, Icon }) => (
                <a
                  key={name}
                  href="#"
                  aria-label={name}
                  className="grid size-10 place-items-center rounded-full border border-border bg-background/70 transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                >
                  <Icon className="size-[18px]" />
                </a>
              ))}
            </div>
          </div>
          {sections.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-4 font-semibold tracking-tight">{title}</h2>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="group inline-flex items-center gap-1 transition-colors hover:text-primary"
                    >
                      {label}
                      <ArrowUpRight
                        aria-hidden
                        className="size-3.5 shrink-0 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-border py-6 text-xs text-muted-foreground">
          <span className="mr-auto">© 2026 VimiS · VireonSpes</span>
          <a href="#" className="hover:text-primary">
            Maxfiylik siyosati
          </a>
          <a href="#" className="hover:text-primary">
            Foydalanish shartlari
          </a>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-primary">
            <MapPin className="size-3.5" />
            O‘zbekiston
          </span>
        </div>
      </div>
    </footer>
  );
}
