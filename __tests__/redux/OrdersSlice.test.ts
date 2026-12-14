import { mockListOrders } from '@/mocks/orders.mock';
import type { Order } from '@/models';
import { fetchOrders, resetState } from '@/redux/reducer/OrdersSlice';
import { createTestStore } from '../utils/test-utils';

jest.mock('@/mocks/orders.mock');
const listOrders = jest.mocked(mockListOrders);

const order: Order = { number: '1', itemName: 'Pen', date: '2026-01-05', total: 2, status: 'delivered' };

describe('OrdersSlice', () => {
  it('stores data on fulfilled fetch', async () => {
    listOrders.mockResolvedValue([order]);
    const store = createTestStore();

    await store.dispatch(fetchOrders());

    expect(store.getState().orders).toMatchObject({ data: [order], loading: false, error: null });
  });

  it('stores an error message on rejected fetch', async () => {
    listOrders.mockRejectedValue(new Error('offline'));
    const store = createTestStore();

    await store.dispatch(fetchOrders());

    expect(store.getState().orders).toMatchObject({ data: null, loading: false, error: expect.any(String) });
  });

  it('ignores a response that arrives after a reset', async () => {
    listOrders.mockResolvedValue([order]);
    const store = createTestStore();

    const pending = store.dispatch(fetchOrders());
    store.dispatch(resetState());
    await pending;

    expect(store.getState().orders).toEqual({ data: null, loading: false, error: null, requestId: null });
  });
});
