import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { usePrivateField } from '@/lib/hooks/usePrivateField';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/providers/AuthContext';
import { useBusiness } from '@/lib/providers/BusinessContext';
import { createBusinessWithBranch, generateUniqueStoreIdSupabase } from '@/lib/supabase/supabaseCatalog';
import { useToast } from '@/components/ui/use-toast';

export const steps = ['Asosiy ma’lumot', 'Aloqa', 'Joylashuv', 'Tekshirish'];
export function validateStep(step, values) {
  if (step === 0) {
    if (values.login.trim().length < 3) return 'Shaxsiy login kamida 3 belgidan iborat bo‘lsin.';
    if (values.password.length < 10 || new TextEncoder().encode(values.password).length > 72)
      return 'Parol kamida 10 belgi va ko‘pi bilan 72 bayt bo‘lsin.';
    if (!values.name.trim()) return 'Biznes nomini kiriting.';
    if (!values.categoryId) return 'Biznes kategoriyasini tanlang.';
  }
  if (
    step === 1 &&
    values.hoursEnabled &&
    (!values.opensAt || !values.closesAt || values.opensAt === values.closesAt)
  )
    return 'Ochilish va yopilish vaqtlarini to‘g‘ri kiriting.';
  if (step === 2) {
    if (!values.geo?.country || !values.geo?.region || !values.geo?.city || !values.geo?.geo_area_id) {
      return 'Davlat, viloyat va shahar/tumanni tanlang.';
    }
    if (!Number.isFinite(values.coordinates?.lat) || !Number.isFinite(values.coordinates?.lng)) {
      return 'Xaritada biznes joylashuvini belgilang.';
    }
  }
  return '';
}

export function useBusinessCreateModel() {
  const { user } = useAuth();
  const saved = user?.selected_location;
  const [{ editLocation, step }, { editLocation: setEditLocation, step: setStep }] = useScreenFields(
    'BusinessCreate',
    {
      editLocation:
        !saved?.geo_area_id || typeof saved.latitude !== 'number' || typeof saved.longitude !== 'number',
      step: 0,
    },
  );
  const [{ editPhone, loading, error }, updateView] = useDraft(
    {
      editPhone: false,
      loading: false,
      error: '',
    },
    'BusinessCreate',
  );
  const router = useRouter();
  const { refresh, rememberBusiness } = useBusiness();
  const { toast } = useToast();
  const [password, setPassword] = usePrivateField('');
  const [fields, update] = useDraft({
    name: '',
    description: '',
    categoryId: '',
    categoryName: '',
    logoUrl: '',
    login: '',
    phone: user?.phone || '',
    hoursEnabled: false,
    opensAt: '07:00',
    closesAt: '21:00',
    geo: saved || null,
    address: String(saved?.address || ''),
    coordinates:
      typeof saved?.latitude === 'number' && typeof saved?.longitude === 'number'
        ? { lat: saved.latitude, lng: saved.longitude }
        : null,
  });
  const submissionInProgress = useRef(false);

  const values = { ...fields, password };

  const goNext = () => {
    const validationError = validateStep(step, values);
    if (validationError) {
      updateView({ error: validationError });
      return;
    }
    updateView({ error: '' });
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  const goBack = () => {
    updateView({ error: '' });
    setStep((current) => Math.max(current - 1, 0));
  };

  const branchPayload = (businessId) => ({
    business_id: businessId,
    name: 'Asosiy filial',
    geo_area_id: values.geo.geo_area_id,
    country: values.geo.country,
    region: values.geo.region,
    city: values.geo.city,
    district: values.geo.district,
    address: values.address.trim(),
    latitude: values.coordinates.lat,
    longitude: values.coordinates.lng,
    phone: values.phone.trim(),
    working_hours: values.hoursEnabled ? values.opensAt + ' — ' + values.closesAt : '24/7',
  });

  const finishCreation = async (business) => {
    await refresh();
    rememberBusiness(business);
    toast({
      title: 'Biznes yaratildi',
      description: `${business.name} biznesi va asosiy filiali tayyor.`,
    });
    router.replace('/business');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (step < steps.length - 1) {
      goNext();
      return;
    }
    const validationError = validateStep(0, values) || validateStep(1, values) || validateStep(2, values);
    if (validationError) {
      updateView({ error: validationError });
      setStep(validationError.includes('joylashuv') || validationError.includes('viloyat') ? 2 : 0);
      return;
    }
    if (submissionInProgress.current) return;

    submissionInProgress.current = true;
    updateView({ loading: true });
    updateView({ error: '' });
    try {
      const storeId = await generateUniqueStoreIdSupabase(values.name);
      const businessInput = {
        name: values.name.trim(),
        description: values.description.trim(),
        category_id: values.categoryId,
        category_name: values.categoryName,
        logo_url: values.logoUrl,
        store_id: storeId,
        is_active: true,
        hours_enabled: values.hoursEnabled,
        opens_at: values.opensAt,
        closes_at: values.closesAt,
      };

      const result = await createBusinessWithBranch({
        business: businessInput,
        login: values.login,
        password: values.password,
        branch: branchPayload(null),
      });
      await finishCreation(result.business);
    } catch (createError) {
      console.error('Biznes yaratish jarayoni bajarilmadi.', createError);
      updateView({
        error: createError?.message || 'Biznes yaratilmadi. Ma’lumotlaringiz saqlandi, qayta urinib ko‘ring.',
      });
    } finally {
      submissionInProgress.current = false;
      updateView({ loading: false });
    }
  };

  return {
    user,
    editLocation,
    step,
    editPhone,
    loading,
    error,
    values,
    goNext,
    goBack,
    submit,
    onChangeBusinessName: (event) => update({ name: event.target.value }),
    onChangeValuesLogin: (e) => update({ login: e.target.value }),
    onChangeValuesPassword: (e) => setPassword(e.target.value),
    onChangeValuesCategoryId: (categoryId, categoryName) => update({ categoryId, categoryName }),
    onChangeBusinessDescription: (event) => update({ description: event.target.value }),
    onChangeValuesLogoUrl: (logoUrl) => update({ logoUrl }),
    onEditBusinessPhone: () => updateView({ editPhone: true }),
    onChangeBusinessPhone: (event) => update({ phone: event.target.value }),
    onChangeValuesHoursEnabled: (e) => update({ hoursEnabled: e.target.checked }),
    onChangeValuesOpensAt: (e) => update({ opensAt: e.target.value }),
    onChangeValuesClosesAt: (e) => update({ closesAt: e.target.value }),
    onClickSetEditLocation: () => setEditLocation(true),
    onChangeGeo: (geo) => update({ geo }),
    onChangeBusinessAddress: (event) => update({ address: event.target.value }),
    onDetectedValuesCoordinates: (place) => update({ geo: place, address: place.address || values.address }),
    onChangeValuesCoordinates: (coordinates) => update({ coordinates }),
  };
}
