import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadSearchData } from '../index';

/**
 * A failed index fetch must not brick search until a reload: the rejected
 * promise may not stay cached, so the next call retries the fetch.
 */

const INDEX_BODY = JSON.stringify({
  groups: ['smileys-emotion'],
  rows: [['grinning-face', '😀', 'grinning face', '', 0, '1F600']],
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadSearchData failure caching', () => {
  it('retries the fetch after a failure instead of replaying it', async () => {
    let calls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        calls += 1;
        if (calls === 1) throw new Error('network down');
        return new Response(INDEX_BODY, { status: 200 });
      })
    );

    await expect(loadSearchData('ga')).rejects.toThrow('network down');
    // Second call must issue a NEW fetch and succeed.
    const entries = await loadSearchData('ga');
    expect(calls).toBe(2);
    expect(entries.length).toBe(1);
    expect(entries[0].annotation).toBe('grinning face');
  });
});
