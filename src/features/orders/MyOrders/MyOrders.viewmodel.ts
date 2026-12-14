/**
 * MyOrders.viewmodel.ts
 *
 * ViewModel layer for the My orders screen: loads the orders, filters them, and
 * formats each one for display.
 */
import { useMemo, useState } from 'react';
import type { SegmentedControlOption } from '@/components';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useOrders } from '@/hooks/useOrders';
import type { Order, OrderStatus } from '@/models';
import { formatDate, formatEuros } from '@/utils/format';

export type OrderFilter = 'all' | 'active' | 'delivered';

/** An order with every value ready to display. */
export interface OrderItem {
  id: string;
  number: string;
  itemName: string;
  date: string;
  total: string;
  status: string;
}

interface MyOrdersViewModel {
  orders: OrderItem[];
  filter: OrderFilter;
  setFilter: (filter: OrderFilter) => void;
  filterOptions: SegmentedControlOption<OrderFilter>[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  emptyTitle: string;
  t: ReturnType<typeof useAppTranslation>['t'];
}

/** Cancelled orders appear only under "All". */
const FILTER_STATUS: Record<Exclude<OrderFilter, 'all'>, OrderStatus> = {
  active: 'onTheWay',
  delivered: 'delivered',
};

const newestFirst = (a: Order, b: Order) => b.date.localeCompare(a.date);

export function useMyOrdersViewModel(): MyOrdersViewModel {
  const { t, language } = useAppTranslation();
  const { data, loading, error, refetch } = useOrders();
  const [filter, setFilter] = useState<OrderFilter>('all');

  const orders = useMemo(
    () =>
      (data ?? [])
        .filter((order) => filter === 'all' || order.status === FILTER_STATUS[filter])
        .sort(newestFirst)
        .map((order) => ({
          id: order.number,
          number: `#${order.number}`,
          itemName: order.itemName,
          date: formatDate(order.date, language),
          total: formatEuros(order.total, language),
          status: t(`orders.status.${order.status}`),
        })),
    [data, filter, language, t],
  );

  const filterOptions: SegmentedControlOption<OrderFilter>[] = [
    { label: t('orders.filter.all'), value: 'all' },
    { label: t('orders.filter.active'), value: 'active' },
    { label: t('orders.filter.delivered'), value: 'delivered' },
  ];

  return {
    orders,
    filter,
    setFilter,
    filterOptions,
    // No data and no error yet also counts as loading, so the empty state doesn't flash before the first request.
    isLoading: loading || (data === null && error === null),
    error,
    refetch,
    emptyTitle: t(data?.length ? `orders.empty.${filter}` : 'orders.empty.all'),
    t,
  };
}
