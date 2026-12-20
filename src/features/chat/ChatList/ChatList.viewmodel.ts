/**
 * ChatList.viewmodel.ts
 *
 * ViewModel for the chat list: loads the user's channels, keeps them live from Stream events, and starts chats.
 * Also holds the dev user picker (to test two users on two devices).
 */
import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { useRouter } from 'expo-router';
import type { Channel, EventTypes } from 'stream-chat';
import type { SegmentedControlOption } from '@/components';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useToast } from '@/hooks/useToast';
import { MOCK_CHAT_USERS, type MockChatUser } from '@/mocks/chat.mock';
import { logger } from '@/utils/logger';
import { type ChannelItem, toChannelItem } from '../chatItems';
import { useChatClient } from '../ChatProvider';
import { useChatUser } from '../chatSession';

const GROUP_CHANNEL_ID = 'poc-group';

/** Events that change which channels the user is in; everything else only changes what a row shows. */
const MEMBERSHIP_EVENTS: EventTypes[] = [
  'notification.message_new',
  'notification.added_to_channel',
  'notification.removed_from_channel',
];
const CONTENT_EVENTS: EventTypes[] = [
  'message.new',
  'message.updated',
  'message.deleted',
  'message.read',
  'notification.mark_read',
];

interface ChatListViewModel {
  currentUser: MockChatUser;
  userOptions: SegmentedControlOption<string>[];
  switchUser: (id: string) => void;
  otherUsers: MockChatUser[];
  channels: ChannelItem[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  isStarting: boolean;
  openChannel: (cid: string) => void;
  startDirectChat: (other: MockChatUser) => Promise<void>;
  startGroupChat: () => Promise<void>;
  t: ReturnType<typeof useAppTranslation>['t'];
}

export function useChatListViewModel(): ChatListViewModel {
  const { t, language } = useAppTranslation();
  const router = useRouter();
  const { show } = useToast();
  const client = useChatClient();
  const { user, setUser } = useChatUser();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  // Channel objects are mutated in place by the client, so a counter forces a re-read of their state.
  const [version, rerender] = useReducer((count: number) => count + 1, 0);

  const load = useCallback(
    async (quiet = false) => {
      if (!quiet) setIsLoading(true);
      try {
        const result = await client.queryChannels(
          { type: 'messaging', members: { $in: [user.id] } },
          [{ last_message_at: -1 }],
          { watch: true, state: true, limit: 30 },
        );
        setChannels(result);
        setError(null);
      } catch (loadError) {
        logger.warn('chat: could not load channels', { error: loadError });
        setError(t('chat.listFailed'));
      } finally {
        setIsLoading(false);
      }
    },
    [client, user.id, t],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const subscriptions = [
      ...MEMBERSHIP_EVENTS.map((type) => client.on(type, () => void load(true))),
      ...CONTENT_EVENTS.map((type) => client.on(type, rerender)),
    ];
    return () => subscriptions.forEach((subscription) => subscription.unsubscribe());
  }, [client, load]);

  const items = useMemo(() => {
    const copy = {
      fallbackTitle: t('chat.untitled'),
      noMessages: t('chat.noMessages'),
      deleted: t('chat.messageDeleted'),
    };
    return channels
      .map((channel) => ({
        item: toChannelItem(channel, user.id, language, copy),
        at: channel.state.last_message_at?.getTime() ?? 0,
      }))
      .sort((a, b) => b.at - a.at)
      .map(({ item }) => item);
    // `version` is not read here; it changes when a channel's state does, so the rows are rebuilt.
  }, [channels, user.id, language, t, version]);

  const userOptions = MOCK_CHAT_USERS.map((candidate) => ({ label: candidate.name, value: candidate.id }));
  const otherUsers = MOCK_CHAT_USERS.filter((candidate) => candidate.id !== user.id);

  const openChannel = useCallback(
    (cid: string) => {
      router.push({ pathname: '/chat/[cid]', params: { cid } });
    },
    [router],
  );

  /** A member must have connected once before they can be added, so a failure usually means that. */
  const start = useCallback(
    async (id: string | undefined, memberIds: string[], data?: { name: string }) => {
      setIsStarting(true);
      try {
        const channel = client.channel('messaging', id, {
          members: memberIds.map((user_id) => ({ user_id })),
          ...data,
        });
        await channel.watch();
        void load(true);
        openChannel(channel.cid);
      } catch (startError) {
        logger.warn('chat: could not start channel', { error: startError });
        show({ message: t('chat.startFailed'), variant: 'error' });
      } finally {
        setIsStarting(false);
      }
    },
    [client, load, openChannel, show, t],
  );

  const startDirectChat = useCallback((other: MockChatUser) => start(undefined, [user.id, other.id]), [start, user.id]);

  const startGroupChat = useCallback(
    () =>
      start(
        GROUP_CHANNEL_ID,
        MOCK_CHAT_USERS.map((member) => member.id),
        { name: t('chat.groupName') },
      ),
    [start, t],
  );

  return {
    currentUser: user,
    userOptions,
    switchUser: setUser,
    otherUsers,
    channels: items,
    isLoading,
    error,
    refetch: () => void load(),
    isStarting,
    openChannel,
    startDirectChat,
    startGroupChat,
    t,
  };
}
