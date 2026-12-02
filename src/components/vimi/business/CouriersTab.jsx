import React, { useCallback, useEffect, useState } from "react";
import { Bike, Phone, Search } from "lucide-react";
import { listBusinessCouriers, sendBusinessCourierInvite } from "@/lib/supabaseCourier";
import { isSupabaseMode } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState, EmptyState, ErrorState } from "@/components/vimi/States";

export default function CouriersTab({ businessId }) {
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const load = useCallback(async () => {
    if (!isSupabaseMode) {
      setLoading(false);
      setError("Biznesga kuryer biriktirish Supabase ulanishini talab qiladi.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      setCouriers(await listBusinessCouriers(businessId));
    } catch (loadError) {
      setError(loadError?.message || "Kuryerlar ro‘yxatini yuklab bo‘lmadi.");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => { load(); }, [load]);

  const sendInvite = async (courier) => {
    setUpdatingId(courier.courier_id);
    try {
      await sendBusinessCourierInvite(businessId, courier.courier_id);
      setCouriers((current) => current.map((item) =>
        item.courier_id === courier.courier_id ? { ...item, invite_status: "pending", is_assigned: false } : item
      ));
    } catch (toggleError) {
      setError(toggleError?.message || "Kuryerni yangilab bo‘lmadi.");
    } finally {
      setUpdatingId("");
    }
  };

  const filtered = couriers.filter((courier) =>
    `${courier.full_name} ${courier.phone} ${courier.courier_code}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  if (loading) return <LoadingState />;
  if (error) return <ErrorState title={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Kuryer nomi, telefon yoki kod" className="h-11 pl-9" />
      </div>
      {filtered.length ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((courier) => {
            const busy = Number(courier.active_orders || 0) > 0;
            return (
              <article key={courier.courier_id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Bike className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{courier.full_name || "Kuryer"}</p>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">{courier.courier_code}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${busy ? "bg-amber-100 text-amber-800" : courier.is_available ? "bg-emerald-100 text-emerald-800" : "bg-secondary text-muted-foreground"}`}>
                    {busy ? "Buyurtmada" : courier.is_available ? "Bo‘sh" : "Oflayn"}
                  </span>
                </div>
                {courier.phone && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Phone className="h-3.5 w-3.5" />{courier.phone}</p>
                )}
                <Button
                  type="button"
                  variant={courier.is_assigned ? "outline" : "default"}
                  className="mt-4 h-10 w-full rounded-xl"
                  disabled={updatingId === courier.courier_id || courier.invite_status === "pending" || courier.is_assigned}
                  onClick={() => sendInvite(courier)}
                >
                  {updatingId === courier.courier_id
                    ? "Saqlanmoqda…"
                    : courier.invite_status === "pending"
                      ? "So‘rov yuborilgan"
                      : courier.is_assigned
                        ? "Kuryer qo‘shilgan"
                        : "So‘rov yuborish"}
                </Button>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={Bike} title="Kuryerlar topilmadi" description="Qidiruv bo‘yicha tasdiqlangan kuryerlar yo‘q." />
      )}
    </div>
  );
}
