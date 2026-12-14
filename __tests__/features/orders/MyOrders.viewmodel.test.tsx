import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { useMyOrdersViewModel } from '@/features/orders/MyOrders/MyOrders.viewmodel';
import i18n from '@/i18n';
import { mockListOrders } from '@/mocks/orders.mock';
import type { Order } from '@/models';
import { createTestStore } from '../../utils/test-utils';

jest.mock('@/mocks/orders.mock');
const listOrders = jest.mocked(mockListOrders);

const delivered: Order = { number: '1', itemName: 'Pen', date: '2026-01-05', total: 2, status: 'delivered' };
const cancelled: Order = { number: '2', itemName: 'Mug', date: '2026-01-07', total: 8, status: 'cancelled' };
const onTheWay: Order = { number: '3', itemName: 'Bag', date: '2026-01-09', total: 30.5, status: 'onTheWay' };

const renderViewModel = async () => {
  const store = createTestStore();
  const view = await renderHook(() => useMyOrdersViewModel(), {
    wrapper: ({ children }: { children: React.ReactNode }) => <Provider store={store}>{children}</Provider>,
  });
  await waitFor(() => expect(view.result.current.isLoading).toBe(false));
  return view;
};

describe('useMyOrdersViewModel', () => {
  afterEach(async () => {
    await act(async () => {
      await i18n.changeLanguage('en');
    });
  });

  it('shows every order, newest first, ready to display', async () => {
    listOrders.mockResolvedValue([delivered, onTheWay, cancelled]);
    const { result } = await renderViewModel();

    expect(result.current.orders.map((order) => order.id)).toEqual(['3', '2', '1']);
    expect(result.current.orders[0]).toEqual({
      id: '3',
      number: '#3',
      itemName: 'Bag',
      date: '9 January 2026',
      total: '€30.50',
      status: result.current.t('orders.status.onTheWay'),
    });
  });

  it('filters by status and shows cancelled orders only under All', async () => {
    listOrders.mockResolvedValue([delivered, onTheWay, cancelled]);
    const { result } = await renderViewModel();

    await act(async () => result.current.setFilter('active'));
    expect(result.current.orders.map((order) => order.id)).toEqual(['3']);

    await act(async () => result.current.setFilter('delivered'));
    expect(result.current.orders.map((order) => order.id)).toEqual(['1']);
  });

  it('names the filter in the empty text only when there are other orders', async () => {
    listOrders.mockResolvedValue([cancelled]);
    const { result } = await renderViewModel();
    await act(async () => result.current.setFilter('active'));
    expect(result.current.emptyTitle).toBe(result.current.t('orders.empty.active'));

    listOrders.mockResolvedValue([]);
    await act(async () => result.current.refetch());
    expect(result.current.emptyTitle).toBe(result.current.t('orders.empty.all'));
  });

  it('reports a failed load and recovers on retry', async () => {
    listOrders.mockRejectedValueOnce(new Error('offline'));
    const { result } = await renderViewModel();
    expect(result.current.error).toBe(result.current.t('network.generic.error'));

    listOrders.mockResolvedValueOnce([delivered]);
    await act(async () => result.current.refetch());
    expect(result.current.error).toBeNull();
    expect(result.current.orders).toHaveLength(1);
  });

  it('updates dates and amounts when the language changes', async () => {
    listOrders.mockResolvedValue([onTheWay]);
    const { result } = await renderViewModel();

    await act(async () => {
      await i18n.changeLanguage('de');
    });

    expect(result.current.orders[0]).toMatchObject({ date: '9. Januar 2026', status: 'Unterwegs' });
  });
});
