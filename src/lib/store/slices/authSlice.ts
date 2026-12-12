import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AuthProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  confirmedPhone?: string;
  avatar: string;
  role: string;
  selected_location: Record<string, unknown> | null;
  data: Record<string, unknown>;
}
interface AuthState {
  user: AuthProfile | null;
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  isLoadingPublicSettings: boolean;
  authError: { type: string; message: string } | null;
  authChecked: boolean;
  appPublicSettings: Record<string, unknown> | null;
}
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoadingAuth: true,
  isLoadingPublicSettings: true,
  authError: null,
  authChecked: false,
  appPublicSettings: null,
};
export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionRestored(state, {payload}: PayloadAction<AuthProfile>) {
      if (state.user?.id !== payload.id) {
        state.user = payload;
        state.isLoadingAuth = true;
      }
      state.isAuthenticated = true;
      state.authChecked = true;
      state.authError = null;
    },
    update(state, action: PayloadAction<Partial<AuthState>>) {
      Object.assign(state, action.payload);
    },
  },
});
