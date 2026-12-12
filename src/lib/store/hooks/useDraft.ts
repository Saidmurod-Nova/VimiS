import { drafts } from '../slices/drafts';
import { useCallback, useEffect, useId, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { State } from '@/lib/store/store';

export function useDraft<T extends Record<string, unknown>>(defaults: T, resource = '') {
  const id = useId() + ':' + resource;
  const dispatch = useDispatch();
  const edits = useSelector((state: State) => state.drafts[id]);
  // Late async responses must not recreate an editor after navigation.
  const mountedId = useRef<string | null>(id);
  const update = useCallback(
    (values: Partial<T>) => {
      if (mountedId.current !== id) return;
      dispatch(drafts.actions.patch({ id, values }));
    },
    [dispatch, id],
  );
  useEffect(() => {
    mountedId.current = id;
    return () => {
      mountedId.current = null;
      dispatch(drafts.actions.discard(id));
    };
  }, [dispatch, id]);
  return [{ ...defaults, ...edits } as T, update] as const;
}

export function hasChanges(original: Record<string, unknown>, current: Record<string, unknown>) {
  return Object.keys(current).some(
    (key) => String(current[key] ?? '').trim() !== String(original[key] ?? '').trim(),
  );
}
