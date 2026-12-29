import { describe, expect, it } from 'vitest';
import { describeEmoji } from '../meaning';
import { detailPageTitle } from '../page-title';

describe('describeEmoji', () => {
  it('plain smiley reads naturally with keywords', () => {
    const text = describeEmoji({
      annotation: 'grinning face',
      group: 'smileys-emotion',
      subgroup: 'face-smiling',
      cldrKeywords: ['face', 'grin', 'grinning face'],
      tags: ['happy', 'smile'],
    });
    expect(text).toContain('The grinning face emoji');
    expect(text).toContain('one of the happy faces group');
    // "grinning face" (the annotation itself) must not be listed as a usage.
    expect(text).not.toMatch(/used for .*grinning face/);
  });

  it('flag pages never read "used for flag and flag"', () => {
    const text = describeEmoji({
      annotation: 'Ireland',
      group: 'flags',
      subgroup: 'country-flag',
      cldrKeywords: ['flag'],
      tags: ['IE', 'flag'],
    });
    expect(text).toContain('The flag of Ireland');
    expect(text).not.toContain('used for flag');
  });

  it('generic flag entries (annotation contains "flag") use the fallback', () => {
    const text = describeEmoji({
      annotation: 'pirate flag',
      group: 'flags',
      subgroup: 'flag',
      cldrKeywords: ['flag', 'Jolly Roger'],
      tags: [],
    });
    expect(text).toContain('The pirate flag emoji');
    expect(text).not.toContain('flag of pirate flag');
  });

  it('symbols get the symbol template', () => {
    const text = describeEmoji({
      annotation: 'recycling symbol',
      group: 'symbols',
      subgroup: 'other-symbol',
      cldrKeywords: ['recycle'],
      tags: [],
    });
    expect(text).toContain('The recycling symbol.');
    expect(text).not.toContain('symbol symbol');
    expect(text).toContain('recycle');
  });

  it('ZWJ profession reads naturally', () => {
    const text = describeEmoji({
      annotation: 'cook',
      group: 'people-body',
      subgroup: 'person-role',
      cldrKeywords: ['chef', 'cook'],
      tags: [],
    });
    expect(text).toContain('The cook emoji');
    expect(text).toContain('one of the jobs group');
    expect(text).toContain('chef');
  });

  it('keyword-less entries still get a complete sentence', () => {
    const text = describeEmoji({
      annotation: 'mysterious thing',
      group: 'objects',
      subgroup: 'tool',
      cldrKeywords: [],
      tags: [],
    });
    expect(text).toMatch(/\.$/);
    expect(text.length).toBeGreaterThan(40);
  });
});

describe('detailPageTitle', () => {
  it('keeps short names intact and within 60 chars', () => {
    const title = detailPageTitle('fire');
    expect(title).toBe('fire emoji — copy, meaning, PNG | emoj.ie');
    expect(title.length).toBeLessThanOrEqual(60);
  });

  it('truncates long annotations gracefully at a word boundary', () => {
    const title = detailPageTitle('family man woman girl boy with extremely long descriptive name');
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title).toContain('…');
    expect(title).toContain('emoji — copy, meaning, PNG | emoj.ie');
  });
});
