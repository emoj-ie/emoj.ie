/** Faces made of ordinary characters, by what they say. */

export interface TextSet {
  id: string;
  /** Stands for the set in the list of sets; its first text if left out. */
  glyph?: string;
  en: string;
  ga: string;
  /** The text, and its spoken name where the text alone has none. */
  items: [text: string, name?: string][];
}

const set = (id: string, glyph: string, en: string, ga: string, lines: string): TextSet => ({
  id,
  glyph,
  en,
  ga,
  items: lines
    .trim()
    .split('\n')
    .map((line) => [line.trim()]),
});

export const TEXT_FACES: TextSet[] = [
  set(
    'shrug',
    '🤷',
    'Shrug',
    'Croitheadh guaillí',
    String.raw`
    ¯\_(ツ)_/¯
    ¯\_( ͡° ͜ʖ ͡°)_/¯
    ┐(´д｀)┌
    ┐(￣ヮ￣)┌
    ╮(︶▽︶)╭
    ¯\_(ಠ_ಠ)_/¯
    ʅ(°_°)ʃ
    ¯\(°_o)/¯`
  ),
  set(
    'lenny',
    '😏',
    'Lenny face',
    'Aghaidh Lenny',
    `
    ( ͡° ͜ʖ ͡°)
    ( ͡~ ͜ʖ ͡°)
    ( ͡ʘ ͜ʖ ͡ʘ)
    ( ͠° ͟ʖ ͡°)
    ( ͡ᵔ ͜ʖ ͡ᵔ)
    (͡•_ ͡• )`
  ),
  set(
    'table-flip',
    '😤',
    'Table flip',
    'Bord iompaithe',
    `
    (╯°□°)╯︵ ┻━┻
    (ノಠ益ಠ)ノ彡┻━┻
    ┻━┻ ︵ヽ(°□°)ﾉ︵ ┻━┻
    ┬─┬ノ( º _ ºノ)
    ┬──┬ ¯\\_(ツ)
    (┛◉Д◉)┛彡┻━┻`
  ),
  set(
    'happy',
    '😊',
    'Happy',
    'Sona',
    `
    (◕‿◕)
    (•‿•)
    (＾▽＾)
    ʘ‿ʘ
    (｡◕‿◕｡)
    (✿◠‿◠)
    ＼(＾O＾)／
    (≧▽≦)
    ٩(◕‿◕)۶
    (¬‿¬)
    :-)
    ^_^`
  ),
  set(
    'love',
    '❤️',
    'Love',
    'Grá',
    `
    (♥‿♥)
    (づ｡◕‿‿◕｡)づ
    (っ◔◡◔)っ ♥
    ʕ•́ᴥ•̀ʔっ♡
    (´ε｀ )♡
    (◍•ᴗ•◍)❤
    <3
    ( ˘ ³˘)♥`
  ),
  set(
    'hug',
    '🤗',
    'Hug',
    'Barróg',
    `
    (つ≧▽≦)つ
    ༼ つ ◕_◕ ༽つ
    (っ´▽｀)っ
    ⊂(◉‿◉)つ
    (づ￣ ³￣)づ
    ⊂((・▽・))⊃`
  ),
  set(
    'sad',
    '😢',
    'Sad',
    'Brónach',
    `
    (╥﹏╥)
    ಥ_ಥ
    (ಥ﹏ಥ)
    (っ˘̩╭╮˘̩)っ
    (｡•́︿•̀｡)
    (╯︵╰,)
    ( ◞‸◟ )
    T_T
    :-(
    ;_;`
  ),
  set(
    'angry',
    '😠',
    'Angry',
    'Feargach',
    `
    ಠ_ಠ
    (ಠ益ಠ)
    (¬_¬)
    (҂◡_◡)
    ლ(ಠ益ಠლ)
    (눈_눈)
    (ᗒᗣᗕ)՞
    >:(`
  ),
  set(
    'surprised',
    '😮',
    'Surprised',
    'Ionadh',
    `
    (⊙_⊙)
    (°ロ°)
    Σ(°△°|||)
    (O_O;)
    w(°ｏ°)w
    ⊙﹏⊙
    (゜-゜)
    :-O`
  ),
  set(
    'dance',
    '💃',
    'Dancing and cheering',
    'Damhsa agus gártha',
    `
    ♪┏(・o･)┛♪
    ヽ(⌐■_■)ノ♪♬
    ⁽⁽◝( • ω • )◜⁾⁾
    \\(^o^)/
    ᕕ( ᐛ )ᕗ
    ᕦ(ò_óˇ)ᕤ`
  ),
  set(
    'cool',
    '😎',
    'Cool and clever',
    'Slachtmhar',
    `
    (⌐■_■)
    ( •_•)>⌐■-■
    (•̀ᴗ•́)و
    (☞ﾟヮﾟ)☞
    ☜(ﾟヮﾟ☜)
    (＾ｰ^)b`
  ),
  set(
    'animals',
    '🐻',
    'Animals',
    'Ainmhithe',
    `
    ʕ•ᴥ•ʔ
    (=^･ω･^=)
    (=ↀωↀ=)
    (•ㅅ•)
    U・ᴥ・U
    (・⊝・)
    くコ:彡
    ><(((º>
    @( * O * )@
    ʕっ•ᴥ•ʔっ`
  ),
];
