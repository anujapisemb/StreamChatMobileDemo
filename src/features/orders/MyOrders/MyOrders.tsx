/**
 * MyOrders.tsx — View layer
 *
 * The user's orders with a status filter. All state and logic delegated to useMyOrdersViewModel().
 */
import React from 'react';
import { AppPageTemplate, PaginatedList, SegmentedControl } from '@/components';
import { createMyOrdersStyles } from './MyOrders.styles';
import { useMyOrdersViewModel } from './MyOrders.viewmodel';
import { OrderRow } from './OrderRow';

const styles = createMyOrdersStyles();

export function MyOrders(): React.ReactElement {
  const { orders, filter, setFilter, filterOptions, isLoading, error, refetch, emptyTitle, t } = useMyOrdersViewModel();

  return (
    <AppPageTemplate
      scrollable={false}
      title={t('orders.title')}
      contentStyle={styles.content}
    >
      <SegmentedControl
        options={filterOptions}
        value={filter}
        onChange={setFilter}
        style={styles.filter}
      />
      <PaginatedList
        data={orders}
        renderItem={({ item }) => <OrderRow order={item} />}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        isError={error !== null}
        onRetry={refetch}
        emptyProps={{ title: emptyTitle }}
        errorProps={{ message: error ?? undefined }}
      />
    </AppPageTemplate>
  );
}
