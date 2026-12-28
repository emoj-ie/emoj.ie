/**
 * Emoji that go well together, by what they are for. Twenty-four pairs and
 * twelve threes to a theme, so rows are full; each list starts with its best.
 */
export interface Theme {
  slug: string;
  glyph: string;
  /** The category whose colour the page takes. */
  world: string;
  en: string;
  ga: string;
  pairs: string[];
  threes: string[];
}

const words = (text: string) => text.trim().split(/\s+/);

const theme = (
  slug: string,
  glyph: string,
  world: string,
  en: string,
  ga: string,
  pairs: string,
  threes: string
): Theme => ({ slug, glyph, world, en, ga, pairs: words(pairs), threes: words(threes) });

export const THEMES: Theme[] = [
  theme(
    'love',
    '💕',
    'people-body',
    'Love',
    'Grá',
    `🥰💕 ❤️‍🔥💋 💌🌹 😘💞 🫶💗 💑✨ 👀💘 🫂❤️ 💍🥹 ☕💛 😍🔥 🌹❤️
     💐💕 🐻💗 🔐❤️ 🧲💘 🌙💞 🎶💖 🍓💋 🕊️💍 🐧💙 🦢💕 🏡❤️ 📱💓`,
    `🌹🍫💝 🧸💕🎀 💌✨💋 👉❤️👈 🥂🌹✨ 👩‍❤️‍👨🌅💕 🍷🍝❤️ 🌃💫💑 ❤️🧡💛 🐻🍯💛 😘💨💗 🔥❤️🔥`
  ),
  theme(
    'friends',
    '👯',
    'smileys-emotion',
    'Friends',
    'Cairde',
    `👯💃 🤝💛 🫂🥹 🤪🤙 ☕🗣️ 👭🛍️ 🥂👯 🎮🍿 🤞💫 😂🫵 🫶🌻 🤗💛
     🍻🙌 📸😝 🎤👯 🧋💬 🍦👭 💌🤗 🌈🫶 🚗🎶 🏕️🍻 🎲😄 📞💬 🌟🤝`,
    `🍕🎬🛋️ 👯🎶💃 🫶✨💛 ☕🍰💬 👭🌅📸 🍿🎬😂 🍻🎉😆 🤞💛🤞 🎮🍕😎 🛍️👭☕ 🚗🗺️🎶 🌻🫂☀️`
  ),
  theme(
    'birthday',
    '🎂',
    'food-drink',
    'Birthday',
    'Breithlá',
    `🎂🎉 🥳🎊 🍰🥂 🎁💝 🎉👑 🧁🎈 🍾🥳 🎂💃 🎈🧸 🎶🎂 🎈🎉 🎁🎀
     🍰✨ 🕯️🎂 🥳💕 🎂🌹 🦄🎂 🎊🙌 🍫🎁 🎂🍕 🎈☀️ 💐🎂 🎂🍻 ⭐🎂`,
    `🎈🎁🎂 🎂🕯️✨ 🥳🎉🎊 🎂🥂🎉 👑🎂👑 🎁🎀💝 🎈🎈🎈 🍰☕💐 🎶🎂🎶 🦖🎂🎈 🧁🍬🎉 🎂😋🍴`
  ),
  theme(
    'congratulations',
    '👏',
    'activities',
    'Congratulations',
    'Comhghairdeas',
    `👏🎉 🏆🥇 🙌✨ 🎓🥳 🍾🥂 💪🏆 🌟👏 🎊🙌 💍🥂 👶🎈 🚀🌟 🥇🔥
     👏👑 💐🎉 🏡🥂 🎓🎊 💼🎉 🏅😎 🎯👏 📣🎉 🤩👏 🥂✨ 🚗🔑 🏁🏆`,
    `🔑🏡🎉 👏👏👏 🎓📜🎉 🥇🥈🥉 💍🤵👰 🍾🥂🎊 👶🍼💙 👶🍼💗 💼📈🥂 🏆🙌🎉 🌟💪🌟 🎤👏💐`
  ),
  theme(
    'good-morning',
    '🌅',
    'travel-places',
    'Good morning',
    'Maidin mhaith',
    `☀️☕ 🌅💛 🌞👋 🥐☕ 🌻☀️ 🐓🌅 🥞🍓 🐦🌤️ 🧘🌅 🏃🌄 ☕📖 🌞😊
     🍳🥓 🌤️💛 ⏰😴 🚿🎶 🌷☀️ 🍊☀️ 🥣🍌 🐝🌻 😘☀️ 🙏🌅 💪☀️ 🪴☕`,
    `😴➡️😀 ☀️☕🥐 🌅🐦🎶 ☕🥞🍓 🌻☀️💛 ⏰☕😵 🌞🌼🦋 🍳🥓☕ 🏃🌅💪 ☀️😎👋 🛌☀️🥱 🌤️🌷💗`
  ),
  theme(
    'good-night',
    '🌙',
    'symbols',
    'Good night',
    'Oíche mhaith',
    `🌙✨ 😴💤 🛌🌙 🌌💤 🧸🌙 🌃😴 🦉🌙 🫖🌙 💤☁️ 🌙💜 😘🌙 ⭐💤
     🌙🐑 🕯️🌙 📖🛏️ 🌠🙏 🐻💤 🌙🤍 🥱🌙 🦇🌙 🌜⭐ 🛁🕯️ 🎧💤 💫😴`,
    `🌙💫⭐ 📖🕯️🌙 🛌💤🌙 🐑🐑🐑 🌙🧸💤 ✨🌙✨ 🥱😴💤 🌃🌉🌙 🍵📖🛌 😘💤💕 ☁️🌙☁️ 🌌🔭⭐`
  ),
  theme(
    'cute',
    '🎀',
    'people-body',
    'Cute',
    'Gleoite',
    `🌸🫧 🦢🤍 🫧🐚 🐇🌷 💗🍬 🪞🩷 🎀🩰 🧸🤎 🍓🎀 ☁️🤍 🌷💌 🐰🎀
     🍒💋 🦋✨ 🐱💕 🍡🌸 🫐💙 🌼🐥 🍮🧸 🐑☁️ 🎀✨ 🍼🧸 🐣💛 🪷🦢`,
    `🎀🩰🤍 ☁️🕊️🤍 🧸🎀☁️ 🌷🍓🎀 🍰🎀🌸 🌸✨🌸 🐇🤍🌷 🍓🍰🥛 🫧🐚🤍 🐻🍯🌼 🦋💜✨ 🍒🎀🍒`
  ),
  theme(
    'nature',
    '🌿',
    'animals-nature',
    'Nature',
    'Dúlra',
    `🌿🍃 🌲🏔️ 🌻🐝 🌾☀️ 🦋🌸 🌳🍂 🌊🐚 🪴🌱 🐸🍄 🌙🌲 🍄🐌 🦊🌲
     🐿️🌳 🏞️🛶 🌧️🌱 🌵☀️ 🐦🌿 🐢🌊 🌺🌴 🦌🌲 🌹🐞 🪨🌿 🌍💚 🪻🐝`,
    `🍄🌿🐌 🏕️🔥🌌 🌱🌿🌳 🌻🐝🍯 🌲🌲🌲 🏔️🌲🦅 🌊🐠🪸 🌧️🌱🌷 🍃🌸🍃 🐸🪷💧 🌞🌾🚜 🦔🍂🍄`
  ),
  theme(
    'dark',
    '🖤',
    'objects',
    'Dark',
    'Dorcha',
    `🖤🥀 🌑🕷️ 🦇🌙 🕯️🔮 ⛓️🖤 🐈‍⬛🌙 🥀🩸 🕸️🕷️ 💀🖤 🐍🖤 🌫️🌲 🎧🖤
     🌑✨ 🗡️🥀 🐺🌕 ☠️⛓️ 🪦🥀 🌙🖤 🔮🌙 🕯️💀 🦉🌑 🍷🖤 🖤🔥 ⚰️🦇`,
    `🖤⛓️🖤 🕯️🥀🕯️ 🌑🐺🌲 🦇🏰🌙 🔮🌙✨ 🕷️🕸️🖤 💀🌹💀 🐈‍⬛🔮🌙 🌫️🌲🌑 🥀🩸🗡️ 🎸🤘🖤 🌑🌘🌗`
  ),
  theme(
    'space',
    '🪐',
    'travel-places',
    'Space',
    'Spás',
    `🚀🌕 🪐✨ 🌌🔭 👽🛸 ☄️🌠 👩‍🚀🌍 🌙⭐ 🛰️🌎 🤖🚀 💫🪐 🛸🐄 🌑🌟
     🌞🌍 👨‍🚀🚀 🔭⭐ 👾🛸 🌌✨ 🌠🙏 🛰️📡 🪐💜 🌘🌠 🚀💨 👽✌️ 🌍🌙`,
    `🌑🌓🌕 🚀🌕👩‍🚀 🪐⭐🌙 🛸👽🛸 🌍🚀🌕 ☄️🌎🦖 🔭🌌✨ 🌞🌍🌙 🛰️🌍📡 3️⃣2️⃣1️⃣ 👾🚀💥 🌠💫🌠`
  ),
  theme(
    'summer',
    '🏖️',
    'food-drink',
    'Summer',
    'Samhradh',
    `☀️🌊 🏖️🍹 🌴🥥 🍉☀️ 🕶️🏝️ 🍦🎡 🏄🌊 👙☀️ 🌅🌴 🐚🌊 🧴☀️ ☀️😎
     🍓🍦 ⛱️📖 🩴🏖️ 🍋🧊 🌞🌻 🐬🌊 🏕️🔥 🚲☀️ 🎶🏖️ 🍍🌺 ⛵🌅 🥵🧊`,
    `🔥🍔🍺 ☀️🌊🏖️ 🌴🍹😎 🍉🍓🍒 🏄🌊🤙 ⛱️📖🍹 🌅🌴🌊 🍦☀️😋 ✈️🏝️🌺 🎪🎶☀️ 🐚🦀🌊 🚐🏕️🌲`
  ),
  theme(
    'autumn',
    '🍂',
    'flags',
    'Autumn',
    'Fómhar',
    `🍂🍁 🎃👻 🍂☕ 🧣🍁 🌰🍂 🥧🍎 🌧️📚 🦔🍂 🍄🍁 🕯️🍂 🐿️🌰 🌾🎃
     🍁🦊 🧥🍂 ☕🥧 🎃🕯️ 🌽🍁 🍎🧺 🌬️🍃 🦉🍁 🍂📖 🌕🎃 🥾🍂 🧡🍁`,
    `🍂🍁🍂 🎃👻🍬 ☕🍂📖 🧣🧥🍁 🌰🐿️🍂 🥧🍎🍂 🌧️☕📚 🍄🍂🦔 🕯️🎃🌙 🌽🎃🌾 🧡🤎💛 🥾🍁🌲`
  ),
  theme(
    'winter',
    '❄️',
    'travel-places',
    'Winter',
    'Geimhreadh',
    `❄️⛄ 🧣☕ ⛷️🏔️ 🔥🧦 ☃️🌨️ 🐧❄️ ⛸️❄️ 🥶🧤 🛷🌲 🍲🔥 🌨️🏡 🦌❄️
     ❄️🤍 🏂🏔️ 🕯️❄️ 🐻‍❄️🧊 🧥🧣 🌲❄️ ☕🍪 🛋️🔥 🦊❄️ 🫖🧣 🧊💙 🌬️❄️`,
    `❄️⛄❄️ 🧣🧤🧥 ☕🔥📖 ⛷️🏔️❄️ 🏡🌨️🔥 🌲❄️🌲 🐧🧊🐧 🥶❄️🥶 🛷☃️🌨️ 🍲🥖🔥 🕯️🧦🛋️ 🏂🌨️🤙`
  ),
  theme(
    'christmas',
    '🎄',
    'animals-nature',
    'Christmas',
    'Nollaig',
    `🎄🎁 🎅🦌 🔔🎄 🌟🎄 🧦🎁 🤶🎅 🕯️🎄 🎶🔔 ⛄🎁 🍪🥛 🎅🛷 ❄️🎄
     🎁🎀 🦃🍽️ 🎄❤️ 👼⭐ 🧝🎁 🍷🎄 🎬🎄 🍫🎄 🐑⭐ 💌🎅 🥕🦌 🎄✨`,
    `⛄❄️🎄 🍪🥛🎅 🎁❤️💚 🦃🥔🎄 🎅🦌🛷 🎄✨🎁 🔔🎶🎄 🧦🎁🔥 ⭐🎄⭐ 🏡❄️🎄 🎅🎁🧒 🥂🎄🎆`
  ),
  theme(
    'ireland',
    '☘️',
    'animals-nature',
    'Ireland',
    'Éire',
    `☘️💚 🇮🇪☘️ 🐑🌧️ 🍺☘️ 🎻🍺 ☕🥔 🌈🪙 🏐🇮🇪 🐎🇮🇪 💚🇮🇪 🐄🌿 🏉☘️
     🌧️☔ 🥃🔥 🏰☘️ 🎶🎻 🌊🇮🇪 🧈🍞 🥊🇮🇪 🐟🍟 ⛪🌿 🚜🌾 🦢🌙 🏑🇮🇪`,
    `🌧️☘️🌈 🟩⬜🟧 🌊🏰🌿 ☘️☘️☘️ 🇮🇪💚🇮🇪 🎻🎶🍺 🌧️☀️🌧️ 🐑🐑☘️ 🌈🪙☘️ 🥔🧈😋 🏐🏆🇮🇪 ☕🍪💬`
  ),
  theme(
    'food',
    '🍕',
    'food-drink',
    'Food',
    'Bia',
    `🍕🍺 🍣🥢 🌮🌶️ ☕🍰 🍝🍷 🥑🍞 🍿🎬 🥓🍳 🍜🥢 🧀🍷 🍪🥛 🍔🍟
     🥞🍯 🍓🍫 🐟🍟 🍞🧈 🍦🍒 🥗💚 🍗🔥 😋🍽️ 🥪🍎 🍩☕ 🥟🍵 🧇🍓`,
    `🍔🍟🥤 🥓🍳☕ 🍕🍕🍕 🍝🍷🥖 🌮🌶️🍹 🍣🍱🥢 🥞🍯🍓 🍓🍌🥝 🥕🥦🌽 🍦🍫🍒 🧀🍇🍷 👨‍🍳🍳😋`
  ),
  theme(
    'music',
    '🎶',
    'objects',
    'Music',
    'Ceol',
    `🎧🎶 🎤✨ 🎸🔥 🎹🎵 🎶💃 🎻🎼 🥁🤘 🪩🕺 🎧😌 🎷🌃 🎤👑 📻🎶
     🎶❤️ 🎧🌧️ 🎺🎉 🪕🤠 🎸🤘 🎵☀️ 🎹🌙 🪗🎻 🎧🚶 💿🎧 🎤😭 🪇💃`,
    `🎸🥁🎤 🎶🎧🎶 🕺🪩💃 🎹🎻🎼 🎤🎶👏 🎸🤘🔥 🎧☕📖 🎪🎶☀️ 🎷🎺🥁 🎵💗🎵 🚗🎶😎 🎧🌙✨`
  ),
  theme(
    'travel',
    '✈️',
    'travel-places',
    'Travel',
    'Taisteal',
    `✈️🌍 🧳✈️ 🗺️📍 🚗💨 🏝️✈️ 📸🗼 🚆🏞️ 🏕️🚐 🎒🌄 🛳️🌅 🗽🍎 🧭🗺️
     🛂✈️ 🏔️🎒 🚲🌻 ⛵🌊 🏨🛎️ 🛵🍕 🚂💨 🌏🧳 🕌🌙 🛶🏞️ 🐫🏜️ 🎫🚆`,
    `🛫😴🛬 🧳✈️🌴 🗺️📍🚗 🏔️🎒🥾 📸🌍✨ 🚐🏕️🔥 🛳️🌊🌅 🚆🎧🏞️ ✈️☁️☀️ 🗼🥐🍷 🏝️🍹😎 🚗🎶🛣️`
  ),
  theme(
    'study',
    '📚',
    'objects',
    'Study',
    'Staidéar',
    `📚☕ 📝💡 🎓📖 💻☕ 🧠💪 ⏰📚 🤓📖 📅✅ 😵‍💫📚 🎧💻 ✏️📐 🔬🧪
     📖🌙 🧮➕ 📓🖊️ 🏫🎒 💻🔥 🤯📚 🗒️✅ 📚🐛 🖍️🎨 🌍📖 💯📝 🍎📚`,
    `📚☕🎧 💻📈💼 📝✅💯 ⏰☕📚 🎓📜🎉 🧠💡✨ 🔬🧪🥼 📖🕯️🌙 ✏️📓📐 😴📚😴 🎒🚌🏫 📚🤯☕`
  ),
  theme(
    'sport',
    '⚽',
    'activities',
    'Sport',
    'Spórt',
    `⚽🔥 🏆⚽ 💪🏋️ 🏃💨 🏀🔥 🥊💥 🚴⛰️ 🏊🌊 🎾☀️ 🏉💚 🧗🏔️ 🥇💪
     ⚽🥅 🏐🙌 🏸💨 🏈🏟️ ⛳🏌️ 🏇💨 🎯👌 🏓⚡ 🥋🥇 🎳💥 🏏☀️ 👟💨`,
    `🥅⚽🙌 🏆🥇🎉 🏃💨🏁 🏊🚴🏃 🏋️💪🔥 🏀🔥🏀 ⚽❤️⚽ 🥊💥🏆 🎾☀️🍓 🏉🏆🙌 ⛷️🏔️❄️ 🏟️📣👏`
  ),
  theme(
    'funny',
    '😂',
    'smileys-emotion',
    'Funny',
    'Greannmhar',
    `😂👌 🤡🎪 🙃👍 🤏😌 🐒🍌 🗿🍷 😭✋ 🤓☝️ 🦆👟 💀🪑 🐸☕ 🙈😂
     🐔🛣️ 😏🍿 🧠💨 🤣🫵 🧀🐀 🥴🍻 🦖👋 🐟🚲 🫠☀️ 🦄💩 🐢🚀 👀🍵`,
    `💀💀💀 👁️👄👁️ 🐔🏃💨 🚩🚩🚩 😂🤣😂 🤡🤡🤡 🤯💥🧠 🐈📦😼 🙈🙉🙊 🫠🫠🫠 🏃💨🚪 🧍🧍🧍`
  ),
  theme(
    'sad',
    '😢',
    'symbols',
    'Sad',
    'Brónach',
    `😢💔 🌧️😔 🥀💔 😭🍦 🫂😢 🖤🌧️ 😞🎧 💔🩹 🌊😢 🕯️🤍 🛌😶 😢🌙
     🥺💧 🌫️😔 😭📱 🧸💔 🍂😞 💙🌧️ 😿💧 🕊️🤍 😔🚶 🎻😢 ☁️😞 🥲👍`,
    `🥺👉👈 😭😭😭 💔🌧️🥀 🌧️🎧😔 🛌😢🍦 💔🩹❤️ 🌊🌑🌊 🖤🥀🖤 🕯️🤍🕊️ 😞🚶🌧️ 😢👋💔 🌧️🌧️🌈`
  ),
];

/** What the page of all themes shows of each. */
export const taste = (t: Theme) => [...t.pairs.slice(0, 8), ...t.threes.slice(0, 4)];

const letters = new Intl.Segmenter('en', { granularity: 'grapheme' });
const bare = (s: string) => s.replace(/\uFE0F/g, '');

/** One combination into its emoji. */
export const emojiIn = (text: string) => [...letters.segment(text)].map((s) => s.segment);

/** Combinations with this emoji in them, each once, up to twelve. */
export function combinationsWith(emoji: string): string[] {
  const wanted = bare(emoji);
  const found = THEMES.flatMap((t) => [...t.pairs, ...t.threes]).filter((text) =>
    emojiIn(text).some((e) => bare(e) === wanted)
  );
  return [...new Set(found)].slice(0, 12);
}
