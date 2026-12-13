'use client';

import Spinner from '@/components/Spinner';
import { useTelegramEntryModel } from '@/features/app/telegram-miniapp/TelegramEntry.model';
import Script from 'next/script';
import TelegramMiniApp from '@/screens/TelegramMiniApp';

export default function TelegramEntry(inputProps: Parameters<typeof useTelegramEntryModel>[0]) {
  const model = useTelegramEntryModel(inputProps);
  const { botType, status } = model;
  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js?62"
        strategy="afterInteractive"
        onReady={model.onReadySetStatus}
        onError={model.onErrorSetStatus}
      />
      {status === 'ready' ? (
        <TelegramMiniApp botType={botType} />
      ) : (
        <p role="status">
          {status !== 'error' && <Spinner />}
          {status === 'error' ? 'Telegram yuklanmadi. Sahifani qayta oching.' : 'Telegram yuklanmoqda…'}
        </p>
      )}
    </>
  );
}
