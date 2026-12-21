import { Wordmark } from '@/components/wordmark';
import { AccountMenu } from '@/features/auth/components/account-menu';

interface BoardHeaderProps {
  readonly disabled?: boolean;
  readonly onNewTicket?: () => void;
  readonly onManageCategories?: () => void;
}

export function BoardHeader({ disabled, onNewTicket, onManageCategories }: BoardHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6">
      <h1>
        <Wordmark />
      </h1>
      <div className="flex gap-1 sm:gap-2">
        <button
          type="button"
          className="btn btn-ghost max-sm:px-2"
          onClick={onManageCategories}
          disabled={disabled}
        >
          Catégories
        </button>
        <button type="button" className="btn btn-primary" onClick={onNewTicket} disabled={disabled}>
          <span>
            Nouveau<span className="max-sm:sr-only"> ticket</span>
          </span>
        </button>
        <AccountMenu disabled={disabled} />
      </div>
    </header>
  );
}
