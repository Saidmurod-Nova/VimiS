import { useLocationsModel } from '@/features/screens/Locations.model';
import { MapPin, MapPinned, Navigation, Store } from 'lucide-react';
import PageHeader from '@/components/vimi/PageHeader';
import { SettingsList, SettingsRow } from '@/components/vimi/SettingsList';
import { SecondaryButton } from '@/components/vimi/VimiButton';
import LocationSheet from '@/components/vimi/LocationSheet';

export default function Locations() {
  const model = useLocationsModel();
  const { selectedBusiness, locationSheetOpen, setLocationSheetOpen, activeLocation, backTo } = model;
  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title="Joylashuvlar" subtitle="Hudud va manzillaringizni boshqaring." backTo={backTo} />

      <section className="space-y-3">
        <h2 className="font-display text-base font-semibold">Faol hudud</h2>
        <SettingsList>
          <SettingsRow
            icon={MapPin}
            label="Do‘konlarni ko‘rish hududi"
            value={activeLocation}
            onClick={model.onClickActiveLocation}
          />
        </SettingsList>
        <SecondaryButton className="h-11 w-full gap-2" onClick={model.onClickActiveLocation}>
          <Navigation className="h-4 w-4" />
          Hududni o‘zgartirish
        </SecondaryButton>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-base font-semibold">Yetkazib berish</h2>
        <SettingsList>
          <SettingsRow icon={MapPinned} label="Saqlangan manzillar" onClick={model.onClickAddresses} />
        </SettingsList>
      </section>

      {selectedBusiness && (
        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold">Sotuvchi joylashuvlari</h2>
          <SettingsList>
            <SettingsRow
              icon={Store}
              label={`${selectedBusiness.name} filiallari`}
              onClick={model.onClickBusiness}
            />
          </SettingsList>
        </section>
      )}

      <LocationSheet open={locationSheetOpen} onOpenChange={setLocationSheetOpen} />
    </div>
  );
}
