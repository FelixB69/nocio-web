import type { GuestStatus } from '@/lib/api/types';

export const GUEST_STATUSES: GuestStatus[] = ['ATTENDING', 'PENDING', 'DECLINED'];

export const STATUS_COLORS: Record<GuestStatus, string> = {
  ATTENDING: 'bg-success',
  PENDING: 'bg-accent',
  DECLINED: 'bg-neutral',
};

const ANSWERS: Record<GuestStatus, readonly [one: string, several: string]> = {
  ATTENDING: ['Vient', 'Viennent'],
  PENDING: ['À relancer', 'À relancer'],
  DECLINED: ['Ne vient pas', 'Ne viennent pas'],
};

const TILES: Record<GuestStatus, readonly [one: string, several: string]> = {
  ATTENDING: ['vient', 'viennent'],
  PENDING: ['à relancer', 'à relancer'],
  DECLINED: ['absent', 'absents'],
};

export const answerLabel = (status: GuestStatus, people: number) =>
  ANSWERS[status][people > 1 ? 1 : 0];

export const tileLabel = (status: GuestStatus, people: number) => TILES[status][people > 1 ? 1 : 0];
