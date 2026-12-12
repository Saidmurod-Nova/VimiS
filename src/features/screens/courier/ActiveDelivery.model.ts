import { useScreenFields } from '@/lib/store/hooks/useScreenFields';
import { useRouter, useParams } from 'next/navigation';
import { useCourierDemo } from '@/lib/providers/CourierDemoContext';
import { coordinatesNavigationUrl } from '@/lib/geo/maps';

export const confirmCopy = {
  available: {
    title: 'Buyurtmani qabul qilasizmi?',
    description: 'Qabul qilingach, buyurtma sizga biriktiriladi va boshqa kuryer uni qabul qila olmaydi.',
    demoDescription: 'Faqat demo ko‘rinishidagi buyurtma sizga biriktiriladi. Haqiqiy buyurtma qabul qilinmaydi.',
    action: 'Buyurtmani qabul qilish',
  },
  accepted: {
    title: 'Buyurtmani olib ketdingizmi?',
    description: 'Tasdiqlasangiz, buyurtma "Olib ketildi" holatiga o‘tadi.',
    demoDescription: 'Tasdiqlasangiz, namuna buyurtma "Olib ketildi" holatiga o‘tadi.',
    action: 'Buyurtmani olib ketdim',
  },
  picked_up: {
    title: 'Yetkazib berishni boshlaysizmi?',
    description: 'Tasdiqlasangiz, buyurtma "Yo‘lda" holatiga o‘tadi.',
    demoDescription: 'Tasdiqlasangiz, namuna buyurtma "Yo‘lda" holatiga o‘tadi.',
    action: 'Yetkazishga chiqdim',
  },
  on_the_way: {
    title: 'Buyurtma topshirildimi?',
    description: 'Yetkazilganini tasdiqlash buyurtmani yakunlaydi.',
    demoDescription: 'Faqat namuna holati yakunlanadi. Haqiqiy yetkazish tasdiqlanmaydi.',
    action: 'Yetkazib berdim',
  },
};
export const steps = [
  ['Yangi buyurtma', 'available'],
  ['Qabul qilindi', 'accepted'],
  ['Olib ketildi', 'picked_up'],
  ['Yo‘lda', 'on_the_way'],
  ['Yetkazildi', 'completed'],
];

export function useActiveDeliveryModel() {
  const { deliveryId } = useParams();
  const router = useRouter();
  const { deliveries, isOnline, isSupabaseBacked, acceptDelivery, advanceDelivery } = useCourierDemo();
  const delivery = deliveries.find((item) => item.id === deliveryId);
  const [{ confirmOpen }, { confirmOpen: setConfirmOpen }] = useScreenFields('ActiveDelivery', {
    confirmOpen: false,
  });

  if (!delivery) {
    return { variant: 0 as const };
  }

  const isComplete = delivery.status === 'completed';
  const isCancelled = delivery.status === 'cancelled';
  const stepIndex = steps.findIndex(([, status]) => status === delivery.status);
  const nextAction = isCancelled ? null : confirmCopy[delivery.status];
  const storeLocation = {
    address: delivery.storeAddress,
    latitude: delivery.storeLatitude,
    longitude: delivery.storeLongitude,
    city: delivery.storeCity,
    district: delivery.storeDistrict,
    region: delivery.storeRegion,
    country: delivery.storeCountry,
  };
  const customerLocation = {
    address: delivery.destination,
    latitude: delivery.destinationLatitude,
    longitude: delivery.destinationLongitude,
  };
  const pickupMapUrl = coordinatesNavigationUrl(storeLocation);
  const destinationMapUrl = coordinatesNavigationUrl(customerLocation);

  const confirmStatusAction = () => {
    if (delivery.status === 'available') acceptDelivery(delivery.id);
    else advanceDelivery(delivery.id);
    setConfirmOpen(false);
  };

  return {
    variant: 1 as const,
    isOnline,
    isSupabaseBacked,
    delivery,
    confirmOpen,
    setConfirmOpen,
    isComplete,
    isCancelled,
    stepIndex,
    nextAction,
    pickupMapUrl,
    destinationMapUrl,
    onClickButton: () => router.back(),
    onClickSetConfirmOpen: () => setConfirmOpen(true),
    onClickAlertDialogAction: (event) => {
      event.preventDefault();
      confirmStatusAction();
    },
  };
}
