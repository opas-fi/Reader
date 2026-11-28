import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHash, webcrypto } from 'node:crypto';
import { readJsonResponse } from '../utils/readJsonResponse';
afterEach(() => vi.unstubAllGlobals());
describe('Timing bytes bound to the recording manifest', () => {
  const body =
    JSON.stringify({ '1:1': { from: 0, to: 100, words: [[1, 0, 100]] } }) +
    '\n';
  const hash = createHash('sha256').update(body).digest('hex');
  it('accepts matching timing bytes', async () => {
    vi.stubGlobal('crypto', webcrypto);
    expect(
      await readJsonResponse(
        new Response(body),
        '/data/timings/7/1.json?v=' + hash,
      ),
    ).toHaveProperty('1:1');
  });
  it('verifies versioned non-timing JSON without applying timing transformations', async () => {
    vi.stubGlobal('crypto', webcrypto);
    expect(
      await readJsonResponse(
        new Response(body),
        '/data/example.json?v=' + hash,
      ),
    ).toEqual(JSON.parse(body));
  });
  it('rejects changed or stale timing bytes instead of playing the wrong recording alignment', async () => {
    vi.stubGlobal('crypto', webcrypto);
    await expect(
      readJsonResponse(
        new Response(body + ' '),
        '/data/timings/7/1.json?v=' + hash,
      ),
    ).rejects.toThrow('checksum mismatch');
  });
  it('does not pretend identity was verified in a context without WebCrypto', async () => {
    vi.stubGlobal('crypto', {});
    await expect(
      readJsonResponse(new Response(body), '/data/timings/7/1.json?v=' + hash),
    ).rejects.toThrow('verification unavailable');
  });
});
