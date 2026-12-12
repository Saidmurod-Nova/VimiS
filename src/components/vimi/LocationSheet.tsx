import { useLocationSheetModel } from '@/features/components/vimi/LocationSheet.model';
import { LocateFixed, Loader2 } from 'lucide-react';
import BottomSheet from './BottomSheet';
import GeoSelect from './GeoSelect';
import { PrimaryButton, SecondaryButton } from './VimiButton';

// Location selector: auto-detects on first open when no location is saved,
// with manual selection and an explicit retry available.
export default function LocationSheet(inputProps: Parameters<typeof useLocationSheetModel>[0]) {
  const model = useLocationSheetModel(inputProps);
  const {
    open,
    onOpenChange,
    selectedLocation,
    detecting,
    detectError,
    detectedLocation,
    selectedAddress,
    handleDetect,
  } = model;
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Joylashuvni tanlang">
      <div className="space-y-4">
        <PrimaryButton type="button" className="h-12 w-full" onClick={handleDetect} disabled={detecting}>
          {detecting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <LocateFixed className="mr-2 h-4 w-4" />
          )}
          {detecting ? 'Joylashuv aniqlanmoqda...' : 'Joriy joylashuvni aniqlash'}
        </PrimaryButton>
        {detectedLocation?.address && (
          <p>
            {detectedLocation.address} · <a href="https://www.geoapify.com/">Geoapify</a> / © OpenStreetMap
          </p>
        )}
        {selectedAddress.length > 0 && (
          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-sm font-medium text-foreground">{[...new Set(selectedAddress)].join(', ')}</p>
            {(selectedLocation?.street || selectedLocation?.mahalla) && (
              <p className="mt-1 text-xs text-muted-foreground">
                Ko‘cha yoki mahalla ma’lumoti{' '}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  © OpenStreetMap contributors
                </a>{' '}
                xarita ma’lumotlariga asoslanadi.
              </p>
            )}
          </div>
        )}
        {detectError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {detectError}
          </div>
        )}
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="mb-3 text-xs text-muted-foreground">Yoki qo'lda tanlang</p>
          <GeoSelect onChange={model.onChangeSetLocation} initialLocation={detectedLocation || selectedLocation} />
        </div>
        {selectedLocation && (
          <SecondaryButton type="button" className="h-12 w-full" onClick={model.onClickSetDetectedLocation}>
            Joylashuvni tozalash
          </SecondaryButton>
        )}
      </div>
    </BottomSheet>
  );
}
