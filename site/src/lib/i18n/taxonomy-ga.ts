/**
 * Irish display names for the emoji taxonomy (issue #24).
 *
 * CLDR localizes emoji names and keywords but not the Unicode group /
 * subgroup labels, so these are authored here. Simple noun phrases,
 * lowercase apart from proper nouns, matching how the EN labels read.
 *
 * ⚠️ OWNER REVIEW: all strings below await a fluent-speaker check (one
 * pass, flagged on the PR). Keys missing from these maps fall back to the
 * humanized EN key, so an incomplete review never breaks a page.
 */

export const CATEGORY_NAMES_GA: Record<string, string> = {
  'smileys-emotion': 'Straoiseoga agus Mothúcháin',
  'people-body': 'Daoine agus an Corp',
  'animals-nature': 'Ainmhithe agus an Dúlra',
  'food-drink': 'Bia agus Deoch',
  'travel-places': 'Taisteal agus Áiteanna',
  activities: 'Gníomhaíochtaí',
  objects: 'Rudaí',
  symbols: 'Siombailí',
  flags: 'Bratacha',
  component: 'Comhpháirteanna',
};

export const SUBGROUP_NAMES_GA: Record<string, string> = {
  // smileys-emotion
  'face-smiling': 'aghaidheanna ag gáire',
  'face-affection': 'aghaidheanna ceanúla',
  'face-tongue': 'aghaidheanna spraíúla',
  'face-hand': 'aghaidheanna le lámh',
  'face-neutral-skeptical': 'aghaidheanna neamhchinnte',
  'face-sleepy': 'aghaidheanna tuirseacha',
  'face-unwell': 'aghaidheanna tinne',
  'face-hat': 'aghaidheanna le hata',
  'face-glasses': 'aghaidheanna le spéaclaí',
  'face-concerned': 'aghaidheanna brónacha agus buartha',
  'face-negative': 'aghaidheanna feargacha',
  'face-costume': 'taibhsí agus róbait',
  'cat-face': 'aghaidheanna cait',
  'monkey-face': 'aghaidheanna moncaí',
  emotion: 'pléascanna agus boilgeoga',
  heart: 'croíthe',
  // people-body
  'hand-fingers-open': 'lámha ar oscailt',
  'hand-fingers-partial': 'comharthaí láimhe',
  'hand-single-finger': 'méara ag pointeáil',
  'hand-fingers-closed': 'doirn agus ordóga',
  hands: 'bualadh bos agus guí',
  'hand-prop': 'scríobh agus féiníní',
  'body-parts': 'baill choirp',
  person: 'daoine',
  'person-gesture': 'daoine ag gothaíocht',
  'person-role': 'poist',
  'person-fantasy': 'daoine fantaisíochta',
  'person-activity': 'daoine ag gluaiseacht',
  'person-sport': 'lucht spóirt',
  'person-resting': 'daoine ag ligean a scíthe',
  'person-symbol': 'siombailí daoine',
  family: 'lánúineacha agus teaghlaigh',
  // animals-nature
  'animal-mammal': 'mamaigh',
  'animal-bird': 'éin',
  'animal-amphibian': 'froganna',
  'animal-reptile': 'reiptílí',
  'animal-marine': 'ainmhithe mara',
  'animal-bug': 'feithidí',
  'plant-flower': 'bláthanna',
  'plant-other': 'plandaí',
  // food-drink
  'food-fruit': 'torthaí',
  'food-vegetable': 'glasraí',
  'food-prepared': 'béilí agus sneaiceanna',
  'food-asian': 'bia na hÁise',
  'food-marine': 'bia mara',
  'food-sweet': 'milseáin',
  drink: 'deochanna',
  dishware: 'gréithe agus sceanra',
  // travel-places
  'place-map': 'léarscáileanna',
  'place-geographic': 'tírdhreacha',
  'place-building': 'foirgnimh',
  'place-religious': 'áiteanna adhartha',
  'place-other': 'sainchomharthaí agus aontaí',
  'transport-ground': 'iompar talún',
  'transport-water': 'iompar uisce',
  'transport-air': 'iompar aeir',
  hotel: 'bagáiste agus clog',
  time: 'cloig',
  'sky-weather': 'spéir agus aimsir',
  // activities
  event: 'ócáidí ceiliúrtha',
  'award-medal': 'boinn',
  sport: 'spórt',
  game: 'cluichí',
  'arts-crafts': 'ealaín agus ceardaíocht',
  // objects
  clothing: 'éadaí',
  sound: 'fuaim',
  music: 'ceol',
  'musical-instrument': 'uirlisí ceoil',
  phone: 'fóin',
  computer: 'ríomhairí',
  'light-video': 'solas agus físeán',
  'book-paper': 'leabhair agus páipéar',
  money: 'airgead',
  mail: 'post',
  writing: 'pinn agus pinn luaidhe',
  office: 'oifig',
  lock: 'glais agus eochracha',
  tool: 'uirlisí',
  science: 'eolaíocht',
  medical: 'leigheas',
  household: 'teaghlach',
  'other-object': 'rudaí eile',
  // symbols
  'transport-sign': 'comharthaí iompair',
  warning: 'rabhaidh',
  arrow: 'saigheada',
  religion: 'creideamh',
  zodiac: 'stoidiaca',
  'av-symbol': 'siombailí closamhairc',
  gender: 'inscne',
  math: 'matamaitic',
  punctuation: 'poncaíocht',
  currency: 'airgeadra',
  alphanum: 'litreacha agus uimhreacha',
  geometric: 'cruthanna geoiméadracha',
  keycap: 'eochairchaipíní',
  'other-symbol': 'siombailí eile',
  // flags
  flag: 'bratacha comharthaíochta agus bratacha bróid',
  'country-flag': 'bratacha tíortha',
  'subdivision-flag': 'bratacha réigiún',
  // extras-openmoji and extras-unicode
  'symbol-other': 'ceadúnas agus comharthaí eile',
  'regional-indicator': 'litreacha réigiúnacha',
  emergency: 'éigeandáil',
  brand: 'brandaí',
  'ui-element': 'comhéadan',
  healthcare: 'cúram sláinte',
  technology: 'teicneolaíocht',
  'climate-environment': 'aeráid',
  interaction: 'gothaí tadhaill',
  gardening: 'garraíodóireacht',
  people: 'daoine',
  // component
  'skin-tone': 'toin cnis',
  'hair-style': 'stíleanna gruaige',
};

export function categoryNameGa(key: string): string | null {
  return CATEGORY_NAMES_GA[key] ?? null;
}

export function subgroupNameGa(key: string): string | null {
  return SUBGROUP_NAMES_GA[key] ?? null;
}
