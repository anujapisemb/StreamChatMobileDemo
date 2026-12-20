import { chatUserStore } from '@/features/chat/chatSession';
import { MOCK_CHAT_USERS } from '@/mocks/chat.mock';
import { storage } from '@/utils/storage';

describe('chatUserStore', () => {
  beforeEach(() => storage.clearAll());

  it('defaults to the first synthetic user', () => {
    expect(chatUserStore.getUser()).toEqual(MOCK_CHAT_USERS[0]);
  });

  it('setUser persists the choice and notifies subscribers', () => {
    const listener = jest.fn();
    const unsubscribe = chatUserStore.subscribe(listener);

    chatUserStore.setUser('bob');

    expect(chatUserStore.getUser().id).toBe('bob');
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ id: 'bob' }));

    unsubscribe();
    chatUserStore.setUser('carol');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ignores an unknown user id', () => {
    chatUserStore.setUser('mallory');
    expect(chatUserStore.getUser()).toEqual(MOCK_CHAT_USERS[0]);
  });
});
