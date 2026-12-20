/**
 * chatItems.ts — turns Stream channels and messages into values the Views display as-is.
 */
import type { Channel, LocalMessage } from 'stream-chat';
import type { SupportedLanguage } from '@/i18n/config';
import { formatTime } from '@/utils/format';

export interface ChannelItem {
  cid: string;
  title: string;
  preview: string;
  time: string;
  unread: number;
}

export type MessageStatus = 'sending' | 'sent' | 'failed';

export interface MessageItem {
  id: string;
  text: string;
  mine: boolean;
  author: string;
  time: string;
  status: MessageStatus;
}

/** A message the user sent that the server has not confirmed yet (or that failed). */
export interface PendingMessage {
  id: string;
  text: string;
  createdAt: Date;
  status: 'sending' | 'failed';
}

/** The channel's own name, else the other members' names (a 1:1 chat is named after the other person). */
export function channelTitle(channel: Channel, myId: string, fallback: string): string {
  const name = (channel.data as { name?: string } | undefined)?.name;
  if (typeof name === 'string' && name) return name;
  const others = Object.values(channel.state.members)
    .filter((member) => member.user_id !== myId)
    .map((member) => member.user?.name ?? member.user_id ?? '');
  return others.filter(Boolean).join(', ') || fallback;
}

export function toChannelItem(
  channel: Channel,
  myId: string,
  language: SupportedLanguage,
  copy: { fallbackTitle: string; noMessages: string; deleted: string },
): ChannelItem {
  const last = channel.state.messages[channel.state.messages.length - 1];
  return {
    cid: channel.cid,
    title: channelTitle(channel, myId, copy.fallbackTitle),
    preview: last ? (last.type === 'deleted' ? copy.deleted : (last.text ?? '')) : copy.noMessages,
    time: last?.created_at ? formatTime(last.created_at, language) : '',
    unread: channel.countUnread(),
  };
}

export function toMessageItem(
  message: LocalMessage,
  myId: string,
  language: SupportedLanguage,
  deletedText: string,
): MessageItem {
  return {
    id: message.id,
    text: message.type === 'deleted' ? deletedText : (message.text ?? ''),
    mine: message.user?.id === myId,
    author: message.user?.name ?? message.user?.id ?? '',
    time: message.created_at ? formatTime(message.created_at, language) : '',
    status: 'sent',
  };
}

export function toPendingItem(pending: PendingMessage, myId: string, language: SupportedLanguage): MessageItem {
  return {
    id: pending.id,
    text: pending.text,
    mine: true,
    author: myId,
    time: formatTime(pending.createdAt, language),
    status: pending.status,
  };
}

/** Newest first, which is what an inverted list wants. System messages are not shown. */
export function newestFirst(
  messages: LocalMessage[],
  pending: PendingMessage[],
  myId: string,
  language: SupportedLanguage,
  deletedText: string,
): MessageItem[] {
  const confirmed = messages
    .filter((message) => message.type !== 'system')
    .map((message) => toMessageItem(message, myId, language, deletedText))
    .reverse();
  const unconfirmed = pending.map((item) => toPendingItem(item, myId, language)).reverse();
  return [...unconfirmed, ...confirmed];
}
