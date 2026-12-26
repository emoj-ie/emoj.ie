#!/usr/bin/env node
/**
 * Rebuild the dataset from the pinned (sha256-verified) inputs into a temp
 * directory and byte-compare it against the committed outputs. Any diff means
 * generated data drifted from sources or the pipeline changed without a
 * regeneration — both are failures. Needs network on a cold cache.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDataset } from './build.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const GENERATED_DIR = path.join(here, '..', 'src', 'lib', 'data', 'generated');

const tmp = await fsp.mkdtemp(path.join(os.tmpdir(), 'emoji-data-verify-'));
// Seed the temp dir with the committed slugs.json so the slug-freeze check
// runs against the published URLs.
fs.mkdirSync(tmp, { recursive: true });
// Seed both frozen-slug baselines so build's freeze checks run in verify.
for (const frozen of ['slugs.json', 'slugs.ga.json']) {
  if (fs.existsSync(path.join(GENERATED_DIR, frozen))) {
    await fsp.copyFile(path.join(GENERATED_DIR, frozen), path.join(tmp, frozen));
  }
}
await buildDataset({ outDir: tmp });

let failed = false;
for (const file of [
  'emoji.json',
  'slugs.json',
  'slugs.ga.json',
  'search-index.json',
  'search-index.ga.json',
  'meta.json',
]) {
  const fresh = await fsp.readFile(path.join(tmp, file));
  const committed = await fsp.readFile(path.join(GENERATED_DIR, file)).catch(() => null);
  if (!committed || !fresh.equals(committed)) {
    console.error(`[data-verify] DRIFT in ${file}: committed output does not match a fresh build`);
    failed = true;
  }
}
await fsp.rm(tmp, { recursive: true, force: true });
if (failed) process.exit(1);
console.log('[data-verify] OK: committed generated data is byte-identical to a fresh pinned build');
