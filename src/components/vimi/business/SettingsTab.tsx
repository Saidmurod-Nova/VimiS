import React, { useState } from "react";
import { updateBusiness } from "@/lib/supabaseCatalog";
import CategorySelect from "../CategorySelect";
import LogoUpload from "../LogoUpload";
import { TextInput } from "../VimiInput";
import { PrimaryButton } from "../VimiButton";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";


export default function SettingsTab({ business, onUpdated }) {
  const { toast } = useToast();
  const [name, setName] = useState(business.name);
  const [description, setDescription] = useState(business.description || "");
  const [categoryId, setCategoryId] = useState(business.category_id || "");
  const [categoryName, setCategoryName] = useState(business.category_name || "");
  const [logoUrl, setLogoUrl] = useState(business.logo_url || "");
  const [threshold, setThreshold] = useState(business.low_stock_threshold != null ? business.low_stock_threshold : 5);
  const [saving, setSaving] = useState(false);
  const [hours, setHours] = useState(!!business.hours_enabled);
  const [start, setStart] = useState(business.opens_at?.slice(0,5) || "07:00");
  const [end, setEnd] = useState(business.closes_at?.slice(0,5) || "21:00");

  const save = async (e) => {
    e.preventDefault();
    if (hours && start === end) { toast({title:"Ochilish va yopilish vaqtlari turlicha bo‘lsin."}); return; }
    setSaving(true);
    try {
      const patch = {
        name: name.trim(), description, category_id: categoryId, category_name: categoryName, logo_url: logoUrl,
        hours_enabled: hours, opens_at: start, closes_at: end,
        low_stock_threshold: Math.max(0, Number(threshold) || 0)
      };
      const updated = (await updateBusiness(business.id, patch));
      onUpdated(updated);
      toast({ title: "Sozlamalar saqlandi" });
    } catch { toast({ title: "Saqlanmadi", variant: "destructive" }); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={save} className="space-y-4">
        <div className="space-y-2"><Label>Biznes nomi</Label><TextInput value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="space-y-2"><Label>Tavsif</Label><TextInput value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        <CategorySelect value={categoryId} onChange={(cid, cn) => { setCategoryId(cid); setCategoryName(cn); }} />
        <div className="space-y-2"><Label>Logo</Label><LogoUpload value={logoUrl} onChange={setLogoUrl} /></div>
        <div className="space-y-2">
          <Label>Kam qoldi chegarasi (dona)</Label>
          <TextInput type="number" min="0" value={threshold} onChange={(e) => setThreshold(e.target.value)} />
          <p className="text-xs text-muted-foreground">Zaxira shu chegaragacha kam bo‘lsa, boshqaruv panelida ogohlantirish ko‘rsatiladi.</p>
        </div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={hours} onChange={e => setHours(e.target.checked)} /> Ish vaqtini cheklash (o‘chirilsa, do‘kon 24/7 ishlaydi)</label>
        {hours && <fieldset className="flex flex-wrap gap-4"><legend>Har kuni, Toshkent vaqti bilan</legend><label>Ochilish <input type="time" required value={start} onChange={e => setStart(e.target.value)} /></label><label>Yopilish <input type="time" required value={end} onChange={e => setEnd(e.target.value)} /></label></fieldset>}
        <PrimaryButton type="submit" className="h-12 w-full" disabled={saving}>{saving ? "Saqlanmoqda..." : "Sozlamalarni saqlash"}</PrimaryButton>
      </form>
    </div>
  );
}
