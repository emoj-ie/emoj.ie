/**
 * Curated emoji comparison pages (issue #76 item 2): the pairs people
 * genuinely mix up or ask answer engines to tell apart. Unlike meaning.ts
 * (template-generated), the `difference` copy here is hand-curated
 * editorial, like collection blurbs — each states the visual difference
 * first, then how usage differs in practice.
 *
 * Slugs must exist in the generated dataset; a unit test enforces it.
 * The Irish text is in i18n/ga-editorial.ts.
 */

import { COMPARISONS_GA } from '../i18n/ga-editorial';
import type { Locale } from '../i18n/messages';

export interface Comparison {
  /** URL slug: /compare/{slug}/ */
  slug: string;
  aSlug: string;
  bSlug: string;
  /** Short plain-text pair name for <title> (no emoji, ≤40 chars). */
  title: string;
  /** Hand-curated difference copy: visual difference, then usage. */
  difference: string;
}

export const COMPARISONS: Comparison[] = [
  {
    slug: 'shamrock-vs-four-leaf-clover',
    aSlug: 'shamrock',
    bSlug: 'four-leaf-clover',
    title: 'Shamrock vs four-leaf clover',
    difference:
      'Count the leaves: the shamrock ☘️ has three, the clover 🍀 has four. The shamrock is the symbol of Ireland and St. Patrick — reach for it for anything Irish. The four-leaf clover is the lucky charm: wish someone luck with 🍀, wish them a happy St. Patrick’s Day with ☘️.',
  },
  {
    slug: 'grinning-face-vs-grinning-face-with-big-eyes',
    aSlug: 'grinning-face',
    bSlug: 'grinning-face-with-big-eyes',
    title: 'Grinning face vs big eyes',
    difference:
      'The difference is the eyes: 😀 has calm, oval eyes, while 😃 opens them wide. In practice 😀 reads as plain, easy cheerfulness and 😃 adds a note of excitement or pleasant surprise — the face you make when the good news just arrived.',
  },
  {
    slug: 'beaming-face-vs-grinning-face-with-smiling-eyes',
    aSlug: 'beaming-face-with-smiling-eyes',
    bSlug: 'grinning-face-with-smiling-eyes',
    title: 'Beaming vs grinning, smiling eyes',
    difference:
      'Both squeeze their eyes into happy arcs; the mouths differ. 😁 bares a full grid of teeth — a beam that can read proud, cheeky or slightly unhinged, and it often follows a joke at someone’s expense. 😄 opens its mouth in a warm laugh and stays unambiguously friendly.',
  },
  {
    slug: 'face-with-tears-of-joy-vs-rolling-on-the-floor-laughing',
    aSlug: 'face-with-tears-of-joy',
    bSlug: 'rolling-on-the-floor-laughing',
    title: 'Tears of joy vs ROFL',
    difference:
      '😂 laughs upright with a tear on each cheek; 🤣 is tipped over sideways, laughing too hard to sit straight. Use 😂 for everyday “that’s funny” and 🤣 when you want to escalate — it is the stronger, more physical laugh. Stack either for emphasis.',
  },
  {
    slug: 'loudly-crying-face-vs-crying-face',
    aSlug: 'loudly-crying-face',
    bSlug: 'crying-face',
    title: 'Loudly crying vs crying',
    difference:
      '😢 sheds a single quiet tear; 😭 cries rivers with its mouth wide open. 😢 reads as genuine, contained sadness. 😭 is the dramatic one — real devastation, but just as often exaggerated feeling of any kind, including “this is so beautiful I can’t cope”.',
  },
  {
    slug: 'red-heart-vs-heart-suit',
    aSlug: 'red-heart',
    bSlug: 'heart-suit',
    title: 'Red heart vs heart suit',
    difference:
      '❤️ is the classic red heart; ♥️ is the hearts suit from playing cards, and on many platforms it renders slightly flatter, like the pip on a card. For affection, stick with ❤️ — ♥️ belongs with ♠️ ♦️ ♣️ when you’re talking cards, though plenty of people use the two interchangeably.',
  },
  {
    slug: 'folded-hands-vs-raising-hands',
    aSlug: 'folded-hands',
    bSlug: 'raising-hands',
    title: 'Folded hands vs raising hands',
    difference:
      '🙏 presses two palms together — please, thank you, prayer or hope (and despite the legend, it isn’t two people high-fiving). 🙌 throws both hands in the air in celebration: praise, victory, “finally!”. If you’re asking or thanking, it’s 🙏; if you’re celebrating, it’s 🙌.',
  },
  {
    slug: 'thumbs-up-vs-ok-hand',
    aSlug: 'thumbs-up',
    bSlug: 'ok-hand',
    title: 'Thumbs up vs OK hand',
    difference:
      '👍️ is general approval: yes, agreed, sounds good. 👌 makes the finger-and-thumb ring that means “exactly right” — precision rather than plain assent, closer to “perfect” or “chef’s kiss” than to “fine”. In terse replies 👍️ can read curt; 👌 keeps a touch more warmth.',
  },
  {
    slug: 'confounded-face-vs-confused-face',
    aSlug: 'confounded-face',
    bSlug: 'confused-face',
    title: 'Confounded vs confused',
    difference:
      '😖 scrunches its whole face shut in frustration — overwhelmed, exasperated, “argh”. 😕 just tilts its mouth, mildly puzzled or unconvinced. Pick 😕 for “hmm, that doesn’t seem right” and 😖 for “this is actively doing my head in”.',
  },
  {
    slug: 'sleepy-face-vs-sleeping-face',
    aSlug: 'sleepy-face',
    bSlug: 'sleeping-face',
    title: 'Sleepy vs sleeping',
    difference:
      '😪 is drowsy but awake — the bubble from its nose is a manga convention for dozing off, not a tear. 😴 is properly asleep, complete with zzz. Use 😪 for “I’m exhausted” and 😴 for “good night”, “asleep”, or as commentary that something is boring.',
  },
  {
    slug: 'face-with-crossed-out-eyes-vs-face-with-spiral-eyes',
    aSlug: 'face-with-crossed-out-eyes',
    bSlug: 'face-with-spiral-eyes',
    title: 'Crossed-out eyes vs spiral eyes',
    difference:
      '😵 has X’s for eyes — knocked out, floored, “I can’t believe what I just saw”. 😵‍💫 swaps them for spirals: dizzy, disoriented, head spinning from too much information. For shock, use 😵; for overwhelm and confusion, 😵‍💫.',
  },
  {
    slug: 'smiling-face-with-hearts-vs-smiling-face-with-heart-eyes',
    aSlug: 'smiling-face-with-hearts',
    bSlug: 'smiling-face-with-heart-eyes',
    title: 'Hearts around vs heart eyes',
    difference:
      '🥰 smiles softly inside a cloud of small hearts — warm, settled affection, “you’re lovely”. 😍 replaces its eyes with hearts entirely: instant, intense infatuation, “I LOVE this”. 🥰 is tenderness; 😍 is desire turned all the way up.',
  },
  {
    slug: 'skull-vs-skull-and-crossbones',
    aSlug: 'skull',
    bSlug: 'skull-and-crossbones',
    title: 'Skull vs skull and crossbones',
    difference:
      '💀 is a bare skull, and in modern slang it rarely means death at all — it is “I’m dead”, the successor to 😂 for something hilariously funny. ☠️ adds the crossed bones and keeps the older, literal sense: danger, poison, pirates. Jokes get 💀; hazards get ☠️.',
  },
  {
    slug: 'clapping-hands-vs-raising-hands',
    aSlug: 'clapping-hands',
    bSlug: 'raising-hands',
    title: 'Clapping vs raising hands',
    difference:
      '👏 is applause — congratulations, well done (and, typed between words, 👏 emphatic 👏 delivery 👏). 🙌 lifts both hands skyward in triumph or praise: “yes!”, “hallelujah”, “we did it”. Clap for someone else’s win; raise both hands when it’s a shared one.',
  },
];

/** A comparison's title and text in the page's language. */
export const comparisonText = (
  c: Comparison,
  locale: Locale
): { title: string; difference: string } => (locale === 'ga' ? COMPARISONS_GA[c.slug] : c);
