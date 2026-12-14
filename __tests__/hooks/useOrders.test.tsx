import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { useOrders } from '@/hooks/useOrders';
import { mockListOrders } from '@/mocks/orders.mock';
import type { Order } from '@/models';
import { createTestStore } from '../utils/test-utils';

jest.mock('@/mocks/orders.mock');
const listOrders = jest.mocked(mockListOrders);

const order: Order = { number: '1', itemName: 'Pen', date: '2026-01-05', total: 2, status: 'delivered' };

describe('useOrders', () => {
  it('loads on mount, recovers on refetch, and clears the orders on unmount', async () => {
    const store = createTestStore();
    listOrders.mockRejectedValueOnce(new Error('offline'));

    const { result, unmount } = await renderHook(() => useOrders(), {
      wrapper: ({ children }: { children: React.ReactNode }) => <Provider store={store}>{children}</Provider>,
    });
    await waitFor(() => expect(result.current.error).not.toBeNull());

    listOrders.mockResolvedValueOnce([order]);
    await act(async () => result.current.refetch());
    expect(result.current).toMatchObject({ data: [order], loading: false, error: null });

    await unmount();
    expect(store.getState().orders.data).toBeNull();
  });
});
