import { useBusiness } from '@/lib/providers/BusinessContext';
import { useDraft, hasChanges } from '@/lib/store/hooks/useDraft';
import { updateBusiness } from '@/lib/supabase/supabaseCatalog';
import { useToast } from '@/components/ui/use-toast';

export function useSettingsTabModel({ business, onUpdated }) {
  const { toast } = useToast();
  const { rememberBusiness } = useBusiness();
  const defaults = {
    name: business.name,
    description: business.description || '',
    categoryId: business.category_id || '',
    categoryName: business.category_name || '',
    logoUrl: business.logo_url || '',
    threshold: business.low_stock_threshold != null ? business.low_stock_threshold : 5,
    hours: !!business.hours_enabled,
    start: business.opens_at?.slice(0, 5) || '07:00',
    end: business.closes_at?.slice(0, 5) || '21:00',
  };
  const [{ name, description, categoryId, categoryName, logoUrl, threshold, hours, start, end }, patchDraft] =
    useDraft(defaults, business.id);
  const setLogoUrl = (logoUrl: typeof defaults.logoUrl) => patchDraft({ logoUrl });
  const [{ saving }, updateView] = useDraft(
    {
      saving: false,
    },
    'SettingsTab',
  );

  const changed = hasChanges(defaults, {
    name,
    description,
    categoryId,
    categoryName,
    logoUrl,
    threshold: Number(threshold),
    hours,
    start,
    end,
  });
  const save = async (e) => {
    e.preventDefault();
    if (!changed || saving) return;
    if (hours && start === end) {
      toast({ title: 'Ochilish va yopilish vaqtlari turlicha bo‘lsin.' });
      return;
    }
    updateView({ saving: true });
    try {
      const patch = {
        name: name.trim(),
        description,
        category_id: categoryId,
        category_name: categoryName,
        logo_url: logoUrl,
        hours_enabled: hours,
        opens_at: start,
        closes_at: end,
        low_stock_threshold: Math.max(0, Number(threshold) || 0),
      };
      const updated = await updateBusiness(business.id, patch);
      onUpdated(updated);
      rememberBusiness(updated);
      toast({ title: 'Sozlamalar saqlandi' });
    } catch {
      toast({ title: 'Saqlanmadi', variant: 'destructive' });
    } finally {
      updateView({ saving: false });
    }
  };

  return {
    name,
    description,
    categoryId,
    logoUrl,
    threshold,
    hours,
    start,
    end,
    setLogoUrl,
    saving,
    changed,
    save,
    onChangeName: (e) => patchDraft({ name: e.target.value }),
    onChangeDescription: (e) => patchDraft({ description: e.target.value }),
    onChangeCategoryId: (cid, cn) => {
      patchDraft({ categoryId: cid, categoryName: cn });
    },
    onChangeThreshold: (e) => patchDraft({ threshold: e.target.value }),
    onChangeHours: (e) => patchDraft({ hours: e.target.checked }),
    onChangeStart: (e) => patchDraft({ start: e.target.value }),
    onChangeEnd: (e) => patchDraft({ end: e.target.value }),
  };
}
