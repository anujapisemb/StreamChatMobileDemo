import { configureStore } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import exampleReducer, { clearError, fetchExampleData, resetState } from '@/redux/reducer/ExampleSlice';
import * as services from '@/services';

// The package's exports are read-only, so replace the one function the slice calls.
jest.mock('@/services', () => ({ ...jest.requireActual('@/services'), listExamples: jest.fn() }));
const listExamples = jest.mocked(services.listExamples);

const example = { id: '1', title: 'One' };
const makeStore = () => configureStore({ reducer: { example: exampleReducer } });

describe('ExampleSlice', () => {
  it('stores data on fulfilled fetch', async () => {
    listExamples.mockResolvedValue({ data: [example] } as never);
    const store = makeStore();

    await store.dispatch(fetchExampleData());

    expect(store.getState().example).toEqual({ data: [example], loading: false, error: null });
  });

  it('stores the ApiError message on rejected fetch', async () => {
    listExamples.mockRejectedValue(
      new AxiosError('fail', undefined, undefined, undefined, { status: 500, data: { message: 'boom' } } as never),
    );
    const store = makeStore();

    await store.dispatch(fetchExampleData());

    expect(store.getState().example).toEqual({ data: null, loading: false, error: 'boom' });
  });

  it('resetState and clearError reset fields', () => {
    const errored = { data: [example], loading: true, error: 'x' };
    expect(exampleReducer(errored, clearError()).error).toBeNull();
    expect(exampleReducer(errored, resetState())).toEqual({ data: null, loading: false, error: null });
  });
});
