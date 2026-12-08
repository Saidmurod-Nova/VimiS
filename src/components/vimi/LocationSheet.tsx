import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LocateFixed, Loader2 } from 'lucide-react';
import BottomSheet from './BottomSheet';
import GeoSelect from './GeoSelect';
import { PrimaryButton, SecondaryButton } from './VimiButton';
import { useBuyer } from '@/lib/BuyerContext';
import { getCurrentPosition, detectNearestLocation } from '@/lib/location';
import { useToast } from '@/components/ui/use-toast';

// Location selector: auto-detects on first open when no location is saved,
// with manual selection and an explicit retry available.
export default function LocationSheet({ open, onOpenChange }) {
  const { selectedLocation, setLocation } = useBuyer();
  const { toast } = useToast();
  const autoDetectAttempted = useRef(false);
  const [detecting, setDetecting] = useState(false);
  const [detectError, setDetectError] = useState('');
  const [detectedLocation, setDetectedLocation] = useState(null);
  const selectedAddress = [
    selectedLocation?.street,
    selectedLocation?.mahalla,
    selectedLocation?.district,
    selectedLocation?.city,
    selectedLocation?.region,
  ].filter(Boolean);

  useEffect(() => {
    if (!open) setDetectedLocation(null);
  }, [open]);

  const handleDetect = useCallback(async () => {
    setDetecting(true);
    setDetectError('');
    setDetectedLocation(null);
    try {
      const coords = await getCurrentPosition();
      const loc = await detectNearestLocation(coords);
      if (!loc) {
        setDetectError(
          'Koordinata olindi, ammo unga mos faol filial topilmadi. Hududni qo‘lda tanlang.',
        );
        return;
      }
      setDetectedLocation(loc);
      await setLocation(loc);

      toast({
        title:
          loc.city || loc.address
            ? 'Joylashuv aniqlandi'
            : 'Koordinatalar saqlandi. Ko‘cha aniqlanmadi.',
        description: [loc.address, loc.city, loc.region]
          .filter(Boolean)
          .join(', '),
      });

      toast({
        title: 'Joylashuv aniqlandi',
        description: [
          ...new Set(
            [
              loc.street,
              loc.mahalla,
              loc.district,
              loc.city,
              loc.region,
            ].filter(Boolean),
          ),
        ].join(', '),
      });
    } catch (e) {
      setDetectError(
        e?.message || 'Joylashuvni aniqlab bo‘lmadi. Hududni qo‘lda tanlang.',
      );
    } finally {
      setDetecting(false);
    }
  }, [setLocation, toast]);

  useEffect(() => {
    if (!open || autoDetectAttempted.current) return;
    autoDetectAttempted.current = true;
    if (!selectedLocation) handleDetect();
  }, [open, selectedLocation, handleDetect]);

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Joylashuvni tanlang"
    >
      <div className="space-y-4">
        <PrimaryButton
          type="button"
          className="h-12 w-full"
          onClick={handleDetect}
          disabled={detecting}
        >
          {detecting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <LocateFixed className="mr-2 h-4 w-4" />
          )}
          {detecting
            ? 'Joylashuv aniqlanmoqda...'
            : 'Joriy joylashuvni aniqlash'}
        </PrimaryButton>
        {detectedLocation?.address && (
          <p>
            {detectedLocation.address} ·{' '}
            <a href="https://www.geoapify.com/">Geoapify</a> / © OpenStreetMap
          </p>
        )}
        {selectedAddress.length > 0 && (
          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-sm font-medium text-foreground">
              {[...new Set(selectedAddress)].join(', ')}
            </p>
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
          <p className="mb-3 text-xs text-muted-foreground">
            Yoki qo'lda tanlang
          </p>
          <GeoSelect
            onChange={async (loc) => {
              if (!loc.region || !loc.city) return;
              try {
                await setLocation(loc);
                onOpenChange?.(false);
              } catch (error) {
                toast({
                  title: error?.message || 'Joylashuvni saqlab bo‘lmadi',
                  variant: 'destructive',
                });
              }
            }}
            initialLocation={detectedLocation || selectedLocation}
          />
        </div>
        {selectedLocation && (
          <SecondaryButton
            type="button"
            className="h-12 w-full"
            onClick={() => {
              setDetectedLocation(null);
              setLocation(null);
              onOpenChange?.(false);
            }}
          >
            Joylashuvni tozalash
          </SecondaryButton>
        )}
      </div>
    </BottomSheet>
  );
}
