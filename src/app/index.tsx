import { Redirect } from 'expo-router';
import React from 'react';

import { authStore } from '@/store/authStore';

/**
 * Root index — redirects to the correct stack based on auth state.
 *
 * MMKV is synchronous so we can safely read at render time with no flash:
 *  - Authenticated  → post-auth  stack: /(tabs)/home
 *  - Unauthenticated → pre-auth stack:  /(auth)/login
 */
export default function Index(): React.ReactElement {
  const isAuthenticated = authStore.isAuthenticated();
  return isAuthenticated
    ? <Redirect href="/(tabs)/home" />
    : <Redirect href="/(auth)/login" />;
}
