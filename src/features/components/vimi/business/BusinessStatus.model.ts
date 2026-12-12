import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { type FormEvent } from 'react';
import { changeBusinessStatus } from '@/lib/store/thunks/business';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks/typed';
import { useDraft } from '@/lib/store/hooks/useDraft';

export function useBusinessStatusModel({ business, onChange }) {
  const dispatch = useAppDispatch();
  const busy = useAppSelector((state) => !!state.requests[`business-status:${business.id}`]);
  const [{ open, error }, update] = useDraft({ open: false, error: '' }, business.id + business.is_active);
  const [{ ready }, { ready: setReady }] = useScreenFields('BusinessStatus', {
    ready: false,
  });
  const active = business.is_active;
  const action = active ? 'Faolsizlantirish' : 'Faollashtirish';

  function toggle(open: boolean) {
    if (busy) return;
    setReady(false);
    update({ open, error: '' });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || (!active && !ready)) return;
    const form = new FormData(event.currentTarget);
    update({ error: '' });
    try {
      const changed = await dispatch(
        changeBusinessStatus(
          business.id,
          !active,
          String(form.get('login') || ''),
          String(form.get('password') || ''),
        ),
      );
      if (!changed) return;
      update({ open: false });
      setReady(false);
      await onChange();
    } catch (e) {
      update({ error: e instanceof Error ? e.message : 'Holat yangilanmadi.' });
    }
  }

  return {
    business,
    onChange,
    open,
    busy,
    error,
    ready,
    active,
    action,
    toggle,
    submit,
    onChangeSetReady: (e) => setReady(e.currentTarget.checkValidity()),
    onClickButton: () => toggle(false),
  };
}
