import { useBranchFormModel } from '@/features/components/vimi/BranchForm.model';
import { Loader2 } from 'lucide-react';
import GeoSelect from './GeoSelect';
import dynamic from 'next/dynamic';
import { TextInput } from './VimiInput';
import { PrimaryButton } from './VimiButton';
import { Label } from '@/components/ui/label';
const MapPicker = dynamic(() => import('./MapPicker'), { ssr: false });

export default function BranchForm(inputProps: Parameters<typeof useBranchFormModel>[0]) {
  const model = useBranchFormModel(inputProps);
  const {
    initial,
    loading,
    onSubmit,
    submitLabel,
    user,
    name,
    geo,
    address,
    phone,
    workingHours,
    coords,
    editPhone,
    editLocation,
    setGeo,
    setCoords,
    error,
    changed,
    submit,
  } = model;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Label>Filial nomi</Label>
        <TextInput
          value={name}
          onChange={model.onChangeName}
          placeholder="Masalan: Artel Registon"
          autoFocus
          required
        />
      </div>
      {editLocation ? (
        <GeoSelect onChange={setGeo} initialLocation={geo} />
      ) : (
        <button type="button" onClick={model.onClickEditLocation}>
          Manzilni o‘zgartirish
        </button>
      )}
      <div className="space-y-2">
        <Label>Manzil</Label>
        <TextInput
          readOnly={!editLocation}
          value={address}
          onChange={model.onChangeAddress}
          placeholder="Ko'cha, uy"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Telefon</Label>
          <TextInput
            onEdit={model.onEditPhone}
            readOnly={!editPhone && !!(initial?.phone || user?.phone)}
            value={phone}
            onChange={model.onChangePhone}
            placeholder="+998 90 ..."
          />
        </div>
        <div className="space-y-2">
          <Label>Ish vaqti</Label>
          <TextInput value={workingHours} onChange={model.onChangeWorkingHours} placeholder="09:00 — 22:00" />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Joylashuv</Label>
        {editLocation && <MapPicker onDetected={model.onDetectedCoords} value={coords} onChange={setCoords} />}
        <p className="text-xs text-muted-foreground">Xaritada bosib yoki pinni sudrab tanlang.</p>
      </div>
      {error && <div className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
      <PrimaryButton type="submit" className="h-12 w-full" disabled={loading || !changed}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saqlanmoqda...
          </>
        ) : (
          submitLabel
        )}
      </PrimaryButton>
    </form>
  );
}
