import HeaderProgress from './HeaderProgress';
import {
  useNavigationLinkModel,
  useMarketplaceShellModel,
} from '@/features/components/vimi/MarketplaceShell.model';
import SidebarHighlight from '@/components/vimi/SidebarHighlight';
import Link from 'next/link';
import Form from 'next/form';
import NavLink from '@/components/NavLink';
import { Bell, Home, LayoutGrid, Menu, Search, ShoppingBag, ShoppingCart, Wrench } from 'lucide-react';
import { motion } from 'framer-motion';
import SiteFooter from '@/components/vimi/SiteFooter';
import VimiLogo from '@/components/vimi/VimiLogo';
import NotificationBell from '@/components/vimi/NotificationBell';
import PlatformAccountMenu from '@/components/vimi/PlatformAccountMenu';
import TabBar from '@/components/vimi/TabBar';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';

const navigation = [
  { to: '/', label: 'Bosh sahifa', icon: Home, end: true },
  { to: '/catalog', label: 'Katalog', icon: LayoutGrid },
  { to: '/services', label: 'Xizmatlar', icon: Wrench },
  { to: '/orders', label: 'Buyurtmalarim', icon: ShoppingBag },
  { to: '/notifications', label: 'Bildirishnomalar', icon: Bell },
];

function NavigationLink(inputProps: Parameters<typeof useNavigationLinkModel>[0]) {
  const model = useNavigationLinkModel(inputProps);
  const { item, mobile, drawer, onClick, Icon, shouldReduceMotion } = model;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          'inline-flex items-center gap-2 text-sm font-medium transition',
          mobile
            ? 'relative isolate min-h-12 flex-1 flex-col justify-center gap-1 rounded-full px-1 text-[10px] transition-colors'
            : drawer
              ? 'min-h-11 w-full rounded-xl px-3'
              : 'min-h-10 rounded-lg px-3',
          isActive
            ? mobile
              ? 'text-primary-foreground'
              : 'bg-primary/10 text-primary'
            : drawer
              ? 'text-foreground hover:bg-accent hover:text-foreground'
              : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
        )
      }
    >
      {(navLink) => (
        <>
          {mobile && navLink.isActive && (
            <motion.span
              layoutId="marketplace-mobile-active-tab"
              className="absolute inset-0 z-0 rounded-full bg-primary"
              transition={{
                type: 'spring',
                stiffness: 420,
                damping: 34,
                duration: shouldReduceMotion ? 0 : undefined,
              }}
              aria-hidden="true"
            />
          )}
          <span className={cn('relative', mobile && 'z-10')}>
            <Icon className={mobile ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />
            {typeof item.badge === 'number' && (
              <span className="absolute -right-3 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold leading-none text-primary-foreground">
                {item.badge > 9 ? '9+' : item.badge}
              </span>
            )}
          </span>
          <span className={mobile ? 'relative z-10' : undefined}>{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

export default function MarketplaceShell(inputProps: Parameters<typeof useMarketplaceShellModel>[0]) {
  const model = useMarketplaceShellModel(inputProps);
  if (model.variant === 0) {
    const { children } = model;
    return <>{children}</>;
  }
  const { children, pathname, totalItems, menuOpen, setMenuOpen, isHome, bottomNavigation } = model;
  return (
    <div className="marketplace-shell min-h-screen bg-background text-foreground">
      <header className="glass-nav sticky top-3 z-30 mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-[1440px] rounded-full shadow-lg shadow-black/10">
        <HeaderProgress />
        <div className="mx-auto flex min-h-16 w-full max-w-[1440px] items-center gap-1.5 px-2 sm:gap-3 sm:px-6 lg:gap-6">
          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-foreground transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={menuOpen ? 'Navigatsiyani yopish' : 'Navigatsiyani ochish'}
            aria-expanded={menuOpen}
            onClick={model.onClickSetMenuOpen}
          >
            <Menu className="h-4 w-4" />
          </button>
          <Link href="/" aria-label="VireonSpes savdo maydoni" className="shrink-0">
            <VimiLogo />
          </Link>
          {pathname !== '/search' && pathname !== '/catalog' && (
            <Form
              action="/search"
              role="search"
              aria-label="Savdo maydonida qidirish"
              className="mx-auto flex h-10 min-w-0 max-w-xl flex-1 items-center rounded-full border border-border bg-background text-foreground focus-within:ring-2 focus-within:ring-ring"
            >
              <input
                key={pathname}
                type="search"
                name="q"
                onFocus={model.onFocusQ}
                onChange={model.onFocusQ}
                aria-label="Do‘kon yoki mahsulot qidiring"
                placeholder="Qidirish"
                enterKeyHint="search"
                className="h-full min-w-0 flex-1 rounded-l-full bg-transparent pl-3 text-sm outline-none placeholder:text-muted-foreground sm:pl-4"
              />
              <button
                type="submit"
                aria-label="Qidirish"
                className="grid h-full w-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Search className="size-4" aria-hidden="true" />
              </button>
            </Form>
          )}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {model.isSupabaseMode && <NotificationBell />}
            <PlatformAccountMenu experience="marketplace" />
          </div>
        </div>
      </header>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          overlayClassName="bg-black/45 backdrop-blur-[2px]"
          className="liquid-aside fixed inset-y-3 left-3 flex h-[calc(100%-1.5rem)] w-[min(20rem,calc(100vw-1.5rem))] flex-col gap-0 rounded-2xl border border-border/70 p-0 shadow-2xl lg:inset-y-0 lg:left-0 lg:h-full lg:w-[min(20rem,85vw)] lg:rounded-r-2xl lg:rounded-l-none lg:border-y-0 lg:border-l-0 lg:shadow-xl"
        >
          <SheetHeader className="border-b border-white/10 px-5 pb-5 pt-6 text-left">
            <Link
              data-sidebar-logo=""
              href="/"
              onClick={model.onClickSetMenuOpen2}
              className="flex items-center gap-3 pr-8"
            >
              <VimiLogo />
              <span className="h-9 w-px bg-border" aria-hidden="true" />
              <span className="min-w-0">
                <SheetTitle className="text-sm font-semibold !text-foreground">VireonSpes</SheetTitle>
                <SheetDescription className="mt-1 text-xs !text-foreground">Savdo maydoni</SheetDescription>
              </span>
            </Link>
          </SheetHeader>
          <nav aria-label="Savdo maydonining yon menyusi" className="flex-1 space-y-1 overflow-y-auto p-4">
            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-foreground">
              Asosiy menyu
            </p>
            {navigation.map((item) => (
              <NavigationLink key={item.to} item={item} drawer onClick={model.onClickSetMenuOpen2} />
            ))}
            <NavLink
              to="/cart"
              end
              onClick={model.onClickSetMenuOpen2}
              className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-foreground transition hover:bg-accent hover:text-foreground"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              Savat{totalItems > 0 ? ` · ${totalItems} ta mahsulot` : ''}
            </NavLink>
          </nav>
          <div className="border-t border-white/10 px-5 py-4">
            <p className="text-xs text-foreground">VireonSpes savdo maydoni</p>
          </div>
          <SidebarHighlight />
        </SheetContent>
      </Sheet>
      <main
        className={cn(
          'min-h-[calc(100vh-4rem)] w-full pb-[calc(5.5rem+max(env(safe-area-inset-bottom),12px))] lg:pb-0',
          !isHome && 'mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8',
        )}
      >
        {children}
      </main>
      <div ref={model.footerRef}><SiteFooter /></div>
      <nav
        ref={model.tabsRef}
        aria-label="Savdo maydonining pastki menyusi"
        className="marketplace-tabs fixed inset-x-0 bottom-[var(--cookie-height,0px)] z-40 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-2 lg:hidden"
      >
        <div className="liquid-bottom-nav mx-auto flex max-w-xl items-stretch justify-around rounded-full px-2 py-1.5 text-sidebar-foreground">
          <TabBar
            items={bottomNavigation}
            ariaLabel="Savdo maydonining mobil bo‘limlari"
            value={isHome ? '/' : undefined}
          />
        </div>
      </nav>
    </div>
  );
}
