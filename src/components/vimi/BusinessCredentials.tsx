import Spinner from '@/components/Spinner';
import {
  useCredentialFormModel,
  useBusinessCredentialsModel,
} from '@/features/components/vimi/BusinessCredentials.model';
import { TextInput } from '@/components/vimi/VimiInput';
import { CircleAlert, CircleCheck, Lock, User } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';

export function CredentialForm(inputProps: Parameters<typeof useCredentialFormModel>[0]) {
  const model = useCredentialFormModel(inputProps);
  const { login, source, busy, message, password, locked, sources, submit, input } = model;
  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="grid gap-4">
        <label className="text-sm">
          Shaxsiy login
          <TextInput
            icon={User}
            aria-invalid={model.loginError}
            inputClassName={model.loginError ? 'border-destructive focus-visible:ring-destructive/25' : ''}
            className="mt-1"
            required
            placeholder="Biznes loginingiz"
            autoComplete="username"
            value={login}
            onChange={model.onChangeLogin}
          />
        </label>
        <label className="text-sm">
          Biznes paroli
          <TextInput
            icon={Lock}
            aria-invalid={model.passwordError}
            inputClassName={model.passwordError ? 'border-destructive focus-visible:ring-destructive/25' : ''}
            className="mt-1"
            required
            placeholder={locked ? 'Parolni kiriting' : 'Yangi parol kiriting'}
            autoComplete={locked ? 'current-password' : 'new-password'}
            type="password"
            value={password}
            onChange={model.onChangePassword}
          />
        </label>
        <button
          disabled={busy || !login.trim() || !password}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
        >
          {busy && <Spinner />}
          {locked ? 'Biznesga kirish' : 'Login va parolni saqlash'}
        </button>
      </form>
      {!locked && sources.length > 0 && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm">
            Mening boshqa biznesim
            <select className={input} value={source} onChange={model.onChangeSource}>
              <option value="">Biznesni tanlang</option>
              {sources.map((item) => (
                <option key={item.business_id} value={item.business_id}>
                  {item.business_name}
                </option>
              ))}
            </select>
          </label>
          <button
            disabled={!source || busy}
            className="rounded-lg bg-secondary px-4 py-2 disabled:opacity-50"
            onClick={model.onClickButton2}
          >
            Login va parolni nusxalash
          </button>
        </div>
      )}
      {message && (
        <div
          role={model.failed ? 'alert' : 'status'}
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-5 ${
            model.failed
              ? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
          }`}
        >
          {model.failed ? <CircleAlert aria-hidden className="size-5 shrink-0" /> : <CircleCheck aria-hidden className="size-5 shrink-0" />}
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}

export default function BusinessCredentials(inputProps: Parameters<typeof useBusinessCredentialsModel>[0]) {
  const model = useBusinessCredentialsModel(inputProps);
  if (model.variant === 0) {
    const { query } = model;
    return (
      <button onClick={query.refetch} className="rounded-lg border p-3">
        Biznesga kirish sozlamalarini qayta yuklash
      </button>
    );
  }
  if (model.variant === 1) {
    return null;
  }
  if (model.variant === 2) {
    const { onChange, backHref, entries, entry } = model;
    return (
      <AuthLayout
        title={entry.configured ? 'Biznesga kirish' : 'Login va parol yarating'}
        subtitle={entry.business_name}
        backHref={backHref}
      >
        <CredentialForm entry={entry} entries={entries} onChange={onChange} />
      </AuthLayout>
    );
  }
  const { businessId, onChange, entries, entry } = model;
  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <h2 className="font-semibold">Biznesga shaxsiy kirish</h2>
      {businessId ? (
        <p>{entry.business_name}</p>
      ) : (
        <label className="block text-sm">
          Biriktirilgan biznes
          <select
            value={entry.business_id}
            onChange={model.onChangeBusinessId}
            className="mt-1 block w-full rounded-lg border bg-background p-2"
          >
            {entries.map((item) => (
              <option key={item.business_id} value={item.business_id}>
                {item.business_name}
              </option>
            ))}
          </select>
        </label>
      )}
      <CredentialForm key={entry.business_id} entry={entry} entries={entries} onChange={onChange} />
    </section>
  );
}
