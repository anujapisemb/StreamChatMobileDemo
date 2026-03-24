/**
 * useAuthStore
 *
 * Reactive hook for auth state. Subscribes to authStore changes and
 * triggers a re-render whenever the user logs in or out.
 *
 * Usage:
 *   const { isAuthenticated, login, logout } = useAuthStore();
 */
import { useState, useEffect } from 'react';

import { authStore } from '@/store/authStore';

interface UseAuthStoreReturn {
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
}

export function useAuthStore(): UseAuthStoreReturn {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    authStore.isAuthenticated()
  );

  useEffect(() => {
    return authStore.subscribe(setIsAuthenticated);
  }, []);

  return {
    isAuthenticated,
    login: authStore.setToken,
    logout: authStore.clearToken,
  };
}
