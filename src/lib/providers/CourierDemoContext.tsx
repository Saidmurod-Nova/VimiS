import { useScreenFields } from "@/lib/store/hooks/useScreenFields";
import { createContext,useCallback,useContext,useEffect,useMemo } from "react";
import { useToast } from "@/components/ui/use-toast";
import { accountApi } from "@/lib/api/accountApi";
import { useAuth } from "@/lib/providers/AuthContext";
import { initialDeliveries } from "@/lib/business/courierDemo";
import {
acceptCourierDelivery,
requestCourierAccess as requestCourierAccessSupabase,
setCourierAvailability,
updateCourierProfile,
updateCourierDelivery,
} from "@/lib/supabase/supabaseCourier";
import { isSupabaseMode,supabase } from "@/lib/supabase/supabase";

const CourierDemoContext = createContext(null);
const nextMockStatus = {
  accepted: "picked_up",
  picked_up: "on_the_way",
  on_the_way: "completed",
};
const nextDatabaseStatus = {
  accepted: "picked_up",
  picked_up: "on_the_way",
  on_the_way: "delivered",
};

export function CourierDemoProvider({ children }) {
  const { toast } = useToast();
  const { user } = useAuth();
  const userId = user?.id;
  const query = accountApi.useCourierQuery(userId || "", { skip: !userId || !isSupabaseMode });
  const state = query.currentData;
  const [{ demoDeliveries, demoOnline, demoPreferences, actionError }, { demoDeliveries: setDeliveries, demoOnline: setIsOnline, demoPreferences: setDemoPreferences, actionError: setError }] = useScreenFields("CourierDemoProvider", {
    demoDeliveries: initialDeliveries,
    demoOnline: false,
    demoPreferences: { categoryIds: [], workSchedule: [], profileConfigured: false },
    actionError: "",
  });
  const error = actionError || (query.error && 'message' in query.error ? query.error.message : '');
  const deliveries = useMemo(() => isSupabaseMode
    ? [...(state?.availableDeliveries || []), ...(state?.activeDeliveries || []), ...(state?.completedDeliveries || [])]
    : demoDeliveries, [state, demoDeliveries]);
  const availableDeliveries = state?.availableDeliveries || [];
  const { categoryIds = [], workSchedule = [], profileConfigured = false } = isSupabaseMode ? state || {} : demoPreferences;
  const { courierCode = null, busy = false, activeCount = 0, authorizationStatus = isSupabaseMode ? "not_requested" : "demo" } = state || {};
  const isOnline = isSupabaseMode ? !!state?.isOnline : demoOnline;
  const loading = query.isLoading;
  const refresh = useCallback(async () => {
    setError("");
    if (!isSupabaseMode || !userId) return true;
    return !(await query.refetch()).error;
  }, [userId, query.refetch]);
  useEffect(() => {
    if (!isSupabaseMode || !userId || !supabase) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { void refresh(); }, 200);
    };
    const channel = supabase.channel("courier-deliveries-" + userId)
      .on("postgres_changes", {event:"*", schema:"public", table:"courier_deliveries"}, schedule)
      .subscribe(status => { if (status === "SUBSCRIBED") schedule(); });
    return () => { clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [refresh, userId]);

  const notifyDemo = useCallback((title, description) => {
    toast({ title, description: `Demo: ${description}` });
  }, [toast]);

  const notifyError = useCallback((title, actionError) => {
    const message = actionError?.message || "Amalni bajarib bo‘lmadi.";
    setError(message);
    console.error(title, actionError);
    toast({ title, description: message, variant: "destructive" });
  }, [toast]);

  const requestCourierAccess = useCallback(async () => {
    try {
      await requestCourierAccessSupabase();
      await refresh();
      toast({ title: "So‘rov yuborildi", description: "Kuryerlik ruxsati administrator tomonidan ko‘rib chiqiladi." });
      return true;
    } catch (requestError) {
      notifyError("Kuryerlik ruxsatini so‘rab bo‘lmadi.", requestError);
      return false;
    }
  }, [notifyError, refresh, toast]);

  const acceptDelivery = useCallback(async (deliveryId) => {
    if (isSupabaseMode) {
      try {
        await acceptCourierDelivery(deliveryId);
        const refreshed = await refresh();
        if (!refreshed) return false;
        toast({ title: "Buyurtma qabul qilindi" });
        return true;
      } catch (acceptError) {
        notifyError("Buyurtmani qabul qilib bo‘lmadi.", acceptError);
        return false;
      }
    }

    if (!isOnline) {
      notifyDemo("Onlayn holatga o‘ting", "oflayn demo rejimida buyurtmani qabul qilib bo‘lmaydi.");
      return false;
    }
    const delivery = deliveries.find((item) => item.id === deliveryId && item.status === "available");
    if (!delivery) {
      notifyDemo("Buyurtma mavjud emas", "namuna buyurtmasining holati o‘zgargan.");
      return false;
    }
    setDeliveries((current) => current.map((item) => item.id === deliveryId
      ? { ...item, status: "accepted", acceptedAt: "Hozirgina" }
      : item));
    notifyDemo("Buyurtma qabul qilindi", `${delivery.id} holati faqat demo ko‘rinishida yangilandi.`);
    return true;
  }, [deliveries, isOnline, notifyDemo, notifyError, refresh, toast]);

  const advanceDelivery = useCallback(async (deliveryId) => {
    const delivery = deliveries.find((item) => item.id === deliveryId);
    if (isSupabaseMode) {
      const nextStatus = nextDatabaseStatus[delivery?.status];
      if (!nextStatus) {
        notifyError("Buyurtma holatini o‘zgartirib bo‘lmadi.", new Error("Bu buyurtma uchun keyingi amal mavjud emas."));
        return false;
      }
      try {
        await updateCourierDelivery(deliveryId, nextStatus);
        const refreshed = await refresh();
        if (!refreshed) return false;
        toast({ title: "Buyurtma holati yangilandi" });
        return true;
      } catch (updateError) {
        notifyError("Buyurtma holatini o‘zgartirib bo‘lmadi.", updateError);
        return false;
      }
    }

    const nextStatus = nextMockStatus[delivery?.status];
    if (!nextStatus) {
      notifyDemo("Holat o‘zgarmadi", "ushbu namuna buyurtma uchun keyingi amal yo‘q.");
      return false;
    }
    setDeliveries((current) => current.map((item) => item.id === deliveryId
      ? {
        ...item,
        status: nextStatus,
        completedAt: nextStatus === "completed" ? "Hozirgina" : item.completedAt,
      }
      : item));
    notifyDemo("Holat demo rejimida yangilandi", `${delivery.id} · ${nextStatus}.`);
    return true;
  }, [deliveries, notifyDemo, notifyError, refresh, toast]);

  const updateAvailability = useCallback(async (nextOnline) => {
    if (isSupabaseMode) {
      try {
        await setCourierAvailability(nextOnline);
        const refreshed = await refresh();
        if (!refreshed) return false;
        toast({ title: nextOnline ? "Kuryerlik rejimi yoqildi" : "Kuryerlik rejimi o‘chirildi" });
        return true;
      } catch (availabilityError) {
        notifyError("Kuryerlik holatini saqlab bo‘lmadi.", availabilityError);
        return false;
      }
    }

    setIsOnline(nextOnline);
    notifyDemo(
      nextOnline ? "Kuryerlik rejimi yoqildi" : "Kuryerlik rejimi o‘chirildi",
      nextOnline
        ? "onlayn holat faqat interfeysda ko‘rsatiladi."
        : "yangi takliflar berkitildi; faol buyurtmalar bekor qilinmadi."
    );
    return true;
  }, [notifyDemo, notifyError, refresh, toast]);

  const saveCourierProfile = useCallback(async (nextCategoryIds, nextWorkSchedule) => {
    if (isSupabaseMode) {
      try {
        await updateCourierProfile(nextCategoryIds, nextWorkSchedule);
        await refresh();
        toast({ title: "Kuryer sozlamalari saqlandi" });
        return true;
      } catch (profileError) {
        notifyError("Kuryer sozlamalarini saqlab bo‘lmadi.", profileError);
        return false;
      }
    }
    setDemoPreferences({categoryIds: nextCategoryIds, workSchedule: nextWorkSchedule, profileConfigured: true});
    notifyDemo("Kuryer sozlamalari saqlandi", "kategoriya va ish vaqti faqat demo holatida saqlandi.");
    return true;
  }, [notifyDemo, notifyError, refresh, toast]);

  const value = useMemo(() => ({
    deliveries,
    availableDeliveries: isSupabaseMode ? availableDeliveries : deliveries.filter((delivery) => delivery.status === "available"),
    courierCode,
    isOnline,
    busy,
    activeCount,
    categoryIds,
    workSchedule,
    profileConfigured,
    authorizationStatus,
    loading,
    error,
    isSupabaseBacked: isSupabaseMode,
    refresh,
    requestCourierAccess,
    acceptDelivery,
    advanceDelivery,
    updateAvailability,
    saveCourierProfile,
  }), [
    deliveries,
    availableDeliveries,
    courierCode,
    isOnline,
    busy,
    activeCount,
    categoryIds,
    workSchedule,
    profileConfigured,
    authorizationStatus,
    loading,
    error,
    refresh,
    requestCourierAccess,
    acceptDelivery,
    advanceDelivery,
    updateAvailability,
    saveCourierProfile,
  ]);

  return <CourierDemoContext.Provider value={value}>{children}</CourierDemoContext.Provider>;
}

export function useCourierDemo() {
  const context = useContext(CourierDemoContext);
  if (!context) throw new Error("useCourierDemo must be used within CourierDemoProvider");
  return context;
}
