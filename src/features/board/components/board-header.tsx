import { Logo } from '@/components/logo';
import { AccountMenu } from '@/features/auth/components/account-menu';

interface BoardHeaderProps {
  readonly disabled?: boolean;
  readonly onNewTicket?: () => void;
  readonly onManageCategories?: () => void;
}

export function BoardHeader({ disabled, onNewTicket, onManageCategories }: BoardHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-1 gap-y-2 bg-base-100 py-3 pr-2 pl-4 min-[375px]:pl-6 sm:pr-6">
      <h1 className="shrink-0">
        <Logo className="w-22 sm:w-28" />
      </h1>
      <div className="ml-auto flex sm:gap-2">
        <button
          type="button"
          className="btn btn-ghost max-sm:px-2"
          onClick={onManageCategories}
          disabled={disabled}
        >
          Catégories
        </button>
        <button
          type="button"
          className="btn btn-primary max-sm:px-3"
          onClick={onNewTicket}
          disabled={disabled}
        >
          <span>
            Nouveau<span className="max-sm:sr-only"> ticket</span>
          </span>
        </button>
        <AccountMenu disabled={disabled} />
      </div>
    </header>
  );
}
