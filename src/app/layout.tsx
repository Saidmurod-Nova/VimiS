import Script from 'next/script';
import Providers from './providers';
import '@/index.css';

export const metadata = {
  title: 'VireonSpes — Marketplace & Business Platform',
  description: 'VireonSpes — mahsulot va xizmatlarni kashf eting, biznesingizni yarating va boshqaring.',
  manifest: '/manifest.json',
  icons: { icon: '/Logo.png' },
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
    <html lang="uz">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Geist+Mono:wght@100..900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Script src="https://telegram.org/js/telegram-web-app.js?62" strategy="beforeInteractive" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
