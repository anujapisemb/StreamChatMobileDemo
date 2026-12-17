/**
 * Shared render helper — wraps the UI in the same providers the root layout uses
 * (Redux + Toast) so screens/components that call useToast() or Redux hooks just work.
 *
 *   import { renderWithProviders, screen } from '../utils/test-utils';
 *   await renderWithProviders(<Login />);
 */
import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { render, type RenderOptions } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { ToastProvider } from '@/providers/ToastProvider';
import exampleReducer from '@/redux/reducer/ExampleSlice';
import ordersReducer from '@/redux/reducer/OrdersSlice';

/** Fresh store per test — never share state between tests. Mirror src/redux/app/store.ts reducers. */
export const createTestStore = () => configureStore({ reducer: { example: exampleReducer, orders: ordersReducer } });

export function renderWithProviders(
  ui: React.ReactElement,
  { store = createTestStore(), ...options }: RenderOptions & { store?: ReturnType<typeof createTestStore> } = {},
) {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>
      <ToastProvider>{children}</ToastProvider>
    </Provider>
  );
  return render(ui, { wrapper: Wrapper, ...options });
}

export * from '@testing-library/react-native';
