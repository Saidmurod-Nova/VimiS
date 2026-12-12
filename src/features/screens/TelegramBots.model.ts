import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { isSupabaseConfigured, isSupabaseMode } from '@/lib/supabase/supabase';
import { createTelegramLink } from '@/lib/integrations/telegramBots';

export function useTelegramBotsModel() {
  const [{ links, busy, error }, { links: setLinks, busy: setBusy, error: setError }] = useScreenFields(
    'TelegramBots',
    {
      links: {},
      busy: '',
      error: '',
    },
  );

  const onCreateLink = async (type) => {
    setBusy(type);
    setError('');
    setLinks((current) => ({ ...current, [type]: null }));
    try {
      const link = await createTelegramLink(type);
      setLinks((current) => ({ ...current, [type]: link }));
    } catch (linkError) {
      setError(linkError?.message || "Telegram havolasini yaratib bo'lmadi.");
    } finally {
      setBusy('');
    }
  };

  if (!isSupabaseMode || !isSupabaseConfigured) {
    return { variant: 0 as const };
  }

  return { variant: 1 as const, links, busy, error, onClickBot: (bot) => () => onCreateLink(bot.type) };
}
