import { useDraft, hasChanges } from '@/lib/store/hooks/useDraft';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/providers/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { formatUzbekPhone, isValidUzbekPhone, normalizeUzbekPhone } from '@/lib/utils/phone';

export function useProfileEditModel() {
  const { user, updateUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const defaults = {
    fullName: user?.full_name || '',
    phone: user?.phone || '',
    editPhone: !user?.phone,
  };
  const [{ fullName, phone, editPhone }, patchDraft] = useDraft(defaults, user?.id);
  const [{ saving, error }, updateView] = useDraft(
    {
      saving: false,
      error: '',
    },
    'ProfileEdit',
  );

  const changed = hasChanges(
    { fullName: user?.full_name, phone: normalizeUzbekPhone(user?.phone || '') },
    { fullName, phone: normalizeUzbekPhone(phone) },
  );
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!changed || saving) return;
    updateView({ error: '' });
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    if (cleanName.length < 2) {
      updateView({ error: 'Ism kamida 2 ta belgidan iborat bo‘lishi kerak.' });
      return;
    }
    if (!isValidUzbekPhone(cleanPhone)) {
      updateView({ error: 'Telefon raqamini +998 formatida to‘liq kiriting.' });
      return;
    }

    updateView({ saving: true });
    try {
      await updateUser({ full_name: cleanName, phone: normalizeUzbekPhone(cleanPhone) });
      toast({ title: 'Profil saqlandi', description: 'Ma’lumotlaringiz yangilandi.' });
      router.push('/profile');
    } catch (err) {
      updateView({
        error: err?.response?.data?.error || err?.message || 'Profilni saqlab bo‘lmadi. Qayta urinib ko‘ring.',
      });
    } finally {
      updateView({ saving: false });
    }
  };

  return {
    user,
    fullName,
    phone,
    editPhone,
    saving,
    error,
    changed,
    handleSubmit,
    onChangeFullName: (e) => patchDraft({ fullName: e.target.value }),
    onEditProfilePhone: () => patchDraft({ editPhone: true }),
    onChangeProfilePhone: (e) => patchDraft({ phone: formatUzbekPhone(e.target.value) }),
  };
}
