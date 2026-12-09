'use client';

import Script from 'next/script';
import { useState } from 'react';
import TelegramMiniApp from '@/screens/TelegramMiniApp';

export default function TelegramEntry({ botType }: { botType: 'buyer' | 'seller' }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  return <>
    <Script src="https://telegram.org/js/telegram-web-app.js?62" strategy="afterInteractive"
      onReady={() => setStatus('ready')} onError={() => setStatus('error')} />
    {status === 'ready' ? <TelegramMiniApp botType={botType} /> :
      <p role="status">{status === 'error' ? 'Telegram yuklanmadi. Sahifani qayta oching.' : 'Telegram yuklanmoqda…'}</p>}
  </>;
}
