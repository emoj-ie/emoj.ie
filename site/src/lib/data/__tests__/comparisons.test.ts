import { describe, it, expect } from 'vitest';
import { COMPARISONS, comparisonText } from '../comparisons';
import dataset from '../generated/emoji.json';

const slugs = new Set((dataset as { slug: string; isVariant?: boolean }[]).map((e) => e.slug));

describe('COMPARISONS', () => {
  it('every referenced emoji slug exists in the dataset', () => {
    for (const c of COMPARISONS) {
      expect(slugs.has(c.aSlug), `${c.slug}: ${c.aSlug}`).toBe(true);
      expect(slugs.has(c.bSlug), `${c.slug}: ${c.bSlug}`).toBe(true);
    }
  });

  it('slugs are unique and URL-safe', () => {
    const seen = new Set<string>();
    for (const c of COMPARISONS) {
      expect(c.slug).toMatch(/^[a-z0-9-]+$/);
      expect(seen.has(c.slug)).toBe(false);
      seen.add(c.slug);
    }
  });

  it('titles keep the page <title> within 60 characters', () => {
    for (const c of COMPARISONS) {
      expect(`${c.title}: the difference | emoj.ie`.length, c.slug).toBeLessThanOrEqual(60);
    }
  });

  it('Irish titles keep the page <title> within 65 characters', () => {
    for (const c of COMPARISONS) {
      const { title } = comparisonText(c, 'ga');
      expect(`${title}: an difríocht | emoj.ie`.length, c.slug).toBeLessThanOrEqual(65);
    }
  });

  it('difference copy is substantial and mentions both emoji, or names both flags', () => {
    const byChar = new Map(
      (dataset as { slug: string; emoji: string }[]).map((e) => [e.slug, e.emoji])
    );
    for (const c of COMPARISONS) {
      expect(c.difference.length, c.slug).toBeGreaterThan(120);
      if (c.slug.endsWith('-flag')) {
        for (const name of c.title.replace(/ flag$/, '').split(' vs '))
          expect(c.difference, c.slug).toContain(name.replace(/ian$/, ''));
        continue;
      }
      expect(c.difference, c.slug).toContain(byChar.get(c.aSlug)!);
      expect(c.difference, c.slug).toContain(byChar.get(c.bSlug)!);
    }
  });
});
