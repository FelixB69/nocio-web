'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BoardIcon, BudgetIcon, GuestsIcon, HomeIcon, TablesIcon } from './navigation-icons';

const LINKS = [
  { href: '/', label: 'Accueil', Icon: HomeIcon },
  { href: '/tableau', label: 'Tableau', Icon: BoardIcon },
  { href: '/invites', label: 'Invités', Icon: GuestsIcon },
  { href: '/tables', label: 'Tables', Icon: TablesIcon },
  { href: '/budget', label: 'Budget', Icon: BudgetIcon },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="flex max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-30 max-lg:border-t max-lg:bg-base-100 max-lg:px-3 max-lg:py-2 lg:gap-1"
    >
      {LINKS.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined}
          className="flex min-h-13 flex-1 flex-col items-center justify-center gap-1 rounded-box text-xs font-[500] text-inactive transition-colors hover:text-primary aria-[current=page]:font-bold aria-[current=page]:text-primary lg:min-h-12 lg:rounded-full lg:px-4 lg:text-base lg:aria-[current=page]:bg-neutral"
        >
          <Icon className="size-6.5 lg:hidden" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
