import { useScreenFields } from '@/lib/store/hooks/useScreenFields';

export function useTelegramEntryModel({ botType }: { botType: 'buyer' | 'seller' }) {
  const [{ status }, { status: setStatus }] = useScreenFields('TelegramEntry', {
    status: 'loading' as 'loading' | 'ready' | 'error',
  });
  return {
    botType,
    status,
    onReadySetStatus: () => setStatus('ready'),
    onErrorSetStatus: () => setStatus('error'),
  };
}
