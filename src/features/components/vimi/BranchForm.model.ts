import { useDraft, hasChanges } from '@/lib/store/hooks/useDraft';
import { useAuth } from '@/lib/providers/AuthContext';

export function useBranchFormModel({ initial = undefined, loading, onSubmit, submitLabel }) {
  const { user } = useAuth();
  const saved = initial || user?.selected_location;
  const defaults = {
    name: initial?.name || '',
    geo: saved || null,
    address: saved?.address || '',
    phone: initial?.phone || user?.phone || '',
    workingHours: initial?.working_hours || '09:00 — 22:00',
    coords:
      saved?.latitude != null && saved?.longitude != null
        ? { lat: Number(saved.latitude), lng: Number(saved.longitude) }
        : null,
    editPhone: false,
    editLocation: saved?.latitude == null || saved?.longitude == null,
  };
  const [{ name, geo, address, phone, workingHours, coords, editPhone, editLocation }, patchDraft] = useDraft(
    defaults,
    initial?.id,
  );
  const setGeo = (geo: typeof defaults.geo) => patchDraft({ geo });
  const setCoords = (coords: typeof defaults.coords) => patchDraft({ coords });
  const [{ error }, updateView] = useDraft(
    {
      error: '',
    },
    'BranchForm',
  );

  const changed =
    !initial ||
    hasChanges(
      { ...defaults, geo: saved?.geo_area_id, lat: defaults.coords?.lat, lng: defaults.coords?.lng },
      { name, geo: geo?.geo_area_id, address, phone, workingHours, lat: coords?.lat, lng: coords?.lng },
    );
  const submit = (e) => {
    e.preventDefault();
    if (!changed || loading) return;
    if (!name.trim()) {
      updateView({ error: 'Filial nomi majburiy' });
      return;
    }
    if (!coords) {
      updateView({ error: 'Joylashuvni tanlang' });
      return;
    }
    updateView({ error: '' });
    onSubmit({
      name: name.trim(),
      geo,
      address,
      phone,
      working_hours: workingHours,
      latitude: coords.lat,
      longitude: coords.lng,
    });
  };

  return {
    initial,
    loading,
    onSubmit,
    submitLabel,
    user,
    name,
    geo,
    address,
    phone,
    workingHours,
    coords,
    editPhone,
    editLocation,
    setGeo,
    setCoords,
    error,
    changed,
    submit,
    onChangeName: (e) => patchDraft({ name: e.target.value }),
    onClickEditLocation: () => patchDraft({ editLocation: true }),
    onChangeAddress: (e) => patchDraft({ address: e.target.value }),
    onEditPhone: () => patchDraft({ editPhone: true }),
    onChangePhone: (e) => patchDraft({ phone: e.target.value }),
    onChangeWorkingHours: (e) => patchDraft({ workingHours: e.target.value }),
    onDetectedCoords: (place) => {
      setGeo(place);
      if (place.address) patchDraft({ address: place.address });
    },
  };
}
