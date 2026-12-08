import { useAuth } from "@/lib/AuthContext";
import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import GeoSelect from "./GeoSelect";
import dynamic from "next/dynamic";
const MapPicker = dynamic(() => import("./MapPicker"), { ssr: false });
import { TextInput } from "./VimiInput";
import { PrimaryButton } from "./VimiButton";
import { Label } from "@/components/ui/label";

export default function BranchForm({ initial = undefined, loading, onSubmit, submitLabel }) {
  const {user} = useAuth();
  const saved = initial || user?.selected_location;
  const [editPhone,setEditPhone] = useState(false);
  const [editLocation,setEditLocation] = useState(saved?.latitude == null || saved?.longitude == null);
  const [name, setName] = useState(initial?.name || "");
  const [geo, setGeo] = useState(saved || null);
  const [address, setAddress] = useState(saved?.address || "");
  const [phone, setPhone] = useState(initial?.phone || user?.phone || "");
  const [workingHours, setWorkingHours] = useState(initial?.working_hours || "09:00 — 22:00");
  const [coords, setCoords] = useState(saved?.latitude != null && saved?.longitude != null ? { lat: Number(saved.latitude), lng: Number(saved.longitude) } : null);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) { setError("Filial nomi majburiy"); return; }
    if (!coords) { setError("Joylashuvni tanlang"); return; }
    setError("");
    onSubmit({ name: name.trim(), geo, address, phone, working_hours: workingHours, latitude: coords.lat, longitude: coords.lng });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2"><Label>Filial nomi</Label><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Masalan: Artel Registon" autoFocus required /></div>
      {editLocation ? <GeoSelect onChange={setGeo} initialLocation={saved} /> : <button type="button" onClick={() => setEditLocation(true)}>Manzilni o‘zgartirish</button>}
      <div className="space-y-2"><Label>Manzil</Label><TextInput readOnly={!editLocation} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Ko'cha, uy" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2"><Label>Telefon</Label>{!editPhone && phone && <button type="button" onClick={() => setEditPhone(true)}>O‘zgartirish</button>}<TextInput readOnly={!editPhone && !!(initial?.phone || user?.phone)} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 90 ..." /></div>
        <div className="space-y-2"><Label>Ish vaqti</Label><TextInput value={workingHours} onChange={(e) => setWorkingHours(e.target.value)} placeholder="09:00 — 22:00" /></div>
      </div>
      <div className="space-y-2"><Label>Joylashuv</Label>{editLocation && <MapPicker onDetected={place => {setGeo(place); if (place.address) setAddress(place.address);}} value={coords} onChange={setCoords} />}<p className="text-xs text-muted-foreground">Xaritada bosib yoki pinni sudrab tanlang.</p></div>
      {error && <div className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
      <PrimaryButton type="submit" className="h-12 w-full" disabled={loading}>
        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saqlanmoqda...</> : submitLabel}
      </PrimaryButton>
    </form>
  );
}