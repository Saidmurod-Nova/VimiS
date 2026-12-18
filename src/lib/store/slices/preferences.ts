export type Consent = 'all' | 'essential' | 'ask' | null;
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
type Theme = 'light' | 'dark';
type Design = 'current' | 'design';

export const preferences = createSlice({
  name: 'preferences',
  initialState: {
    consent: null as Consent,
    theme: null as Theme | null,
    design: null as Design | null,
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
    selectDesign(state, action: PayloadAction<Design>) {
      state.design = action.payload;
    },
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
    toggleDesign(state) {
      state.design = state.design === 'design' ? 'current' : 'design';
    },
  },
});
