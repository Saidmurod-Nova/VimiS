import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Operation = 'login' | 'register' | 'resend' | `business-status:${string}`;

export const requests = createSlice({
  name: 'requests',
  initialState: {} as Partial<Record<Operation, true>>,
  reducers: {
    started(state, { payload }: PayloadAction<Operation>) {
      state[payload] = true;
    },
    finished(state, { payload }: PayloadAction<Operation>) {
      delete state[payload];
    },
  },
});
