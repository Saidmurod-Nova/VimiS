import { useMapPickerModel } from '@/features/components/vimi/MapPicker.model';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, Loader2, MapPin, RotateCcw } from 'lucide-react';
import { GhostButton, SecondaryButton } from './VimiButton';

export default function MapPicker(inputProps: Parameters<typeof useMapPickerModel>[0]) {
  const model = useMapPickerModel(inputProps);
  const { mapElement, pos, locationError, detecting, detect, clear } = model;
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <SecondaryButton type="button" className="h-10 flex-1" onClick={detect} disabled={detecting}>
          {detecting ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="mr-1.5 h-4 w-4" aria-hidden="true" />
          )}
          {detecting ? 'Joylashuv aniqlanmoqda...' : 'Joriy joylashuvni olish'}
        </SecondaryButton>
        {pos && (
          <GhostButton type="button" className="h-10 gap-2" onClick={clear}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Nuqtani tozalash
          </GhostButton>
        )}
      </div>
      {locationError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {locationError}
        </p>
      )}
      <div
        ref={mapElement}
        className="relative z-0 h-[280px] w-full overflow-hidden rounded-2xl border border-border sm:h-[340px]"
      />
      <div className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          {pos
            ? `Nuqta tanlandi: ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}. Aniqligini tekshirish uchun belgini suring.`
            : 'Xaritadagi manzil nuqtasini bosing yoki joylashuvni aniqlab, belgini kerakli joyga suring.'}
        </p>
      </div>
    </div>
  );
}
