import { usePlatformAccountMenuModel } from '@/features/components/vimi/PlatformAccountMenu.model';
import Link from 'next/link';
import {
  ArrowLeftRight,
  Bell,
  Bike,
  BriefcaseBusiness,
  Check,
  LogIn,
  LogOut,
  Moon,
  Palette,
  PackageCheck,
  Plus,
  Settings,
  Sun,
  User,
  UserPlus,
} from 'lucide-react';
import Avatar from '@/components/vimi/Avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function PlatformAccountMenu(inputProps: Parameters<typeof usePlatformAccountMenuModel>[0]) {
  const model = usePlatformAccountMenuModel(inputProps);
  const { user, businesses, theme, toggleTheme, design, toggleDesign, isBusiness, displayName, handleLogout } = model;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Hisob menyusini ochish"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full focus-visible:outline-none"
        >
          {user?.avatar ? (
            <Avatar src={user.avatar} name={displayName} size={38} />
          ) : (
            <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-border bg-secondary text-foreground">
              <User className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="account-menu liquid-surface w-72 rounded-2xl p-2"
      >
        <DropdownMenuLabel className="truncate px-3 py-2 text-sm font-semibold">
          {user ? displayName : 'Hisob'}
        </DropdownMenuLabel>
        {user?.email && user.full_name && (
          <p className="truncate px-2 pb-1 text-xs text-muted-foreground">{user.email}</p>
        )}
        <DropdownMenuSeparator />
        {!user ? (
          <>
            <DropdownMenuItem asChild>
              <Link href="/login">
                <LogIn aria-hidden="true" />
                Kirish
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/register">
                <UserPlus aria-hidden="true" />
                Ro‘yxatdan o‘tish
              </Link>
            </DropdownMenuItem>
          </>
        ) : model.compact ? (
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <User aria-hidden="true" />
              Profil
            </Link>
          </DropdownMenuItem>
        ) : isBusiness ? (
          <>
            <div className="px-1 pb-2">
              <p className="px-2 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Rejimlar
              </p>
              <div className="grid grid-cols-2 gap-2">
                <DropdownMenuItem asChild>
                  <Link
                    href="/courier"
                    className="flex min-h-[72px] flex-col items-start justify-between rounded-xl border border-border px-3 py-2.5"
                  >
                    <span className="flex w-full items-center justify-between">
                      <Bike className="h-5 w-5 text-primary" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold">Kuryer</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/business"
                    className="flex min-h-[72px] flex-col items-start justify-between rounded-xl border border-primary/30 bg-primary/10 px-3 py-2.5"
                  >
                    <span className="flex w-full items-center justify-between">
                      <BriefcaseBusiness className="h-5 w-5 text-primary" aria-hidden="true" />
                      <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-primary">Biznes</span>
                  </Link>
                </DropdownMenuItem>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/">
                <ArrowLeftRight aria-hidden="true" />
                Xaridor rejimi
              </Link>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem asChild>
              <Link href="/notifications">
                <Bell aria-hidden="true" />
                Bildirishnomalar
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/profile">
                <User aria-hidden="true" />
                Profil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/orders">
                <PackageCheck aria-hidden="true" />
                Buyurtmalarim
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings aria-hidden="true" />
                Sozlamalar
              </Link>
            </DropdownMenuItem>
            <div className="px-1 pb-2">
              <p className="px-2 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Rejimlar
              </p>
              <div className="grid grid-cols-2 gap-2">
                <DropdownMenuItem asChild>
                  <Link
                    href="/courier"
                    className="flex min-h-[72px] flex-col items-start justify-between rounded-xl border border-border px-3 py-2.5"
                  >
                    <Bike className="h-5 w-5 text-primary" aria-hidden="true" />
                    <span className="text-xs font-semibold">Kuryer</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/business"
                    className="flex min-h-[72px] flex-col items-start justify-between rounded-xl border border-border px-3 py-2.5"
                  >
                    <BriefcaseBusiness className="h-5 w-5 text-primary" aria-hidden="true" />
                    <span className="text-xs font-semibold">Biznes</span>
                  </Link>
                </DropdownMenuItem>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/business">
                <BriefcaseBusiness aria-hidden="true" />
                Bizneslarim
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/business/new">
                <Plus aria-hidden="true" />
                Biznes yaratish
              </Link>
            </DropdownMenuItem>
            {businesses.length > 0 && (
              <DropdownMenuItem asChild>
                <Link href="/business">
                  <ArrowLeftRight aria-hidden="true" />
                  Biznes boshqaruviga o‘tish
                </Link>
              </DropdownMenuItem>
            )}
          </>
        )}
        {!model.compact && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={toggleTheme}>
              {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              {theme === 'dark' ? 'Yorug‘ mavzu' : 'Qorong‘i mavzu'}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={toggleDesign}>
              <Palette aria-hidden="true" />
              {design === 'design' ? 'Joriy ko‘rinishga o‘tish' : 'DESIGN.md ko‘rinishiga o‘tish'}
            </DropdownMenuItem>
          </>
        )}
        {user && (
          <DropdownMenuItem onSelect={handleLogout}>
            <LogOut aria-hidden="true" />
            Hisobdan chiqish
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
