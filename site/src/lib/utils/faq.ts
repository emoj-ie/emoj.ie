/**
 * Per-emoji FAQ blocks (issue #76): the detail page's existing facts
 * (meaning copy, copy/shortcode instructions, version) restructured as
 * visible question/answer pairs, with matching FAQPage JSON-LD built from
 * the SAME array so the schema can never claim text the page doesn't show.
 *
 * GA strings follow the issue #24 philosophy: deliberately simple patterns
 * that need no initial mutation of the interpolated name ("Cad a
 * chiallaíonn X?", "Conas X a chóipeáil?", "Cathain a cuireadh X leis?").
 */

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqInput {
  locale: 'en' | 'ga';
  /** Locale-facing name (GA name on /ga/ pages). */
  displayName: string;
  /** Left empty where the device may lack it and would print an empty box. */
  emoji: string;
  /** The page's meaning copy, already locale-appropriate. */
  meaning: string;
  /** Wrapped GITHUB shortcode, e.g. ":shamrock:", or '' when none exists.
   * Named as GitHub's alone in the answer: for 453 emoji the Slack/Discord
   * aliases differ (🇮🇪 is :ireland: / :flag-ie: / :flag_ie:) — the code
   * tiles carry those. */
  shortcode?: string;
  /** A country flag's two letters, or ''. */
  letters?: string;
  emojiVersion?: string;
  unicodeVersion?: string;
}

export function buildFaq(input: FaqInput): FaqItem[] {
  const { locale, displayName, emoji, meaning, shortcode, letters, emojiVersion, unicodeVersion } =
    input;
  const items: FaqItem[] = [];

  if (locale === 'ga') {
    items.push({ q: `Cad a chiallaíonn ${displayName}?`, a: meaning });
    items.push({
      q: `Conas ${displayName} a chóipeáil?`,
      a:
        `Tapáil Cóipeáil ag barr an leathanaigh chun ${emoji || 'an emoji'} a chur ar an ngearrthaisce.` +
        (shortcode ? ` Ar GitHub, clóscríobh ${shortcode}.` : ''),
    });
    if (emojiVersion || unicodeVersion) {
      items.push({
        q: `Cathain a cuireadh ${displayName} leis?`,
        a: emojiVersion
          ? `Cuireadh leis in Emoji ${emojiVersion}${unicodeVersion ? ` (Unicode ${unicodeVersion})` : ''}.`
          : `Cuireadh leis in Unicode ${unicodeVersion}.`,
      });
    }
    return items;
  }

  items.push({ q: `What does the ${displayName} emoji mean?`, a: meaning });
  items.push({
    q: `How do you copy the ${displayName} emoji?`,
    a:
      `Tap Copy at the top of this page to put ${emoji || 'the emoji'} on your clipboard.` +
      (shortcode ? ` On GitHub, type ${shortcode}.` : ''),
  });
  if (letters) {
    items.push({
      q: `Why does it show as ${letters}?`,
      a: `The emoji is made of the letters ${letters}. Most Windows computers have no flag pictures, so they show the letters. Phones and Macs show the flag.`,
    });
  }
  if (emojiVersion || unicodeVersion) {
    items.push({
      q: `When was the ${displayName} emoji added?`,
      a: emojiVersion
        ? `It was added in Emoji ${emojiVersion}${unicodeVersion ? ` (Unicode ${unicodeVersion})` : ''}.`
        : `It was added in Unicode ${unicodeVersion}.`,
    });
  }
  return items;
}

/** FAQPage schema built from the page's visible FAQ array — never from
 * separate copy, so schema text always matches what the page shows. Lives
 * here (not seo.ts) so it ships only with the detail route, not the home
 * bundle, whose script budget is fixed. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function faqSchema(items: FaqItem[]): Record<string, any> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}
