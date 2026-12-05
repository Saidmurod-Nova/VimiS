import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';
import type { State } from './store';

export const liveTables = createSlice({
  name: 'liveTables',
  initialState: {} as Record<string, number>,
  reducers: {
    changed(state, { payload }: PayloadAction<string[]>) {
      for (const table of payload) state[table] = (state[table] || 0) + 1;
    },
  },
});

export function useTableRevision(...tables: string[]) {
  return useSelector((state: State) => tables.reduce((n, table) => n + (state.liveTables[table] || 0), state.liveTables['*'] || 0));
}
