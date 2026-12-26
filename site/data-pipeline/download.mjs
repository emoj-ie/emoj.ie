#!/usr/bin/env node
/**
 * Download the pinned data-pipeline inputs declared in sources.json into the
 * gitignored .cache/ directory, verifying each file's sha256 before it is
 * trusted. Tarball sources additionally have the listed member files
 * extracted next to them (under .cache/<name>/).
 *
 * Idempotent: a cached file whose sha256 already matches is not refetched.
 * A cached file whose hash does NOT match is treated as corrupt and
 * redownloaded once; a mismatch after download is a hard failure — never
 * build from an unverified input.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const CACHE_DIR = path.join(here, '.cache');
const SOURCES_PATH = path.join(here, 'sources.json');

function sha256(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

async function fetchTo(url, dest) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`download failed: ${url} → HTTP ${res.status}`);
  }
  await fsp.writeFile(dest, Buffer.from(await res.arrayBuffer()));
}

function extractMembers(tarball, members, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const result = spawnSync('tar', ['-xzf', tarball, '-C', destDir, ...members], {
    stdio: 'inherit',
  });
  if (result.status !== 0) {
    throw new Error(`tar extraction failed for ${path.basename(tarball)} (exit ${result.status})`);
  }
  for (const member of members) {
    const extracted = path.join(destDir, member);
    if (!fs.existsSync(extracted)) {
      throw new Error(`expected member missing after extraction: ${member}`);
    }
  }
}

export async function ensureInputs({ log = console.log } = {}) {
  const manifest = JSON.parse(await fsp.readFile(SOURCES_PATH, 'utf8'));
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const resolved = {};

  for (const [name, source] of Object.entries(manifest.sources)) {
    const filePath = path.join(CACHE_DIR, source.file);
    let attempts = 0;
    for (;;) {
      if (!fs.existsSync(filePath)) {
        if (attempts >= 2) throw new Error(`${name}: giving up after ${attempts} attempts`);
        attempts += 1;
        log(`[data] downloading ${name}@${source.version} …`);
        await fetchTo(source.url, filePath);
      }
      const actual = sha256(filePath);
      if (actual === source.sha256) break;
      log(`[data] ${name}: sha256 mismatch (${actual}); redownloading`);
      await fsp.rm(filePath);
      if (attempts >= 2) {
        throw new Error(
          `${name}: sha256 mismatch after redownload — expected ${source.sha256}, got ${actual}. ` +
            'Either the pin in sources.json is stale or the upstream file changed; never build from an unverified input.'
        );
      }
    }

    const entry = { ...source, path: filePath, extracted: {} };
    if (source.extract) {
      // Key the extraction dir by the tarball's pinned hash: a dir keyed by
      // name alone would satisfy the "members exist" check with members
      // extracted from a PREVIOUS version after a pin bump, and the build
      // would silently use stale inputs on a warm cache.
      const destDir = path.join(CACHE_DIR, `${name}-${source.sha256.slice(0, 12)}`);
      const missing = source.extract.some((m) => !fs.existsSync(path.join(destDir, m)));
      if (missing) extractMembers(filePath, source.extract, destDir);
      for (const member of source.extract) {
        entry.extracted[member] = path.join(destDir, member);
      }
    }
    resolved[name] = entry;
  }
  return { manifest, resolved };
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  ensureInputs()
    .then(() => console.log('[data] all inputs present and sha256-verified'))
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
}
