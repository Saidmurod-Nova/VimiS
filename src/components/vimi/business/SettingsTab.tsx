import { useSettingsTabModel } from '@/features/components/vimi/business/SettingsTab.model';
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
      <form onSubmit={save} className="space-y-4">
        <div className="space-y-2">
          <Label>Biznes nomi</Label>
          <TextInput value={name} onChange={model.onChangeName} required />
        </div>
        <div className="space-y-2">
          <Label>Tavsif</Label>
          <TextInput value={description} onChange={model.onChangeDescription} />
        </div>
        <CategorySelect value={categoryId} onChange={model.onChangeCategoryId} />
        <div className="space-y-2">
          <Label>Logo</Label>
          <LogoUpload value={logoUrl} onChange={setLogoUrl} />
        </div>
        <div className="space-y-2">
          <Label>Kam qoldi chegarasi (dona)</Label>
          <TextInput type="number" min="0" value={threshold} onChange={model.onChangeThreshold} />
          <p className="text-xs text-muted-foreground">
            Zaxira shu chegaragacha kam bo‘lsa, boshqaruv panelida ogohlantirish ko‘rsatiladi.
          </p>
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={hours} onChange={model.onChangeHours} /> Ish vaqtini cheklash
          (o‘chirilsa, do‘kon 24/7 ishlaydi)
        </label>
        {hours && (
          <fieldset className="flex flex-wrap gap-4">
            <legend>Har kuni, Toshkent vaqti bilan</legend>
            <label>
              Ochilish <input type="time" required value={start} onChange={model.onChangeStart} />
            </label>
            <label>
              Yopilish <input type="time" required value={end} onChange={model.onChangeEnd} />
            </label>
          </fieldset>
        )}
        <PrimaryButton type="submit" className="h-12 w-full" disabled={saving || !changed}>
          {saving ? 'Saqlanmoqda...' : 'Sozlamalarni saqlash'}
        </PrimaryButton>
      </form>
    </div>
  );
}
