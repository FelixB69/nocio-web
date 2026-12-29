import { SINGLE_SEAT } from '@/lib/symbol';
import type { Seat } from '../lib/seating-plan';

export const SEAT_COLORS: Record<Seat, string> = {
  COUPLE: 'fill-couple',
  ATTENDING: 'fill-primary',
  PENDING: 'fill-pending-seat',
  FREE: 'fill-free-on-success',
};

export function SeatIcon({ seat }: { readonly seat: Seat }) {
  return (
    <svg viewBox={SINGLE_SEAT.viewBox} className="size-5 shrink-0" aria-hidden>
      <path d={SINGLE_SEAT.path} className={SEAT_COLORS[seat]} />
    </svg>
  );
}
