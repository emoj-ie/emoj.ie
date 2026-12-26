/**
 * Sampling QA for the GA locale (issue #24): prints 30 random
 * hex → (EN, GA) pairs for easy PR review. Deterministic with --seed N.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const gen = path.join(here, '..', 'src', 'lib', 'data', 'generated');
const records = JSON.parse(fs.readFileSync(path.join(gen, 'emoji.json'), 'utf8'));
const ga = JSON.parse(fs.readFileSync(path.join(gen, 'slugs.ga.json'), 'utf8'));

const seedArg = process.argv.indexOf('--seed');
let seed = seedArg > -1 ? Number(process.argv[seedArg + 1]) : Date.now();
function random() {
  // xorshift32 — deterministic under --seed for reproducible PR samples.
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return ((seed >>> 0) % 1e9) / 1e9;
}

const base = records.filter((r) => !r.isVariant && ga[r.hexcode]);
const picked = new Set();
while (picked.size < Math.min(30, base.length)) {
  picked.add(base[Math.floor(random() * base.length)]);
}

console.log('| emoji | hexcode | EN | GA | GA slug |');
console.log('| --- | --- | --- | --- | --- |');
for (const r of picked) {
  const g = ga[r.hexcode];
  const fallback = g.annotation === r.annotation ? ' *(EN fallback)*' : '';
  console.log(
    `| ${r.emoji} | ${r.hexcode} | ${r.annotation} | ${g.annotation}${fallback} | ${g.slug} |`
  );
}
