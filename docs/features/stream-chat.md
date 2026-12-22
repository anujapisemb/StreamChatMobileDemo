# Stream Chat (POC)

| | |
|---|---|
| **Module ID** | POC (not in the catalog) |
| **Branch** | `feature/stream-chat` |
| **Group** | Selectable |
| **Status** | In Progress |
| **Depends on** | F0 (core scaffold) |
| **Feature flag** | `STREAM_CHAT=1` at config time → `extra.streamChatEnabled` _(default: off)_ |

## Overview
Validates GetStream Chat inside this boilerplate with a **custom chat UI**: no Stream UI components. Only Stream's
low-level `stream-chat` JS client is used (connection, events, REST); every screen is built from our own components
and theme. Scope: channel list (last message, time, unread badge), 1:1 and group chats, real-time messages, send with
a visible status (sending / not sent + retry), mark-as-read, and older-message paging. Not included: typing
indicators, receipts, reactions, edit/delete, threads, attachments. Tokens are **dev tokens** (no backend), so it only works against a *dev* Stream app with
"Disable Auth Checks" on. Never ship this wiring.

## Code map
Read in this order; each file has one job.

```
src/features/chat/
├── chatConfig.ts      STREAM_CHAT_ENABLED / STREAM_API_KEY, read from app.config.ts `extra`
├── chatSession.ts     WHO you are: dev user picker (MMKV store + useChatUser) and its dev token (useChatSession)
├── ChatProvider.tsx   THE connection: ChatProvider → connectUser → context; useChatClient(); ChatLayout (route layout)
├── chatItems.ts       Stream channel/message → plain display values (title, preview, time, status)
├── ChatList/          conversation list: viewmodel (queryChannels + live events + start chat), view, ChannelRow
├── ChatChannel/       one conversation: viewmodel (open → live → send/retry/page), view, MessageBubble, ChatIconButton
└── index.ts           public API: STREAM_CHAT_ENABLED, ChatLayout, ChatList, ChatChannel
```

Data flow: `chatSession` says who → `ChatProvider` connects as them → viewmodels get the client from `useChatClient()`,
turn Stream state into display values with `chatItems`, and the Views only render what the viewmodel returns.

## Why it's in this group
Chat is opt-in per product, so it ships behind a flag and a tab that is hidden unless the flag is on.

## Dependencies & setup
- Package: `stream-chat` pinned at `~9.56.1` (Stream's maintained v9 line). v10 reworked channel state and
  pagination (`messagePaginator`, state stores) and needs a different, larger integration; v9's `channel.state.messages`
  and `sendMessage({ text })` suit a basic custom UI. Revisit when moving to v10.
- No native module and no config plugin of its own: the client is pure JS. The app still needs a dev build, not Expo Go,
  because of `react-native-mmkv`.
- Env, read when `app.config.ts` is evaluated: `STREAM_CHAT=1` and `STREAM_API_KEY=<public key of a dev Stream app>`.
  Keep them in **`.env`** or **`.env.local`** (both gitignored; copy `.env.example`) and restart Metro after editing.
  Both land in `expo.extra`. Shell prefixes also work: `STREAM_CHAT=1 STREAM_API_KEY=xxxx yarn ios:dev`.
  Never commit the key file. The API *secret* never goes in the app or any env the app reads: `extra` is bundled and
  readable from a release build, so keeping the key out of git protects the repo, not the key from app users.
- EAS cloud builds do not see `.env.local`: set `STREAM_CHAT` and `STREAM_API_KEY` under `env` in the matching
  `eas.json` profile, or as EAS environment variables.
- Stream dashboard: create a dev app, Chat → Overview → enable **Disable Auth Checks** (and permission checks if
  channel creation is refused).

## Registry / wiring
- Routes: `src/app/(tabs)/chat/` (`_layout`, `index`, `[cid]`). The group layout mounts `ChatProvider` once (one
  connection shared by the list and every conversation), so the root layout is untouched.
- Tab: `src/app/(tabs)/_layout.tsx` adds a `chat` tab with `href: null` unless `STREAM_CHAT_ENABLED`.
  This is the one shared-file edit; formalise it when the module registry exists.
- Public API: `src/features/chat/index.ts`.
- Test users: `src/mocks/chat.mock.ts` (`alice`, `bob`, `carol`, synthetic). The picker on the Chat tab selects which
  one a device acts as (`chatSession.ts`, MMKV key `@chat_dev_user`).

## Testing with two users
1. **Two simulators/emulators (preferred).** Install the same dev build on two (iPhone + iPad, or iOS + Android).
   Open the app once as `alice` on one and once as `bob` on the other (a member must have connected once before
   they can be added to a channel). Then alice taps "Chat with Bob" and both exercise the checklist.
2. **Scripted second user.** `node --env-file=.env scripts/chat-bot.mjs bob` echoes replies with typing.
3. **Stream dashboard Chat Explorer** for spot checks.

## Capabilities checklist
- [ ] 1:1 and group channels created
- [ ] Message delivered in real time both ways
- [ ] List row updates live: last message, time, unread badge; badge clears after opening
- [ ] Sending shows "Sending…"; offline send shows "Not sent" and retry works
- [ ] Older messages load on scroll up (send 30+ messages to check)
- [ ] Offline then reconnect (airplane mode on one device)
- [ ] Switching user disconnects and reconnects cleanly
- [ ] Light/dark and German look right (our theme, our strings)

## Testing notes
- `__tests__/features/chat/ChatList.viewmodel.test.tsx`, `ChatChannel.viewmodel.test.tsx`,
  `__tests__/store/chatUserStore.test.ts`. They hand the ViewModels a fake client through `ChatClientContext` (exported from `ChatProvider.tsx`); no
  package mock and no network.
- [ ] Checked with VoiceOver and TalkBack: every control has a name, and headings and errors are announced
  _(rows and bubbles carry one label with everything they say; check retry and the picker.)_

## Known limits / findings (fill in as the POC runs)
- A custom UI follows the app theme, fonts, i18n and text-size cap for free; the cost is that we own list rendering,
  send status, read marking and paging (about 300 lines of ViewModel + views).
- The client has no network-change signal here (the UI SDK used `netinfo`); reconnection relies on Stream's
  websocket health checks. Check how quickly it recovers after airplane mode.
- Out of the box nothing is cached: reopening the app refetches. Offline storage would be extra work.
- The tab bar stays visible on the conversation screen (nested stack inside a tab).
- Results to record: bundle size, setup effort, performance, pricing/limits, recommendation (build custom vs UI SDK).

## Related files
`src/features/chat/**`, `src/app/(tabs)/chat/**`, `src/mocks/chat.mock.ts`, `scripts/chat-bot.mjs`,
`app.config.ts` (`extra.streamChatEnabled`, `extra.streamApiKey`). Shared change: `PaginatedList` gained `inverted`.
