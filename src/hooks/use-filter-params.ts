import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIES, getArea } from '@/lib/constants';
import type { PostFilter, PostKind, PostSort } from '@/types';

type ParamKey = 'area' | 'category' | 'kind' | 'q' | 'sort';

/** 絞り込み条件を URL に持たせて、共有や「戻る」で復元できるようにする */
export function useFilterParams() {
  const [params, setParams] = useSearchParams();

  const filter = useMemo<PostFilter>(() => {
    const kind = params.get('kind');
    return {
      area_id: getArea(params.get('area') ?? '')?.id,
      category: CATEGORIES.find((c) => c.id === params.get('category'))?.id,
      kind: kind === 'want' || kind === 'survey' ? (kind as PostKind) : undefined,
      query: params.get('q') || undefined,
      sort: (params.get('sort') === 'new' ? 'new' : 'popular') as PostSort,
    };
  }, [params]);

  const setParam = useCallback(
    (key: ParamKey, value: string | undefined) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );

  const reset = useCallback(() => setParams({}, { replace: true }), [setParams]);
  return { filter, setParam, reset };
}
