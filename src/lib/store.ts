import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { accountApi } from './accountApi';
import { marketplaceApi } from './useMarketplace';
import { authSlice } from './authSlice';
import { liveTables } from './liveTables';

type Theme = 'light' | 'dark';

export const preferences = createSlice({
  name: 'preferences',
  initialState: { theme: 'dark' as Theme | null, branchId: 'all', location: null as Record<string, unknown> | null },
  reducers: {
    selectBranch(state, action: PayloadAction<string>) { state.branchId = action.payload; },
    selectLocation(state, action: PayloadAction<Record<string, unknown> | null>) { state.location = action.payload; },
    selectTheme(state, action: PayloadAction<Theme>) { state.theme = action.payload; },
    toggleTheme(state) { state.theme = state.theme === 'dark' ? 'light' : 'dark'; },
  },
});
export const makeStore = () => configureStore({
  reducer: { liveTables: liveTables.reducer, [accountApi.reducerPath]: accountApi.reducer, auth: authSlice.reducer, preferences: preferences.reducer, [marketplaceApi.reducerPath]: marketplaceApi.reducer },
  middleware: defaults => defaults().concat(marketplaceApi.middleware, accountApi.middleware),
});
export type AppDispatch = ReturnType<typeof makeStore>['dispatch'];
export type State = ReturnType<ReturnType<typeof makeStore>['getState']>;
