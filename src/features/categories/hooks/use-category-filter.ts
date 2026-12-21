import { useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

const PARAM = 'categorie';

/** The filter lives in the URL: it survives a reload and can be shared. */
export function useCategoryFilter() {
  const categoryId = useSearchParams().get(PARAM);

  const setCategoryId = useCallback((id: string | null) => {
    const params = new URLSearchParams(window.location.search);
    if (id === null) params.delete(PARAM);
    else params.set(PARAM, id);
    const query = params.toString();
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
  }, []);

  return [categoryId, setCategoryId] as const;
}
