import { describe, it, expect } from 'vitest';
import { buildFaq, faqSchema } from '../faq';

const base = {
  displayName: 'shamrock',
  emoji: '☘️',
  meaning: 'The shamrock emoji shows a three-leafed clover.',
  shortcode: ':shamrock:',
  emojiVersion: '1.0',
  unicodeVersion: '4.1',
};

describe('buildFaq', () => {
  it('EN: three Q/As with meaning, copy path and version', () => {
    const faq = buildFaq({ locale: 'en', ...base });
    expect(faq).toHaveLength(3);
    expect(faq[0].q).toBe('What does the shamrock emoji mean?');
    expect(faq[0].a).toBe(base.meaning);
    expect(faq[1].a).toContain('☘️');
    expect(faq[1].a).toContain('Tap Copy');
    expect(faq[1].a).toContain('On GitHub, type :shamrock:');
    // 453 emoji have diverging Slack/Discord aliases — never claim them here.
    expect(faq[1].a).not.toMatch(/Slack|Discord/);
    expect(faq[2].a).toBe('It was added in Emoji 1.0 (Unicode 4.1).');
  });

  it('GA: Irish questions using the Irish display name', () => {
    const faq = buildFaq({ locale: 'ga', ...base, displayName: 'seamróg', meaning: 'Brí.' });
    expect(faq[0].q).toBe('Cad a chiallaíonn seamróg?');
    expect(faq[1].q).toBe('Conas seamróg a chóipeáil?');
    expect(faq[2].q).toBe('Cathain a cuireadh seamróg leis?');
  });

  it('omits the version Q/A when no version exists (extras)', () => {
    const faq = buildFaq({
      locale: 'en',
      ...base,
      emojiVersion: undefined,
      unicodeVersion: undefined,
    });
    expect(faq).toHaveLength(2);
  });

  it('explains the letters a flag shows as on Windows, for flags only', () => {
    const faq = buildFaq({ locale: 'en', ...base, letters: 'IE' });
    expect(faq.map((f) => f.q)).toContain('Why does it show as IE?');
    expect(buildFaq({ locale: 'en', ...base }).some((f) => /show as/.test(f.q))).toBe(false);
  });

  it('says "the emoji" where the character may not show', () => {
    expect(buildFaq({ locale: 'en', ...base, emoji: '' })[1].a).toContain('to put the emoji on');
    expect(buildFaq({ locale: 'ga', ...base, emoji: '' })[1].a).toContain('chun an emoji a chur');
  });

  it('omits the shortcode sentence when none exists', () => {
    const faq = buildFaq({ locale: 'en', ...base, shortcode: '' });
    expect(faq[1].a).not.toContain('GitHub');
  });

  it('never claims Slack/Discord for a diverging-alias fixture (🇮🇪)', () => {
    const faq = buildFaq({
      locale: 'en',
      displayName: 'flag: Ireland',
      emoji: '🇮🇪',
      meaning: 'The flag of Ireland.',
      shortcode: ':ireland:',
    });
    expect(faq[1].a).toContain('On GitHub, type :ireland:');
    expect(faq[1].a).not.toMatch(/Slack|Discord/);
    const ga = buildFaq({
      locale: 'ga',
      displayName: 'bratach: Éire',
      emoji: '🇮🇪',
      meaning: 'Bratach na hÉireann.',
      shortcode: ':ireland:',
    });
    expect(ga[1].a).toContain('Ar GitHub, clóscríobh :ireland:');
    expect(ga[1].a).not.toMatch(/Slack|Discord/);
    expect(ga[1].a).toContain('Tapáil Cóipeáil');
  });
});

describe('faqSchema', () => {
  it('mirrors the visible array exactly', () => {
    const faq = buildFaq({ locale: 'en', ...base });
    const schema = faqSchema(faq);
    expect(schema['@type']).toBe('FAQPage');
    expect(schema.mainEntity).toHaveLength(faq.length);
    expect(schema.mainEntity[0].name).toBe(faq[0].q);
    expect(schema.mainEntity[0].acceptedAnswer.text).toBe(faq[0].a);
  });
});
