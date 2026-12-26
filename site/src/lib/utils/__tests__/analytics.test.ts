/* @vitest-environment jsdom */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { copyEmoji } from '../copy';
import { track, bucketCount, currentLocale } from '../../analytics';

/**
 * Issue #26 acceptance: the clipboard write is issued BEFORE the analytics
 * call in every copy path, events fire exactly once per action, and no
 * event prop carries free-text user input.
 */

const calls: string[] = [];
let plausibleArgs: Array<[string, { props: Record<string, string> }]> = [];

beforeEach(() => {
  calls.length = 0;
  plausibleArgs = [];
  Object.assign(navigator, {
    clipboard: {
      writeText: vi.fn((value: string) => {
        calls.push(`clipboard:${value}`);
        return Promise.resolve();
      }),
    },
  });
  (window as unknown as { plausible: unknown }).plausible = (
    name: string,
    options: { props: Record<string, string> }
  ) => {
    calls.push(`track:${name}`);
    plausibleArgs.push([name, options]);
  };
});

describe('copy path analytics ordering', () => {
  const entry = { emoji: '☘️', hexLower: '2618', annotation: 'shamrock' };

  it('issues the clipboard write before the track call', async () => {
    await copyEmoji(entry, 'grid');
    expect(calls[0]).toMatch(/^clipboard:/);
    expect(calls[1]).toBe('track:copy');
  });

  it('fires exactly one copy event per copy', async () => {
    await copyEmoji(entry, 'search');
    expect(plausibleArgs.filter(([n]) => n === 'copy')).toHaveLength(1);
  });

  it('fires NO copy event when the clipboard write fails (#69 KPI honesty)', async () => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn(() => Promise.reject(new Error('denied'))),
      },
    });
    // The execCommand fallback also reports failure in this environment.
    document.execCommand = vi.fn(() => false);
    const ok = await copyEmoji(entry, 'grid');
    expect(ok).toBe(false);
    expect(plausibleArgs.filter(([n]) => n === 'copy')).toHaveLength(0);
  });

  it('copy event props are a closed set with no free text', async () => {
    await copyEmoji(entry, 'detail');
    const [, options] = plausibleArgs[0];
    expect(Object.keys(options.props).sort()).toEqual(['format', 'locale', 'source']);
    expect(['emoji', 'unicode', 'html', 'shortcode']).toContain(options.props.format);
    expect(['grid', 'search', 'detail', 'builder', 'recents', 'discovery']).toContain(
      options.props.source
    );
    expect(['en', 'ga']).toContain(options.props.locale);
  });

  it('copying still works when plausible is absent', async () => {
    delete (window as unknown as { plausible?: unknown }).plausible;
    await expect(copyEmoji(entry, 'grid')).resolves.toBe(true);
    expect(calls[0]).toMatch(/^clipboard:/);
  });

  it('a throwing plausible never breaks the copy', async () => {
    (window as unknown as { plausible: unknown }).plausible = () => {
      throw new Error('boom');
    };
    await expect(copyEmoji(entry, 'grid')).resolves.toBe(true);
  });
});

describe('analytics helpers', () => {
  it('bucketCount matches the spec buckets', () => {
    expect(bucketCount(1)).toBe('1');
    expect(bucketCount(2)).toBe('2-5');
    expect(bucketCount(5)).toBe('2-5');
    expect(bucketCount(6)).toBe('6-20');
    expect(bucketCount(20)).toBe('6-20');
    expect(bucketCount(21)).toBe('21-50');
    expect(bucketCount(50)).toBe('21-50');
  });

  it('currentLocale reads the path prefix', () => {
    expect(currentLocale()).toBe('en');
  });

  it('track is a silent no-op without window.plausible', () => {
    delete (window as unknown as { plausible?: unknown }).plausible;
    expect(() => track('search', { locale: 'en' })).not.toThrow();
  });
});
