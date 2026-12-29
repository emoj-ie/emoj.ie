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
  // Flags. Named in words: many computers show a flag emoji as two letters.
  {
    slug: 'ireland-vs-cote-d-ivoire-flag',
    aSlug: 'ireland',
    bSlug: 'cote-d-ivoire',
    title: 'Ireland vs Côte d’Ivoire flag',
    difference:
      'The colours are the same and the order is reversed. Ireland’s starts with green at the pole, then white and orange. Côte d’Ivoire’s starts with orange, then white and green. The Irish flag is also longer: twice as wide as it is high.',
  },
  {
    slug: 'ireland-vs-italy-flag',
    aSlug: 'ireland',
    bSlug: 'italy',
    title: 'Ireland vs Italy flag',
    difference:
      'Look at the last stripe. Both start with green and white, but Ireland’s ends in orange and Italy’s ends in red. The Irish flag is also longer: twice as wide as it is high, where Italy’s is one and a half times.',
  },
  {
    slug: 'romania-vs-chad-flag',
    aSlug: 'romania',
    bSlug: 'chad',
    title: 'Romania vs Chad flag',
    difference:
      'Romania and Chad have almost the same flag: blue, yellow and red stripes standing upright. Chad’s blue is slightly darker. At emoji size it is very hard to tell them apart, so check the name before you copy one.',
  },
  {
    slug: 'indonesia-vs-monaco-flag',
    aSlug: 'indonesia',
    bSlug: 'monaco',
    title: 'Indonesia vs Monaco flag',
    difference:
      'Both are red over white. The difference is the shape: Indonesia’s is one and a half times as wide as it is high, and Monaco’s is closer to a square. As emoji they usually look the same, so check the name before you copy one.',
  },
  {
    slug: 'indonesia-vs-poland-flag',
    aSlug: 'indonesia',
    bSlug: 'poland',
    title: 'Indonesia vs Poland flag',
    difference:
      'One is the other upside down. Indonesia’s has red on top and white below. Poland’s has white on top and red below. If the red is on top it could also be Monaco.',
  },
  {
    slug: 'netherlands-vs-luxembourg-flag',
    aSlug: 'netherlands',
    bSlug: 'luxembourg',
    title: 'Netherlands vs Luxembourg flag',
    difference:
      'Both have red, white and blue stripes lying flat. The blue is the difference: the Netherlands uses a dark blue and Luxembourg a light, sky blue. The French flag has the same colours standing upright.',
  },
  {
    slug: 'australia-vs-new-zealand-flag',
    aSlug: 'australia',
    bSlug: 'new-zealand',
    title: 'Australia vs New Zealand flag',
    difference:
      'Count the stars. Both are dark blue with the Union Jack in the corner and the Southern Cross. Australia’s has six white stars, with a large one under the Union Jack. New Zealand’s has four red stars edged in white.',
  },
  {
    slug: 'mali-vs-guinea-flag',
    aSlug: 'mali',
    bSlug: 'guinea',
    title: 'Mali vs Guinea flag',
    difference:
      'The colours are the same and the order is reversed. Mali’s goes green, yellow, red from the pole. Guinea’s goes red, yellow, green. Senegal’s is in the same order as Mali’s, with a green star in the middle.',
  },
  {
    slug: 'senegal-vs-mali-flag',
    aSlug: 'senegal',
    bSlug: 'mali',
    title: 'Senegal vs Mali flag',
    difference:
      'Look for the star. Both have green, yellow and red stripes standing upright, in the same order. Senegal’s has a green star in the middle of the yellow stripe. Mali’s has nothing on it.',
  },
  {
    slug: 'slovenia-vs-slovakia-flag',
    aSlug: 'slovenia',
    bSlug: 'slovakia',
    title: 'Slovenia vs Slovakia flag',
    difference:
      'Look at the shield. Both have white, blue and red stripes. Slovenia’s shield is small, near the top, and shows a mountain with three gold stars. Slovakia’s is larger and shows a white double cross on three hills.',
  },
  {
    slug: 'norway-vs-iceland-flag',
    aSlug: 'norway',
    bSlug: 'iceland',
    title: 'Norway vs Iceland flag',
    difference:
      'The red and blue are swapped. Norway’s is red with a blue cross. Iceland’s is blue with a red cross. In both, the cross is edged in white and sits closer to the pole.',
  },
  {
    slug: 'qatar-vs-bahrain-flag',
    aSlug: 'qatar',
    bSlug: 'bahrain',
    title: 'Qatar vs Bahrain flag',
    difference:
      'Both have a white band with a zigzag edge. Qatar’s is maroon, with nine white points, and is unusually long. Bahrain’s is bright red, with five white points.',
  },
  {
    slug: 'cuba-vs-puerto-rico-flag',
    aSlug: 'cuba',
    bSlug: 'puerto-rico',
    title: 'Cuba vs Puerto Rico flag',
    difference:
      'The same design with the red and blue swapped. Cuba’s has blue and white stripes with a red triangle. Puerto Rico’s has red and white stripes with a blue triangle. Both have one white star.',
  },
  {
    slug: 'united-states-vs-liberia-flag',
    aSlug: 'united-states',
    bSlug: 'liberia',
    title: 'United States vs Liberia flag',
    difference:
      'Look at the blue corner. The flag of the United States has 50 small stars and 13 stripes. Liberia’s has one large star and 11 stripes. Liberia was founded by freed Black Americans, and its flag is based on the American one.',
  },
  {
    slug: 'india-vs-niger-flag',
    aSlug: 'india',
    bSlug: 'niger',
    title: 'India vs Niger flag',
    difference:
      'Look at the middle. Both have orange, white and green stripes. India’s has a dark blue wheel with 24 spokes. Niger’s has a plain orange circle, and is closer to a square.',
  },
  {
    slug: 'colombia-vs-ecuador-flag',
    aSlug: 'colombia',
    bSlug: 'ecuador',
    title: 'Colombia vs Ecuador flag',
    difference:
      'Look for the coat of arms. Both have a wide yellow stripe with blue and red below. Colombia’s has nothing on it. Ecuador’s has a coat of arms with a condor. Venezuela’s has three equal stripes and an arc of stars.',
  },
  {
    slug: 'austria-vs-latvia-flag',
    aSlug: 'austria',
    bSlug: 'latvia',
    title: 'Austria vs Latvia flag',
    difference:
      'Both are red, white and red. Austria’s is a bright red with three equal stripes. Latvia’s is a dark red, close to brown, and its white stripe is much thinner.',
  },
  {
    slug: 'costa-rica-vs-thailand-flag',
    aSlug: 'costa-rica',
    bSlug: 'thailand',
    title: 'Costa Rica vs Thailand flag',
    difference:
      'The same pattern with the colours swapped. Costa Rica’s has a wide red stripe in the middle and blue at the edges. Thailand’s has a wide blue stripe in the middle and red at the edges.',
  },
  {
    slug: 'el-salvador-vs-nicaragua-flag',
    aSlug: 'el-salvador',
    bSlug: 'nicaragua',
    title: 'El Salvador vs Nicaragua flag',
    difference:
      'Look at the emblem. Both have blue, white and blue stripes. El Salvador’s emblem has a wreath and flags around a triangle. Nicaragua’s is a plain triangle inside a ring of words. Honduras has five stars instead.',
  },
  {
    slug: 'italy-vs-mexico-flag',
    aSlug: 'italy',
    bSlug: 'mexico',
    title: 'Italy vs Mexico flag',
    difference:
      'Look at the middle. Both have green, white and red stripes standing upright. Mexico’s has an eagle on a cactus eating a snake, and its green is darker. Italy’s has nothing on it.',
  },
  {
    slug: 'belgium-vs-germany-flag',
    aSlug: 'belgium',
    bSlug: 'germany',
    title: 'Belgium vs Germany flag',
    difference:
      'Look at which way the stripes run. Belgium’s stand upright: black, yellow, red. Germany’s lie flat: black on top, then red, then gold. The order of the colours is different too.',
  },
  {
    slug: 'palestinian-territories-vs-jordan-flag',
    aSlug: 'palestinian-territories',
    bSlug: 'jordan',
    title: 'Palestinian vs Jordanian flag',
    difference:
      'Look for the star. Both have black, white and green stripes with a red triangle at the pole. Jordan’s has a small white star with seven points on the triangle. The Palestinian flag has no star.',
  },
];

/** A comparison's title and text in the page's language. */
export const comparisonText = (
  c: Comparison,
  locale: Locale
): { title: string; difference: string } => (locale === 'ga' ? COMPARISONS_GA[c.slug] : c);
