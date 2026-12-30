import Providers from './providers';
import StructuredData from '@/components/seo/StructuredData';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_SOCIAL_IMAGE,
  SITE_NAME,
  SITE_URL,
  createSiteSchema,
} from '@/lib/seo/seo';
import 'glisse/styles.css';
import '@/index.css';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'VireonSpes — Savdo va biznes platformasi',
    template: '%s | VireonSpes',
  },
  description: 'VireonSpes — mahsulot va xizmatlarni kashf eting, biznesingizni yarating va boshqaring.',
  applicationName: SITE_NAME,
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: 'VireonSpes — Marketplace & Business Platform',
    description: DEFAULT_DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    type: "website",
    locale: 'uz_UZ',
    images: [{ url: DEFAULT_SOCIAL_IMAGE, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VireonSpes — Marketplace & Business Platform',
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_SOCIAL_IMAGE],
  },
  icons: {
    icon: [
      { url: '/vimis-logo.svg', type: 'image/svg+xml' },
      { url: '/vimi-icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/vimi-icon-192.png',
  },
  verification: {
    yandex: '40ebe96c7479368c',
    google: 'NVkPEsi-tXmrBuA4uMwzhIl1LWZLjIiZQO2289OSc00',
    other: { 'msvalidate.01': '4BF83113315A5E07CFBAA0E57E5978AE' },
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f6faf7',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className="dark" data-theme="dark" data-design="design">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Geist+Mono:wght@100..900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Providers>{children}</Providers>
        <StructuredData data={createSiteSchema()} />
      </body>
    </html>
  );
}
