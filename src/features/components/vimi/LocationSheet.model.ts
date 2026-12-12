import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useCallback, useEffect, useRef } from 'react';
import { useBuyer } from '@/lib/providers/BuyerContext';
import { getCurrentPosition, detectNearestLocation } from '@/lib/geo/location';
import { useToast } from '@/components/ui/use-toast';

export function useLocationSheetModel({ open, onOpenChange }) {
  const { selectedLocation, setLocation } = useBuyer();
  const { toast } = useToast();
  const autoDetectAttempted = useRef(false);
  const [{ detecting, detectError }, updateView] = useDraft(
    {
      detecting: false,
      detectError: '',
    },
    'LocationSheet',
  );
  const [{ detectedLocation }, { detectedLocation: setDetectedLocation }] = useScreenFields('LocationSheet', {
    detectedLocation: null,
  });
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
    updateView({ detecting: true });
    updateView({ detectError: '' });
    setDetectedLocation(null);
    try {
      const coords = await getCurrentPosition();
      const loc = await detectNearestLocation(coords);
      if (!loc) {
        updateView({
          detectError: 'Koordinata olindi, ammo unga mos faol filial topilmadi. Hududni qo‘lda tanlang.',
        });
        return;
      }
      setDetectedLocation(loc);
      await setLocation(loc);

      toast({
        title: loc.city || loc.address ? 'Joylashuv aniqlandi' : 'Koordinatalar saqlandi. Ko‘cha aniqlanmadi.',
        description: [loc.address, loc.city, loc.region].filter(Boolean).join(', '),
      });
    } catch (e) {
      updateView({ detectError: e?.message || 'Joylashuvni aniqlab bo‘lmadi. Hududni qo‘lda tanlang.' });
    } finally {
      updateView({ detecting: false });
    }
  }, [setLocation, toast]);

  useEffect(() => {
    if (!open || autoDetectAttempted.current) return;
    autoDetectAttempted.current = true;
    if (!selectedLocation) handleDetect();
  }, [open, selectedLocation, handleDetect]);

  return {
    open,
    onOpenChange,
    selectedLocation,
    detecting,
    detectError,
    detectedLocation,
    selectedAddress,
    handleDetect,
    onChangeSetLocation: async (loc) => {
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
    },
    onClickSetDetectedLocation: () => {
      setDetectedLocation(null);
      setLocation(null);
      onOpenChange?.(false);
    },
  };
}
