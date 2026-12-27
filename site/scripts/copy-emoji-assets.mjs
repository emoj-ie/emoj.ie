/**
 * Copies the emoji artwork from the repo-root source of truth (assets/emoji:
 * OpenMoji in base/, every other style in its own folder) into site/static so
 * the built site self-hosts it. The destination is gitignored; this runs
 * before every dev/build (npm run assets).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.resolve(siteDir, '..', 'assets', 'emoji');
const dest = path.join(siteDir, 'static', 'assets', 'emoji');

if (!fs.existsSync(path.join(source, 'base'))) {
  console.error(`Emoji asset source not found: ${source}/base`);
  process.exit(1);
}

let total = 0;
let copied = 0;
for (const style of fs.readdirSync(source)) {
  const from = path.join(source, style);
  const to = path.join(dest, style);
  fs.mkdirSync(to, { recursive: true });
  const existing = new Set(fs.readdirSync(to));
  // The licence of each pack travels with its pictures.
  for (const file of fs.readdirSync(from).filter((f) => /\.(svg|txt)$/.test(f))) {
    total += 1;
    const [a, b] = [path.join(from, file), path.join(to, file)];
    if (existing.has(file) && fs.statSync(a).mtimeMs <= fs.statSync(b).mtimeMs) continue;
    fs.copyFileSync(a, b);
    copied += 1;
  }
}

console.log(`emoji assets: ${total} in source, ${copied} copied to static/`);
