/**
 * TEMPLATE: copy this folder, rename ExampleSlice → <Feature>Slice, replace
 * `listExamples` and `Example` with your resource's generated function and type,
 * then register the new reducer in src/redux/app/store.ts and in createTestStore.
 * For an endpoint the published client does not cover, call `ApiClient` instead.
 *
 * This is the pattern for feature/domain data fetched via the API — state
 * naturally shaped as { data, loading, error }. It is NOT for auth/theme/
 * language, which stay in the MMKV subscriber-pattern stores
 * (src/store/authStore.ts, useThemeColors) — don't duplicate those here.
 */
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { type Example, listExamples, toApiError } from '@/services';

interface ExampleState {
  data: Example[] | null;
  loading: boolean;
  error: string | null;
}

const initialState: ExampleState = {
  data: null,
  loading: false,
  error: null,
};

export const fetchExampleData = createAsyncThunk<Example[], void, { rejectValue: string }>(
  'example/fetchData',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await listExamples({ throwOnError: true });
      return data;
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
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
      .addCase(fetchExampleData.fulfilled, (state, action: PayloadAction<Example[]>) => {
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
