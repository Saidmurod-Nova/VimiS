'use client';

import {useAuth} from '@/lib/providers/AuthContext';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavLink({ to, end, children, className, ...props }) {
  const pathname = usePathname();
  const {user}=useAuth();
  if(to==='/' && user) to='/'+user.id;
  const isActive = pathname === to || (!end && pathname.startsWith(to + '/'));
  return (
    <Link href={to} aria-current={isActive ? 'page' : undefined}
      className={typeof className === 'function' ? className({ isActive }) : className} {...props}>
      {typeof children === 'function' ? children({ isActive }) : children}
    </Link>
  );
}
