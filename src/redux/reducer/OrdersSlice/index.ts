/**
 * The signed-in user's orders. Still on mock data: replace `mockListOrders` with the real API call.
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { mockListOrders } from '@/mocks/orders.mock';
import type { Order } from '@/models';
import { toApiError } from '@/services';

interface OrdersState {
  data: Order[] | null;
  loading: boolean;
  error: string | null;
  /** The latest request. Responses to any other are ignored, so none can arrive after a sign-out. */
  requestId: string | null;
}

const initialState: OrdersState = {
  data: null,
  loading: false,
  error: null,
  requestId: null,
};

export const fetchOrders = createAsyncThunk<Order[], void, { rejectValue: string }>(
  'orders/fetchOrders',
  async (_, { rejectWithValue }) => {
    try {
      return await mockListOrders();
    } catch (error) {
      return rejectWithValue(toApiError(error).message);
    }
  },
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    resetState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload ?? toApiError(action.error).message;
      });
  },
});

export const { resetState } = ordersSlice.actions;

export default ordersSlice.reducer;
