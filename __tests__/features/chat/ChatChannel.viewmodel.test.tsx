import React from 'react';
import { act, renderHook } from '@testing-library/react-native';
import { useLocalSearchParams } from 'expo-router';
import type { StreamChat } from 'stream-chat';
import { useChatChannelViewModel } from '@/features/chat/ChatChannel/ChatChannel.viewmodel';
import { ChatClientContext } from '@/features/chat/ChatProvider';
import { storage } from '@/utils/storage';

type Handler = (event: { user?: { id: string } }) => void;

function createFakeClient() {
  const handlers = new Map<string, Handler>();
  const messages: Array<Record<string, unknown>> = [
    {
      id: 'm1',
      text: 'hello',
      type: 'regular',
      created_at: new Date('2026-01-01T10:00:00Z'),
      user: { id: 'bob', name: 'Bob Test' },
    },
  ];
  const channel = {
    cid: 'messaging:abc',
    data: { name: 'POC group' },
    state: {
      members: {},
      messages,
      messagePagination: { hasPrev: false },
      addMessageSorted: jest.fn((message: Record<string, unknown>) => void messages.push(message)),
    },
    watch: jest.fn().mockResolvedValue(undefined),
    markRead: jest.fn().mockResolvedValue(undefined),
    sendMessage: jest.fn(),
    on: jest.fn((type: string, handler: Handler) => {
      handlers.set(type, handler);
      return { unsubscribe: jest.fn() };
    }),
  };
  return { client: { channel: jest.fn(() => channel) }, channel, handlers, messages };
}

const wrapperFor =
  (client: unknown) =>
  ({ children }: { children: React.ReactNode }) => (
    <ChatClientContext.Provider value={client as StreamChat}>{children}</ChatClientContext.Provider>
  );

describe('useChatChannelViewModel', () => {
  beforeEach(() => {
    storage.clearAll();
    (useLocalSearchParams as jest.Mock).mockReturnValue({ cid: 'messaging:abc' });
  });

  it('watches the channel, shows its messages newest first, and marks it read', async () => {
    const { client, channel } = createFakeClient();
    const { result } = await renderHook(() => useChatChannelViewModel(), { wrapper: wrapperFor(client) });
    await act(async () => {});

    expect(client.channel).toHaveBeenCalledWith('messaging', 'abc');
    expect(channel.markRead).toHaveBeenCalled();
    expect(result.current.title).toBe('POC group');
    expect(result.current.messages).toEqual([expect.objectContaining({ id: 'm1', text: 'hello', mine: false })]);
  });

  it('adds a message that arrives in real time', async () => {
    const { client, handlers, messages } = createFakeClient();
    const { result } = await renderHook(() => useChatChannelViewModel(), { wrapper: wrapperFor(client) });
    await act(async () => {});

    await act(async () => {
      messages.push({
        id: 'm2',
        text: 'second',
        type: 'regular',
        created_at: new Date('2026-01-01T10:01:00Z'),
        user: { id: 'bob' },
      });
      handlers.get('message.new')?.({ user: { id: 'bob' } });
    });

    expect(result.current.messages.map((message) => message.id)).toEqual(['m2', 'm1']);
  });

  it('sends a trimmed draft and clears it', async () => {
    const { client, channel } = createFakeClient();
    channel.sendMessage.mockResolvedValue({
      message: { id: 'm3', text: 'hi bob', type: 'regular', created_at: new Date(), user: { id: 'alice' } },
    });
    const { result } = await renderHook(() => useChatChannelViewModel(), { wrapper: wrapperFor(client) });
    await act(async () => {});

    await act(async () => result.current.setDraft('  hi bob  '));
    expect(result.current.canSend).toBe(true);
    await act(() => result.current.send());

    expect(channel.sendMessage).toHaveBeenCalledWith({ text: 'hi bob' });
    expect(result.current.draft).toBe('');
    expect(result.current.messages[0]).toEqual(expect.objectContaining({ id: 'm3', mine: true, status: 'sent' }));
  });

  it('keeps a failed message with a failed status and retries it', async () => {
    const { client, channel } = createFakeClient();
    channel.sendMessage.mockRejectedValueOnce(new Error('offline'));
    const { result } = await renderHook(() => useChatChannelViewModel(), { wrapper: wrapperFor(client) });
    await act(async () => {});

    await act(async () => result.current.setDraft('hi'));
    await act(() => result.current.send());
    expect(result.current.messages[0]).toEqual(expect.objectContaining({ text: 'hi', status: 'failed' }));

    channel.sendMessage.mockResolvedValue({
      message: { id: 'm4', text: 'hi', type: 'regular', created_at: new Date(), user: { id: 'alice' } },
    });
    await act(() => result.current.retry(result.current.messages[0].id));

    expect(result.current.messages[0]).toEqual(expect.objectContaining({ id: 'm4', status: 'sent' }));
  });

  it('does not send an empty draft', async () => {
    const { client, channel } = createFakeClient();
    const { result } = await renderHook(() => useChatChannelViewModel(), { wrapper: wrapperFor(client) });
    await act(async () => {});

    await act(async () => result.current.setDraft('   '));
    expect(result.current.canSend).toBe(false);
    await act(() => result.current.send());

    expect(channel.sendMessage).not.toHaveBeenCalled();
  });
});
