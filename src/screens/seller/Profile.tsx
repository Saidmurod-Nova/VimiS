import { useProfileModel } from '@/features/screens/seller/Profile.model';
import { Store, RefreshCw, LogOut, Briefcase, Bell, MapPinned, Settings, MessageCircle } from 'lucide-react';
import Avatar from '@/components/vimi/Avatar';
import { SettingsList, SettingsRow } from '@/components/vimi/SettingsList';

export default function Profile() {
  const model = useProfileModel();
  const { user } = model;
  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Sotuvchi profili</h1>

      <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
        <Avatar name={user?.full_name || 'Vimi seller'} src={user?.avatar} size={64} />
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-foreground">{user?.full_name || 'Foydalanuvchi'}</h2>
          <p className="truncate text-sm text-muted-foreground">{user?.email || '—'}</p>
        </div>
      </div>

      <SettingsList>
        <SettingsRow icon={Store} label="Bizneslarim" onClick={model.onClickBusiness} />
        <SettingsRow icon={Briefcase} label="Filiallar" onClick={model.onClickOpenBusiness} />
        <SettingsRow icon={MapPinned} label="Joylashuvlar" onClick={model.onClickLocations} />
        <SettingsRow icon={Settings} label="Biznes sozlamalari" onClick={model.onClickOpenBusiness2} />
        <SettingsRow icon={MessageCircle} label="Telegram botlari" onClick={model.onClickOpenBusiness3} />
        <SettingsRow icon={Bell} label="Bildirishnomalar (tez orada)" />
      </SettingsList>

      <SettingsList>
        <SettingsRow icon={RefreshCw} label="Xaridor rejimiga o'tish" onClick={model.onClickSettingsRow} />
      </SettingsList>

      <SettingsList>
        <SettingsRow icon={LogOut} label="Chiqish" destructive onClick={model.onClickSettingsRow2} />
      </SettingsList>
    </div>
  );
}
