import { useAuth } from "@/lib/AuthContext";
import { accountApi } from "@/lib/accountApi";
import React, { useState } from "react";
import { useRouter, useParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Clock, ExternalLink, Loader2, MapPin, Package, Pencil, ShoppingBag, X } from "lucide-react";

import { updateOrderDeliveryAddressSupabase, updateOrderStatusSupabase } from "@/lib/supabaseOrders";
import PageHeader from "@/components/vimi/PageHeader";
import OrderStatusBadge from "@/components/vimi/OrderStatusBadge";
import Price from "@/components/vimi/Price";
import { Image } from "@/components/ui/image";
import { EmptyState, ErrorState, LoadingState } from "@/components/vimi/States";
import { PrimaryButton, SecondaryButton } from "@/components/vimi/VimiButton";
import BottomSheet from "@/components/vimi/BottomSheet";
import { useToast } from "@/components/ui/use-toast";
import { formatSoM } from "@/lib/inventory";
import { coordinatesNavigationUrl } from "@/lib/maps";

const STEPS = [
  { key: "pending", label: "Buyurtma yaratildi", icon: Clock },
  { key: "accepted", label: "Do'kon qabul qildi", icon: CheckCircle2 },
  { key: "preparing", label: "Tayyorlanmoqda", icon: Package },
  { key: "delivering", label: "Yetkazilmoqda", icon: ExternalLink },
  { key: "completed", label: "Yakunlandi", icon: CheckCircle2 },
];

export default function BuyerOrderDetail() {
  const { id } = useParams<Record<string,string>>();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const query = accountApi.useBuyerOrderQuery({userId:user?.id,id},{skip:!user});
  const data = query.currentData;
  const error = query.isError && "Buyurtma yuklanmadi.";
  const load = query.refetch;
  const loading = query.isLoading;
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);
  const addressesQuery = accountApi.useAddressesQuery(user?.id || "", {
    skip: !user?.id || !locationOpen,
  });
  const [acting, setActing] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const cancelOrder = async () => {
    if (!data?.order || acting) return;
    setActing(true);
    try {
      await updateOrderStatusSupabase({ orderId: id, status: "cancelled" });
      toast({ title: "Buyurtma bekor qilindi" });
      setConfirmCancel(false);
      await load();
    } catch (e) {
      toast({ title: e?.response?.data?.error || "Buyurtmani bekor qilib bo'lmadi", variant: "destructive" });
    } finally {
      setActing(false);
    }
  };

  if (loading && !data) return <div className="space-y-4"><PageHeader title="Buyurtma" backTo="/orders" /><LoadingState /></div>;
  if (error) return <div className="space-y-4"><PageHeader title="Buyurtma" backTo="/orders" /><ErrorState title={error} onRetry={load} /></div>;
  if (!data?.order) return <div className="space-y-4"><PageHeader title="Buyurtma" backTo="/orders" /><EmptyState icon={ShoppingBag} title="Buyurtma topilmadi" action={<PrimaryButton onClick={() => router.push("/orders")}>Buyurtmalarga qaytish</PrimaryButton>} /></div>;

  const { order, items = [] } = data;
  const statusIndex = STEPS.findIndex((step) => step.key === order.status);
  const cancelled = order.status === "cancelled";
  const canCancel = order.status === "pending" || order.status === "accepted";
  const canChangeDeliveryAddress = ["pending", "accepted", "preparing"].includes(order.status);
  const deliveryMapUrl = coordinatesNavigationUrl({
    latitude: order.delivery_latitude,
    longitude: order.delivery_longitude,
  });
  const addresses = addressesQuery.currentData || [];
  const selectedAddress = addresses.find((address) => String(address.id) === selectedAddressId);

  const changeDeliveryAddress = async () => {
    if (!selectedAddress || savingAddress) return;
    setSavingAddress(true);
    try {
      await updateOrderDeliveryAddressSupabase({ orderId: id, addressId: selectedAddress.id });
      toast({ title: "Yetkazib berish manzili yangilandi" });
      setLocationOpen(false);
      await load();
    } catch (e) {
      toast({ title: e?.message || "Manzilni o‘zgartirib bo‘lmadi", variant: "destructive" });
    } finally {
      setSavingAddress(false);
    }
  };

  return (
    <div className="workspace-page animate-fade-in space-y-5">
      <PageHeader title={`#${order.order_number || "Buyurtma"}`} subtitle={order.business_name || "Vimi"} backTo="/orders" />

      <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <OrderStatusBadge status={order.status} />
          <span className="text-xs text-muted-foreground">{order.created_date ? new Date(order.created_date).toLocaleString("uz-UZ") : ""}</span>
        </div>
        {cancelled ? (
          <div className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Buyurtma bekor qilindi{order.cancellation_reason ? `: ${order.cancellation_reason}` : ""}</span>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {STEPS.map((step, index) => {
              const done = statusIndex >= 0 && index <= statusIndex;
              const Icon = step.icon;
              return <div key={step.key} className="flex items-center gap-3 text-sm">
                <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}><Icon className="h-4 w-4" /></span>
                <span className={done ? "font-medium text-foreground" : "text-muted-foreground"}>{step.label}</span>
              </div>;
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-base font-semibold">Mahsulotlar</h2>
        {items.map((item, index) => <div key={item.id || `${item.product_id || item.product_name}-${index}`} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
            {item.image_url ? <Image src={item.image_url} alt={item.product_name || "Mahsulot"} fittingType="fill" className="h-full w-full" /> : <ShoppingBag className="h-5 w-5 text-muted-foreground" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{item.product_name || "Mahsulot"}</span>
            <span className="block text-xs text-muted-foreground">{formatSoM(item.unit_price)} so'm × {item.quantity}</span>
          </span>
          <span className="text-right text-sm font-semibold tabular-nums">{formatSoM(item.subtotal)} so'm</span>
        </div>)}
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card p-4 text-sm">
        <div className="flex justify-between text-muted-foreground"><span>Mahsulotlar</span><span>{formatSoM(order.subtotal)} so'm</span></div>
        <div className="flex justify-between text-muted-foreground"><span>Yetkazib berish</span><span>{formatSoM(order.delivery_fee || 0)} so'm</span></div>
        <div className="flex justify-between border-t border-border pt-3 text-base font-semibold"><span>Jami</span><Price value={order.total} /></div>
        {(order.delivery_address || canChangeDeliveryAddress) && <div className="border-t border-border pt-3">
          <p className="text-xs text-muted-foreground">Yetkazib berish manzili</p>
          {order.delivery_address && <p className="mt-1">{order.delivery_address}</p>}
          {canChangeDeliveryAddress && <SecondaryButton
            type="button"
            className="mt-3 h-10 w-full gap-2"
            onClick={() => {
              setSelectedAddressId("");
              setLocationOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Manzilni o‘zgartirish
          </SecondaryButton>}
          {deliveryMapUrl && <a
            href={deliveryMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 text-sm font-medium text-secondary-foreground transition hover:bg-secondary/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Yo‘nalish olish
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>}
          {!deliveryMapUrl && <p className="mt-2 text-xs text-muted-foreground">Buyurtmada manzil koordinatasi yo‘q, yo‘nalishni ochib bo‘lmadi.</p>}
        </div>}
        {order.notes && <div><p className="text-xs text-muted-foreground">Izoh</p><p className="mt-1">{order.notes}</p></div>}
      </section>

      {canCancel && <div className="space-y-2">
        {confirmCancel ? <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-3">
          <p className="text-sm">Buyurtmani bekor qilmoqchimisiz? Bu amalni qaytarib bo'lmaydi.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <SecondaryButton className="h-10" disabled={acting} onClick={() => setConfirmCancel(false)}>Ortga</SecondaryButton>
            <PrimaryButton className="h-10 bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={acting} onClick={cancelOrder}><X className="mr-1 h-4 w-4" />{acting ? "Bekor qilinmoqda..." : "Bekor qilish"}</PrimaryButton>
          </div>
        </div> : <SecondaryButton className="h-11 w-full text-destructive" onClick={() => setConfirmCancel(true)}>Buyurtmani bekor qilish</SecondaryButton>}
      </div>}

      <BottomSheet open={locationOpen} onOpenChange={setLocationOpen} title="Yetkazib berish manzilini tanlang">
        <div className="space-y-3">
          {addressesQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Manzillar yuklanmoqda...
            </div>
          ) : addressesQuery.isError ? (
            <div className="space-y-3" role="alert">
              <p className="text-sm text-destructive">{addressesQuery.error?.message || "Manzillarni yuklab bo‘lmadi."}</p>
              <SecondaryButton type="button" className="h-10 w-full" onClick={() => addressesQuery.refetch()}>
                Qayta urinish
              </SecondaryButton>
            </div>
          ) : addresses.length === 0 ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Avval yetkazib berish uchun manzil qo‘shing.</p>
              <SecondaryButton type="button" className="h-10 w-full" onClick={() => router.push("/addresses/new")}>
                Manzil qo‘shish
              </SecondaryButton>
            </div>
          ) : (
            <>
              <div className="max-h-[45vh] space-y-2 overflow-y-auto">
                {addresses.map((address) => (
                  <button
                    key={address.id}
                    type="button"
                    aria-pressed={selectedAddressId === String(address.id)}
                    onClick={() => setSelectedAddressId(String(address.id))}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                      selectedAddressId === String(address.id)
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:bg-secondary/60"
                    }`}
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{address.title || "Manzil"}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{address.address}</span>
                    </span>
                  </button>
                ))}
              </div>
              <PrimaryButton
                type="button"
                className="h-11 w-full"
                disabled={!selectedAddress || savingAddress}
                onClick={changeDeliveryAddress}
              >
                {savingAddress && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                Manzilni saqlash
              </PrimaryButton>
            </>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
