import { useSelector } from 'react-redux';
import type { State } from '@/lib/store/store';

export function useTableRevision(...tables: string[]) {
  return useSelector((state: State) =>
    tables.reduce((n, table) => n + (state.liveTables[table] || 0), state.liveTables['*'] || 0),
  );
}
