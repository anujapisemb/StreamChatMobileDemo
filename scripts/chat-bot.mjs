/**
 * Stream Chat POC: a scripted second user for single-device testing (docs/features/stream-chat.md).
 *
 *   STREAM_API_KEY=<dev app key> node scripts/chat-bot.mjs [userId=bob]
 *
 * Connects with a dev token (the Stream dev app needs "Disable Auth Checks" on), then answers every message from
 * someone else in any of its channels, showing a typing indicator first. Ctrl+C to stop.
 */
import { StreamChat } from 'stream-chat';

const apiKey = process.env.STREAM_API_KEY;
const userId = process.argv[2] ?? 'bob';
if (!apiKey) {
  console.error('Set STREAM_API_KEY to the dev Stream app key.');
  process.exit(1);
}

const client = new StreamChat(apiKey);
await client.connectUser({ id: userId, name: `${userId} (bot)` }, client.devToken(userId));
console.log(`Connected as ${userId}. Waiting for messages...`);

client.on('message.new', async (event) => {
  if (!event.message || event.user?.id === userId || !event.cid) return;
  const channel = client.channel(event.channel_type, event.channel_id);
  await channel.keystroke();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  await channel.stopTyping();
  await channel.sendMessage({ text: `Echo from ${userId}: ${event.message.text ?? ''}` });
});
