import { useReducer, type SetStateAction } from 'react';

// Credentials and external handles must never enter Redux actions or DevTools.
export function usePrivateField<T>(initial: T) {
  return useReducer(
    (current: T, action: SetStateAction<T>) =>
      typeof action === 'function' ? (action as (previous: T) => T)(current) : action,
    initial,
  );
}
