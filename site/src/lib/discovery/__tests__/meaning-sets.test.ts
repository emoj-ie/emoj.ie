import { describe, it, expect } from 'vitest';
import { FLAGS } from '../../data/flag-meanings';
import dataset from '../../data/generated/emoji.json';
import { CONTINENTS, MEANING_SETS } from '../meaning-sets';

describe('lists of meanings', () => {
  it('list every flag once', () => {
    const listed = CONTINENTS.flatMap((c) => c.flags.split(' '));
    // The United Nations is with the other flags.
    expect([...listed, 'UN'].sort()).toEqual([...Object.keys(FLAGS), 'IE'].sort());
  });

  it('use groups that exist, and leave out no face, hand, animal or food', () => {
    const used = MEANING_SETS.flatMap((s) => s.groups.flat());
    const real = new Set(
      (dataset as { group: string; subgroup: string }[])
        .filter((e) => !e.group.startsWith('extras-'))
        .map((e) => e.subgroup)
    );
    expect(used.filter((key) => !real.has(key))).toEqual([]);
    const wanted = [...real].filter(
      (key) => /^(face-|hand|animal-|food-)/.test(key) || /^(cat|monkey)-face$/.test(key)
    );
    expect(wanted.filter((key) => !used.includes(key))).toEqual([]);
  });

  it('fit a search result', () => {
    for (const s of MEANING_SETS)
      for (const words of [s.en, s.ga]) {
        expect(`${words.seo} | emoj.ie`.length, s.slug).toBeLessThanOrEqual(65);
        expect(words.description.length, s.slug).toBeLessThanOrEqual(160);
      }
  });
});
