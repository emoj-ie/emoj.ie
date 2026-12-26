// @ts-nocheck — build script; typed interfaces live in the importing tests.
/**
 * Build-time OG card generation (issue #13): one 1200×630 PNG per
 * non-variant emoji, emitted into build/og/{slug}.png as a postbuild step.
 * Cards are NOT committed (~2,000 × ~30 KB would bloat the repo forever).
 *
 * Determinism (the release controller rebuilds the SHA and must get the
 * same bytes): text renders in the bundled OFL Instrument Sans via a strict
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

const LAYOUT_VERSION = 'og-v1';
const WIDTH = 1200;
const HEIGHT = 630;
const EMOJI_SIZE = 400;

// Brand tokens from site/src/app.css (light theme)
const BG = '#f6f2e8';
const TEXT_STRONG = '#1f1b14';
const TEXT_MUTED = '#3f3a32';
const ACCENT = '#eeb24b';
const BRAND_PRIMARY = '#155de0';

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

function cardSvg({ lines, withEmoji }) {
  const fontSize = lines.length >= 3 ? 56 : lines.length === 2 ? 64 : 72;
  const lineHeight = Math.round(fontSize * 1.18);
  const blockHeight = lines.length * lineHeight;
  const textX = withEmoji ? 540 : 100;
  const firstY = Math.round(HEIGHT / 2 - blockHeight / 2 + fontSize * 0.82);
  const textSpans = lines
    .map(
      (line, i) =>
        `<text x="${textX}" y="${firstY + i * lineHeight}" font-family="Instrument Sans" font-weight="700" font-size="${fontSize}" fill="${TEXT_STRONG}">${escapeXml(line)}</text>`
    )
    .join('\n  ');
  return `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BG}"/>
  <rect x="0" y="${HEIGHT - 14}" width="${WIDTH}" height="14" fill="${ACCENT}"/>
  <circle cx="${withEmoji ? 300 : 1050} " cy="315" r="250" fill="${ACCENT}" opacity="0.18"/>
  ${textSpans}
  <text x="${textX}" y="${firstY + lines.length * lineHeight + 8}" font-family="Instrument Sans" font-weight="500" font-size="30" fill="${BRAND_PRIMARY}">emoj.ie</text>
  <text x="${WIDTH - 40}" y="${HEIGHT - 36}" text-anchor="end" font-family="Instrument Sans" font-size="22" fill="${TEXT_MUTED}">OpenMoji · CC BY-SA 4.0</text>
</svg>`;
}

async function renderCard({ annotation, svgBytes }) {
  const lines = wrapAnnotation(annotation);
  const base = sharp(Buffer.from(cardSvg({ lines, withEmoji: Boolean(svgBytes) })));
  if (!svgBytes) {
    return base.png({ compressionLevel: 9 }).toBuffer();
  }
  const emojiPng = await sharp(svgBytes, { density: 96 * (EMOJI_SIZE / 72) })
    .resize(EMOJI_SIZE, EMOJI_SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return base
    .composite([{ input: emojiPng, left: 100, top: Math.round((HEIGHT - EMOJI_SIZE) / 2) }])
    .png({ compressionLevel: 9 })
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

  for (const record of records) {
    const svgPath = path.join(svgDir, `${record.hexcode}.svg`);
    let svgBytes = null;
    try {
      svgBytes = await fsp.readFile(svgPath);
    } catch {
      // No local artwork in this checkout: text-only brand card. The card
      // heals automatically once the SVG lands (cache key covers the bytes).
      withoutArt += 1;
    }
    const key = cacheKey([
      versionSalt,
      record.slug,
      record.annotation,
      svgBytes ? crypto.createHash('sha256').update(svgBytes).digest('hex') : 'no-art',
    ]);
    const cachePath = path.join(cacheDir, `${key}.png`);
    const outPath = path.join(outDir, `${record.slug}.png`);
    if (fs.existsSync(cachePath)) {
      await fsp.copyFile(cachePath, outPath);
      cached += 1;
      continue;
    }
    const png = await renderCard({ annotation: record.annotation, svgBytes });
    await fsp.writeFile(cachePath, png);
    await fsp.copyFile(cachePath, outPath);
    rendered += 1;
  }

  log(
    `[og] ${records.length} cards (${rendered} rendered, ${cached} from cache, ${withoutArt} without artwork) in ${((Date.now() - started) / 1000).toFixed(1)}s`
  );
}

async function buildDefaultCard(outPath) {
  const svgBytes = await fsp.readFile(path.join(svgDir, '1F600.svg')).catch(() => null);
  const png = await renderCard({ annotation: 'Find your emoji, fast', svgBytes });
  await fsp.mkdir(path.dirname(outPath), { recursive: true });
  await fsp.writeFile(outPath, png);
  console.log(`[og] default card → ${outPath}`);
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  if (process.argv.includes('--default')) {
    await buildDefaultCard(path.join(siteDir, 'static', 'og', 'default.png'));
  } else {
    await buildOgImages({ outDir: path.join(siteDir, 'build', 'og') });
  }
}
