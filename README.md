# Stream Chat Mobile Demo

Real-time messaging with [GetStream Chat](https://getstream.io/chat/), behind a feature flag that is **off by default**.
Only Stream's low-level `stream-chat` JS client is used (`~9.56.1`); every screen is built from this repo's own
components, theme and translations, not Stream's UI SDK. Full notes: [docs/features/stream-chat.md](docs/features/stream-chat.md).

**Included:** conversation list (last message, time, unread badge), 1:1 and group chats, live messages, send status
with retry, mark as read, older-message paging.
**Not included:** typing indicators, read receipts, reactions, edit/delete, threads, attachments.

## How it works

```text
.env ─► app.config.ts (extra) ─► chatSession (which test user) ─► ChatProvider (connectUser)
                                                                        │
                         ChatList / ChatChannel viewmodels ◄── useChatClient()
                             queryChannels · watch · sendMessage · live events
```

| Path (`src/features/chat/`) | What it does                                                        |
| --------------------------- | ------------------------------------------------------------------- |
| `chatConfig.ts`             | Reads the flag and API key from `expo.extra`                        |
| `chatSession.ts`            | Test user picker and that user's dev token                          |
| `ChatProvider.tsx`          | The one Stream connection, and the chat route layout                |
| `chatItems.ts`              | Turns Stream channels and messages into display values              |
| `ChatList/`                 | Conversation list and starting chats                                |
| `ChatChannel/`              | One conversation: load, live updates, send and retry, older history |

Routes are in `src/app/(tabs)/chat/`, and the test users in `src/mocks/chat.mock.ts`.

## Set up and run

1. **Create a Stream app** in the [Stream dashboard](https://dashboard.getstream.io/). Use a **development** app, then
   under Chat → Overview turn on **Disable Auth Checks**. If creating a chat is refused, turn off permission checks too.
2. **Add your key:**

   ```bash
   cp .env.example .env
   ```

   Set `STREAM_API_KEY` in `.env` to the app's **public** API key, and keep `STREAM_CHAT=1`. `.env` is gitignored.
   Never put the API **secret** in this file or anywhere in the app.

3. **Install and run** (needs Node 22.13+ and Xcode or Android Studio):

   ```bash
   yarn install
   ```

   ```bash
   yarn ios:dev
   ```

   For Android, use `yarn android:dev`.

4. **Sign in** with any valid email and a password of 6 or more characters (demo login), then open the **Chat** tab.

## Test with two users

Each device acts as one synthetic user (`alice`, `bob` or `carol`), chosen with the picker at the top of the Chat tab.

### Option A: two simulators

1. Run the app on the first simulator, choosing it from the list, and leave this terminal running:

   ```bash
   yarn ios:dev --device
   ```

2. In a second terminal, run the same command and choose a **different** simulator:

   ```bash
   yarn ios:dev --device
   ```

3. Sign in on both and open the **Chat** tab.
4. Keep **alice** on the first device and pick **bob** on the second. Both users now exist in Stream, which is needed
   before they can be added to a chat.
5. On Alice's device, tap **Chat with Bob**. On Bob's device, open the same chat from his list.
6. Send messages both ways.

### Option B: one simulator and a bot

Start a scripted `bob` that echoes your messages, then tap **Chat with Bob** as `alice`:

```bash
node --env-file=.env scripts/chat-bot.mjs bob
```

### What to check

- A message sent on one device appears on the other without a refresh.
- The chat list shows the last message, its time and an unread badge, which clears when you open the chat.
- With the network off, a sent message shows **Not sent**, and retry works once you are back online.
- **New group** puts all three users in one chat (each must have connected once).

### Screenshot

Left: Alice's device. Right: Bob's device. The header shows the person you are chatting with.

![Alice and Bob exchanging messages on two iOS simulators](docs/images/stream-chat-two-users.webp)

## Troubleshooting

| You see                                                  | Fix                                                             |
| -------------------------------------------------------- | --------------------------------------------------------------- |
| No Chat tab                                              | Set `STREAM_CHAT=1` in `.env`, then restart Metro               |
| "Not configured" message                                 | `STREAM_API_KEY` is empty in `.env`                             |
| `development tokens are not allowed` (401)               | Turn on **Disable Auth Checks** for the app that owns your key  |
| Cannot start a chat with a user                          | That user has to connect once first                             |

> **Dev tokens are for this POC only.** With auth checks off, anyone holding the API key can connect as any user. Before
> real use, turn the checks back on and have a backend sign user tokens with the API secret.

## About the project

A React Native (Expo, TypeScript) app with an MVVM structure. The base app's architecture, environments, builds and
releases are described in [docs/BOILERPLATE.md](docs/BOILERPLATE.md).
