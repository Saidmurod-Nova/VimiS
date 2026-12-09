import { TextInput } from "@/components/vimi/VimiInput";
import { Lock, User } from "lucide-react";
import AuthLayout from '@/components/AuthLayout';
import { useState, type FormEvent } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '@/lib/AuthContext';
import { accountApi } from '@/lib/accountApi';
import type { AppDispatch } from '@/lib/store';
import { changeBusinessAccess, type BusinessAccess } from '@/lib/businessAccess';

function CredentialForm({ entry, entries, onChange }: { entry: BusinessAccess; entries: BusinessAccess[]; onChange?: () => void }) {
  const { user } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [source, setSource] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const locked = entry.configured && !entry.unlocked;
  const sources = entries.filter(item => item.business_id !== entry.business_id && item.configured && item.unlocked);
  async function act(action: Parameters<typeof changeBusinessAccess>[1]) {
    if (busy || !user) return;
    setBusy(true);
    setMessage('');
    try {
      await changeBusinessAccess(entry.business_id, action, login, password, source);
      setPassword('');
      setLogin('');
      setSource('');
      dispatch(accountApi.util.invalidateTags([{type:'Access',id:user.id},{type:'Businesses',id:user.id}]));
      onChange?.();
      setMessage(action === 'unlock' ? 'Kirish tasdiqlandi.' : action === 'lock' ? 'Biznes qulflandi.' : 'Login va parol saqlandi.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Amal bajarilmadi.'); }
    finally { setBusy(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); void act(locked ? 'unlock' : 'save'); }
  const input = 'mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2';
  return <div className="space-y-4">
    <form onSubmit={submit} className="grid gap-4">
      <label className="text-sm">Shaxsiy login<TextInput icon={User} className="mt-1" required minLength={3} maxLength={80} autoComplete="username" value={login} onChange={e=>setLogin(e.target.value)} /></label>
      <label className="text-sm">Biznes paroli<TextInput icon={Lock} className="mt-1" required minLength={locked ? undefined : 10} autoComplete={locked ? 'current-password' : 'new-password'} type="password" value={password} onChange={e=>setPassword(e.target.value)} /></label>
      <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-primary-foreground">{locked ? 'Biznesga kirish' : 'Login va parolni saqlash'}</button>
      {!locked && entry.configured && <button type="button" disabled={busy} onClick={()=>void act('lock')} className="rounded-lg bg-secondary px-4 py-2">Biznesni qulflash</button>}
    </form>
    {!locked && sources.length > 0 && <div className="flex flex-wrap items-end gap-3">
      <label className="text-sm">Mening boshqa biznesim<select className={input} value={source} onChange={e=>setSource(e.target.value)}>
        <option value="">Biznesni tanlang</option>{sources.map(item=><option key={item.business_id} value={item.business_id}>{item.business_name}</option>)}
      </select></label>
      <button disabled={!source || busy} className="rounded-lg bg-secondary px-4 py-2 disabled:opacity-50" onClick={()=>void act('copy')}>Login va parolni nusxalash</button>
    </div>}
    {message && <p role="status" className="text-sm">{message}</p>}
  </div>;
}

export default function BusinessCredentials({ businessId, onChange, backHref }: {businessId?: string; onChange?: () => void; backHref?: string}) {
  const { user } = useAuth();
  const query = accountApi.useAccessQuery(user?.id || '', {skip: !user});
  const [choice, setChoice] = useState('');
  const entries = query.currentData || [];
  const entry = entries.find(item => item.business_id === (businessId || choice)) || (!businessId && entries[0]);
  if (query.isError) return <button onClick={query.refetch} className="rounded-lg border p-3">Biznesga kirish sozlamalarini qayta yuklash</button>;
  if (!entry) return null;
  if (businessId && entry.configured && !entry.unlocked) return <AuthLayout title="Biznesga kirish" subtitle={entry.business_name} backHref={backHref}><CredentialForm entry={entry} entries={entries} onChange={onChange} /></AuthLayout>;
  return <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
    <h2 className="font-semibold">Biznesga shaxsiy kirish</h2>
    {businessId ? <p>{entry.business_name}</p> : <label className="block text-sm">Biriktirilgan biznes
      <select value={entry.business_id} onChange={e=>setChoice(e.target.value)} className="mt-1 block w-full rounded-lg border bg-background p-2">
        {entries.map(item=><option key={item.business_id} value={item.business_id}>{item.business_name}</option>)}
      </select></label>}
    <CredentialForm key={entry.business_id} entry={entry} entries={entries} onChange={onChange} />
  </section>;
}
