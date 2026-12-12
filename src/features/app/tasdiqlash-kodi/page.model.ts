import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { useEffect } from 'react';

export function useConfirmationCodeModel() {
  const [code, setCode] = usePrivateField('');
  const [{ message }, { message: setMessage }] = useScreenFields('ConfirmationCode', {
    message: '',
  });
  useEffect(() => {
    const fragment = window.location.hash.slice(1);
    if (/^\d{6}$/.test(fragment)) setCode(fragment);
    if (fragment) window.history.replaceState(null, '', window.location.pathname);
  }, []);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage('Kod nusxalandi. Ro‘yxatdan o‘tish oynasiga qaytib, kodni kiriting.');
    } catch {
      setMessage('Kodni belgilab, qurilmangizdagi «Nusxalash» buyrug‘ini tanlang.');
    }
  }

  return { code, message, copyCode };
}
