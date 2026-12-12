import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

// One entry per mounted editor. Keep passwords, files and DOM objects outside Redux.
export const drafts = createSlice({
  name: 'drafts',
  initialState: {} as Record<string, Record<string, unknown>>,
  reducers: {
    patch(state, { payload: { id, values } }: PayloadAction<{ id: string; values: Record<string, unknown> }>) {
      const entry = (state[id] ??= {});
      Object.assign(entry, values);
    },
    discard(state, { payload }: PayloadAction<string>) {
      delete state[payload];
    },
  },
});
