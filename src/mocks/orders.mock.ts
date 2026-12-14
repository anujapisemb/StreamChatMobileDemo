/**
 * MOCK DATA: the signed-in user's orders. See "Mock data" in CLAUDE.md.
 * To remove: call the real API in OrdersSlice, then delete this file.
 */
import type { Order } from '@/models';
import { sleep } from '@/utils';

const RESPONSE_TIME_MS = 1000;

const ORDERS: Order[] = [
  { number: '1001', itemName: 'Desk lamp', date: '2026-12-02', total: 24.99, status: 'onTheWay' },
  { number: '1002', itemName: 'Notebook set', date: '2026-11-28', total: 12.5, status: 'delivered' },
  { number: '1003', itemName: 'Water bottle', date: '2026-11-20', total: 18, status: 'cancelled' },
];

export async function mockListOrders(): Promise<Order[]> {
  await sleep(RESPONSE_TIME_MS);
  return ORDERS;
}
