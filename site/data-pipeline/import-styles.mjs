/**
 * Imports the emoji styles into assets/emoji/{style}/{HEX}.svg,
 * and what is missing of OpenMoji, into assets/emoji/base, and
 * records which emoji each one draws in src/lib/data/generated/styles.json.
 * Run by hand when a pack has a new release; the result is committed.
 *
 *   node data-pipeline/import-styles.mjs <dir> [style…]
 *
 * With styles named, only those are imported and the rest stay as they are.
 *
 * <dir> holds the unpacked npm packages @iconify-json/{twemoji,noto,
 * fluent-emoji,fluent-emoji-flat} and openmoji (the version pinned in
 * sources.json) as <dir>/<name>/package, and EmojiTwo's
 * repository (github.com/EmojiTwo/emojitwo) as <dir>/emojitwo/src. Our own
 * style, emoj.ie, is <dir>/emojie/{HEX}.svg.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [packs, ...only] = process.argv.slice(2);
if (!packs) throw new Error('usage: import-styles.mjs <dir with the unpacked packs>');
const read = (...p) => JSON.parse(fs.readFileSync(path.join(packs, ...p), 'utf8'));

const isToned = (e) => /1F3F[B-F]/.test(e.hexcode);

const generated = path.join(siteDir, 'src/lib/data/generated');
const wanted = JSON.parse(fs.readFileSync(path.join(generated, 'emoji.json'), 'utf8')).filter(
  (e) => (!e.isVariant || isToned(e)) && !e.group.startsWith('extras-') && e.group !== 'component'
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

/** hex → SVG text, from a folder of {hex}.svg files. */
function folder(...where) {
  const dir = path.join(packs, ...where);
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
  emojie: () => {
    const draw = folder('emojie');
    // Saved files leave the site, so each one says whose it is.
    const notice =
      '<!-- © 2026 emoj.ie, all rights reserved. Licence: https://emoj.ie/about/licensing/ -->';
    return (emoji) => draw(emoji)?.replace(/<svg[^>]*>/, (open) => open + notice);
  },
  twemoji: () => iconify('twemoji'),
  fluent: () => iconify('fluent-emoji', 'fluent-emoji-flat'),
  'fluent-flat': () => iconify('fluent-emoji-flat'),
  noto: () => iconify('noto'),
  emojitwo: () => folder('emojitwo/src/svg'),
};
for (const style of only) {
  if (style !== 'openmoji' && !STYLES[style]) throw new Error(`no such style: ${style}`);
}
const asked = (style) => !only.length || only.includes(style);

function checked(svg, what) {
  if (/<script|<foreignObject|\son\w+=|href="(?!#|data:image)/i.test(svg)) {
    throw new Error(`${what}: refuses active or remote content`);
  }
  return svg;
}

const file = path.join(generated, 'styles.json');
const before = only.length ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const drawn = {};
for (const [style, open] of Object.entries(STYLES)) {
  if (!asked(style)) {
    for (const { hexcode } of wanted) {
      if (before[hexcode]?.includes(style)) (drawn[hexcode] ??= []).push(style);
    }
    continue;
  }
  const draw = open();
  const dir = path.join(siteDir, '..', 'assets/emoji', style);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.svg')) fs.rmSync(path.join(dir, f));
  let count = 0;
  for (const emoji of wanted) {
    const svg = draw(emoji);
    if (!svg) continue;
    fs.writeFileSync(
      path.join(dir, `${emoji.hexcode}.svg`),
      checked(svg, `${style} ${emoji.hexcode}`)
    );
    (drawn[emoji.hexcode] ??= []).push(style);
    count += 1;
  }
  console.log(`${style}: ${count} of ${wanted.length}`);
}
// OpenMoji: a picture that is already in base/ stays as it is. It may not have
// drawn the newest emoji yet; src/lib/data/tiles.ts names those.
// Its bunny ears and wrestlers in two skin tones are all the same yellow drawing.
const untoned = /^1F9D1-1F3F.-200D-(1F430|1FAEF)-/;
let added = 0;
const lacking = [];
const openmoji = asked('openmoji') && folder('openmoji/package/color/svg');
for (const emoji of openmoji ? wanted : []) {
  const to = path.join(siteDir, '..', 'assets/emoji/base', `${emoji.hexcode}.svg`);
  if (fs.existsSync(to)) continue;
  const svg = !untoned.test(emoji.hexcode) && openmoji(emoji);
  if (!svg) {
    lacking.push(emoji.hexcode);
    continue;
  }
  fs.writeFileSync(to, checked(svg, `openmoji ${emoji.hexcode}`));
  added += 1;
}
if (openmoji) console.log(`openmoji: ${added} added, lacks ${lacking.join(' ') || 'none'}`);

fs.writeFileSync(file, `${JSON.stringify(drawn)}\n`);
