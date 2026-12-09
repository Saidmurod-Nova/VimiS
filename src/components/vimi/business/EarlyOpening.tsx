import {useBusinessHours} from "@/lib/useBusinessHours";
import { useState } from "react";
import { requireSupabase } from "@/lib/supabase";

export default function EarlyOpening({ business, refresh }) {
  const {canStart} = useBusinessHours(business);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!business.is_active || !canStart) return null;
  return <section className="space-y-2 rounded-xl border border-border bg-card p-4">
    <p>Ish vaqtingiz hali boshlanmagan. Do‘kon odatda {business.opens_at.slice(0,5)} da ochiladi.</p>
    {confirm ? <div className="flex gap-4"><button disabled={busy} onClick={async () => {
      setBusy(true); setError("");
      try {
        const result = await requireSupabase().rpc("vimis_start_today",{bid:business.id});
        if (result.error) throw new Error(result.error.message);
        await refresh();
        setConfirm(false);
      } catch(e) {setError(e instanceof Error ? e.message : "Ish boshlanmadi.");}
      finally {setBusy(false);}
    }}>Bugun hozir boshlash</button><button onClick={() => setConfirm(false)}>Bekor qilish</button></div>
    : <button onClick={() => setConfirm(true)} className="text-primary">Ishni erta boshlash</button>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
