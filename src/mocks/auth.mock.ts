/**
 * MOCK DATA: demo sign-in with no backend. See "Mock data" in CLAUDE.md.
 * To remove: call the real API in the three auth ViewModels, then delete this file.
 */
import type { AuthSession } from '@/services';
import { sleep } from '@/utils';

const RESPONSE_TIME_MS = 1000;

/** Has no refresh token, so an expired demo session signs the user out. */
export async function mockLogin(): Promise<Pick<AuthSession, 'accessToken'>> {
  await sleep(RESPONSE_TIME_MS);
  return { accessToken: 'mock_token_' + Date.now() };
}

export const mockRegister = mockLogin;

export async function mockForgotPassword(): Promise<void> {
  await sleep(RESPONSE_TIME_MS);
}
