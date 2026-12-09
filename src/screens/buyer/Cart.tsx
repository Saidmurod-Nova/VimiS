import React, { useState } from "react";
import { useRouter } from 'next/navigation';
import { Trash2, ShoppingBag, Loader2, ArrowRight, Store as StoreIcon, MapPin } from "lucide-react";
import PageHeader from "@/components/vimi/PageHeader";
import Price from "@/components/vimi/Price";
import QuantitySelector from "@/components/vimi/QuantitySelector";
import { PrimaryButton } from "@/components/vimi/VimiButton";
import { Image } from "@/components/ui/image";
import { EmptyState, ErrorState, LoadingState } from "@/components/vimi/States";
import HoldToDeleteButton from "@/components/vimi/HoldToDeleteButton";
import { useCart } from "@/lib/CartContext";
import { useToast } from "@/components/ui/use-toast";

export default function Cart() {
  const router = useRouter();
  const { toast } = useToast();
  const { cart, items, business, branch, subtotal, totalItems, loading, error, refresh, updateQuantity, removeItem, clearCart } = useCart();
  const [updatingId, setUpdatingId] = useState(null);
  const [clearing, setClearing] = useState(false);

  const onQty = async (item, qty) => {
    if (qty === item.quantity || updatingId) return;
    if (qty > item.stock) { toast({ title: `Yetarli zaxira yo'q (qoldi: ${item.stock})`, variant: "destructive" }); return; }
    setUpdatingId(item.cart_item_id);
    try { await updateQuantity(item.cart_item_id, qty); }
    catch (e) { toast({ title: e?.response?.data?.error || "Yangilanmadi", variant: "destructive" }); }
    finally { setUpdatingId(null); }
  };

  const onRemove = async (id) => {
    try { await removeItem(id); toast({ title: "Mahsulot o'chirildi" }); }
    catch (e) { toast({ title: e?.response?.data?.error || "O'chirib bo'lmadi", variant: "destructive" }); }
  };

  const onClear = async () => {
    setClearing(true);
    try { await clearCart(); toast({ title: "Savat tozalandi" }); }
    catch (e) { toast({ title: e?.response?.data?.error || "Tozalab bo'lmadi", variant: "destructive" }); }
    finally { setClearing(false); }
  };

  const anyUnavailable = items.some((i) => !i.available);
  const goCheckout = () => {
    if (anyUnavailable) { toast({ title: "Ba'zi mahsulotlar mavjud emas", variant: "destructive" }); return; }
    router.push("/checkout");
  };

  if (loading && !cart) return <div className="space-y-4"><PageHeader title="Savat" backTo="/" /><LoadingState /></div>;
  if (error && !cart) return <div className="space-y-4"><PageHeader title="Savat" backTo="/" /><ErrorState title={error} onRetry={refresh} /></div>;

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader title="Savat" backTo="/" />

      {!cart || items.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Savat bo'sh" description="Mahsulot qo'shing va bu yerda ko'rinadi." action={<PrimaryButton onClick={() => router.push("/search")} className="h-10">Do'kon qidirish</PrimaryButton>} />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 lg:col-start-2 lg:row-start-1">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary"><StoreIcon className="h-5 w-5 text-foreground" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{business?.name || "Do'kon"}</span>
                <span className="block truncate text-xs text-muted-foreground"><MapPin className="inline h-3 w-3 mr-0.5" />{branch?.name}{branch?.city ? " · " + branch.city : ""}</span>
              </span>
            </div>

            <div className="space-y-3 lg:col-start-1 lg:row-start-1">
              {items.map((it) => (
                <div key={it.cart_item_id} className="flex gap-3 rounded-2xl border border-border bg-card p-3">
                  <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
                    {it.image_url ? <Image src={it.image_url} alt={it.name} fittingType="fill" className="h-full w-full" /> : <ShoppingBag className="h-6 w-6 text-muted-foreground/40" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{it.name}</span>
                    <span className="mt-0.5 block"><Price value={it.unit_price} size="sm" /></span>
                    {!it.available && <span className="mt-1 block text-xs font-medium text-destructive">Mavjud emas</span>}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      {it.available ? (
                        <div className="relative">
                          <QuantitySelector value={it.quantity} onChange={(q) => onQty(it, q)} min={1} max={Math.max(1, it.stock)} size="sm" />
                          {updatingId === it.cart_item_id && <Loader2 className="absolute -right-6 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Zaxira: {it.stock}</span>
                      )}
                      <HoldToDeleteButton
                        onConfirm={() => onRemove(it.cart_item_id)}
                        ariaLabel={`${it.name} mahsulotini savatdan o‘chirish uchun bosib ushlab turing`}
                        iconOnly
                        className="h-9 w-9"
                      >
                        <Trash2 className="h-4 w-4" />
                      </HoldToDeleteButton>
                    </div>
                  </span>
                  <span className="shrink-0 text-right"><Price value={it.subtotal} size="sm" /></span>
                </div>
              ))}
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-card p-4 lg:col-start-2 lg:row-start-2">
              <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Mahsulotlar ({totalItems})</span><Price value={subtotal} size="sm" /></div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-semibold"><span>Jami</span><Price value={subtotal} size="md" /></div>
            </div>

            <div className="flex items-center justify-between gap-3 lg:col-start-2 lg:row-start-3">
              <HoldToDeleteButton
                onConfirm={onClear}
                ariaLabel="Savatdagi barcha mahsulotlarni o‘chirish uchun bosib ushlab turing"
                disabled={clearing}
                className="h-12 flex-1 bg-transparent text-destructive hover:bg-destructive/5"
              >
                {clearing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}Savatni tozalash
              </HoldToDeleteButton>
              <PrimaryButton onClick={goCheckout} disabled={anyUnavailable} className="h-12 flex-[1.4] gap-2">
                Checkout <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
            </div>
          </div>

        </>
      )}
    </div>
  );
}