import { Plus, Tags } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Wordmark } from '@/components/wordmark';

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
      <div className="flex gap-2">
        <Button variant="outline" onClick={onManageCategories} disabled={disabled}>
          <Tags aria-hidden />
          Catégories
        </Button>
        <Button onClick={onNewTicket} disabled={disabled}>
          <Plus aria-hidden />
          Nouveau ticket
        </Button>
      </div>
    </header>
  );
}
