import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export const liveTables = createSlice({
  name: 'liveTables',
  initialState: {} as Record<string, number>,
  reducers: {
    changed(state, { payload }: PayloadAction<string[]>) {
      for (const table of payload) state[table] = (state[table] || 0) + 1;
    },
  },
});
