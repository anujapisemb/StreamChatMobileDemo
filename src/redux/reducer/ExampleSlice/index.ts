/**
 * TEMPLATE: copy this folder, rename ExampleSlice → <Feature>Slice, adjust
 * ExampleDataType and Endpoints.Example for the new resource, then register
 * the new reducer in src/redux/app/store.ts.
 *
 * This is the pattern for feature/domain data fetched via the API — state
 * naturally shaped as { data, loading, error }. It is NOT for auth/theme/
 * language, which stay in the MMKV subscriber-pattern stores
 * (src/store/authStore.ts, useThemeColors) — don't duplicate those here.
 */
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ApiError } from '@/models';
import { ApiClient, Endpoints } from '@/services';

export interface ExampleDataType {
  id: string | number;
  // Add fields specific to your resource here.
}

interface ExampleState {
  data: ExampleDataType[] | null;
  loading: boolean;
  error: string | null;
}

const initialState: ExampleState = {
  data: null,
  loading: false,
  error: null,
};

export const fetchExampleData = createAsyncThunk<ExampleDataType[], void, { rejectValue: string }>(
  'example/fetchData',
  async (_, { rejectWithValue }) => {
    try {
      return await ApiClient.get<ExampleDataType[]>(Endpoints.Example);
    } catch (error) {
      return rejectWithValue((error as ApiError).message);
    }
  },
);

const exampleSlice = createSlice({
  name: 'example',
  initialState,
  reducers: {
    resetState: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExampleData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExampleData.fulfilled, (state, action: PayloadAction<ExampleDataType[]>) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchExampleData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'An unexpected error occurred';
      });
  },
});

export const { resetState, clearError } = exampleSlice.actions;

export default exampleSlice.reducer;
