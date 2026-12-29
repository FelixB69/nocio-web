import type { ReactNode } from 'react';
import { AccountMenu } from '@/features/auth/components/account-menu';
import { Logo } from './logo';
import { Navigation } from './navigation';

interface AppHeaderProps {
  readonly disabled?: boolean;
  readonly children?: ReactNode;
}

export function AppHeader({ disabled, children }: AppHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-1 gap-y-2 bg-base-100 py-3 pr-2 pl-4 min-[375px]:pl-6 sm:pr-6 md:gap-x-3 lg:gap-x-6">
      <Logo className="w-22 shrink-0 sm:w-28" />
      <Navigation />
      <div className="ml-auto flex sm:gap-2">
        {children}
        <AccountMenu disabled={disabled} />
      </div>
    </header>
  );
}
