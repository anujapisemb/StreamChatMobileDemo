/**
 * MOCK DATA: synthetic Stream Chat test users for the POC. See "Mock data" in CLAUDE.md.
 * To remove: connect with the signed-in user's real id and a token from your backend, then delete this file.
 */
export interface MockChatUser {
  id: string;
  name: string;
}

export const MOCK_CHAT_USERS: MockChatUser[] = [
  { id: 'alice', name: 'Alice Test' },
  { id: 'bob', name: 'Bob Test' },
  { id: 'carol', name: 'Carol Test' },
];

/**
 * An unsigned "dev token" (what `StreamChat.devToken` returns). Stream accepts it only while the app has
 * "Disable Auth Checks" on. Replace with a token your backend signs before any real use.
 */
export function mockChatDevToken(userId: string): string {
  const payload = String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ user_id: userId })));
  return ['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9', btoa(payload), 'devtoken'].join('.');
}
