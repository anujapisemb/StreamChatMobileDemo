/**
 * chatConfig.ts — Stream Chat POC settings, read from `app.config.ts` `expo.extra`.
 * `STREAM_CHAT=1` turns the feature on; `STREAM_API_KEY` is the (public) key of a dev Stream app.
 */
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const STREAM_CHAT_ENABLED: boolean = extra.streamChatEnabled === true;
export const STREAM_API_KEY: string = typeof extra.streamApiKey === 'string' ? extra.streamApiKey : '';
