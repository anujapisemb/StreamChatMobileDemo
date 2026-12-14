/**
 * src/utils/logger.ts
 *
 * Use this instead of `console`. It removes tokens, passwords, emails and phone numbers, and writes
 * only in development. Redaction is a safety net: log ids and paths, not user data.
 */
const REDACTED = '[redacted]';
const SENSITIVE_KEY = /token|password|secret|authorization|cookie|api.?key|email|phone/i;
const SENSITIVE_TEXT = [
  /\bBearer\s+\S+/gi,
  /\beyJ[\w-]+\.[\w-]+\.[\w-]*/g, // JWT
  /[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+/g, // email
];
const MAX_DEPTH = 5;

type Context = Record<string, unknown>;
type Level = 'debug' | 'info' | 'warn' | 'error';

export function redact(value: unknown, depth = 0): unknown {
  if (typeof value === 'string') {
    return SENSITIVE_TEXT.reduce((text, pattern) => text.replace(pattern, REDACTED), value);
  }
  if (typeof value !== 'object' || value === null) return value;
  if (depth >= MAX_DEPTH) return '[too deep]';
  // Only the name and message: an axios error also carries the request, with its headers and body.
  if (value instanceof Error) return { name: value.name, message: redact(value.message) };
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, SENSITIVE_KEY.test(key) ? REDACTED : redact(item, depth + 1)]),
  );
}

function write(level: Level, message: string, context?: Context): void {
  if (!__DEV__) return;
  const args = [redact(message), ...(context ? [redact(context)] : [])];
  console[level](...args);
}

export const logger = {
  debug: (message: string, context?: Context): void => write('debug', message, context),
  info: (message: string, context?: Context): void => write('info', message, context),
  warn: (message: string, context?: Context): void => write('warn', message, context),
  error: (message: string, context?: Context): void => write('error', message, context),
};
