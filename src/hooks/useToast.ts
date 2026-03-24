/**
 * useToast
 *
 * Returns { show, hide } for triggering toast notifications.
 * Must be used inside a <ToastProvider>.
 *
 * @example
 *   const { show } = useToast();
 *
 *   // Success
 *   show({ message: 'Profile saved.', variant: 'success' });
 *
 *   // Error with title
 *   show({ title: 'Upload failed', message: 'File too large.', variant: 'error' });
 *
 *   // Warning with custom duration
 *   show({ message: 'Session expiring soon.', variant: 'warning', duration: 6000 });
 */
import { useContext } from 'react';

import {
  ToastContext,
  type ToastContextValue,
} from '@/providers/ToastProvider';

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error(
      'useToast must be called inside a <ToastProvider>. ' +
      'Wrap your root layout with <ToastProvider>.'
    );
  }
  return context;
}
