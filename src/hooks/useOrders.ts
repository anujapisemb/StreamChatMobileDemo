/**
 * Loads the user's orders on mount, and clears them on unmount (signing out unmounts the tabs),
 * so the next user never sees them.
 */
import { useCallback, useEffect } from 'react';
import type { Order } from '@/models';
import { useAppDispatch, useTypedSelector } from '@/redux/hooks';
import { fetchOrders, resetState } from '@/redux/reducer/OrdersSlice';

interface Orders {
  data: Order[] | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useOrders(): Orders {
  const dispatch = useAppDispatch();
  const { data, loading, error } = useTypedSelector((state) => state.orders);

  const refetch = useCallback(() => {
    void dispatch(fetchOrders());
  }, [dispatch]);

  useEffect(() => {
    refetch();
    return () => {
      dispatch(resetState());
    };
  }, [dispatch, refetch]);

  return { data, loading, error, refetch };
}
