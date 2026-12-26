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
    expect(faq[1].a).toContain(':shamrock:');
    expect(faq[2].a).toBe('It was added in Emoji 1.0 (Unicode 4.1).');
  });

  it('GA: Irish questions using the Irish display name', () => {
    const faq = buildFaq({ locale: 'ga', ...base, displayName: 'seamróg', meaning: 'Brí.' });
    expect(faq[0].q).toBe('Cad a chiallaíonn seamróg?');
    expect(faq[1].q).toBe('Conas seamróg a chóipeáil?');
    expect(faq[2].q).toBe('Cathain a cuireadh seamróg leis?');
  });

  it('omits the version Q/A when no version exists (extras)', () => {
    const faq = buildFaq({ locale: 'en', ...base, emojiVersion: undefined, unicodeVersion: undefined });
    expect(faq).toHaveLength(2);
  });

  it('omits the shortcode sentence when none exists', () => {
    const faq = buildFaq({ locale: 'en', ...base, shortcode: '' });
    expect(faq[1].a).not.toContain('GitHub');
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
