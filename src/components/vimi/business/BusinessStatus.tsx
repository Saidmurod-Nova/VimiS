import Spinner from '@/components/Spinner';
import { useBusinessStatusModel } from '@/features/components/vimi/business/BusinessStatus.model';
import { Power } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TextInput } from '../VimiInput';

export default function BusinessStatus(inputProps: Parameters<typeof useBusinessStatusModel>[0]) {
  const model = useBusinessStatusModel(inputProps);
  const { business, onChange, open, busy, error, ready, active, action, toggle, submit } = model;
  return (
    <Dialog open={open} onOpenChange={toggle}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="rounded-xl">
          <Power />
          {action}
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-3xl border-border bg-card p-6 shadow-xl sm:rounded-3xl">
        <DialogHeader className="gap-2 text-left">
          <Power
            className={
              active
                ? 'size-11 rounded-2xl bg-destructive/10 p-3 text-destructive'
                : 'size-11 rounded-2xl bg-primary/10 p-3 text-primary'
            }
          />
          <DialogTitle className="break-words text-xl">
            {business.name} biznesini {active ? 'faolsizlantirasizmi?' : 'faollashtirasizmi?'}
          </DialogTitle>
          <DialogDescription>
            {active
              ? 'Xaridorlar biznes va uning mahsulotlarini qayta faollashtirguningizcha ko‘ra olmaydi.'
              : 'Biznesni xaridorlarga qayta ko‘rsatish uchun shaxsiy biznes logini va parolingizni kiriting.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" onChange={model.onChangeSetReady}>
          {!active && (
            <>
              <label className="block text-sm">
                Biznes logini
                <TextInput
                  className="mt-2"
                  name="login"
                  placeholder="Biznes loginingiz"
                  autoComplete="username"
                  required
                />
              </label>
              <label className="block text-sm">
                Biznes paroli
                <TextInput
                  className="mt-2"
                  name="password"
                  placeholder="Biznes parolingiz"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </label>
            </>
          )}
          {error && (
            <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={busy}
              onClick={model.onClickButton}
            >
              Bekor qilish
            </Button>
            <Button
              type="submit"
              variant={active ? 'destructive' : 'default'}
              className="rounded-xl"
              disabled={busy || (!active && !ready)}
            >
              {busy && <Spinner />}
              {busy ? 'Kutilmoqda…' : action}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
