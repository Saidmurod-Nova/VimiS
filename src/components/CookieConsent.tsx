'use client';

import { usePathname } from 'next/navigation';
import { Cookie } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks/typed';
import { preferences } from '@/lib/store/slices/preferences';
import { Button } from '@/components/ui/button';

export default function CookieConsent() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const consent = useAppSelector((state) => state.preferences.consent);
  useEffect(() => {
    const legacy = document.cookie.split('; ').find(item => item.startsWith('vimis-consent='))?.split('=')[1];
    const value = localStorage.getItem('vimis-consent') ?? legacy;
    if (legacy) {
      if (value === 'all' || value === 'essential') localStorage.setItem('vimis-consent', value);
      document.cookie = 'vimis-consent=; Path=/; Max-Age=0';
    }
    dispatch(preferences.actions.setConsent(value === 'all' || value === 'essential' ? value : 'ask'));
  }, [dispatch]);
  function choose(value: 'all' | 'essential') {
    localStorage.setItem('vimis-consent', value);
    if (value === 'essential') localStorage.removeItem('vimi:selectedLocation');
    dispatch(preferences.actions.setConsent(value));
  }
  const hideBanner = pathname === '/login' || pathname === '/register' || pathname.startsWith('/register/');
  const banner = useRef<HTMLElement>(null);
  const visible = !hideBanner && consent === 'ask';
  useEffect(() => {
    const element = banner.current;
    if (!visible || !element) return;
    const style = document.documentElement.style;
    const measure = () => style.setProperty('--cookie-size', element.offsetHeight + 'px');
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(element);
    return () => {
      observer.disconnect();
      style.removeProperty('--cookie-size');
    };
  }, [visible]);
  if (!visible) return null;
  return (
    <aside
      ref={banner}
      aria-labelledby="cookie-title"
      className="cookie-banner fixed inset-x-0 bottom-0 z-[35] flex w-full flex-wrap items-center gap-4 rounded-none border-t border-border bg-[hsl(var(--card))] px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-card-foreground sm:px-8"
    >
      <Cookie className="hidden size-12 shrink-0 rounded-2xl bg-primary/10 p-3 text-primary sm:block" />
      <div className="min-w-[min(100%,18rem)] flex-1">
        <h2 id="cookie-title" className="font-semibold">
          Cookie fayllaridan foydalanishga ruxsat berasizmi?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Hisobga kirish uchun zarur cookie ishlatiladi. Sessiya ma’lumotlari, mavzu va tanlovingiz shu qurilmada
          saqlanadi. Ruxsat bersangiz, mehmon sifatida tanlagan manzilingizni ham eslab qolamiz.
        </p>
      </div>
      <div className="flex w-full flex-wrap gap-2 sm:w-auto">
        <Button variant="outline" className="flex-1 rounded-xl" onClick={() => choose('essential')}>
          Rad etish
        </Button>
        <Button className="flex-1 rounded-xl" onClick={() => choose('all')}>
          Barchasini qabul qilish
        </Button>
      </div>
    </aside>
  );
}
