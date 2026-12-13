import { useNavigationLinkModel, useCourierLayoutModel } from '@/features/components/courier/CourierLayout.model';
import SidebarHighlight from '@/components/vimi/SidebarHighlight';
import Link from 'next/link';
import NavLink from '@/components/NavLink';
import { ArrowLeft, CheckCheck, Home, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { DemoNotice } from '@/components/courier/CourierUI';

const navigation = [
  { to: '/courier', label: 'Bosh menyu', icon: Home, end: true },
  { to: '/courier/completed', label: 'Arxiv buyurtmalar', icon: CheckCheck },
];

function NavigationLink(inputProps: Parameters<typeof useNavigationLinkModel>[0]) {
  const model = useNavigationLinkModel(inputProps);
  const { item, compact, Icon } = model;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      title={compact ? item.label : undefined}
      className={cn('flex items-center px-3', compact && 'lg:w-11 lg:justify-center lg:px-0')}
    >
      <Icon className="shrink-0" aria-hidden="true" />
      <span className={cn('min-w-0 flex-1 truncate', compact && 'lg:hidden')}>{item.label}</span>
    </NavLink>
  );
}

export default function CourierLayout(inputProps: Parameters<typeof useCourierLayoutModel>[0]) {
  const model = useCourierLayoutModel(inputProps);
  const { children, isSupabaseBacked, sidebarOpen, shouldReduceMotion, isCompleted, isHome, title } = model;
  return (
    <div className="courier-mode min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          'liquid-aside fixed inset-y-3 left-3 z-30 hidden flex-col border border-sidebar-border text-sidebar-foreground shadow-2xl shadow-black/20 transition-[width] duration-200 lg:flex',
          sidebarOpen ? 'w-[252px] px-3' : 'w-[76px] px-2',
        )}
      >
        <div className="flex h-[76px] items-center gap-3 border-b border-sidebar-border px-6">
          <Link data-sidebar-logo="" href="/">
            <img src="/vimis-logo.svg" alt="VimiS" className="h-7 w-auto" />
          </Link>
          {sidebarOpen && (
            <>
              <span className="h-6 w-px bg-border" />
              <span className="text-sm font-semibold">Kuryerlik</span>
            </>
          )}
        </div>
        <nav aria-label="Kuryer navigatsiyasi" className="flex-1 space-y-1 px-3 pt-5">
          {navigation.map((item) => (
            <NavigationLink key={item.to} item={item} compact={!sidebarOpen} />
          ))}
        </nav>

        <div className="space-y-3 border-t border-border p-4">
          <Link
            href="/"
            title={!sidebarOpen ? 'Oddiy rejimga qaytish' : undefined}
            className={cn(
              'flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground',
              !sidebarOpen && 'px-0',
            )}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            {sidebarOpen && <span>Oddiy rejimga qaytish</span>}
          </Link>
          <p className="text-center text-[10px] text-muted-foreground">
            VimiS Kuryer · {isSupabaseBacked ? 'Supabase' : 'Demo'}
          </p>
        </div>
        <SidebarHighlight />
      </aside>

      <div
        className={cn(
          'min-h-screen transition-[padding] duration-200',
          sidebarOpen ? 'lg:pl-[276px]' : 'lg:pl-[100px]',
        )}
      >
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={model.onClickSetSidebarOpen}
                aria-label={sidebarOpen ? 'Yon panelni yopish' : 'Yon panelni ochish'}
                className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition hover:bg-secondary lg:inline-flex"
              >
                {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
              </button>
              <div className="lg:hidden">
                <Link href="/">
                  <img src="/vimis-logo.svg" alt="VimiS" className="h-6 w-auto" />
                </Link>
              </div>
              <span className="hidden text-sm font-medium text-muted-foreground sm:inline lg:hidden">/</span>
              <p className="truncate text-sm font-semibold sm:text-base">{title}</p>
              <span className="hidden rounded-md bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary sm:inline-flex">
                {isSupabaseBacked ? 'SUPABASE' : 'DEMO'}
              </span>
            </div>
            <Link
              href="/"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Oddiy rejimga qaytish</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 pb-28 pt-5 sm:px-7 sm:pt-7 lg:pb-10">
          <div className="mb-5">
            <DemoNotice />
          </div>
          {children}
        </main>
      </div>

      <nav
        aria-label="Kuryerning mobil menyusi"
        className="fixed inset-x-0 bottom-[var(--cookie-height,0px)] z-40 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-2 lg:hidden"
      >
        <div className="liquid-bottom-nav mx-auto flex max-w-xl items-stretch justify-around rounded-full px-2 py-1.5 text-sidebar-foreground">
          {navigation.map((item) => {
            const Icon = item.icon;
            const selected = item.end ? isHome : isCompleted;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={`relative isolate flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full px-2 text-[10px] font-medium transition ${selected ? 'text-primary-foreground' : 'text-muted-foreground'}`}
              >
                {selected && (
                  <motion.span
                    layoutId="courier-mobile-active-tab"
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
                <Icon className="relative z-10 h-[19px] w-[19px]" aria-hidden="true" />
                <span className="relative z-10 max-w-full truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
