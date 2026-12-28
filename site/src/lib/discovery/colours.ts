/**
 * Emoji by colour, prerendered as /emoji-by-colour/{slug}/. Every emoji here
 * is that colour in most emoji styles. Hearts and shapes come first, then
 * faces, nature, food, places, things and signs.
 */
interface ColourText {
  /** As a heading: "Blue emoji". */
  title: string;
  /** The colour alone, for tiles and links. */
  name: string;
  /** What is on the page, to follow "48 blue emoji to copy and paste:". */
  kinds: string;
}

export interface Colour {
  slug: string;
  /** The section colour that suits the page best. */
  world: string;
  en: ColourText;
  ga: ColourText;
  /** Four of them for its tile. */
  preview: string;
  emoji: string[];
}

const list = (...rows: string[]) => rows.join(' ').split(' ');

export const COLOURS: Colour[] = [
  {
    slug: 'red',
    world: 'food-drink',
    en: {
      title: 'Red emoji',
      name: 'Red',
      kinds: 'hearts, circles, squares, roses, fruit, sea creatures, cars and signs',
    },
    ga: {
      title: 'Emoji dearga',
      name: 'Dearg',
      kinds:
        'croíthe, ciorcail, cearnóga, rósanna, torthaí, ainmhithe mara, carranna agus comharthaí',
    },
    preview: '❤️ 🔴 🌹 🍎',
    emoji: list(
      '❤️ ♥️ 🔴 🟥 ♦️ 🔺 🔻 💔 ❣️ ❤️‍🩹 💋 💯 💢 😡 👺 👹',
      '🌹 🥀 🍁 🐞 🦀 🦞 🍎 🍓 🍒 🍉 🍅 🌶️ 🥩 🍷',
      '🚗 🚒 🚨 🛑 🗼 ⛩️ ♨️ ⛽ 🎈 🧧 🏮 🧨 🥊 🏓',
      '🎒 🧣 👠 💄 🩸 🫀 🧲 🧯 🧰 📕 📌 📍 📮 ☎️',
      '❌ ⭕ ❗ ❓ ‼️ ⁉️ ⛔ 🚫 📛 🅰️ 🅱️ 🆎 🅾️ 🆑 🆘 🈲 🈴 🈵 🈹 🉐 ㊗️ ㊙️'
    ),
  },
  {
    slug: 'orange',
    world: 'flags',
    en: {
      title: 'Orange emoji',
      name: 'Orange',
      kinds: 'a heart, circles, squares, foxes, tigers, fruit, pumpkins, fire and signs',
    },
    ga: {
      title: 'Emoji oráiste',
      name: 'Oráiste',
      kinds: 'croí, ciorcal, cearnóg, sionnach, tíogar, torthaí, puimcín, tine agus comharthaí',
    },
    preview: '🧡 🟠 🦊 🎃',
    emoji: list(
      '🧡 🟠 🟧 🔶 🔸 🦊 🦁 🐯 🐅 🦧 🪸 🐦‍🔥 🏵️ 🍂',
      '🍊 🥕 🥭 🍑 🍤 🦐 🍹 🎃 🏀 🔥 🌅 🦺 📙',
      '🔅 🔆 ☢️ ☣️ ✴️ 🆚 📳 📴 🈶 🈚 🈸 🈺 🈷️ 🉑'
    ),
  },
  {
    slug: 'yellow',
    world: 'home',
    en: {
      title: 'Yellow emoji',
      name: 'Yellow',
      kinds:
        'a heart, a circle, a square, stars, faces, hands, the sun and moon, chicks, fruit and gold',
    },
    ga: {
      title: 'Emoji buí',
      name: 'Buí',
      kinds:
        'croí, ciorcal, cearnóg, réaltaí, aghaidheanna, lámha, an ghrian agus an ghealach, sicíní, torthaí agus ór',
    },
    preview: '💛 🟡 ⭐ 🍋',
    emoji: list(
      '💛 🟡 🟨 ⭐ 🌟 ✨ 💫 😀 😄 😊 🙂 😍 🤩 😂 😎 🥳',
      '👍 👋 👌 ✌️ 👏 🙌 💪 ☀️ 🌞 🌝 🌕 🌙 🌛 🌜 ⚡',
      '🐤 🐥 🐣 🐝 🐱 🦒 🌻 🍋 🍌 🍍 🌽 🧀 🧈 🍯 🍺',
      '🚕 🚖 👑 🏆 🥇 🔔 🔑 🔒 🎷 🎺 📯 💡 📒 🪙 💰 🧽 🎗️ ⚠️ 🚸 🔱 ⚜️ 〽️'
    ),
  },
  {
    slug: 'green',
    world: 'animals-nature',
    en: {
      title: 'Green emoji',
      name: 'Green',
      kinds:
        'a heart, a circle, a square, shamrocks, trees, plants, reptiles, fruit, vegetables and ticks',
    },
    ga: {
      title: 'Emoji glasa',
      name: 'Glas',
      kinds:
        'croí, ciorcal, cearnóg, seamróga, crainn, plandaí, reiptílí, torthaí, glasraí agus ticeanna',
    },
    preview: '💚 🟢 ☘️ 🐸',
    emoji: list(
      '💚 🟢 🟩 ☘️ 🍀 🌿 🍃 🌱 🪴 🌲 🌳 🌴 🌵 🎄 🎋 🎍 🤢',
      '🐸 🐢 🐊 🦎 🐍 🐲 🐉 🦕 🦖 🐛 🪲 🦚 🦠',
      '🍏 🍐 🥝 🍈 🍋‍🟩 🫒 🥑 🫑 🥒 🥬 🥦 🫛 🥗 🍵 🍾',
      '⛳ 🥎 🧩 🪖 🔋 🧪 📗 💵 💹 💲 ♻️ ✅ ❎ ✳️ ❇️ 🈯'
    ),
  },
  {
    slug: 'blue',
    world: 'travel-places',
    en: {
      title: 'Blue emoji',
      name: 'Blue',
      kinds: 'hearts, circles, squares, whales, water, ice, clothes, arrows, numbers and signs',
    },
    ga: {
      title: 'Emoji gorma',
      name: 'Gorm',
      kinds:
        'croíthe, ciorcal, cearnóg, míolta móra, uisce, oighear, éadaí, saigheada, uimhreacha agus comharthaí',
    },
    preview: '💙 🔵 🐳 💎',
    emoji: list(
      '💙 🩵 🔵 🟦 🔷 🔹 💠 🥶 💤 💦 💧 🌊 🌀 ❄️ 🧊 🌐 🌍 🌎 🌏',
      '🐳 🐋 🐬 🐟 🦋 🪼 🫐 🚙 ⚓ 💺 🥏 🎽 🎿 🧶 🪢',
      '👕 👔 👖 👗 🩲 🧢 🥿 💎 🧿 🪬 🛡️ 🪣 📘 💶 🖊️ 👤 👥',
      '🅿️ ♿ 🚹 🚻 🚾 🏧 🚮 🚰 🛂 🛃 🛄 🛅 📶 🛜 🎦 ℹ️ Ⓜ️ 🆒 🆓 🆕 🆖 🆗 🆙',
      '⬆️ ↗️ ➡️ ↘️ ⬇️ ↙️ ⬅️ ↖️ ↕️ ↔️ 🔄 🔀 🔁 🔂 ▶️ ◀️ ⏩ ⏪ 🔼 🔽 ⏸️ ⏹️ ⏺️ ⏏️',
      '#️⃣ *️⃣ 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 🔠 🔡 🔢 🔣 🔤 🈁 🈂️ 🈳'
    ),
  },
  {
    slug: 'purple',
    world: 'smileys-emotion',
    en: {
      title: 'Purple emoji',
      name: 'Purple',
      kinds:
        'a heart, a circle, a square, devils, grapes, umbrellas, star signs and symbols of faith',
    },
    ga: {
      title: 'Emoji corcra',
      name: 'Corcra',
      kinds:
        'croí, ciorcal, cearnóg, diabhail, caora fíniúna, scáthanna báistí, comharthaí stoidiaca agus siombailí creidimh',
    },
    preview: '💜 🟣 🍇 🔮',
    emoji: list(
      '💜 🟣 🟪 💟 😈 👿 👾 🪻 🍇 🍆 🔮 ☂️ 🌂 ☔ 💷 🆔',
      '♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ ⛎',
      '✝️ ☦️ ☪️ ✡️ 🔯 🕎 🕉️ ☸️ ☯️ 🪯 ☮️ ⚛️ 🛐'
    ),
  },
  {
    slug: 'pink',
    world: 'people-body',
    en: {
      title: 'Pink emoji',
      name: 'Pink',
      kinds: 'hearts, flowers, pigs, a flamingo, bows, ballet shoes and a purse',
    },
    ga: {
      title: 'Emoji bándearga',
      name: 'Bándearg',
      kinds: 'croíthe, bláthanna, muca, lasairéan, bogha, bróga bailé agus sparán',
    },
    preview: '🩷 🌸 🐷 🎀',
    emoji: list(
      '🩷 💗 💓 💕 💖 💞 💘 💝 🌸 🌺 🌷 🪷 🐷 🐖 🐽 🦩 🦑 🪱',
      '🧠 🫁 👅 🏩 💒 🎀 🩰 👛 🧼 🧁'
    ),
  },
  {
    slug: 'brown',
    world: 'extra',
    en: {
      title: 'Brown emoji',
      name: 'Brown',
      kinds:
        'a heart, a circle, a square, bears, monkeys, horses, deer, bread, chocolate, wood and leather',
    },
    ga: {
      title: 'Emoji donna',
      name: 'Donn',
      kinds:
        'croí, ciorcal, cearnóg, béir, moncaithe, capaill, fianna, arán, seacláid, adhmad agus leathar',
    },
    preview: '🤎 🟤 🐻 🍫',
    emoji: list(
      '🤎 🟤 🟫 💩 🧸 🐻 🐵 🙈 🙉 🙊 🐒 🐴 🐎 🦌 🫎 🦬 🐂 🐗 🦣 🐿️ 🦫 🦔 🦦 🦥 🦘',
      '🦅 🦉 🪶 🪳 🐌 🪹 🪵 🌰 🍄‍🟫 🥔 🥥 🍖 🍗 🍞 🥨 🍪 🍩 🍫 🧉',
      '🏈 🎻 🪘 🏺 👞 🥾 👢 💼 📦 🚪 🪑 🪜 ⚰️ 🛖'
    ),
  },
  {
    slug: 'black',
    world: 'extra',
    en: {
      title: 'Black emoji',
      name: 'Black',
      kinds: 'a heart, a circle, squares, card suits, a cat, birds, sunglasses, hats and flags',
    },
    ga: {
      title: 'Emoji dubha',
      name: 'Dubh',
      kinds:
        'croí, ciorcal, cearnóga, dathanna cártaí, cat, éan, spéaclaí gréine, hataí agus bratacha',
    },
    preview: '🖤 ⚫ 🐈‍⬛ 🎩',
    emoji: list(
      '🖤 ⚫ ⬛ ◼️ ◾ ▪️ ♠️ ♣️ ✔️ 🔲 🔳 🕳️ 🥷 🐈‍⬛ 🐦‍⬛ 🦍 🕷️ 🐜 🦨',
      '🕋 🌑 🎱 ♟️ 🕶️ 🎩 🎓 💣 🎬 🎥 📷 🎮 📼 🔌 ✒️ 🏴 🏴‍☠️'
    ),
  },
  {
    slug: 'white',
    world: 'symbols',
    en: {
      title: 'White emoji',
      name: 'White',
      kinds: 'a heart, a circle, squares, ghosts, skulls, birds, sheep, clouds, snowmen and paper',
    },
    ga: {
      title: 'Emoji bána',
      name: 'Bán',
      kinds:
        'croí, ciorcal, cearnóga, taibhse, cloigne, éin, caoirigh, scamaill, fir sneachta agus páipéar',
    },
    preview: '🤍 ⚪ 👻 🕊️',
    emoji: list(
      '🤍 ⚪ ⬜ ◻️ ◽ ▫️ 💭 💬 🗨️ 🗯️ 👻 💀 ☠️ 🦷 🦴',
      '🕊️ 🦢 🐑 🐏 🐔 🐻‍❄️ 🐼 🐇 🐩 ☁️ 🌥️ 🌨️ 🌫️ ☃️ ⛄',
      '🥛 🍼 🍚 🍙 🍥 🧄 🧂 🍽️ ⚾ 🏐 ⚽ 🎲 ⛸️ 🥋 🥼',
      '🚽 🛁 🧻 📄 📃 📑 📝 🧾 🗒️ ✉️ 📨 🏳️ ❔ ❕'
    ),
  },
];
