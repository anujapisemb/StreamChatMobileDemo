/**
 * chatSession.ts — who this device chats as.
 *
 * Login in this boilerplate is a mock with no identity, so the POC lets you pick one of the synthetic users in
 * `src/mocks/chat.mock.ts` (to run two users on two simulators). The pick is persisted in MMKV and shared through a
 * subscriber store, the same pattern as `authStore`. Swap this file for the real signed-in user later.
 */
import { useEffect, useMemo, useState } from 'react';
import { MOCK_CHAT_USERS, mockChatDevToken, type MockChatUser } from '@/mocks/chat.mock';
import { storage } from '@/utils/storage';

const CHAT_USER_KEY = '@chat_dev_user';

type Listener = (user: MockChatUser) => void;
const listeners = new Set<Listener>();

export const chatUserStore = {
  getUser: (): MockChatUser => {
    const id = storage.getString(CHAT_USER_KEY);
    return MOCK_CHAT_USERS.find((user) => user.id === id) ?? MOCK_CHAT_USERS[0];
  },

  setUser: (id: string): void => {
    const user = MOCK_CHAT_USERS.find((candidate) => candidate.id === id);
    if (!user) return;
    storage.set(CHAT_USER_KEY, user.id);
    listeners.forEach((listener) => listener(user));
  },

  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

/** The active chat user; re-renders when the picker changes it. */
export function useChatUser(): { user: MockChatUser; setUser: (id: string) => void } {
  const [user, setUserState] = useState(() => chatUserStore.getUser());
  useEffect(() => chatUserStore.subscribe(setUserState), []);
  return { user, setUser: chatUserStore.setUser };
}

/** What the Stream client connects with: the active user and a dev token for them. */
export function useChatSession(): { user: MockChatUser; token: string } {
  const { user } = useChatUser();
  const token = useMemo(() => mockChatDevToken(user.id), [user.id]);
  return { user, token };
}
