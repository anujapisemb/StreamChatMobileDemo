import { logger, redact } from '@/utils/logger';

describe('logger', () => {
  it('redacts sensitive keys at any depth', () => {
    expect(
      redact({
        id: 7,
        accessToken: 'a',
        user: { email: 'x', items: [{ Password: 'p' }] },
        headers: { Authorization: 'b' },
      }),
    ).toEqual({
      id: 7,
      accessToken: '[redacted]',
      user: { email: '[redacted]', items: [{ Password: '[redacted]' }] },
      headers: { Authorization: '[redacted]' },
    });
  });

  it('redacts tokens and emails inside text', () => {
    expect(redact('sent Bearer abc.def for jane@example.com')).toBe('sent [redacted] for [redacted]');
    expect(redact('eyJhbGciOi.eyJzdWIi.c2ln')).toBe('[redacted]');
  });

  it('keeps only the name and message of an error', () => {
    const error = Object.assign(new Error('failed'), { config: { data: 'password=1' } });
    expect(redact({ error })).toEqual({ error: { name: 'Error', message: 'failed' } });
  });

  it('writes in development only', () => {
    const info = jest.spyOn(console, 'info').mockImplementation(() => {});
    const globals = globalThis as unknown as { __DEV__: boolean };

    logger.info('hello', { token: 'a' });
    globals.__DEV__ = false;
    logger.info('hidden');
    globals.__DEV__ = true;

    expect(info.mock.calls).toEqual([['hello', { token: '[redacted]' }]]);
    info.mockRestore();
  });
});
