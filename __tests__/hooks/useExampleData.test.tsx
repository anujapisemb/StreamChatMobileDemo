import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { useExampleData } from '@/hooks/useExampleData';
import * as services from '@/services';
import { createTestStore } from '../utils/test-utils';

jest.mock('@/services', () => ({ ...jest.requireActual('@/services'), listExamples: jest.fn() }));
const listExamples = jest.mocked(services.listExamples);

describe('useExampleData', () => {
  it('loads on mount, reports errors, and recovers on refetch', async () => {
    const store = createTestStore();
    listExamples.mockRejectedValueOnce(new Error('offline'));

    const { result } = await renderHook(() => useExampleData(), {
      wrapper: ({ children }: { children: React.ReactNode }) => <Provider store={store}>{children}</Provider>,
    });
    await waitFor(() => expect(result.current.error).not.toBeNull());

    listExamples.mockResolvedValueOnce({ data: [{ id: '1', title: 'One' }] } as never);
    await act(async () => result.current.refetch());

    expect(result.current).toMatchObject({ data: [{ id: '1', title: 'One' }], loading: false, error: null });
  });
});
