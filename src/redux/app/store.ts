import { configureStore } from '@reduxjs/toolkit';
import exampleReducer from '../reducer/ExampleSlice';
import ordersReducer from '../reducer/OrdersSlice';

export const store = configureStore({
  reducer: {
    example: exampleReducer,
    orders: ordersReducer,
  },
});

// Infer the `ReduxStateType` and `AppDispatch` types from the store itself
export type ReduxStateType = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
