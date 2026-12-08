import { useState } from "react";
import { requireSupabase } from "@/lib/supabase";

export default function BusinessStatus({ business, onChange }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const action = business.is_active ? "Faolsizlantirish" : "Faollashtirish";
  return <div className="space-y-2">
    <button type="button" className="rounded-xl border px-3 py-2 text-sm" onClick={() => {setOpen(!open); setError("");}}>{action}</button>
    {open && <form className="grid gap-2" onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      const form = new FormData(event.currentTarget);
      setBusy(true);
      try {
        const result = await requireSupabase().rpc("vimis_set_active", {bid:business.id, active:!business.is_active, login:form.get("login") || "", password:form.get("password") || ""});
        if (result.error || !result.data) throw new Error(result.error?.message || "Kirish tasdiqlanmadi. Shaxsiy biznes logini va parolini tekshiring.");
        setOpen(false);
        await onChange();
      } catch(e) { setError(e instanceof Error ? e.message : "Holat yangilanmadi."); }
      finally { setBusy(false); }
    }}>
      {!business.is_active && <><input className="rounded border bg-background p-2" name="login" aria-label="Biznes logini" placeholder="Biznes logini" autoComplete="username" required/><input className="rounded border bg-background p-2" name="password" type="password" aria-label="Biznes paroli" placeholder="Biznes paroli" autoComplete="current-password" required/></>}
      <button disabled={busy} className="rounded bg-primary p-2 text-primary-foreground">{action}ni tasdiqlash</button>
      <button type="button" onClick={() => setOpen(false)}>Bekor qilish</button>
      {error && <p role="alert">{error}</p>}
    </form>}
  </div>;
}
