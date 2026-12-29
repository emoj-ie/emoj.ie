// @ts-nocheck — build script; typed interfaces live in the importing tests.
/**
 * Build-time OG card generation (issue #13): one 1200×630 PNG per
 * non-variant emoji, emitted into build/og/{slug}.png as a postbuild step.
 * Cards are NOT committed (~2,000 × ~30 KB would bloat the repo forever).
 *
 * Determinism (the release controller rebuilds the SHA and must get the
 * same bytes): text renders in the bundled OFL Figtree via a strict
 * fontconfig that sees ONLY scripts/assets (never runner system fonts),
 * sharp is pinned exactly in package.json, inputs are processed in stable
 * order, and PNG encoding carries no timestamps.
 *
 * Cache: site/.og-cache/ (gitignored), keyed per card on layout version +
 * slug + annotation + the emoji SVG bytes + sharp/libvips versions. Warm
 * builds copy instead of rendering.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.join(here, '..');
const repoRoot = path.join(siteDir, '..');
const assetsDir = path.join(here, 'assets');

// Fontconfig must be pinned BEFORE sharp (and with it libvips/pango) loads.
process.env.FONTCONFIG_FILE = path.join(assetsDir, 'fonts.conf');
process.env.FONTCONFIG_PATH = assetsDir;
const { default: sharp } = await import('sharp');

const LAYOUT_VERSION = 'og-v2';
const WIDTH = 1200;
const HEIGHT = 630;
const PANEL = 540;
const EMOJI_SIZE = 420;

const INK = '#161613';
const SUN = '#ffd42e';
/** Each category's colour, as in site/src/app.css. */
const WORLDS = {
  'smileys-emotion': '#a98bff',
  'people-body': '#ff8fc4',
  'animals-nature': '#35cc74',
  'food-drink': '#ff7a5f',
  'travel-places': '#4db5ff',
  activities: '#bde62e',
  objects: '#22cdbb',
  symbols: '#aebfe0',
  flags: '#ff9b3d',
};
const OTHER = '#c9c5b8';
/** The face from Icon.svelte. */
const FACE =
  'M17 0a17 17 0 1 0 0 34 17 17 0 0 0 0-34ZM11.500 8.500a2.300 3.200 0 1 1 0 6.400 2.300 3.200 0 0 1 0-6.400Zm11 0a2.300 3.200 0 1 1 0 6.400 2.300 3.200 0 0 1 0-6.400ZM7.500 18.500h19a9.500 9.500 0 0 1-19 0Z';

const ownDir = path.join(repoRoot, 'assets', 'emoji', 'emojie');
const svgDir = path.join(repoRoot, 'assets', 'emoji', 'base');
const cacheDir = path.join(siteDir, '.og-cache');
const dataPath = path.join(siteDir, 'src', 'lib', 'data', 'generated', 'emoji.json');

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** Wrap at ~20 chars/line, max 3 lines, ellipsize beyond. */
export function wrapAnnotation(annotation, maxChars = 20, maxLines = 3) {
  const words = annotation.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines) {
    const rest = words.join(' ');
    const shown = lines.join(' ');
    if (shown.length < rest.length) {
      lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxChars - 1).trimEnd()}…`;
    }
  }
  return lines;
}

/** A colour mixed with white, for the panel behind the emoji. */
function tint(hex, amount = 0.3) {
  const channel = (i) => parseInt(hex.slice(i, i + 2), 16);
  const mixed = [1, 3, 5].map((i) => Math.round(255 - (255 - channel(i)) * amount));
  return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** The largest type the name fits in: [size, characters to a line, lines]. */
const SIZES = [
  [112, 9, 2],
  [92, 11, 3],
  [76, 14, 3],
  [62, 17, 4],
  [52, 20, 4],
];

function setName(name) {
  for (const [size, chars, max] of SIZES) {
    const lines = wrapAnnotation(name, chars, max);
    const whole = lines.join(' ').length === name.split(/\s+/).filter(Boolean).join(' ').length;
    if (whole && lines.every((line) => line.length <= chars)) return { size, lines };
  }
  return { size: 52, lines: wrapAnnotation(name, 20, 4) };
}

const text = (x, y, size, fill, value) =>
  `<text x="${x}" y="${y}" font-family="Figtree Black" font-size="${size}" letter-spacing="${(-size * 0.045).toFixed(1)}" fill="${fill}">${escapeXml(value)}</text>`;

const brand = (x, y, size) =>
  `<path transform="translate(${x} ${y}) scale(${size / 34})" d="${FACE}" fill="${INK}"/>
  ${text(x + size * 1.22, y + size * 0.76, size * 0.8, INK, 'emoj.ie')}`;

/** The emoji on its category's colour, its name, and a bar with ours. */
function cardSvg({ name, colour, credit }) {
  const { size, lines } = setName(name.charAt(0).toUpperCase() + name.slice(1));
  const x = PANEL + 48;
  const step = Math.round(size * 0.98);
  const first = Math.round((HEIGHT - 130) / 2 - (lines.length * step) / 2 + size * 0.8);
  return `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${colour}"/>
  <rect width="${PANEL}" height="${HEIGHT}" fill="${tint(colour)}"/>
  <rect x="${PANEL}" y="${HEIGHT - 130}" width="${WIDTH - PANEL}" height="130" fill="${SUN}"/>
  ${lines.map((line, i) => text(x, first + i * step, size, INK, line)).join('\n  ')}
  ${brand(x, HEIGHT - 99, 68)}
  ${credit ? text(28, HEIGHT - 26, 20, INK, credit).replace(/letter-spacing="[^"]*"/, '') : ''}
</svg>`;
}

const drawn = (svgBytes, size) =>
  sharp(svgBytes, { density: 96 * (size / 72) })
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

const PNG = { compressionLevel: 9, palette: true, quality: 95, effort: 4, dither: 0.6 };

async function renderCard({ annotation, group, svgBytes, credit }) {
  const base = sharp(
    Buffer.from(cardSvg({ name: annotation, colour: WORLDS[group] ?? OTHER, credit }))
  );
  if (!svgBytes) return base.png(PNG).toBuffer();
  return base
    .composite([
      {
        input: await drawn(svgBytes, EMOJI_SIZE),
        left: (PANEL - EMOJI_SIZE) / 2,
        top: (HEIGHT - EMOJI_SIZE) / 2,
      },
    ])
    .png(PNG)
    .toBuffer();
}

function cacheKey(parts) {
  return crypto.createHash('sha256').update(parts.join('\u0000')).digest('hex');
}

export async function buildOgImages({ outDir, log = console.log } = {}) {
  const started = Date.now();
  const records = JSON.parse(await fsp.readFile(dataPath, 'utf8')).filter((r) => !r.isVariant);
  await fsp.mkdir(outDir, { recursive: true });
  await fsp.mkdir(cacheDir, { recursive: true });

  // The salt must cover everything that shapes the pixels: the manual
  // layout version alone goes stale when the template code or the pinned
  // font change, so hash this script's own source and the font assets too.
  const selfBytes = await fsp.readFile(fileURLToPath(import.meta.url));
  const assetFiles = (await fsp.readdir(assetsDir)).sort();
  const assetHash = crypto.createHash('sha256');
  assetHash.update(selfBytes);
  for (const name of assetFiles) {
    assetHash.update(name);
    assetHash.update(await fsp.readFile(path.join(assetsDir, name)));
  }
  const versionSalt = [
    LAYOUT_VERSION,
    sharp.versions.sharp,
    sharp.versions.vips,
    assetHash.digest('hex'),
  ].join('|');
  let rendered = 0;
  let cached = 0;
  let withoutArt = 0;

  const one = async (record) => {
    const read = (dir) => fsp.readFile(path.join(dir, `${record.hexcode}.svg`)).catch(() => null);
    const own = await read(ownDir);
    const svgBytes = own ?? (await read(svgDir));
    // OpenMoji's licence asks to be named wherever its drawing is used.
    const credit = own || !svgBytes ? '' : 'OpenMoji, CC BY-SA 4.0';
    if (!svgBytes) {
      // No local artwork in this checkout: text-only brand card. The card
      // heals automatically once the SVG lands (cache key covers the bytes).
      withoutArt += 1;
    }
    const key = cacheKey([
      versionSalt,
      record.slug,
      record.annotation,
      record.group,
      credit,
      svgBytes ? crypto.createHash('sha256').update(svgBytes).digest('hex') : 'no-art',
    ]);
    const cachePath = path.join(cacheDir, `${key}.png`);
    const outPath = path.join(outDir, `${record.slug}.png`);
    if (fs.existsSync(cachePath)) {
      await fsp.copyFile(cachePath, outPath);
      cached += 1;
      return;
    }
    const png = await renderCard({
      annotation: record.annotation.replace('\uFFFD', 'ó'),
      group: record.group,
      svgBytes,
      credit,
    });
    await fsp.writeFile(cachePath, png);
    await fsp.copyFile(cachePath, outPath);
    rendered += 1;
  };
  // One drawing at a time per core; each file depends only on its own input.
  const queue = records.values();
  await Promise.all(
    Array.from({ length: os.availableParallelism() }, async () => {
      for (const record of queue) await one(record);
    })
  );

  log(
    `[og] ${records.length} cards (${rendered} rendered, ${cached} from cache, ${withoutArt} without artwork) in ${((Date.now() - started) / 1000).toFixed(1)}s`
  );
}

/** The nine category squares from the home page, beside its headline. */
const WALL = ['1F600', '1F44B', '1F98A', '1F355', '1F680', '26BD', '1F4A1', '1F4A0', '1F3C1'];

async function buildDefaultCard(outPath) {
  const cell = HEIGHT / 3;
  const left = WIDTH - HEIGHT;
  const squares = Object.values(WORLDS).map(
    (colour, i) =>
      `<rect x="${left + (i % 3) * cell}" y="${Math.floor(i / 3) * cell}" width="${cell}" height="${cell}" fill="${colour}"/>`
  );
  const words = ['Find an emoji.', 'Tap it.', 'It’s copied.'];
  const svg = `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${SUN}"/>
  ${squares.join('\n  ')}
  ${brand(48, 48, 76)}
  ${words.map((line, i) => text(48, 390 + i * 82, 80, INK, line)).join('\n  ')}
</svg>`;
  const size = 160;
  const png = await sharp(Buffer.from(svg))
    .composite(
      await Promise.all(
        WALL.map(async (hex, i) => ({
          input: await drawn(await fsp.readFile(path.join(ownDir, `${hex}.svg`)), size),
          left: left + (i % 3) * cell + (cell - size) / 2,
          top: Math.floor(i / 3) * cell + (cell - size) / 2,
        }))
      )
    )
    .png(PNG)
    .toBuffer();
  await fsp.mkdir(path.dirname(outPath), { recursive: true });
  await fsp.writeFile(outPath, png);
  console.log(`[og] default card → ${outPath}`);
}

/** The card for links to /combine/: three emoji in a row. */
async function buildCombineCard(outPath) {
  const row = ['1F389', '1F973', '1F382'];
  const cell = WIDTH / 3;
  const svg = `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${SUN}"/>
  ${['smileys-emotion', 'objects', 'people-body']
    .map((key, i) => `<rect x="${i * cell}" width="${cell}" height="400" fill="${WORLDS[key]}"/>`)
    .join('')}
  ${text(48, 548, 104, INK, 'Combine emoji')}
  ${brand(WIDTH - 316, 476, 68)}
</svg>`;
  const png = await sharp(Buffer.from(svg))
    .composite(
      await Promise.all(
        row.map(async (hex, i) => ({
          input: await drawn(await fsp.readFile(path.join(ownDir, `${hex}.svg`)), 300),
          left: i * cell + (cell - 300) / 2,
          top: 50,
        }))
      )
    )
    .png(PNG)
    .toBuffer();
  await fsp.writeFile(outPath, png);
  console.log(`[og] combine card → ${outPath}`);
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  if (process.argv.includes('--default')) {
    await buildDefaultCard(path.join(siteDir, 'static', 'og', 'default.png'));
    await buildCombineCard(path.join(siteDir, 'static', 'og', 'combine.png'));
  } else {
    await buildOgImages({ outDir: path.join(siteDir, 'build', 'og') });
  }
}
