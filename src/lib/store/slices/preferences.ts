export type Consent = 'all' | 'essential' | 'ask' | null;
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
type Theme = 'light' | 'dark';

export const preferences = createSlice({
  name: 'preferences',
  initialState: {
    consent: null as Consent,
    theme: null as Theme | null,
    branchId: 'all',
    location: null as Record<string, unknown> | null,
  },
  reducers: {
    setConsent(state, action: PayloadAction<Consent>) {
      state.consent = action.payload;
    },
    selectBranch(state, action: PayloadAction<string>) {
      state.branchId = action.payload;
    },
    selectLocation(state, action: PayloadAction<Record<string, unknown> | null>) {
      state.location = action.payload;
    },
    selectTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload;
    },
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
});
