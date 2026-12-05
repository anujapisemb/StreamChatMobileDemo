import { configureStore } from '@reduxjs/toolkit';
import exampleReducer, { clearError, fetchExampleData, resetState } from '@/redux/reducer/ExampleSlice';
import { ApiClient } from '@/services';

const makeStore = () => configureStore({ reducer: { example: exampleReducer } });

describe('ExampleSlice', () => {
  afterEach(() => jest.restoreAllMocks());

  it('stores data on fulfilled fetch', async () => {
    jest.spyOn(ApiClient, 'get').mockResolvedValue([{ id: 1 }]);
    const store = makeStore();

    await store.dispatch(fetchExampleData());

    expect(store.getState().example).toEqual({ data: [{ id: 1 }], loading: false, error: null });
  });

  it('stores the ApiError message on rejected fetch', async () => {
    jest.spyOn(ApiClient, 'get').mockRejectedValue({ message: 'boom', status: 500 });
    const store = makeStore();

    await store.dispatch(fetchExampleData());

    expect(store.getState().example).toEqual({ data: null, loading: false, error: 'boom' });
  });

  it('resetState and clearError reset fields', () => {
    const errored = { data: [{ id: 1 }], loading: true, error: 'x' };
    expect(exampleReducer(errored, clearError()).error).toBeNull();
    expect(exampleReducer(errored, resetState())).toEqual({ data: null, loading: false, error: null });
  });
});
