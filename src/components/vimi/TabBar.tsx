'use client';

import { TabBar as GlisseTabBar } from 'glisse';
import type { LucideIcon } from 'lucide-react';
import type { AnchorHTMLAttributes } from 'react';
import NavLink from '@/components/NavLink';
import { usePathname } from 'next/navigation';

type TabBarItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
};

function NavigationLink({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <NavLink
      {...props}
      to={href}
      end={false}
      className={props.className ?? ''}
      children={props.children}
    />
  );
}

export default function TabBar({
  items,
  ariaLabel,
  value,
}: {
  items: TabBarItem[];
  ariaLabel: string;
  value?: string;
}) {
  const pathname = usePathname();
  const activeItem = [...items]
    .sort((left, right) => right.to.length - left.to.length)
    .find(({ to }) => pathname === to || (to !== '/' && pathname.startsWith(`${to}/`)));

  return (
    <GlisseTabBar
      aria-label={ariaLabel}
      className="vimi-tab-bar"
      data-tab-count={items.length}
      items={items.map(({ to, label, icon: Icon, badge }) => ({
        value: to,
        href: to,
        label,
        icon: (
          <span className="relative">
            <Icon aria-hidden="true" />
            {!!badge && badge > 0 && (
              <span className="absolute -right-3 -top-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold leading-none text-primary-foreground">
                {badge > 9 ? '9+' : badge}
              </span>
            )}
          </span>
        ),
      }))}
      value={value ?? activeItem?.to ?? null}
      link={NavigationLink}
    />
  );
}
