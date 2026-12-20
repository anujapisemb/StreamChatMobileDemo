import React from 'react';
import { act, renderHook } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import type { StreamChat } from 'stream-chat';
import { useChatListViewModel } from '@/features/chat/ChatList/ChatList.viewmodel';
import { ChatClientContext } from '@/features/chat/ChatProvider';
import { ToastProvider } from '@/providers/ToastProvider';
import { storage } from '@/utils/storage';

const mockRouter = useRouter();

/** A fake Stream client: one channel with a message from bob that alice has not read. */
function createFakeClient() {
  const channel = {
    cid: 'messaging:abc',
    data: {},
    state: {
      members: {
        alice: { user_id: 'alice', user: { name: 'Alice Test' } },
        bob: { user_id: 'bob', user: { name: 'Bob Test' } },
      },
      messages: [
        {
          id: 'm1',
          text: 'hi alice',
          type: 'regular',
          created_at: new Date('2026-01-01T10:00:00Z'),
          user: { id: 'bob' },
        },
      ],
      last_message_at: new Date('2026-01-01T10:00:00Z'),
    },
    countUnread: () => 2,
    watch: jest.fn().mockResolvedValue(undefined),
  };
  const client = {
    queryChannels: jest.fn().mockResolvedValue([channel]),
    channel: jest.fn(() => channel),
    on: jest.fn(() => ({ unsubscribe: jest.fn() })),
  };
  return { client, channel };
}

function wrapperFor(client: unknown) {
  return ({ children }: { children: React.ReactNode }) => (
    <ChatClientContext.Provider value={client as StreamChat}>
      <ToastProvider>{children}</ToastProvider>
    </ChatClientContext.Provider>
  );
}

describe('useChatListViewModel', () => {
  beforeEach(() => storage.clearAll());

  it("loads the user's channels as display rows", async () => {
    const { client } = createFakeClient();
    const { result } = await renderHook(() => useChatListViewModel(), { wrapper: wrapperFor(client) });
    await act(async () => {});

    expect(client.queryChannels).toHaveBeenCalledWith(
      { type: 'messaging', members: { $in: ['alice'] } },
      [{ last_message_at: -1 }],
      expect.objectContaining({ watch: true, state: true }),
    );
    expect(result.current.channels).toEqual([
      expect.objectContaining({ cid: 'messaging:abc', title: 'Bob Test', preview: 'hi alice', unread: 2 }),
    ]);
    expect(result.current.isLoading).toBe(false);
  });

  it('shows an error when channels cannot be loaded', async () => {
    const { client } = createFakeClient();
    client.queryChannels.mockRejectedValue(new Error('offline'));
    const { result } = await renderHook(() => useChatListViewModel(), { wrapper: wrapperFor(client) });
    await act(async () => {});

    expect(result.current.error).toBe(result.current.t('chat.listFailed'));
  });

  it('starts a direct chat and opens it', async () => {
    const { client } = createFakeClient();
    const { result } = await renderHook(() => useChatListViewModel(), { wrapper: wrapperFor(client) });
    await act(async () => {});

    await act(() => result.current.startDirectChat({ id: 'bob', name: 'Bob Test' }));

    expect(client.channel).toHaveBeenCalledWith('messaging', undefined, {
      members: [{ user_id: 'alice' }, { user_id: 'bob' }],
    });
    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/chat/[cid]', params: { cid: 'messaging:abc' } });
  });

  it('does not navigate when the chat cannot be started', async () => {
    const { client, channel } = createFakeClient();
    channel.watch.mockRejectedValue(new Error('no such user'));
    const { result } = await renderHook(() => useChatListViewModel(), { wrapper: wrapperFor(client) });
    await act(async () => {});

    await act(() => result.current.startDirectChat({ id: 'bob', name: 'Bob Test' }));

    expect(mockRouter.push).not.toHaveBeenCalled();
  });
});
