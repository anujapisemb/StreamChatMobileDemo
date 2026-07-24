/**
 * Typed Redux hooks. Kept alongside store.ts (not in src/hooks/) to avoid a
 * circular import back through the store, and so "everything Redux" stays
 * removable as one unit.
 */
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, ReduxStateType } from './app/store';

export const useTypedSelector: TypedUseSelectorHook<ReduxStateType> = useSelector;

export const useAppDispatch: () => AppDispatch = useDispatch;
