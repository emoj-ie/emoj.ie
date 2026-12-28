/** How to type an emoji, one way for each device. */
export interface TypingWay {
  id: string;
  name: string;
  keys: string;
  q: string;
  a: string;
}

const EN: TypingWay[] = [
  {
    id: 'windows',
    name: 'Windows',
    keys: 'Win + .',
    q: 'How do I type emoji on Windows?',
    a: 'Hold the Windows key and press the full stop. The emoji panel opens where you are typing. Type a word to search it.',
  },
  {
    id: 'mac',
    name: 'Mac',
    keys: 'Ctrl + ⌘ + Space',
    q: 'How do I type emoji on a Mac?',
    a: 'Hold Control and Command and press the space bar. On keyboards with a globe key, the globe and E do the same.',
  },
  {
    id: 'iphone',
    name: 'iPhone and iPad',
    keys: '☺ / 🌐',
    q: 'How do I type emoji on an iPhone or iPad?',
    a: 'Tap the smiley or globe key on the keyboard. If it is missing, open Settings, General, Keyboard, Keyboards, Add New Keyboard, then choose Emoji.',
  },
  {
    id: 'android',
    name: 'Android',
    keys: '☺',
    q: 'How do I type emoji on Android?',
    a: 'Tap the smiley key on the keyboard. If there is no smiley, press and hold the comma or Enter key to find it.',
  },
  {
    id: 'chromebook',
    name: 'Chromebook',
    keys: 'Launcher + Shift + Space',
    q: 'How do I type emoji on a Chromebook?',
    a: 'Hold the Launcher (or Search) key and Shift, then press the space bar.',
  },
  {
    id: 'linux',
    name: 'Linux',
    keys: 'Ctrl + .',
    q: 'How do I type emoji on Linux?',
    a: 'In most GNOME apps, hold Control and press the full stop inside a text box.',
  },
  {
    id: 'word',
    name: 'Word, by code',
    keys: '2615 Alt + X',
    q: 'How do I type an emoji by its code in Word?',
    a: 'In Word on Windows, type the emoji’s code point, then press Alt and X. 2615 becomes ☕. Every emoji page here lists the code.',
  },
  {
    id: 'shortcode',
    name: 'Slack, Discord, GitHub',
    keys: ':coffee:',
    q: 'How do I type emoji in Slack, Discord and GitHub?',
    a: 'Type a colon, the emoji’s short name and another colon. :coffee: becomes ☕. Every emoji page here lists the short names.',
  },
];

const GA: Record<string, Omit<TypingWay, 'id' | 'keys'>> = {
  windows: {
    name: 'Windows',
    q: 'Conas emoji a chlóscríobh ar Windows?',
    a: 'Coinnigh eochair Windows síos agus brúigh an lánstad. Osclaíonn an painéal emoji san áit a bhfuil tú ag clóscríobh. Clóscríobh focal chun cuardach a dhéanamh.',
  },
  mac: {
    name: 'Mac',
    q: 'Conas emoji a chlóscríobh ar Mac?',
    a: 'Coinnigh Control agus Command síos agus brúigh an spásbharra. Ar mhéarchláir a bhfuil eochair chruinneoige orthu, déanann an chruinneog agus E an rud céanna.',
  },
  iphone: {
    name: 'iPhone agus iPad',
    q: 'Conas emoji a chlóscríobh ar iPhone nó iPad?',
    a: 'Tapáil an straoiseog nó an chruinneog ar an méarchlár. Mura bhfuil sí ann, oscail Settings, General, Keyboard, Keyboards, Add New Keyboard, agus roghnaigh Emoji.',
  },
  android: {
    name: 'Android',
    q: 'Conas emoji a chlóscríobh ar Android?',
    a: 'Tapáil an straoiseog ar an méarchlár. Mura bhfuil sí ann, brúigh agus coinnigh an chamóg nó Enter chun teacht uirthi.',
  },
  chromebook: {
    name: 'Chromebook',
    q: 'Conas emoji a chlóscríobh ar Chromebook?',
    a: 'Coinnigh an eochair Launcher (nó Search) agus Shift síos, ansin brúigh an spásbharra.',
  },
  linux: {
    name: 'Linux',
    q: 'Conas emoji a chlóscríobh ar Linux?',
    a: 'I bhformhór na n-aipeanna GNOME, coinnigh Control síos agus brúigh an lánstad i mbosca téacs.',
  },
  word: {
    name: 'Word, le cód',
    q: 'Conas emoji a chlóscríobh lena chód in Word?',
    a: 'In Word ar Windows, clóscríobh códphointe an emoji, ansin brúigh Alt agus X. Déantar ☕ de 2615. Tá an cód ar leathanach gach emoji anseo.',
  },
  shortcode: {
    name: 'Slack, Discord, GitHub',
    q: 'Conas emoji a chlóscríobh in Slack, Discord agus GitHub?',
    a: 'Clóscríobh idirstad, gearrainm an emoji agus idirstad eile. Déantar ☕ de :coffee:. Tá na gearrainmneacha ar leathanach gach emoji anseo.',
  },
};

export const typingWays = (ga: boolean): TypingWay[] =>
  ga ? EN.map((way) => ({ ...way, ...GA[way.id] })) : EN;
