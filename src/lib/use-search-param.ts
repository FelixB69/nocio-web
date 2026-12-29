import { useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export function useSearchParam(name: string) {
  const value = useSearchParams().get(name);

  const setValue = useCallback(
    (next: string | null) => {
      const params = new URLSearchParams(window.location.search);
      if (next === null) params.delete(name);
      else params.set(name, next);
      const query = params.toString();
      window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
    },
    [name],
  );

  return [value, setValue] as const;
}
