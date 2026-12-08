import { useTableRevision } from "@/lib/liveTables";
import BusinessCredentials from "@/components/vimi/BusinessCredentials";
import React, { useEffect, useState } from "react";
import Link from 'next/link';
import { BadgeCheck, PackageCheck, RefreshCw, SlidersHorizontal } from "lucide-react";
import { useCourierDemo } from "@/lib/CourierDemoContext";
import { AvailabilityControl, DeliveryCard, PageHeading } from "@/components/courier/CourierUI";
import { listPublicCategories } from "@/lib/supabaseCatalog";
import { listCourierBusinessInvites, replyToBusinessCourierInvite } from "@/lib/supabaseCourier";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import BottomSheet from "@/components/vimi/BottomSheet";

const activeStatuses = ["accepted", "picked_up", "on_the_way"];

export default function CourierDashboard() {
  const { deliveries, availableDeliveries, courierCode, isOnline, busy, activeCount, categoryIds, workSchedule, profileConfigured, loading, error, refresh, saveCourierProfile, authorizationStatus } = useCourierDemo();
  const revision = useTableRevision("categories","CourierAssignments");
  const [categories, setCategories] = useState([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState(categoryIds);
  const [schedule, setSchedule] = useState(workSchedule);
  const [savingProfile, setSavingProfile] = useState(false);
  const [invites, setInvites] = useState([]);
  const [replyingInviteId, setReplyingInviteId] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [orderStatus, setOrderStatus] = useState("all");
  const available = isOnline ? availableDeliveries : [];
  const active = deliveries.filter((delivery) =>
    activeStatuses.includes(delivery.status)
    && (orderStatus === "all" || delivery.status === orderStatus)
  );
  const setupRequired = authorizationStatus === "approved" && !profileConfigured;
  const days = [
    ["mon", "Dushanba"], ["tue", "Seshanba"], ["wed", "Chorshanba"],
    ["thu", "Payshanba"], ["fri", "Juma"], ["sat", "Shanba"], ["sun", "Yakshanba"],
  ];

  useEffect(() => {
    setSelectedCategoryIds(categoryIds);
  }, [categoryIds]);

  useEffect(() => {
    if (workSchedule.length) setSchedule(workSchedule);
  }, [workSchedule]);

  useEffect(() => {

    void listPublicCategories().then(setCategories).catch((loadError) => console.error("Kuryer kategoriyalarini yuklab bo‘lmadi.", loadError));
    void listCourierBusinessInvites().then(setInvites).catch((loadError) => console.error("Biznes takliflarini yuklab bo‘lmadi.", loadError));
  }, [revision]);

  const replyInvite = async (invite, response) => {
    setReplyingInviteId(invite.business_id);
    try {
      await replyToBusinessCourierInvite(invite.business_id, response);
      setInvites((current) => current.filter((item) => item.business_id !== invite.business_id));
    } catch (replyError) {
      console.error("Biznes taklifiga javob bera bo‘lmadi.", replyError);
    } finally {
      setReplyingInviteId("");
    }
  };

  const normalizedSchedule = () => {
    const existing = new Map<string, { day:string;enabled:boolean;start:string;end:string }>((schedule || []).map((item) => [item.day, item]));
    return days.map(([day, label]) => {
      const item = existing.get(day);
      return { day, label, enabled: Boolean(item?.enabled), start: item?.start || "09:00", end: item?.end || "18:00" };
    });
  };

  const rows = normalizedSchedule();

  const updateDay = (day, patch) => {
    setSchedule((current) => {
      const map = new Map<string, { day:string;enabled:boolean;start:string;end:string }>((current || []).map((item) => [item.day, item]));
      const old = map.get(day) || { day, enabled: false, start: "09:00", end: "18:00" };
      map.set(day, { ...old, ...patch });
      return [...map.values()].filter((item) => days.some(([value]) => value === item.day));
    });
  };

  const saveProfile = async () => {
    if (!selectedCategoryIds.length) return;
    if (!rows.some((row) => row.enabled)) return;
    setSavingProfile(true);
    await saveCourierProfile(selectedCategoryIds, rows);
    setSavingProfile(false);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeading
        title="Bosh menyu"
        description="Yangi yetkazib berish buyurtmalari va qabul qilgan buyurtmalaringiz."
        action={
          <button type="button" onClick={() => setFilterOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium transition hover:bg-secondary">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filtrlar
          </button>
        }
      />

      <section
        hidden={setupRequired}
        aria-labelledby="new-orders-heading"
        className="space-y-3 rounded-2xl border-2 border-primary/25 bg-primary/[0.04] p-4 shadow-sm ring-1 ring-primary/10 sm:p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 id="new-orders-heading" className="font-display text-lg font-semibold">Yangi buyurtmalar</h2>
            <p className="mt-1 text-sm text-muted-foreground">Qabul qilish uchun yangi yetkazib berishlar.</p>
          </div>
          <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
            {isOnline ? `${available.length} ta` : "Oflayn"}
          </span>
        </div>
        {loading ? (
          <div role="status" className="rounded-xl border border-border bg-card px-5 py-8 text-center text-sm text-muted-foreground">Buyurtmalar yuklanmoqda…</div>
        ) : error ? (
          <div role="alert" className="rounded-xl border border-destructive/20 bg-card px-5 py-8 text-center">
            <p className="text-sm text-destructive">{error}</p>
            <button type="button" className="mt-3 text-sm font-medium underline" onClick={refresh}>Qayta urinish</button>
          </div>
        ) : !isOnline ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-5 py-8 text-center">
            <p className="font-medium">Kuryerlik rejimi o‘chirilgan</p>
            <p className="mt-1 text-sm text-muted-foreground">Yangi takliflarni ko‘rish uchun kuryerlik rejimini yoqing.</p>
          </div>
        ) : available.length ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {available.map((delivery) => <DeliveryCard key={delivery.id} delivery={delivery} />)}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card px-5 py-8 text-center">
            <PackageCheck className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted-foreground">Hozircha yangi buyurtmalar yo‘q.</p>
          </div>
        )}
      </section>

      <BusinessCredentials onChange={refresh} />
      {!setupRequired && (
        <section aria-label="Buyurtmalar holati" className="no-scrollbar flex gap-2 overflow-x-auto">
          {[
            ["all", "Barchasi"],
            ["available", "Yangi"],
            ["accepted", "Qabul qilindi"],
            ["on_the_way", "Yo‘lda"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setOrderStatus(key)}
              aria-pressed={orderStatus === key}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-medium transition ${orderStatus === key ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
            >
              {label}
            </button>
          ))}
        </section>
      )}

      <BottomSheet open={filterOpen} onOpenChange={setFilterOpen} title="Kuryer filtrlari">
        <button type="button" onClick={refresh} disabled={loading} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm font-medium disabled:opacity-60">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          Buyurtmalarni yangilash
        </button>
      </BottomSheet>

      {courierCode && !setupRequired && (
        <section className="flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BadgeCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">Sizning kuryer kodingiz</p>
            <p className="font-mono text-lg font-semibold tracking-normal text-foreground">{courierCode}</p>
          </div>
        </section>
      )}

      {invites.length > 0 && !setupRequired && (
        <section hidden={setupRequired || !["all", "available"].includes(orderStatus)} className="space-y-3">
          <div>
            <h2 className="font-display text-lg font-semibold">Biznes takliflari</h2>
            <p className="mt-1 text-sm text-muted-foreground">Jamoaga qo‘shilish uchun biznes yuborgan takliflarni tasdiqlang yoki rad eting.</p>
          </div>
          {invites.map((invite) => (
            <article key={invite.business_id} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">{invite.business_name}</p>
                <p className="mt-1 text-xs text-muted-foreground">Kuryerlik jamoasiga qo‘shilish taklifi</p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 rounded-xl"
                  disabled={replyingInviteId === invite.business_id}
                  onClick={() => replyInvite(invite, "rejected")}
                >
                  Rad etish
                </Button>
                <Button
                  type="button"
                  className="h-10 rounded-xl"
                  disabled={replyingInviteId === invite.business_id}
                  onClick={() => replyInvite(invite, "accepted")}
                >
                  Roziman
                </Button>
              </div>
            </article>
          ))}
        </section>
      )}

      {authorizationStatus === "approved" && !setupRequired && (
        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Hozirgi holat</p>
            <p className="mt-1 font-semibold">{busy ? "Boshqa buyurtmada" : isOnline ? "Bo‘sh" : "Oflayn"}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Faol buyurtmalar</p>
            <p className="mt-1 font-semibold">{activeCount} ta</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Ishchi rejim</p>
            <p className="mt-1 font-semibold">{isOnline ? "Onlayn" : "Oflayn"}</p>
          </div>
        </section>
      )}

      {!setupRequired && <AvailabilityControl />}

      {setupRequired && (
        <section className="space-y-5 rounded-lg border border-border bg-card p-4 sm:p-5">
          <div>
            <h2 className="font-display text-lg font-semibold">{setupRequired ? "Avval kuryerlik sozlamalarini to‘ldiring" : "Kuryerlik sozlamalari"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {setupRequired
                ? "Yangi buyurtmalarni ko‘rishdan oldin kamida bitta toifa va bitta ish kunini belgilang."
                : "Olib bora oladigan toifadagi narsalar va ishlash vaqtingizni tahrirlang."}
            </p>
          </div>
          <div className="space-y-3">
            <p className="text-sm font-medium">Narsalar kategoriyasi</p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => {
                const checked = selectedCategoryIds.includes(category.id);
                return (
                  <label key={category.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border px-3 text-sm">
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(next) => setSelectedCategoryIds((current) => next
                        ? [...new Set([...current, category.id])]
                        : current.filter((id) => id !== category.id))}
                    />
                    <span>{category.name}</span>
                  </label>
                );
              })}
              {!categories.length && <p className="text-sm text-muted-foreground">Kategoriyalar topilmadi.</p>}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Haftalik ish vaqti</p>
            {rows.map((row) => (
              <div key={row.day} className="grid items-center gap-2 rounded-xl border border-border p-3 sm:grid-cols-[140px_1fr_1fr]">
                <label className="flex items-center gap-3 text-sm font-medium">
                  <Checkbox checked={row.enabled} onCheckedChange={(enabled) => updateDay(row.day, { enabled: Boolean(enabled) })} />
                  {row.label}
                </label>
                <Input type="time" value={row.start} disabled={!row.enabled} onChange={(event) => updateDay(row.day, { start: event.target.value })} />
                <Input type="time" value={row.end} disabled={!row.enabled} onChange={(event) => updateDay(row.day, { end: event.target.value })} />
              </div>
            ))}
          </div>
          <Button type="button" className="h-11 w-full rounded-xl" disabled={savingProfile || !selectedCategoryIds.length || !rows.some((row) => row.enabled)} onClick={saveProfile}>
            {savingProfile ? "Saqlanmoqda…" : "Sozlamalarni saqlash"}
          </Button>
        </section>
      )}

      {!setupRequired && active.length > 0 && (
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-lg font-semibold">Qabul qilingan buyurtmalar</h2>
            <p className="mt-1 text-sm text-muted-foreground">Kuryerlik rejimi o‘chiq bo‘lsa ham faol buyurtmalar shu yerda qoladi.</p>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {active.map((delivery) => <DeliveryCard key={delivery.id} delivery={delivery} />)}
          </div>
        </section>
      )}

      {!setupRequired && (
        <Link href="/courier/completed" className="inline-flex min-h-10 items-center text-sm font-medium text-primary hover:underline">
          Arxiv buyurtmalarni ko‘rish
        </Link>
      )}
    </div>
  );
}
