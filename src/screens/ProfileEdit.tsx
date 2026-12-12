import { useProfileEditModel } from '@/features/screens/ProfileEdit.model';
import { Loader2, Save, UserRound, Phone, Mail, AlertCircle } from 'lucide-react';
import { Label } from '@/components/ui/label';
import PageHeader from '@/components/vimi/PageHeader';
import { PrimaryButton } from '@/components/vimi/VimiButton';
import { TextInput } from '@/components/vimi/VimiInput';

export default function ProfileEdit() {
  const model = useProfileEditModel();
  const { user, fullName, phone, editPhone, saving, error, changed, handleSubmit } = model;
  return (
    <div className="workspace-page mx-auto w-full max-w-2xl animate-fade-in space-y-6">
      <PageHeader
        title="Profilni tahrirlash"
        subtitle="Ism va telefon raqamingizni yangilang."
        backTo="/profile"
      />
      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="profile-full-name">To‘liq ism</Label>
          <TextInput
            id="profile-full-name"
            icon={UserRound}
            autoComplete="name"
            value={fullName}
            onChange={model.onChangeFullName}
            maxLength={100}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-phone">Telefon raqami</Label>

          <TextInput
            onEdit={model.onEditProfilePhone}
            readOnly={!editPhone}
            id="profile-phone"
            icon={Phone}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+998 90 123 45 67"
            value={phone}
            onChange={model.onChangeProfilePhone}
            maxLength={17}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-email">Elektron pochta</Label>
          <TextInput
            id="profile-email"
            icon={Mail}
            value={user?.email || ''}
            readOnly
            disabled
            aria-describedby="profile-email-note"
          />
          <p id="profile-email-note" className="text-xs text-muted-foreground">
            Elektron pochta manzilini bu sahifada o‘zgartirib bo‘lmaydi.
          </p>
        </div>
        <PrimaryButton type="submit" className="h-12 w-full gap-2" disabled={saving || !changed}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saqlanmoqda…' : 'O‘zgarishlarni saqlash'}
        </PrimaryButton>
      </form>
    </div>
  );
}
