import { useScreenFields } from '@/lib/store/hooks/useScreenFields';

import { useDraft, hasChanges } from '@/lib/store/hooks/useDraft';
import { useAuth } from '@/lib/providers/AuthContext';
import { useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { getAddress, saveAddress } from '@/lib/supabase/supabaseRelations';
import { useToast } from '@/components/ui/use-toast';

export function useAddressEditModel() {
  const { id } = useParams();
  const { user } = useAuth();
  const saved = !id && user?.selected_location;
  const router = useRouter();
  const queryParams = useSearchParams();
  const { toast } = useToast();
  const returnTo = queryParams.get('returnTo') === '/checkout' ? '/checkout' : '/addresses';
  const defaults = {
    title: '',
    address: String(saved?.address || ''),
    coords:
      typeof saved?.latitude === 'number' && typeof saved.longitude === 'number'
        ? { lat: saved.latitude, lng: saved.longitude }
        : null,
    isDefault: false,
    editing: !saved?.address,
  };
  const [{ title, address, coords, isDefault, editing }, patchDraft] = useDraft(defaults, String(id));
  const setCoords = (coords: typeof defaults.coords) => patchDraft({ coords });
  const setIsDefault = (isDefault: typeof defaults.isDefault) => patchDraft({ isDefault });
  const [{ showMap, loading }, { showMap: setShowMap, loading: setLoading }] = useScreenFields('AddressEdit', {
    showMap: !id,
    loading: !!id,
  });
  const [{ original }, { original: setOriginal }] = useScreenFields('SavedAddress', {
    original: null as Record<string, unknown> | null,
  });
  const [{ saving }, updateView] = useDraft(
    {
      saving: false,
    },
    'AddressEdit',
  );

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const a = await getAddress(id);
        if (!a) throw new Error('Manzil topilmadi');
        setOriginal({
          title: a.title,
          address: a.address,
          lat: a.latitude,
          lng: a.longitude,
          isDefault: !!a.is_default,
        });
        patchDraft({ title: a.title || '' });
        patchDraft({ address: a.address || '' });
        setCoords(a.latitude != null && a.longitude != null ? { lat: a.latitude, lng: a.longitude } : null);
        setIsDefault(!!a.is_default);
        setShowMap(true);
      } catch (e) {
        toast({ title: e?.response?.data?.error || 'Manzil topilmadi', variant: 'destructive' });
        router.push('/addresses');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const changed =
    !id || (!!original && hasChanges(original, { title, address, lat: coords?.lat, lng: coords?.lng, isDefault }));
  const onSubmit = async (e) => {
    e.preventDefault();
    if (!changed || saving) return;
    const t = title.trim();
    const a = address.trim();
    if (!t || !a) {
      toast({ title: 'Sarlavha va manzil majburiy', variant: 'destructive' });
      return;
    }
    if (!coords) {
      toast({ title: 'Xaritada manzil nuqtasini tanlang', variant: 'destructive' });
      setShowMap(true);
      return;
    }
    let lat = null,
      lng = null;
    if (coords) {
      lat = Number(coords.lat);
      lng = Number(coords.lng);
      if (Number.isNaN(lat) || lat < -90 || lat > 90 || Number.isNaN(lng) || lng < -180 || lng > 180) {
        toast({ title: "Koordinatalar noto'g'ri", variant: 'destructive' });
        return;
      }
    }
    updateView({ saving: true });
    try {
      const saved = await saveAddress({
        addressId: id,
        title: t,
        address: a,
        latitude: lat,
        longitude: lng,
        isDefault,
      });
      toast({ title: id ? 'Manzil yangilandi' : "Manzil qo'shildi" });
      router.replace(
        returnTo === '/checkout' && saved?.id
          ? `/checkout?selectedAddressId=${encodeURIComponent(saved.id)}`
          : returnTo,
      );
    } catch (err) {
      toast({ title: err?.response?.data?.error || err?.message || 'Manzil saqlanmadi', variant: 'destructive' });
    } finally {
      updateView({ saving: false });
    }
  };

  if (loading) return { variant: 0 as const, id, returnTo, title };

  return {
    variant: 1 as const,
    id,
    returnTo,
    title,
    address,
    coords,
    isDefault,
    editing,
    setCoords,
    setIsDefault,
    showMap,
    saving,
    changed,
    onSubmit,
    onChangeAddressTitle: (e) => patchDraft({ title: e.target.value }),
    onClickEditing: () => patchDraft({ editing: true }),
    onChangeDeliveryAddress: (e) => patchDraft({ address: e.target.value }),
    onClickSetShowMap: () => setShowMap((shown) => !shown),
    onDetectedCoords: (place) => {
      if (place.address) patchDraft({ address: place.address });
    },
  };
}
