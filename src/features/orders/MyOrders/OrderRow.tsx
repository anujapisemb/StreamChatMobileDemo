import React from 'react';
import { View } from 'react-native';
import { Card, ThemedText } from '@/components';
import { createMyOrdersStyles } from './MyOrders.styles';
import type { OrderItem } from './MyOrders.viewmodel';

const styles = createMyOrdersStyles();

export function OrderRow({ order }: { order: OrderItem }): React.ReactElement {
  return (
    <Card padding="md">
      <View style={styles.row}>
        <View style={styles.details}>
          <ThemedText
            variant="caption"
            muted
          >
            {order.number}
          </ThemedText>
          <ThemedText variant="label">{order.itemName}</ThemedText>
          <ThemedText
            variant="caption"
            muted
          >
            {order.date}
          </ThemedText>
        </View>
        <View style={styles.summary}>
          <ThemedText
            variant="label"
            style={styles.summaryText}
          >
            {order.total}
          </ThemedText>
          <ThemedText
            variant="caption"
            style={styles.summaryText}
          >
            {order.status}
          </ThemedText>
        </View>
      </View>
    </Card>
  );
}
