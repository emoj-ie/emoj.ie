import { describe, expect, it } from 'vitest';
import { COMPARISONS } from '../../data/comparisons';
import { COLLECTIONS } from '../../discovery/collections';
import { COLLECTIONS_GA, COMPARISONS_GA } from '../ga-editorial';

describe('Irish text', () => {
  it('covers every collection and comparison, and nothing else', () => {
    expect(Object.keys(COLLECTIONS_GA).sort()).toEqual(COLLECTIONS.map((c) => c.slug).sort());
    expect(Object.keys(COMPARISONS_GA).sort()).toEqual(COMPARISONS.map((c) => c.slug).sort());
  });
});
