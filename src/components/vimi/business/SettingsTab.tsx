import { useSettingsTabModel } from '@/features/components/vimi/business/SettingsTab.model';
import { Store, Clock3, Boxes } from 'lucide-react';
import CategorySelect from '../CategorySelect';
import LogoUpload from '../LogoUpload';
import { TextInput } from '../VimiInput';
import { PrimaryButton } from '../VimiButton';
import { Label } from '@/components/ui/label';

export default function SettingsTab(inputProps: Parameters<typeof useSettingsTabModel>[0]) {
  const model = useSettingsTabModel(inputProps);
  const {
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
  } = model;
  return (
    <div className="space-y-4">
      <form onSubmit={save} className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-3 border-b border-border pb-4 font-semibold">
            <Store className="size-9 rounded-xl bg-primary/10 p-2 text-primary" />
            Asosiy ma’lumotlar
          </h2>
          <div className="space-y-2">
            <Label>Biznes nomi</Label>
            <TextInput placeholder="Masalan, Navro‘z market" value={name} onChange={model.onChangeName} required />
          </div>
          <div className="space-y-2">
            <Label>Tavsif</Label>
            <TextInput
              placeholder="Biznesingiz va mahsulotlaringiz haqida"
              value={description}
              onChange={model.onChangeDescription}
            />
          </div>
          <CategorySelect value={categoryId} onChange={model.onChangeCategoryId} />
          <div className="space-y-2">
            <Label>Logo</Label>
            <LogoUpload value={logoUrl} onChange={setLogoUrl} />
          </div>
        </section>
        <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-3 border-b border-border pb-4 font-semibold">
            <Boxes className="size-9 rounded-xl bg-primary/10 p-2 text-primary" />
            Ombor nazorati
          </h2>
          <div className="space-y-2">
            <Label>Kam qoldi chegarasi (dona)</Label>
            <TextInput
              placeholder="Masalan, 5"
              type="number"
              min="0"
              value={threshold}
              onChange={model.onChangeThreshold}
            />
            <p className="text-xs text-muted-foreground">
              Zaxira shu chegaragacha kam bo‘lsa, boshqaruv panelida ogohlantirish ko‘rsatiladi.
            </p>
          </div>
        </section>
        <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-3 border-b border-border pb-4 font-semibold">
            <Clock3 className="size-9 rounded-xl bg-primary/10 p-2 text-primary" />
            Ish vaqti
          </h2>
          <label className="flex items-center gap-3 text-sm">
            <input
              className="size-5 shrink-0 accent-primary"
              type="checkbox"
              checked={hours}
              onChange={model.onChangeHours}
            />{' '}
            Ish vaqtini cheklash (o‘chirilsa, do‘kon 24/7 ishlaydi)
          </label>
          {hours && (
            <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-sm text-muted-foreground">Har kuni, Toshkent vaqti bilan</legend>
              <label>
                Ochilish{' '}
                <input
                  className="mt-2 block w-full rounded-xl border border-input bg-background p-3"
                  type="time"
                  required
                  value={start}
                  onChange={model.onChangeStart}
                />
              </label>
              <label>
                Yopilish{' '}
                <input
                  className="mt-2 block w-full rounded-xl border border-input bg-background p-3"
                  type="time"
                  required
                  value={end}
                  onChange={model.onChangeEnd}
                />
              </label>
            </fieldset>
          )}
        </section>
        <PrimaryButton type="submit" className="h-12 w-full" disabled={saving || !changed}>
          {saving ? 'Saqlanmoqda...' : 'Sozlamalarni saqlash'}
        </PrimaryButton>
      </form>
    </div>
  );
}
