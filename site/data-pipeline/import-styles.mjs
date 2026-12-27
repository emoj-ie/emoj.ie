/**
 * Imports the other free emoji styles into assets/emoji/{style}/{HEX}.svg and
 * records which emoji each one draws in src/lib/data/generated/styles.json.
 * Run by hand when a pack has a new release; the result is committed.
 *
 *   node data-pipeline/import-styles.mjs <dir>
 *
 * <dir> holds the unpacked npm packages @iconify-json/{twemoji,noto,
 * fluent-emoji,fluent-emoji-flat} as <dir>/<name>/package, and EmojiTwo's
 * repository (github.com/EmojiTwo/emojitwo) as <dir>/emojitwo/src.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packs = process.argv[2];
if (!packs) throw new Error('usage: import-styles.mjs <dir with the unpacked packs>');
const read = (...p) => JSON.parse(fs.readFileSync(path.join(packs, ...p), 'utf8'));

const generated = path.join(siteDir, 'src/lib/data/generated');
const wanted = JSON.parse(fs.readFileSync(path.join(generated, 'emoji.json'), 'utf8')).filter(
  (e) => !e.isVariant && !e.group.startsWith('extras-') && e.group !== 'component'
);
const plain = (hex) => hex.toLowerCase().replaceAll('-fe0f', '');
const kebab = (name) =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f’'“”".,!()]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** hex → SVG text, from an Iconify package. */
function iconify(name, charsFrom = name) {
  const set = read(name, 'package', 'icons.json');
  const names = new Map();
  for (const [hex, icon] of Object.entries(read(charsFrom, 'package', 'chars.json'))) {
    if (!names.has(plain(hex))) names.set(plain(hex), icon);
  }
  return (emoji) => {
    for (const key of [names.get(plain(emoji.hexcode)), kebab(emoji.annotation)]) {
      const icon = set.icons[key] ?? set.icons[set.aliases?.[key]?.parent];
      if (!icon) continue;
      const box = { left: 0, top: 0, width: set.width ?? 16, height: set.height ?? 16, ...icon };
      return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="${box.left} ${box.top} ${box.width} ${box.height}">${icon.body}</svg>\n`;
    }
  };
}

function emojitwo() {
  const dir = path.join(packs, 'emojitwo/src/svg');
  const files = new Map(fs.readdirSync(dir).map((f) => [plain(f.replace(/\.svg$/, '')), f]));
  return (emoji) => {
    const file = files.get(plain(emoji.hexcode));
    if (!file) return undefined;
    const svg = fs.readFileSync(path.join(dir, file), 'utf8').replace(/<title>[^<]*<\/title>/, '');
    const [open] = svg.match(/<svg[^>]*>/);
    const sized = open
      .replace(/ (width|height)="[^"]*"/g, '')
      .replace('<svg', '<svg width="512" height="512"');
    return `${svg.slice(svg.indexOf(open)).replace(open, sized).replace(/>\s+</g, '><').trim()}\n`;
  };
}

const STYLES = {
  twemoji: iconify('twemoji'),
  fluent: iconify('fluent-emoji', 'fluent-emoji-flat'),
  'fluent-flat': iconify('fluent-emoji-flat'),
  noto: iconify('noto'),
  emojitwo: emojitwo(),
};

const drawn = {};
for (const [style, draw] of Object.entries(STYLES)) {
  const dir = path.join(siteDir, '..', 'assets/emoji', style);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.svg')) fs.rmSync(path.join(dir, f));
  let count = 0;
  for (const emoji of wanted) {
    const svg = draw(emoji);
    if (!svg) continue;
    if (/<script|<foreignObject|\son\w+=|href="(?!#|data:image)/i.test(svg)) {
      throw new Error(`${style} ${emoji.hexcode}: refuses active or remote content`);
    }
    fs.writeFileSync(path.join(dir, `${emoji.hexcode}.svg`), svg);
    (drawn[emoji.hexcode] ??= []).push(style);
    count += 1;
  }
  console.log(`${style}: ${count} of ${wanted.length}`);
}
fs.writeFileSync(path.join(generated, 'styles.json'), `${JSON.stringify(drawn)}\n`);
