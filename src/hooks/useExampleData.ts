/**
 * TEMPLATE: wraps a Redux slice for ViewModels. Copy it together with ExampleSlice.
 * Loads on first use and returns the same shape for every API resource.
 */
import { useCallback, useEffect } from 'react';
import { useAppDispatch, useTypedSelector } from '@/redux/hooks';
import { fetchExampleData } from '@/redux/reducer/ExampleSlice';
import type { Example } from '@/services';

interface ExampleData {
  data: Example[] | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useExampleData(): ExampleData {
  const dispatch = useAppDispatch();
  const { data, loading, error } = useTypedSelector((state) => state.example);

  const refetch = useCallback(() => {
    void dispatch(fetchExampleData());
  }, [dispatch]);

  useEffect(refetch, [refetch]);

  return { data, loading, error, refetch };
}
