/**
 * ChatProvider.tsx — the one Stream connection, shared by every chat screen.
 *
 * Stream's low-level `stream-chat` client does the networking (WebSocket, events, REST); all UI is our own.
 *
 *   ChatLayout (route group layout)
 *     └─ ChatProvider      no API key → "not configured"
 *          └─ ConnectedChat   connectUser() → Loader / ErrorState+retry → context
 *               └─ screens call useChatClient()
 *
 * Mounted only by the chat route group's layout, so the root layout is untouched. Leaving the group disconnects;
 * switching chat user (see chatSession.ts) reconnects as the new one.
 */
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StreamChat } from 'stream-chat';
import { ErrorState, Loader } from '@/components';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { logger } from '@/utils/logger';
import { STREAM_API_KEY } from './chatConfig';
import { useChatSession } from './chatSession';

export const ChatClientContext = createContext<StreamChat | null>(null);

/** The connected client. Only valid under <ChatProvider>. */
export function useChatClient(): StreamChat {
  const client = useContext(ChatClientContext);
  if (!client) {
    throw new Error('useChatClient must be called inside <ChatProvider>.');
  }
  return client;
}

interface ChatProviderProps {
  children: React.ReactNode;
}

export function ChatProvider({ children }: ChatProviderProps): React.ReactElement {
  const { t } = useAppTranslation();
  const { user, token } = useChatSession();

  if (!STREAM_API_KEY) {
    return <ErrorState message={t('chat.notConfigured')} />;
  }

  // `key` makes a user switch tear the old connection down and open a new one.
  return (
    <ConnectedChat
      key={user.id}
      userId={user.id}
      userName={user.name}
      token={token}
    >
      {children}
    </ConnectedChat>
  );
}

interface ConnectedChatProps extends ChatProviderProps {
  userId: string;
  userName: string;
  token: string;
}

function ConnectedChat({ userId, userName, token, children }: ConnectedChatProps): React.ReactElement {
  const { t } = useAppTranslation();
  const [client, setClient] = useState<StreamChat | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const next = new StreamChat(STREAM_API_KEY);
    let cancelled = false;
    setFailed(false);
    const connecting = next
      .connectUser({ id: userId, name: userName }, token)
      .then(() => {
        if (!cancelled) setClient(next);
      })
      .catch((error: unknown) => {
        logger.warn('chat: could not connect', { error });
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      setClient(null);
      void connecting.finally(() => next.disconnectUser());
    };
  }, [userId, userName, token, attempt]);

  if (failed) {
    return (
      <ErrorState
        message={t('chat.connectFailed')}
        onRetry={() => setAttempt((count) => count + 1)}
      />
    );
  }

  if (!client) {
    return <Loader />;
  }

  return <ChatClientContext.Provider value={client}>{children}</ChatClientContext.Provider>;
}

/** Layout of the chat route group: one connection shared by the list and every conversation. */
export function ChatLayout(): React.ReactElement {
  return (
    <ChatProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </ChatProvider>
  );
}
