'use client';

import { useState } from 'react';
import { LoadError, StaleNotice } from '@/components/load-error';
import type { Guest, GuestGroup, GuestStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import { useGuestActions } from '../hooks/use-guest-actions';
import { useGuestGroups } from '../hooks/use-guest-groups';
import { focusNextIfLost } from '../lib/focus';
import { countByStatus, filterByStatus } from '../lib/guests';
import { GuestGroupDialog } from './guest-group-dialog';
import { GuestGroupRow } from './guest-group-row';
import { GuestTiles } from './guest-tiles';
import { GuestsLayout, GuestsSkeleton } from './guests-layout';

const FILTERS: Record<GuestStatus, { readonly active: string; readonly empty: string }> = {
  ATTENDING: {
    active: 'Seulement les personnes qui viennent.',
    empty: "Personne n'a encore dit oui.",
  },
  PENDING: {
    active: 'Seulement les personnes à relancer.',
    empty: 'Plus personne à relancer. Tout le monde a répondu.',
  },
  DECLINED: {
    active: 'Seulement les personnes absentes.',
    empty: "Aucun absent pour l'instant.",
  },
};

interface Editor {
  readonly open: boolean;
  readonly group?: GuestGroup;
}

export function GuestsView() {
  const { groups, isError, isFetching, refetch } = useGuestGroups();
  const actions = useGuestActions();
  const [editor, setEditor] = useState<Editor>({ open: false });
  const [filter, setFilter] = useState<GuestStatus | null>(null);
  const retry = { retrying: isFetching, onRetry: () => void refetch() };

  if (!groups) {
    if (!isError) return <GuestsSkeleton />;
    return (
      <GuestsLayout>
        <LoadError title="La liste n'a pas pu être chargée" {...retry}>
          Nocio ne répond pas. Vos invités ne sont pas perdus : réessayez dans un instant.
        </LoadError>
      </GuestsLayout>
    );
  }

  const counts = countByStatus(groups);
  const total = counts.ATTENDING + counts.PENDING + counts.DECLINED;
  const shown = filterByStatus(groups, filter);
  const add = () => setEditor({ open: true });

  const answer = (group: GuestGroup, guests: Guest[], status: GuestStatus) => {
    actions.answer({
      groupId: group.id,
      answers: guests.map(({ id }) => ({ guestId: id, status })),
    });
    focusNextIfLost(shown, group.id);
  };
  const remove = (group: GuestGroup) => {
    actions.remove(group);
    focusNextIfLost(shown, group.id);
  };

  return (
    <>
      <GuestsLayout
        title={total === 0 ? 'Invités' : `${total} ${total > 1 ? 'invités' : 'invité'}`}
        onAdd={add}
      >
        {isError && (
          <StaleNotice {...retry}>
            Nocio ne répond pas : cette liste n&apos;est peut-être plus à jour.
          </StaleNotice>
        )}
        {total === 0 ? (
          <div className="flex flex-col items-start gap-3 text-secondary">
            <p>Personne sur la liste pour l&apos;instant. Par qui voulez-vous commencer ?</p>
            <button type="button" className="btn btn-neutral" onClick={add}>
              Ajouter des invités
            </button>
          </div>
        ) : (
          <>
            <div>
              <GuestTiles counts={counts} active={filter} onChange={setFilter} />
              <div className={cn('flex items-center justify-between gap-3', filter && 'pt-4')}>
                <p role="status" className="text-sm text-secondary">
                  {filter && FILTERS[filter][shown.length > 0 ? 'active' : 'empty']}
                </p>
                {filter && (
                  <button
                    type="button"
                    className="btn shrink-0 btn-neutral btn-sm pointer-coarse:h-12"
                    onClick={() => setFilter(null)}
                  >
                    Tout afficher
                  </button>
                )}
              </div>
            </div>
            <ul aria-label="Invités" className="-mt-3 flex flex-col">
              {shown.map((group) => (
                <GuestGroupRow
                  key={group.id}
                  group={group}
                  filter={filter}
                  onEdit={(edited) => setEditor({ open: true, group: edited })}
                  onAnswer={answer}
                />
              ))}
            </ul>
          </>
        )}
      </GuestsLayout>

      <GuestGroupDialog
        {...editor}
        onClose={() => setEditor((current) => ({ ...current, open: false }))}
        onCreate={actions.create}
        onUpdate={actions.update}
        onDelete={remove}
      />
    </>
  );
}
