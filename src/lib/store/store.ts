import { requests } from './slices/requests';
import { drafts } from '@/lib/store/slices/drafts';
import { configureStore } from '@reduxjs/toolkit';
import { accountApi } from '@/lib/api/accountApi';
import { marketplaceApi } from '@/lib/api/marketplaceApi';
import { authSlice } from '@/lib/store/slices/authSlice';
import { liveTables } from '@/lib/store/slices/liveTables';

import { preferences } from './slices/preferences';
export const makeStore = () =>
  configureStore({
    reducer: {
      requests: requests.reducer,
      drafts: drafts.reducer,
      liveTables: liveTables.reducer,
      [accountApi.reducerPath]: accountApi.reducer,
      auth: authSlice.reducer,
      preferences: preferences.reducer,
      [marketplaceApi.reducerPath]: marketplaceApi.reducer,
    },
    middleware: (defaults) => defaults().concat(marketplaceApi.middleware, accountApi.middleware),
  });
export type AppDispatch = ReturnType<typeof makeStore>['dispatch'];
export type State = ReturnType<ReturnType<typeof makeStore>['getState']>;
