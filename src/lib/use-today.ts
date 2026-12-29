import { useSyncExternalStore } from 'react';
import { toDay } from './days';

const today = () => toDay(new Date());

function subscribe(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

export const useToday = () => useSyncExternalStore(subscribe, today, today);
