'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BoardIcon, GuestsIcon, HomeIcon } from './navigation-icons';

const LINKS = [
  { href: '/', label: 'Accueil', Icon: HomeIcon },
  { href: '/tableau', label: 'Tableau', Icon: BoardIcon },
  { href: '/invites', label: 'Invités', Icon: GuestsIcon },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="flex max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-30 max-md:border-t max-md:bg-base-100 max-md:px-3 max-md:py-2 md:gap-1"
    >
      {LINKS.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? 'page' : undefined}
          className="flex min-h-13 flex-1 flex-col items-center justify-center gap-1 rounded-box text-xs font-[500] text-inactive transition-colors hover:text-primary aria-[current=page]:font-bold aria-[current=page]:text-primary md:min-h-12 md:rounded-full md:px-4 md:text-base md:aria-[current=page]:bg-neutral"
        >
          <Icon className="size-6.5 md:hidden" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
