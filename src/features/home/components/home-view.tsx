'use client';

import { LoadError, StaleNotice } from '@/components/load-error';
import { useBoard } from '@/features/board/hooks/use-board';
import { useTicketActions } from '@/features/board/hooks/use-ticket-actions';
import { useGuestGroups } from '@/features/guests/hooks/use-guest-groups';
import { WeddingBanner } from '@/features/wedding/components/wedding-banner';
import type { Ticket } from '@/lib/api/types';
import { useToday } from '@/lib/use-today';
import { focusNextWeekTicket } from '../lib/focus';
import { hasDueDates, ticketsOfTheWeek } from '../lib/week';
import { HomeLayout, WeekSkeleton } from './home-layout';
import { WeekList } from './week-list';

export function HomeView() {
  const { board, serverBoard, isError, isFetching, refetch } = useBoard();
  const { groups, isError: guestsFailed } = useGuestGroups();
  const { complete } = useTicketActions();
  const today = useToday();
  const retry = { retrying: isFetching, onRetry: () => void refetch() };
  const guestsLoading = !groups && !guestsFailed;

  if (!board || !serverBoard || guestsLoading) {
    return (
      <HomeLayout banner={<WeddingBanner />}>
        {isError && !board ? (
          <LoadError title="Vos tâches n'ont pas pu être chargées" {...retry}>
            Nocio ne répond pas. Vos tickets ne sont pas perdus : réessayez dans un instant.
          </LoadError>
        ) : (
          <WeekSkeleton />
        )}
      </HomeLayout>
    );
  }

  const tickets = ticketsOfTheWeek(board, today);
  const completeTicket = (ticket: Ticket) => {
    complete(serverBoard, ticket);
    focusNextWeekTicket(tickets, ticket.id);
  };

  return (
    <HomeLayout banner={<WeddingBanner />}>
      {isError && (
        <StaleNotice {...retry}>
          Nocio ne répond pas : cette liste n&apos;est peut-être plus à jour.
        </StaleNotice>
      )}
      <WeekList
        tickets={tickets}
        guestGroups={groups ?? []}
        usesDueDates={hasDueDates(board)}
        onComplete={completeTicket}
      />
    </HomeLayout>
  );
}
