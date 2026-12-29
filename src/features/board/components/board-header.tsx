import { AppHeader } from '@/components/app-header';

interface BoardHeaderProps {
  readonly disabled?: boolean;
  readonly onNewTicket?: () => void;
  readonly onManageCategories?: () => void;
}

export function BoardHeader({ disabled, onNewTicket, onManageCategories }: BoardHeaderProps) {
  return (
    <>
      <h1 className="sr-only">Tableau</h1>
      <AppHeader disabled={disabled}>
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
            Nouveau<span className="max-sm:sr-only md:max-lg:sr-only"> ticket</span>
          </span>
        </button>
      </AppHeader>
    </>
  );
}
