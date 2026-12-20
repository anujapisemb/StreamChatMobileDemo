/**
 * ChatChannel.viewmodel.ts
 *
 * ViewModel for one conversation. Three jobs, in this order below:
 *   1. open     — watch the channel named by the route, load its messages, mark it read
 *   2. live     — re-read the messages when Stream reports a new / edited / deleted one
 *   3. actions  — send (with sending / failed + retry) and page in older messages
 *
 * `channel.state.messages` is the source of truth and is mutated in place by the client, so we copy it into React
 * state (`sync`) whenever it may have changed.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Channel, EventTypes, LocalMessage } from 'stream-chat';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { logger } from '@/utils/logger';
import { channelTitle, type MessageItem, newestFirst, type PendingMessage } from '../chatItems';
import { useChatClient } from '../ChatProvider';
import { useChatUser } from '../chatSession';

const PAGE_SIZE = 25;
const LIVE_EVENTS: EventTypes[] = ['message.new', 'message.updated', 'message.deleted'];

interface ChatChannelViewModel {
  title: string;
  /** "3 members" for a group; empty for a 1:1 chat. */
  subtitle: string;
  messages: MessageItem[];
  draft: string;
  setDraft: (text: string) => void;
  canSend: boolean;
  send: () => Promise<void>;
  retry: (id: string) => Promise<void>;
  loadOlder: () => Promise<void>;
  hasMore: boolean;
  isLoadingMore: boolean;
  goBack: () => void;
  isLoading: boolean;
  error: string | null;
  t: ReturnType<typeof useAppTranslation>['t'];
}

export function useChatChannelViewModel(): ChatChannelViewModel {
  const { t, language } = useAppTranslation();
  const router = useRouter();
  const { cid } = useLocalSearchParams<{ cid: string }>();
  const client = useChatClient();
  const { user } = useChatUser();
  const [channel, setChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [pending, setPending] = useState<PendingMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const sync = useCallback((source: Channel) => setMessages([...source.state.messages]), []);

  // 1. open
  useEffect(() => {
    const [type, id] = (cid ?? '').split(':');
    if (!type || !id) {
      setError(t('chat.channelFailed'));
      return;
    }
    let cancelled = false;
    const next = client.channel(type, id);
    next
      .watch()
      .then(() => {
        if (cancelled) return;
        setChannel(next);
        sync(next);
        setHasMore(next.state.messagePagination.hasPrev);
        void next.markRead();
      })
      .catch((watchError: unknown) => {
        logger.warn('chat: could not open channel', { error: watchError });
        if (!cancelled) setError(t('chat.channelFailed'));
      });
    return () => {
      cancelled = true;
    };
  }, [cid, client, sync, t]);

  // 2. live
  useEffect(() => {
    if (!channel) return;
    const subscriptions = LIVE_EVENTS.map((type) =>
      channel.on(type, (event) => {
        sync(channel);
        if (type === 'message.new' && event.user?.id !== user.id) void channel.markRead();
      }),
    );
    return () => subscriptions.forEach((subscription) => subscription.unsubscribe());
  }, [channel, sync, user.id]);

  // 3. actions
  const deliver = useCallback(
    async (id: string, text: string) => {
      if (!channel) return;
      try {
        const response = await channel.sendMessage({ text });
        // The server's own `message.new` also arrives; adding by id makes whichever comes second a no-op.
        channel.state.addMessageSorted(response.message, true);
        sync(channel);
        setPending((items) => items.filter((item) => item.id !== id));
      } catch (sendError) {
        logger.warn('chat: could not send message', { error: sendError });
        setPending((items) => items.map((item) => (item.id === id ? { ...item, status: 'failed' } : item)));
      }
    },
    [channel, sync],
  );

  const send = useCallback(async () => {
    const text = draft.trim();
    if (!text) return;
    const id = `pending-${Date.now()}`;
    setDraft('');
    setPending((items) => [...items, { id, text, createdAt: new Date(), status: 'sending' }]);
    await deliver(id, text);
  }, [draft, deliver]);

  const retry = useCallback(
    async (id: string) => {
      const failed = pending.find((item) => item.id === id);
      if (!failed) return;
      setPending((items) => items.map((item) => (item.id === id ? { ...item, status: 'sending' } : item)));
      await deliver(id, failed.text);
    },
    [pending, deliver],
  );

  const loadOlder = useCallback(async () => {
    if (!channel || isLoadingMore || !channel.state.messagePagination.hasPrev) return;
    const oldest = channel.state.messages[0];
    if (!oldest) return;
    setIsLoadingMore(true);
    try {
      await channel.query({ messages: { limit: PAGE_SIZE, id_lt: oldest.id } });
      sync(channel);
      setHasMore(channel.state.messagePagination.hasPrev);
    } catch (queryError) {
      logger.warn('chat: could not load older messages', { error: queryError });
    } finally {
      setIsLoadingMore(false);
    }
  }, [channel, isLoadingMore, sync]);

  const memberCount = channel ? Object.keys(channel.state.members).length : 0;

  const items = useMemo(
    () => newestFirst(messages, pending, user.id, language, t('chat.messageDeleted')),
    [messages, pending, user.id, language, t],
  );

  return {
    title: channel ? channelTitle(channel, user.id, t('chat.untitled')) : '',
    subtitle: memberCount > 2 ? t('chat.membersCount', { count: memberCount }) : '',
    messages: items,
    draft,
    setDraft,
    canSend: draft.trim().length > 0,
    send,
    retry,
    loadOlder,
    hasMore,
    isLoadingMore,
    goBack: () => router.back(),
    isLoading: channel === null && error === null,
    error,
    t,
  };
}
