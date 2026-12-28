/**
 * Concept clusters for semantic search (issue #18).
 *
 * Build-time expansion: at index build, every emoji that belongs to a
 * cluster gets that cluster's trigger words appended to its index tokens,
 * prefixed with `~` (e.g. `~happy`). The runtime engine scores `~`-tokens
 * at roughly half tag weight, so concept-only matches rank below direct
 * annotation/keyword matches. No embeddings, no runtime lookups, no extra
 * requests — the expansion costs only index bytes (guarded in CI).
 *
 * ## Adding a cluster
 *
 * ```ts
 * {
 *   id: 'happy',                      // canonical trigger (always a trigger)
 *   triggers: ['joyful', 'glad'],     // extra query words that activate it
 *   keywordAny: ['joy', 'smile'],     // rule: any CLDR keyword / annotation
 *                                     //   word of the emoji matches one of
 *                                     //   these (exact, lowercased) → member
 *   include: ['1F973'],               // hexcodes always in (overrides rule)
 *   exclude: ['1F4A6'],               // hexcodes never in (overrides rule)
 * }
 * ```
 *
 * The include/exclude override rule exists because CLDR keywords mislead:
 * 💦 carries "sweat" but does not belong in `sad`; 🎲 carries "game" but
 * `party` shouldn't drown in board-game pieces. When a rule pulls in junk,
 * exclude the junk rather than narrowing the rule — the rule documents the
 * intent, the overrides document the exceptions.
 */

export interface ConceptCluster {
  /** Canonical trigger word; always activates the cluster. */
  id: string;
  /** Additional query words that activate the cluster. */
  triggers?: string[];
  /** Irish query words that activate the cluster in the GA index
   * (issue #24). ASCII-folded: queries are slug-normalized, so fadas
   * are stripped on both sides before matching. */
  triggersGa?: string[];
  /** Membership rule: emoji whose keywords/annotation words intersect. */
  keywordAny?: string[];
  /** Hexcodes (canonical uppercase, e.g. "1F600") always included. */
  include?: string[];
  /** Hexcodes never included, overriding keywordAny. */
  exclude?: string[];
}

export const CONCEPTS: ConceptCluster[] = [
  // ---- Emotions ---------------------------------------------------------
  {
    id: 'happy',
    triggersGa: ['sasta', 'athas', 'sona'],
    triggers: ['joyful', 'glad', 'cheerful', 'delighted'],
    keywordAny: ['happy', 'joy', 'smile', 'grin', 'smiling', 'grinning', 'beaming'],
    include: ['1F600', '1F604', '1F60A', '1F973', '1F642', '263A-FE0F'],
    exclude: ['1F62C', '1F605'],
  },
  {
    id: 'sad',
    triggersGa: ['bronach', 'bron'],
    triggers: ['unhappy', 'depressed', 'miserable', 'down', 'blue'],
    keywordAny: ['sad', 'cry', 'crying', 'tear', 'sob', 'frown', 'disappointed', 'pensive'],
    include: ['1F622', '1F62D', '2639-FE0F', '1F614', '1F97A'],
    exclude: ['1F4A6', '1F602', '1F923', '1F605', '1F639'],
  },
  {
    id: 'angry',
    triggersGa: ['fearg', 'feargach'],
    triggers: ['mad', 'furious', 'rage', 'annoyed', 'grumpy'],
    keywordAny: ['angry', 'anger', 'rage', 'mad', 'fury', 'pouting', 'cursing'],
    include: ['1F620', '1F621', '1F92C', '1F624', '1F4A2'],
  },
  {
    id: 'love',
    triggersGa: ['gra', 'croi'],
    triggers: ['romance', 'romantic', 'adore', 'crush'],
    keywordAny: ['love', 'heart', 'romance', 'valentine', 'kiss', 'kissing'],
    include: ['2764-FE0F', '1F60D', '1F970', '1F498', '1F48C', '1F495'],
    exclude: ['1F494', '1FA89'],
  },
  {
    id: 'laugh',
    triggersGa: ['gaire', 'gairi'],
    triggers: ['laughing', 'funny', 'hilarious', 'lol', 'haha'],
    keywordAny: ['laugh', 'laughing', 'joy', 'rofl', 'giggle'],
    include: ['1F602', '1F923', '1F639', '1F606'],
  },
  {
    id: 'scared',
    triggersGa: ['eagla', 'sceimhlithe'],
    triggers: ['afraid', 'frightened', 'fear', 'terrified', 'spooked'],
    keywordAny: ['fear', 'scared', 'fearful', 'scream', 'anxious', 'horror'],
    include: ['1F628', '1F631', '1F630', '1F47B'],
  },
  {
    id: 'tired',
    triggersGa: ['tuirseach', 'tuirse'],
    triggers: ['sleepy', 'exhausted', 'weary', 'drowsy'],
    keywordAny: ['tired', 'sleep', 'sleepy', 'sleeping', 'yawn', 'weary', 'exhausted'],
    include: ['1F634', '1F62A', '1F971', '1F4A4'],
  },
  {
    id: 'sick',
    triggersGa: ['tinn', 'breoite'],
    triggers: ['ill', 'unwell', 'nauseous', 'fever', 'flu'],
    keywordAny: ['sick', 'ill', 'nauseated', 'vomit', 'thermometer', 'mask', 'sneeze'],
    include: ['1F912', '1F915', '1F922', '1F927', '1F637'],
  },
  {
    id: 'embarrassed',
    triggersGa: ['naire', 'naireach'],
    triggers: ['blush', 'awkward', 'shy', 'cringe'],
    keywordAny: ['embarrassed', 'blush', 'flushed', 'shy', 'grimace'],
    include: ['1F633', '1F605', '1F62C', '1FAE3'],
  },
  {
    id: 'cool',
    triggersGa: ['fionnuar'],
    triggers: ['awesome', 'chill', 'rad'],
    keywordAny: ['cool', 'sunglasses'],
    include: ['1F60E', '1F192', '1F919'],
  },
  {
    id: 'silly',
    triggersGa: ['amaideach', 'seafoideach'],
    triggers: ['goofy', 'wacky', 'playful', 'joking'],
    keywordAny: ['silly', 'crazy', 'zany', 'goofy', 'tongue', 'winking'],
    include: ['1F92A', '1F61C', '1F61D', '1F609', '1F921'],
  },
  {
    id: 'surprised',
    triggersGa: ['iontas', 'ionadh'],
    triggers: ['shocked', 'astonished', 'amazed', 'wow'],
    keywordAny: ['surprised', 'astonished', 'shock', 'gasp', 'open mouth'],
    include: ['1F62E', '1F632', '1F92F', '1F628'],
  },
  {
    id: 'confused',
    triggersGa: ['mearbhall', 'tri-chéile'],
    triggers: ['puzzled', 'unsure', 'huh', 'what'],
    keywordAny: ['confused', 'confusion', 'puzzled', 'thinking'],
    include: ['1F615', '1F914', '1F928', '1F9D0'],
  },
  {
    id: 'worried',
    triggersGa: ['imni', 'imnioch'],
    triggers: ['anxious', 'nervous', 'stress', 'stressed'],
    keywordAny: ['worried', 'anxious', 'nervous', 'sweat'],
    include: ['1F61F', '1F630', '1F625', '1F62B'],
    exclude: ['1F4A6', '1F3C3'],
  },
  {
    id: 'proud',
    triggersGa: ['brodúil', 'brod'],
    triggers: ['confident', 'smug'],
    keywordAny: ['proud', 'smug', 'smirk'],
    include: ['1F60F', '1F4AA', '1F3C6'],
  },
  {
    id: 'calm',
    triggersGa: ['ciuin', 'socair'],
    triggers: ['relaxed', 'peaceful', 'zen', 'relieved'],
    keywordAny: ['calm', 'relieved', 'peace', 'meditation', 'spa'],
    include: ['1F60C', '1F9D8', '262E-FE0F', '1F54A-FE0F'],
  },

  // ---- Events -----------------------------------------------------------
  {
    id: 'party',
    triggersGa: ['coisir', 'feasta'],
    triggers: ['celebrate', 'celebration', 'tada', 'festive', 'hooray'],
    keywordAny: ['party', 'celebration', 'confetti', 'balloon', 'popper'],
    include: ['1F389', '1F973', '1F38A', '1F388', '1F37E', '1FAA9'],
    exclude: ['1F3B2'],
  },
  {
    id: 'birthday',
    triggersGa: ['breithla', 'la-breithe'],
    triggers: ['bday', 'cake'],
    keywordAny: ['birthday', 'cake', 'candle'],
    include: ['1F382', '1F381', '1F389', '1F388'],
    exclude: ['1F56F-FE0F'],
  },
  {
    id: 'wedding',
    triggersGa: ['bainis', 'posadh'],
    triggers: ['marriage', 'marry', 'bride', 'groom'],
    keywordAny: ['wedding', 'bride', 'ring', 'chapel'],
    include: ['1F492', '1F470', '1F48D', '1F935', '1F469-200D-2764-FE0F-200D-1F468'],
    exclude: ['1FADD'],
  },
  {
    id: 'christmas',
    triggersGa: ['nollaig'],
    triggers: ['xmas', 'santa', 'festive', 'holidays'],
    keywordAny: ['christmas', 'santa'],
    include: ['1F384', '1F385', '1F936', '1F381', '26C4', '1F98C'],
  },
  {
    id: 'halloween',
    triggersGa: ['samhain', 'oiche-shamhna'],
    triggers: ['spooky', 'scary'],
    keywordAny: ['halloween', 'jack', 'pumpkin'],
    include: ['1F383', '1F47B', '1F9DB', '1F577-FE0F', '1F578-FE0F', '1F987', '1F480'],
  },
  {
    id: 'newyear',
    triggersGa: ['athbhliain'],
    triggers: ['nye', 'midnight', 'countdown'],
    keywordAny: ['fireworks', 'sparkler'],
    include: ['1F386', '1F387', '1F37E', '1F942', '1F570-FE0F'],
  },
  {
    id: 'graduation',
    triggersGa: ['bronnadh', 'ceim'],
    triggers: ['graduate', 'degree', 'diploma'],
    keywordAny: ['graduation', 'scholar'],
    include: ['1F393', '1F9D1-200D-1F393', '1F4DC'],
  },
  {
    id: 'easter',
    triggersGa: ['caisc'],
    triggers: ['bunny'],
    keywordAny: ['easter', 'rabbit', 'egg'],
    include: ['1F407', '1F430', '1F95A', '1F423'],
    exclude: ['1F373'],
  },

  // ---- Weather ----------------------------------------------------------
  {
    id: 'weather',
    triggersGa: ['aimsir'],
    triggers: ['forecast'],
    keywordAny: ['weather', 'cloud', 'rain', 'snow', 'sun', 'storm', 'thunder', 'rainbow'],
    include: ['2600-FE0F', '1F327-FE0F', '26C8-FE0F', '1F308', '2744-FE0F'],
    exclude: ['1F31E', '1F9B9'],
  },
  {
    id: 'rain',
    triggersGa: ['baisteach', 'fearthainn'],
    triggers: ['raining', 'rainy', 'drizzle', 'wet'],
    keywordAny: ['rain', 'umbrella', 'drop'],
    include: ['1F327-FE0F', '2614', '1F4A7', '1F326-FE0F'],
  },
  {
    id: 'snow',
    triggersGa: ['sneachta'],
    triggers: ['snowing', 'snowy', 'freezing', 'winter'],
    keywordAny: ['snow', 'snowman', 'cold', 'ice'],
    include: ['2744-FE0F', '26C4', '2603-FE0F', '1F976', '1F9CA'],
  },
  {
    id: 'sunny',
    triggersGa: ['grianmhar', 'grian'],
    triggers: ['sunshine', 'summer'],
    keywordAny: ['sun', 'bright', 'beach'],
    include: ['2600-FE0F', '1F31E', '1F3D6-FE0F', '1F576-FE0F'],
    exclude: ['1F33B'],
  },
  {
    id: 'hot',
    triggersGa: ['te', 'teas'],
    triggers: ['heat', 'heatwave', 'warm', 'sweating'],
    keywordAny: ['hot', 'fire', 'thermometer'],
    include: ['1F975', '1F525', '1F321-FE0F'],
    exclude: ['1F32D', '1F336-FE0F', 'E324'], // hot dog, chili, clinical thermometer
  },
  {
    id: 'cold',
    triggersGa: ['fuar', 'fuacht'],
    triggers: ['chilly', 'frozen', 'freeze'],
    keywordAny: ['cold', 'ice', 'freezing', 'snow'],
    include: ['1F976', '1F9CA', '2744-FE0F', '26C4'],
  },

  // ---- Food & drink moods ------------------------------------------------
  {
    id: 'hungry',
    triggersGa: ['ocras', 'ocrach'],
    triggers: ['starving', 'food', 'eat', 'eating', 'yummy', 'tasty', 'delicious'],
    keywordAny: ['hungry', 'savouring', 'drooling'],
    include: ['1F60B', '1F924', '1F355', '1F354', '1F35D', '1F37D-FE0F'],
  },
  {
    id: 'coffee',
    triggersGa: ['caife'],
    triggers: ['caffeine', 'espresso', 'latte'],
    keywordAny: ['coffee', 'tea'],
    include: ['2615', '1FAD6', '1F375'],
  },
  {
    id: 'beer',
    triggersGa: ['beoir', 'leann'],
    triggers: ['pint', 'lager', 'ale', 'pub'],
    keywordAny: ['beer', 'clink'],
    include: ['1F37A', '1F37B', '1F943'],
  },
  {
    id: 'wine',
    triggersGa: ['fion'],
    triggers: ['vino'],
    keywordAny: ['wine', 'champagne'],
    include: ['1F377', '1F942', '1F37E', '1F347'],
  },
  {
    id: 'pizza',
    triggersGa: ['piotsa'],
    keywordAny: ['pizza'],
    include: ['1F355'],
  },
  {
    id: 'breakfast',
    triggersGa: ['bricfeasta'],
    triggers: ['brunch'],
    keywordAny: ['breakfast', 'bacon', 'pancake', 'croissant', 'egg'],
    include: ['1F373', '1F95E', '1F950', '1F96F', '2615'],
    exclude: ['1F423', '1F95A'],
  },
  {
    id: 'dessert',
    triggersGa: ['milseog'],
    triggers: ['sweet', 'sweets', 'treat'],
    keywordAny: ['dessert', 'cake', 'ice cream', 'candy', 'chocolate', 'cookie', 'doughnut'],
    include: ['1F370', '1F366', '1F36B', '1F36A', '1F369', '1F9C1'],
  },

  // ---- Activities --------------------------------------------------------
  {
    id: 'work',
    triggersGa: ['obair', 'ag-obair'],
    triggers: ['office', 'job', 'working', 'meeting', 'busy'],
    keywordAny: ['office', 'briefcase', 'laptop', 'business'],
    include: ['1F4BC', '1F4BB', '1F3E2', '1F9D1-200D-1F4BC', '1F4C8', '2692-FE0F'],
  },
  {
    id: 'sleep',
    triggersGa: ['codladh', 'suan'],
    triggers: ['nap', 'bedtime', 'goodnight', 'rest'],
    keywordAny: ['sleep', 'bed', 'zzz', 'night'],
    include: ['1F634', '1F4A4', '1F6CF-FE0F', '1F319', '1F303'],
    exclude: ['1F443'],
  },
  {
    id: 'travel',
    triggersGa: ['taisteal', 'turas'],
    triggers: ['trip', 'vacation', 'holiday', 'journey', 'flight'],
    keywordAny: ['travel', 'airplane', 'luggage', 'passport', 'vacation'],
    include: ['2708-FE0F', '1F9F3', '1F5FA-FE0F', '1F3D6-FE0F', '1F682', '1F6A2'],
  },
  {
    id: 'sport',
    triggersGa: ['sport', 'spoirt'],
    triggers: ['sports', 'exercise', 'workout', 'fitness', 'gym'],
    keywordAny: ['ball', 'sport', 'running', 'weight', 'swim', 'bicycle'],
    include: ['26BD', '1F3C0', '1F3CB-FE0F', '1F3C3', '1F6B4', '1F3CA'],
    exclude: ['1F52E', '1F9F6'],
  },
  {
    id: 'music',
    triggersGa: ['ceol'],
    triggers: ['song', 'tune', 'listen', 'concert'],
    keywordAny: ['music', 'musical', 'guitar', 'piano', 'drum', 'microphone', 'headphone'],
    include: ['1F3B5', '1F3B6', '1F3A7', '1F3B8', '1F3A4', '1F941'],
  },
  {
    id: 'game',
    triggersGa: ['cluiche', 'cluichi'],
    triggers: ['gaming', 'play', 'videogame'],
    keywordAny: ['game', 'controller', 'joystick', 'chess', 'dice'],
    include: ['1F3AE', '1F579-FE0F', '1F3B2', '265F-FE0F', '1F9E9'],
  },
  {
    id: 'reading',
    triggersGa: ['leitheoireacht', 'leabhar'],
    triggers: ['read', 'book', 'books', 'study', 'studying'],
    keywordAny: ['book', 'notebook', 'library'],
    include: ['1F4DA', '1F4D6', '1F9D1-200D-1F393', '1F913'],
  },
  {
    id: 'cooking',
    triggersGa: ['cocaireacht'],
    triggers: ['cook', 'chef', 'baking', 'bake'],
    keywordAny: ['cooking', 'chef', 'pan', 'pot'],
    include: ['1F373', '1F9D1-200D-1F373', '1F372', '1F963'],
  },
  {
    id: 'garden',
    triggersGa: ['gairdin', 'garraiodoireacht'],
    triggers: ['gardening', 'plant', 'plants', 'grow'],
    keywordAny: ['plant', 'seedling', 'flower', 'herb', 'potted'],
    include: ['1F331', '1FAB4', '1F33B', '1F490', '1F3E1'],
  },
  {
    id: 'driving',
    triggersGa: ['tiomaint'],
    triggers: ['drive', 'car', 'roadtrip', 'commute'],
    keywordAny: ['car', 'automobile', 'taxi', 'bus'],
    include: ['1F697', '1F698', '1F695', '1F68C', '1F6E3-FE0F'],
  },
  {
    id: 'swimming',
    triggersGa: ['snamh'],
    triggers: ['swim', 'pool', 'dip'],
    keywordAny: ['swim', 'swimming'],
    include: ['1F3CA', '1F30A', '1FA73'],
  },
  {
    id: 'photography',
    triggersGa: ['grianghraf', 'grianghrafadoireacht'],
    triggers: ['photo', 'selfie', 'picture', 'camera'],
    keywordAny: ['camera', 'selfie', 'photo'],
    include: ['1F4F8', '1F4F7', '1F933'],
  },
  {
    id: 'shopping',
    triggersGa: ['siopadoireacht'],
    triggers: ['shop', 'buy', 'sale'],
    keywordAny: ['shopping', 'bags', 'cart', 'store'],
    include: ['1F6CD-FE0F', '1F6D2', '1F3EC', '1F4B3'],
  },

  // ---- Reactions ---------------------------------------------------------
  {
    id: 'yes',
    triggersGa: ['ta', 'sea'],
    triggers: ['agree', 'approve', 'correct', 'yep'],
    keywordAny: ['check', 'thumbs up'],
    include: ['1F44D', '2705', '2714-FE0F', '1F44C', '1F646'],
    exclude: ['1F3C1', '1F9FE'],
  },
  {
    id: 'no',
    triggersGa: ['nil', 'ni-hea'],
    triggers: ['disagree', 'nope', 'wrong', 'deny'],
    keywordAny: ['thumbs down', 'prohibited', 'cross mark'],
    include: ['1F44E', '274C', '1F6AB', '1F645'],
  },
  {
    id: 'ok',
    triggersGa: ['ceart-go-leor'],
    triggers: ['okay', 'fine', 'alright'],
    keywordAny: ['ok'],
    include: ['1F44C', '1F197', '1F646'],
  },
  {
    id: 'thanks',
    triggersGa: ['buiochas', 'go-raibh-maith-agat'],
    triggers: ['thank', 'thankyou', 'grateful', 'gratitude'],
    keywordAny: ['folded hands', 'thank'],
    include: ['1F64F', '1F49D', '1F490', '1F970'],
  },
  {
    id: 'congrats',
    triggersGa: ['comhghairdeas'],
    triggers: ['congratulations', 'welldone', 'bravo'],
    keywordAny: ['clapping', 'confetti', 'trophy'],
    include: ['1F44F', '1F389', '1F3C6', '1F38A', '1F973'],
  },
  {
    id: 'goodluck',
    triggersGa: ['adh-mor', 'adh'],
    triggers: ['fingers', 'crossed'],
    keywordAny: ['crossed fingers'],
    include: ['1F91E', '1F340', '2618-FE0F', '1F36A'],
  },
  {
    id: 'oops',
    triggersGa: ['ups'],
    triggers: ['mistake', 'sorry', 'whoops', 'mybad'],
    keywordAny: ['facepalm', 'grimacing'],
    include: ['1F926', '1F62C', '1F644', '1F605'],
  },
  {
    id: 'please',
    triggersGa: ['le-do-thoil'],
    triggers: ['beg', 'pretty'],
    keywordAny: ['pleading', 'folded hands'],
    include: ['1F97A', '1F64F'],
  },
  {
    id: 'hello',
    triggersGa: ['dia-duit', 'failte'],
    triggers: ['hi', 'hey', 'greetings', 'wave'],
    keywordAny: ['waving'],
    include: ['1F44B', '1F64B', '1FAF1'],
  },
  {
    id: 'goodbye',
    triggersGa: ['slan'],
    triggers: ['bye', 'farewell', 'later', 'ciao'],
    keywordAny: ['waving'],
    include: ['1F44B', '1F62D', '1F6B6'],
  },
  {
    id: 'strong',
    triggersGa: ['laidir', 'neart'],
    triggers: ['strength', 'power', 'muscle', 'tough'],
    keywordAny: ['muscle', 'flexed'],
    include: ['1F4AA', '1F98D', '1F3CB-FE0F', '1F9BE'],
  },
  {
    id: 'fast',
    triggersGa: ['tapa', 'gasta'],
    triggers: ['quick', 'speed', 'speedy', 'zoom', 'hurry'],
    keywordAny: ['fast', 'dash', 'running', 'rocket'],
    include: ['26A1', '1F680', '1F4A8', '1F3C3', '1F406'],
  },
  {
    id: 'idea',
    triggersGa: ['smaoineamh'],
    triggers: ['lightbulb', 'eureka', 'brainstorm', 'think'],
    keywordAny: ['light bulb', 'thinking', 'brain'],
    include: ['1F4A1', '1F914', '1F9E0'],
  },
  {
    id: 'fire',
    triggersGa: ['tine', 'dóiteán'],
    triggers: ['lit', 'flame', 'burn'],
    keywordAny: ['fire', 'flame'],
    include: ['1F525', '1F692', '1F9EF'],
  },
  {
    id: 'hundred',
    triggersGa: ['cead'],
    triggers: ['perfect', 'score'],
    include: ['1F4AF', '1F3AF', '1F947'],
  },
  {
    id: 'wink',
    triggersGa: ['caochadh'],
    triggers: ['flirt', 'flirty', 'teasing'],
    keywordAny: ['winking'],
    include: ['1F609', '1F61C', '1F618'],
  },
  {
    id: 'hug',
    triggersGa: ['barrog'],
    triggers: ['hugs', 'cuddle', 'embrace', 'comfort'],
    keywordAny: ['hugging', 'hug'],
    include: ['1F917', '1FAC2', '1F49E'],
  },
  {
    id: 'wow',
    triggersGa: ['go-hiontach'],
    triggers: ['omg', 'unbelievable', 'incredible'],
    keywordAny: ['astonished', 'star-struck', 'exploding'],
    include: ['1F929', '1F92F', '1F62E', '2728'],
  },

  // ---- Animals: common names ---------------------------------------------
  {
    id: 'dog',
    triggersGa: ['madra', 'madrai'],
    triggers: ['puppy', 'pup', 'doggo', 'hound'],
    keywordAny: ['dog', 'puppy', 'poodle'],
    include: ['1F436', '1F415', '1F429', '1F9AE', '1F415-200D-1F9BA'],
    exclude: ['1F32D'],
  },
  {
    id: 'cat',
    triggersGa: ['cat', 'puisin'],
    triggers: ['kitten', 'kitty', 'meow'],
    keywordAny: ['cat', 'kitten'],
    include: ['1F431', '1F408', '1F408-200D-2B1B', '1F63A'],
    exclude: ['E329'], // CT scan: CLDR keyword "cat" is the scanner, not the animal
  },
  {
    id: 'bird',
    triggersGa: ['ean', 'eanlaith'],
    triggers: ['birds', 'birdie', 'tweet'],
    keywordAny: ['bird', 'eagle', 'owl', 'duck', 'penguin', 'parrot'],
    include: ['1F426', '1F985', '1F989', '1F986', '1F427', '1F99C'],
  },
  {
    id: 'horse',
    triggersGa: ['capall'],
    triggers: ['pony', 'equine', 'neigh'],
    keywordAny: ['horse', 'pony', 'unicorn'],
    include: ['1F434', '1F40E', '1F984', '1F3C7'],
  },
  {
    id: 'fish',
    triggersGa: ['iasc', 'eisc'],
    triggers: ['fishes', 'fishing'],
    keywordAny: ['fish', 'tropical', 'blowfish', 'shark'],
    include: ['1F41F', '1F420', '1F421', '1F988', '1F3A3'],
    exclude: ['1F365'],
  },
  {
    id: 'bug',
    triggersGa: ['feithid', 'feithidi'],
    triggers: ['insect', 'insects', 'creepy'],
    keywordAny: ['bug', 'insect', 'beetle', 'ant', 'spider', 'bee'],
    include: ['1F41B', '1F41C', '1F41D', '1F577-FE0F', '1FAB2'],
  },
  {
    id: 'bear',
    triggersGa: ['bear'],
    triggers: ['teddy', 'grizzly'],
    keywordAny: ['bear', 'panda', 'koala'],
    include: ['1F43B', '1F43C', '1F428', '1F9F8', '1F43B-200D-2744-FE0F'],
  },
  {
    id: 'monkey',
    triggersGa: ['moncai'],
    triggers: ['ape', 'chimp', 'gorilla'],
    keywordAny: ['monkey', 'gorilla', 'orangutan'],
    include: ['1F435', '1F412', '1F98D', '1F9A7', '1F648', '1F649', '1F64A'],
  },
  {
    id: 'cow',
    triggersGa: ['bo', 'ba'],
    triggers: ['moo', 'cattle', 'bull'],
    keywordAny: ['cow', 'ox', 'bull', 'buffalo'],
    include: ['1F42E', '1F404', '1F402', '1F403'],
  },
  {
    id: 'pig',
    triggersGa: ['muc'],
    triggers: ['piggy', 'oink', 'hog', 'boar'],
    keywordAny: ['pig', 'boar'],
    include: ['1F437', '1F416', '1F417', '1F43D'],
  },

  // ---- Nature & places ----------------------------------------------------
  {
    id: 'flower',
    triggersGa: ['blath', 'blathanna'],
    triggers: ['flowers', 'bloom', 'blossom', 'floral'],
    keywordAny: ['flower', 'blossom', 'rose', 'tulip', 'bouquet'],
    include: ['1F33C', '1F337', '1F339', '1F338', '1F490', '1F33B', '1F33A'],
  },
  {
    id: 'tree',
    triggersGa: ['crann', 'crainn'],
    triggers: ['trees', 'forest', 'woods'],
    keywordAny: ['tree', 'evergreen', 'deciduous', 'palm'],
    include: ['1F333', '1F332', '1F334', '1F384'],
  },
  {
    id: 'ocean',
    triggersGa: ['farraige', 'muir'],
    triggers: ['sea', 'beach', 'coast', 'seaside'],
    keywordAny: ['ocean', 'wave', 'beach', 'water'],
    include: ['1F30A', '1F3D6-FE0F', '1F3DD-FE0F', '26F5', '1F42C'],
    exclude: ['1F44B', '1F6BE'],
  },
  {
    id: 'mountain',
    triggersGa: ['sliabh', 'sleibhte'],
    triggers: ['mountains', 'hiking', 'hike', 'climb'],
    keywordAny: ['mountain', 'hiking', 'climbing'],
    include: ['26F0-FE0F', '1F3D4-FE0F', '1F9D7', '1F97E'],
  },
  {
    id: 'space',
    triggersGa: ['spas', 'realta'],
    triggers: ['galaxy', 'cosmos', 'universe', 'astronomy'],
    keywordAny: ['space', 'rocket', 'planet', 'star', 'moon', 'alien', 'astronaut'],
    include: ['1F680', '1FA90', '1F30C', '1F6F8', '1F9D1-200D-1F680', '1F52D'],
    exclude: ['1F31F', '2B50', '1F929', '1F4AB'],
  },
  {
    id: 'home',
    triggersGa: ['baile', 'teach'],
    triggers: ['house', 'apartment', 'cozy'],
    keywordAny: ['house', 'home', 'building'],
    include: ['1F3E0', '1F3E1', '1F3D8-FE0F', '1F6CB-FE0F'],
  },
  {
    id: 'city',
    triggersGa: ['cathair'],
    triggers: ['urban', 'downtown', 'skyline'],
    keywordAny: ['cityscape', 'building', 'office'],
    include: ['1F3D9-FE0F', '1F306', '1F307', '1F3E2'],
  },

  // ---- Everyday objects & misc -------------------------------------------
  {
    id: 'money',
    triggersGa: ['airgead'],
    triggers: ['cash', 'rich', 'pay', 'payment', 'salary', 'expensive'],
    keywordAny: ['money', 'dollar', 'euro', 'bank', 'coin', 'credit'],
    include: ['1F4B0', '1F4B8', '1F911', '1F4B3', '1FA99', '1F3E6'],
  },
  {
    id: 'time',
    triggersGa: ['am', 'clog'],
    triggers: ['clock', 'late', 'schedule', 'deadline'],
    keywordAny: ['clock', 'hourglass', 'watch', 'alarm'],
    include: ['23F0', '231B', '1F552', '23F3', '1F4C5'],
  },
  {
    id: 'phone',
    triggersGa: ['fon', 'guthan'],
    triggers: ['call', 'mobile', 'text', 'texting'],
    keywordAny: ['phone', 'telephone', 'mobile'],
    include: ['1F4F1', '260E-FE0F', '1F4DE', '1F4F2'],
  },
  {
    id: 'mail',
    triggersGa: ['post', 'litir'],
    triggers: ['email', 'letter', 'post', 'envelope'],
    keywordAny: ['envelope', 'mail', 'mailbox'],
    include: ['2709-FE0F', '1F4E7', '1F4EC', '1F4E8'],
  },
  {
    id: 'gift',
    triggersGa: ['bronntanas'],
    triggers: ['present', 'surprise', 'giving'],
    keywordAny: ['gift', 'wrapped', 'ribbon'],
    include: ['1F381', '1F380', '1F49D'],
  },
  {
    id: 'medicine',
    triggersGa: ['leigheas', 'dochtuir'],
    triggers: ['medical', 'doctor', 'hospital', 'health', 'nurse'],
    keywordAny: ['medical', 'pill', 'syringe', 'hospital', 'ambulance', 'stethoscope'],
    include: ['1F48A', '1F489', '1F3E5', '1F691', '1FA7A', '1F9D1-200D-2695-FE0F'],
  },
  {
    id: 'science',
    triggersGa: ['eolaiocht'],
    triggers: ['chemistry', 'lab', 'experiment', 'research'],
    keywordAny: ['science', 'microscope', 'test tube', 'dna', 'telescope'],
    include: ['1F52C', '1F9EA', '1F9EC', '1F52D', '1F9D1-200D-1F52C', '2697-FE0F'],
  },
  {
    id: 'tech',
    triggersGa: ['teicneolaiocht', 'riomhaire'],
    triggers: ['computer', 'technology', 'digital', 'coding', 'code', 'programming'],
    keywordAny: ['laptop', 'computer', 'keyboard', 'robot'],
    include: ['1F4BB', '2328-FE0F', '1F916', '1F5A5-FE0F', '1F4BE'],
  },
  {
    id: 'clean',
    triggersGa: ['glan', 'glanadh'],
    triggers: ['cleaning', 'wash', 'washing', 'tidy', 'chores'],
    keywordAny: ['soap', 'sponge', 'broom', 'basket', 'bathtub'],
    include: ['1F9FC', '1F9FD', '1F9F9', '1F9FA', '1F6C1'],
  },
  {
    id: 'light',
    triggersGa: ['solas'],
    triggers: ['bright', 'shine', 'glow', 'sparkle'],
    keywordAny: ['sparkles', 'glowing', 'light bulb', 'flashlight', 'candle'],
    include: ['2728', '1F4A1', '1F526', '1F56F-FE0F', '1F31F'],
  },

  // ---- Irish-relevant (English triggers now; GA arrives with M5) ----------
  {
    id: 'ireland',
    triggersGa: ['eire', 'eireannach'],
    triggers: ['irish', 'eire', 'erin', 'dublin'],
    keywordAny: [],
    include: ['1F1EE-1F1EA', '2618-FE0F', '1F340', '1F3F0'],
  },
  {
    id: 'luck',
    triggersGa: ['adh', 'adhuil'],
    triggers: ['lucky', 'fortune', 'charm'],
    keywordAny: ['clover', 'shamrock', 'horseshoe', 'wishing'],
    include: ['1F340', '2618-FE0F', '1F91E', '1F320', '1FA99'],
  },
  {
    id: 'ceili',
    triggersGa: ['ceili', 'rince'],
    triggers: ['dance', 'dancing', 'jig'],
    keywordAny: ['dancing', 'dancer'],
    include: ['1F483', '1F57A', '1FAA9', '1F3BB', '1FA98'],
  },
  {
    id: 'rainbowflag',
    triggersGa: ['bratach-bogha-baisti'],
    triggers: ['pride', 'lgbt', 'lgbtq', 'queer'],
    keywordAny: [],
    include: ['1F3F3-FE0F-200D-1F308', '1F308', '1F3F3-FE0F-200D-26A7-FE0F'],
  },
];
