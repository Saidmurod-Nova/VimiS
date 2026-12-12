import { useCallback, useEffect, useId, useMemo, useRef, type SetStateAction } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import type { AppDispatch, State } from '../store';
import { drafts } from '../slices/drafts';

type Setters<T> = { [K in keyof T]: (next: SetStateAction<T[K]>) => void };

// Each mounted screen owns one Redux entry. Resolve functional updates before
// dispatch so actions contain only the resulting data, never updater functions.
export function useScreenFields<T extends Record<string, unknown>>(screen: string, defaults: T) {
  const id = screen + ':' + useId();
  const store = useStore<State>();
  const dispatch = useDispatch<AppDispatch>();
  const initial = useRef(defaults);
  const mounted = useRef(true);
  const changes = useSelector((state: State) => state.drafts[id]);
  const set = useCallback(
    (key: string, next: unknown) => {
      if (!mounted.current) return;
      const entry = store.getState().drafts[id];
      const previous = entry && Object.hasOwn(entry, key) ? entry[key] : initial.current[key];
      const value = typeof next === 'function' ? next(previous) : next;
      if (!Object.is(previous, value)) dispatch(drafts.actions.patch({ id, values: { [key]: value } }));
    },
    [dispatch, id, store],
  );
  const setters = useMemo(
    () =>
      Object.fromEntries(
        Object.keys(initial.current).map((key) => [key, (value: unknown) => set(key, value)]),
      ) as Setters<T>,
    [set],
  );
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (store.getState().drafts[id]) dispatch(drafts.actions.discard(id));
    };
  }, [dispatch, id, store]);
  return [{ ...initial.current, ...changes } as T, setters] as const;
}
