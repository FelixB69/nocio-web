import type { ReactNode } from 'react';
import { AppHeader } from '@/components/app-header';
import { TABLES_HEADING_ID } from '../lib/focus';
import type { Seat } from '../lib/seating-plan';
import { TableSymbol } from './table-symbol';

interface TablesLayoutProps {
  readonly summary?: string;
  readonly panel?: ReactNode;
  readonly onAdd?: () => void;
  readonly children: ReactNode;
}

export function TablesLayout({ summary, panel, onAdd, children }: TablesLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader disabled={!onAdd}>
        <button
          type="button"
          className="btn btn-primary max-sm:px-3"
          onClick={onAdd}
          disabled={!onAdd}
        >
          <span>
            Ajouter<span className="max-sm:sr-only"> une table</span>
          </span>
        </button>
      </AppHeader>
      <main className="flex flex-1 flex-col bg-success pb-(--navigation-height) lg:flex-row">
        <section className="flex flex-1 flex-col gap-6 px-6 pt-8 pb-8">
          <header className="flex flex-col gap-2">
            <h1 id={TABLES_HEADING_ID} tabIndex={-1} className="text-4xl font-bold outline-none">
              Plan de table
            </h1>
            <p role="status" className="empty:hidden">
              {summary}
            </p>
          </header>
          {children}
        </section>
        {panel}
      </main>
    </div>
  );
}

export function TablesSkeleton() {
  return (
    <TablesLayout>
      <div role="status">
        <span className="sr-only">Chargement des tables…</span>
        <TableGrid>
          {[10, 10, 8].map((seatCount, index) => (
            <li key={index} className="flex w-full max-w-44 p-2.5 first:col-span-full">
              <TableSymbol seats={Array<Seat>(seatCount).fill('FREE')} />
            </li>
          ))}
        </TableGrid>
      </div>
    </TablesLayout>
  );
}

export function TableGrid({ children }: { readonly children: ReactNode }) {
  return (
    <ul
      aria-label="Tables"
      className="mx-auto grid w-full max-w-4xl grid-cols-2 justify-items-center gap-x-2 gap-y-3 sm:grid-cols-3 xl:grid-cols-4"
    >
      {children}
    </ul>
  );
}
