import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { type FormEvent } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '@/lib/providers/AuthContext';
import { accountApi } from '@/lib/api/accountApi';
import type { AppDispatch } from '@/lib/store/store';
import { changeBusinessAccess, legacyDeadline, type BusinessAccess } from '@/lib/business/businessAccess';

export function useCredentialFormModel({
  entry,
  entries,
  onChange,
}: {
  entry: BusinessAccess;
  entries: BusinessAccess[];
  onChange?: () => void;
}) {
  const { user } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const [
    { login, source, busy, message, failed },
    { login: setLogin, source: setSource, busy: setBusy, message: setMessage, failed: setFailed },
  ] = useScreenFields('CredentialForm', {
    login: '',
    source: '',
    busy: false,
    message: '',
    failed: false,
  });
  const [password, setPassword] = usePrivateField('');
  const locked = entry.configured && !entry.unlocked;
  const sources = entries.filter(
    (item) => item.business_id !== entry.business_id && item.configured && item.unlocked,
  );
  async function act(action: Parameters<typeof changeBusinessAccess>[1]) {
    if (busy || !user) return;
    setBusy(true);
    setFailed(false);
    setMessage('');
    try {
      await changeBusinessAccess(entry.business_id, action, login, password, source);
      if (!('remaining_ms' in entry)) legacyDeadline(user.id, entry.business_id, true);
      setPassword('');
      setLogin('');
      setSource('');
      dispatch(
        accountApi.util.invalidateTags([
          { type: 'Access', id: user.id },
          { type: 'Businesses', id: user.id },
        ]),
      );
      onChange?.();
      setMessage(action === 'unlock' ? 'Kirish tasdiqlandi.' : 'Login va parol saqlandi.');
    } catch (error) {
      setFailed(true);
      const reason = error instanceof Error ? error.message : '';
      setMessage(/^(Shaxsiy biznes|Biznes paroli|10 daqiqa|Login yoki|Login va|Avval |Bu biznes|Manba biznes)/.test(reason)
        ? reason : 'So‘rov bajarilmadi. Internet aloqasini tekshiring va qayta urinib ko‘ring.');
    } finally {
      setBusy(false);
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !login.trim() || !password) return;
    void act(locked ? 'unlock' : 'save');
  }
  const input = 'mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2';
  return {
    entry,
    onChange,
    login,
    source,
    busy,
    message,
    failed,
    loginError: failed && message.startsWith('Shaxsiy biznes'),
    passwordError: failed && message.startsWith('Biznes paroli'),
    password,
    locked,
    sources,
    submit,
    input,
    onChangeLogin: (e) => {
      setMessage('');
      setFailed(false);
      setLogin(e.target.value);
    },
    onChangePassword: (e) => {
      setMessage('');
      setFailed(false);
      setPassword(e.target.value);
    },

    onChangeSource: (e) => {
      setMessage('');
      setFailed(false);
      setSource(e.target.value);
    },
    onClickButton2: () => void act('copy'),
  };
}
export function useBusinessCredentialsModel({
  businessId,
  onChange,
  backHref,
}: {
  businessId?: string;
  onChange?: () => void;
  backHref?: string;
}) {
  const { user } = useAuth();
  const query = accountApi.useAccessQuery(user?.id || '', { skip: !user });
  const [{ choice }, { choice: setChoice }] = useScreenFields('BusinessCredentials', {
    choice: '',
  });
  const entries = query.currentData || [];
  const entry = entries.find((item) => item.business_id === (businessId || choice)) || (!businessId && entries[0]);
  if (query.isError) return { variant: 0 as const, query };
  if (!entry) return { variant: 1 as const };
  if (businessId && (backHref || (entry.configured && !entry.unlocked)))
    return { variant: 2 as const, onChange, backHref, entries, entry: { ...entry, unlocked: false } };
  return {
    variant: 3 as const,
    businessId,
    onChange,
    entries,
    entry,
    onChangeBusinessId: (e) => setChoice(e.target.value),
  };
}
