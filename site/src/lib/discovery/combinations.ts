import type { TextSet } from './text-faces';

/** Emoji that go well together, by what they are for. Twelve each, so rows are full. */

const set = (id: string, glyph: string, en: string, ga: string, lines: string): TextSet => ({
  id,
  glyph,
  en,
  ga,
  items: lines
    .trim()
    .split(/\s+/)
    .map((line) => [line]),
});

export const COMBINATIONS: TextSet[] = [
  set(
    'love',
    '💕',
    'Love',
    'Grá',
    '🥰💕 ❤️‍🔥💋 💌🌹 😘💞 🫶💗 💑✨ 🌹🍫💝 👀💘 🫂❤️ 💍🥹 🧸💕🎀 ☕💛'
  ),
  set(
    'friends',
    '👯',
    'Friends',
    'Cairde',
    '👯💃 🤝💛 🫂🥹 🤪🤙 🍕🎬🛋️ ☕🗣️ 👭🛍️ 🥂👯 🎮🍿 🤞💫 😂🫵 🫶🌻'
  ),
  set(
    'birthday',
    '🎂',
    'Birthday',
    'Breithlá',
    '🎂🎉 🎈🎁🎂 🥳🎊 🎂🕯️✨ 🍰🥂 🎁💝 🎉👑 🧁🎈 🍾🥳 🎂💃 🎈🧸 🎶🎂'
  ),
  set(
    'congratulations',
    '👏',
    'Congratulations',
    'Comhghairdeas',
    '👏🎉 🏆🥇 🙌✨ 🎓🥳 🍾🥂 💪🏆 🌟👏 🎊🙌 🔑🏡🎉 💍🥂 👶🎈 🚀🌟'
  ),
  set(
    'good-morning',
    '🌅',
    'Good morning',
    'Maidin mhaith',
    '☀️☕ 🌅💛 🌞👋 🥐☕ 🌻☀️ 🐓🌅 😴➡️😀 🥞🍓 🐦🌤️ 🧘🌅 🏃🌄 ☕📖'
  ),
  set(
    'good-night',
    '🌙',
    'Good night',
    'Oíche mhaith',
    '🌙✨ 😴💤 🌙💫⭐ 🛌🌙 🌌💤 🧸🌙 🌃😴 📖🕯️🌙 🦉🌙 🫖🌙 💤☁️ 🌙💜'
  ),
  set(
    'soft',
    '🎀',
    'Soft and pretty',
    'Bog agus gleoite',
    '🎀🩰🤍 🌸🫧 ☁️🕊️🤍 🧸🎀☁️ 🌷🍓🎀 🦢🤍 🍑🌸✨ 🫧🐚 🍰🎀🌸 🐇🌷 💗🍬 🪞🩷'
  ),
  set(
    'nature',
    '🌿',
    'Nature',
    'Dúlra',
    '🌿🍃 🌲🏔️ 🍄🌿🐌 🌻🐝 🌾☀️ 🦋🌸 🌳🍂 🌊🐚 🪴🌱 🐸🍄 🌙🌲 🏕️🔥🌌'
  ),
  set(
    'dark',
    '🖤',
    'Dark',
    'Dorcha',
    '🖤🥀 🌑🕷️ 🦇🌙 🕯️🔮 ⛓️🖤 🐈‍⬛🌙 🥀🩸 🕸️🕷️ 💀🖤 🐍🖤 🌫️🌲 🎧🖤'
  ),
  set(
    'space',
    '🪐',
    'Space',
    'Spás',
    '🚀🌕 🪐✨ 🌌🔭 👽🛸 ☄️🌠 👩‍🚀🌍 🌙⭐ 🛰️🌎 🌑🌓🌕 🤖🚀 💫🪐 🛸🐄'
  ),
  set(
    'summer',
    '🏖️',
    'Summer',
    'Samhradh',
    '☀️🌊 🏖️🍹 🌴🥥 🍉☀️ 🕶️🏝️ 🍦🎡 🏄🌊 👙☀️ 🌅🌴 🐚🌊 🧴☀️ 🔥🍔🍺'
  ),
  set(
    'autumn',
    '🍂',
    'Autumn',
    'Fómhar',
    '🍂🍁 🎃👻 🍂☕ 🧣🍁 🌰🍂 🥧🍎 🌧️📚 🦔🍂 🍄🍁 🕯️🍂 🐿️🌰 🌾🎃'
  ),
  set(
    'winter',
    '❄️',
    'Winter',
    'Geimhreadh',
    '❄️⛄ 🧣☕ ⛷️🏔️ 🔥🧦 ☃️🌨️ 🐧❄️ ⛸️❄️ 🥶🧤 🛷🌲 🍲🔥 🌨️🏡 🦌❄️'
  ),
  set(
    'christmas',
    '🎄',
    'Christmas',
    'Nollaig',
    '🎄🎁 🎅🦌 ⛄❄️🎄 🔔🎄 🍪🥛🎅 🌟🎄 🎁❤️💚 🧦🎁 🤶🎅 🕯️🎄 🦃🥔🎄 🎶🔔'
  ),
  set(
    'ireland',
    '☘️',
    'Ireland',
    'Éire',
    '☘️💚 🇮🇪☘️ 🌧️☘️🌈 🐑🌧️ 🍺☘️ 🎻🍺 ☕🥔 🌈🪙 🟩⬜🟧 🏐🇮🇪 🐎🇮🇪 🌊🏰🌿'
  ),
  set('food', '🍕', 'Food', 'Bia', '🍔🍟🥤 🍕🍺 🍣🥢 🌮🌶️ ☕🍰 🍝🍷 🥑🍞 🍿🎬 🥓🍳 🍜🥢 🧀🍷 🍪🥛'),
  set(
    'music',
    '🎶',
    'Music',
    'Ceol',
    '🎧🎶 🎤✨ 🎸🔥 🎹🎵 🎶💃 🎻🎼 🥁🤘 🪩🕺 🎧😌 🎷🌃 🎤👑 📻🎶'
  ),
  set(
    'travel',
    '✈️',
    'Travel',
    'Taisteal',
    '✈️🌍 🧳✈️ 🗺️📍 🚗💨 🏝️✈️ 📸🗼 🚆🏞️ 🛫😴🛬 🏕️🚐 🎒🌄 🛳️🌅 🗽🍎'
  ),
  set(
    'study',
    '📚',
    'Study and work',
    'Staidéar agus obair',
    '📚☕ 📝💡 🎓📖 💻☕ 🧠💪 ⏰📚 🤓📖 📈💼 📅✅ 😵‍💫📚 🎧💻 ✏️📐'
  ),
  set(
    'sport',
    '⚽',
    'Sport',
    'Spórt',
    '⚽🔥 🏆⚽ 💪🏋️ 🏃💨 🏀🔥 🥊💥 🚴⛰️ 🏊🌊 🎾☀️ 🏉💚 🧗🏔️ 🥅⚽🙌'
  ),
  set(
    'funny',
    '😂',
    'Funny',
    'Greannmhar',
    '😂👌 💀💀💀 🤡🎪 👁️👄👁️ 🙃👍 🐔🏃💨 🫠🫠 🤏😌 🐒🍌 🚩🚩🚩 🧍‍♂️🧍 🗿🍷'
  ),
  set(
    'sad',
    '😢',
    'Sad',
    'Brónach',
    '😢💔 🌧️😔 🥀💔 😭🍦 🫂😢 🖤🌧️ 😞🎧 💔🩹 🥺👉👈 🌊😢 🕯️🤍 🛌😶'
  ),
];
