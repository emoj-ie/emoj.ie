/** Pages that list what each emoji of one kind means. */
import type { Tile } from '../data/tiles';

interface Words {
  title: string;
  /** The page's <title>, without the site name. */
  seo: string;
  description: string;
}

export interface MeaningSet {
  slug: string;
  glyph: string;
  world: string;
  preview: string;
  /** Unicode subgroups in reading order; a list shares one heading. */
  groups: string[][];
  en: Words;
  ga: Words;
}

/** One emoji in a list of meanings. */
export interface Meaning {
  tile: Tile;
  meaning: string;
  /** The date it belongs to, in a list of days. */
  when?: string;
}

export const MEANING_SETS: MeaningSet[] = [
  {
    slug: 'faces',
    glyph: '😀',
    world: 'smileys-emotion',
    preview: '😀 😍 😭 🙄',
    groups: [
      ['face-smiling'],
      ['face-affection'],
      ['face-tongue'],
      ['face-hand'],
      ['face-neutral-skeptical'],
      ['face-sleepy'],
      ['face-unwell'],
      ['face-hat', 'face-glasses'],
      ['face-concerned'],
      ['face-negative'],
      ['face-costume'],
      ['cat-face', 'monkey-face'],
    ],
    en: {
      title: 'Smiley face meanings',
      seo: 'Smiley face meanings: what every face emoji means',
      description:
        'What every smiley and face emoji means, from happy and loving faces to sad, sick and angry ones. Tap a face to copy it.',
    },
    ga: {
      title: 'Bríonna na n-aghaidheanna',
      seo: 'Bríonna na n-aghaidheanna emoji',
      description:
        'Na haghaidheanna emoji ar fad, le hainm agus eochairfhocail do gach ceann. Tapáil aghaidh lena cóipeáil.',
    },
  },
  {
    slug: 'hands',
    glyph: '🤝',
    world: 'people-body',
    preview: '👍 🙏 🤞 🫶',
    groups: [
      ['hand-fingers-open'],
      ['hand-fingers-partial'],
      ['hand-single-finger'],
      ['hand-fingers-closed'],
      ['hands'],
      ['hand-prop'],
    ],
    en: {
      title: 'Hand emoji meanings',
      seo: 'Hand emoji meanings: what every gesture means',
      description:
        'What every hand emoji means: waves, thumbs up, crossed fingers, pointing hands, fists, folded hands and heart hands. Tap one to copy it.',
    },
    ga: {
      title: 'Bríonna na lámh',
      seo: 'Bríonna na lámh emoji',
      description:
        'Na lámha emoji ar fad, le hainm agus eochairfhocail do gach ceann. Tapáil lámh lena cóipeáil.',
    },
  },
  {
    slug: 'animals',
    glyph: '🦊',
    world: 'animals-nature',
    preview: '🐶 🦋 🦉 🐢',
    groups: [
      ['animal-mammal'],
      ['animal-bird'],
      ['animal-marine'],
      ['animal-reptile', 'animal-amphibian'],
      ['animal-bug'],
    ],
    en: {
      title: 'Animal emoji meanings',
      seo: 'Animal emoji meanings: what every animal means',
      description:
        'What every animal emoji means, and what people use it for: mammals, birds, sea life, reptiles and bugs. Tap an animal to copy it.',
    },
    ga: {
      title: 'Bríonna na n-ainmhithe',
      seo: 'Bríonna na n-ainmhithe emoji',
      description:
        'Na hainmhithe emoji ar fad, le hainm agus eochairfhocail do gach ceann. Tapáil ainmhí lena chóipeáil.',
    },
  },
  {
    slug: 'food',
    glyph: '🍕',
    world: 'food-drink',
    preview: '🍕 🍓 🍺 🎂',
    groups: [
      ['food-fruit'],
      ['food-vegetable'],
      ['food-prepared'],
      ['food-asian'],
      ['food-marine'],
      ['food-sweet'],
      ['drink'],
      ['dishware'],
    ],
    en: {
      title: 'Food emoji meanings',
      seo: 'Food emoji meanings: what every food and drink means',
      description:
        'What every food and drink emoji means, including the ones people use for something else. Tap one to copy it.',
    },
    ga: {
      title: 'Bríonna an bhia',
      seo: 'Bríonna an bhia emoji',
      description:
        'Gach emoji bia agus dí, le hainm agus eochairfhocail do gach ceann. Tapáil ceann lena chóipeáil.',
    },
  },
  {
    slug: 'flags',
    glyph: '🏁',
    world: 'flags',
    preview: '🏴‍☠️ 🏳️‍🌈 🏁 🚩',
    groups: [],
    en: {
      title: 'Flag emoji meanings',
      seo: 'Flag emoji meanings: every country flag described',
      description:
        'What is on every country’s flag, by continent, and which flags look alike. Tap a flag to copy it.',
    },
    ga: {
      title: 'Bríonna na mbratach',
      seo: 'Na bratacha emoji ar fad, de réir ilchríche',
      description:
        'Bratach gach tíre de réir ilchríche: an Eoraip, an Afraic, an Áise, Meiriceá agus an Aigéine. Tapáil bratach lena cóipeáil.',
    },
  },
];

/** Where each flag is listed. A country on two continents is listed once. */
export const CONTINENTS: { en: string; ga: string; flags: string }[] = [
  {
    en: 'Europe',
    ga: 'An Eoraip',
    flags:
      'IE AD AL AT AX BA BE BG BY CH CQ CY CZ DE DK EE ES EU FI FO FR GB GG GI GR HR HU IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM UA VA XK',
  },
  {
    en: 'Africa',
    ga: 'An Afraic',
    flags:
      'AC AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EA EG EH ER ET GA GH GM GN GQ GW IC KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL SN SO SS ST SZ TA TD TG TN TZ UG YT ZA ZM ZW',
  },
  {
    en: 'Asia and the Middle East',
    ga: 'An Áise agus an Meánoirthear',
    flags:
      'AE AF AM AZ BD BH BN BT CN DG GE HK ID IL IN IO IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE',
  },
  {
    en: 'The Americas',
    ga: 'Meiriceá',
    flags:
      'AG AI AR AW BB BL BM BO BQ BR BS BZ CA CL CO CR CU CW DM DO EC FK GD GF GL GP GT GY HN HT JM KN KY LC MF MQ MS MX NI PA PE PM PR PY SR SV SX TC TT US UY VC VE VG VI',
  },
  {
    en: 'Oceania and Antarctica',
    ga: 'An Aigéine agus an Antartaice',
    flags:
      'AQ AS AU BV CC CK CP CX FJ FM GS GU HM KI MH MP NC NF NR NU NZ PF PG PN PW SB TF TK TO TV UM VU WF WS',
  },
];

export const meaningSet = (slug: string) => MEANING_SETS.find((s) => s.slug === slug);
