#!/usr/bin/env node
/**
 * Tells search engines that use IndexNow which pages a release changed.
 *
 * The changed pages come from `site/sitemap-dates.json`, which holds a hash of
 * every indexable page: a page is sent when its hash differs between the last
 * release and this one, or when it was added or removed. When there is no
 * earlier manifest to compare with, or the earlier release had no key file,
 * every page is sent.
 *
 * Only public page addresses and the public key are sent.
 *
 * release-main.mjs runs this after production serves the new build. To send
 * by hand, for example after a failed send:
 *
 *   node utils/ci/indexnow.mjs --sha <released-sha> [--since <older-sha>]
 *
 * Without --since every page is sent.
 */
import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MANIFEST = 'site/sitemap-dates.json';
/** The most addresses IndexNow takes in one request. */
const BATCH = 10_000;
const TIMEOUT_MS = 60_000;

const git = async (source, args) =>
  (await exec('git', args, { cwd: source, maxBuffer: 64 * 1024 * 1024 })).stdout;

/** Routes added, changed or removed between two manifests. */
export function changedRoutes(before, after) {
  const routes = new Set([...Object.keys(before ?? {}), ...Object.keys(after)]);
  return [...routes]
    .filter((route) => route.endsWith('/') && before?.[route]?.h !== after[route]?.h)
    .sort();
}

/** The key file is `site/static/<32 hex>.txt`, and holds its own name. */
export async function keyAt(source, sha) {
  const files = await git(source, ['ls-tree', '--name-only', sha, 'site/static/']);
  return files.match(/^site\/static\/([0-9a-f]{32})\.txt$/m)?.[1] ?? null;
}

const manifestAt = async (source, sha) => JSON.parse(await git(source, ['show', `${sha}:${MANIFEST}`]));

/** What to send for a release: the key, and the full address of each page. */
export async function plan({ source, sha, since, siteUrl }) {
  const key = await keyAt(source, sha);
  if (!key) throw new Error(`no IndexNow key file in site/static at ${sha}`);
  const after = await manifestAt(source, sha);
  let before = null;
  if (since) {
    try {
      if (await keyAt(source, since)) before = await manifestAt(source, since);
    } catch {
      // The earlier commit is not here: send every page.
    }
  }
  return {
    key,
    all: before === null,
    urls: changedRoutes(before, after).map((route) => new URL(route, siteUrl).href),
  };
}

/** Send, after checking that the live site serves the key. */
export async function announce(options, fetcher = fetch) {
  const { key, urls, all } = await plan(options);
  if (urls.length === 0) return { sent: 0, all };
  const keyLocation = new URL(`/${key}.txt`, options.siteUrl).href;
  const live = await fetcher(keyLocation, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!live.ok || (await live.text()).trim() !== key) {
    throw new Error(`${keyLocation} does not serve the key (HTTP ${live.status})`);
  }
  let sent = 0;
  for (let i = 0; i < urls.length; i += BATCH) {
    const urlList = urls.slice(i, i + BATCH);
    const response = await fetcher(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(options.siteUrl).host, key, keyLocation, urlList }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status !== 200 && response.status !== 202) {
      throw new Error(
        `IndexNow answered HTTP ${response.status} after ${sent} of ${urls.length} pages: ${(await response.text()).slice(0, 200)}`,
      );
    }
    sent += urlList.length;
  }
  return { sent, all };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flag = (name) => {
    const at = process.argv.indexOf(name);
    return at > -1 ? process.argv[at + 1] : undefined;
  };
  const sha = flag('--sha');
  if (!sha) {
    console.error('usage: indexnow.mjs --sha <released-sha> [--since <older-sha>]');
    process.exit(1);
  }
  try {
    const { sent } = await announce({
      source: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'),
      sha,
      since: flag('--since'),
      siteUrl: 'https://emoj.ie/',
    });
    console.log(`indexnow: ${sent} pages sent`);
  } catch (error) {
    console.error(`indexnow: not sent — ${error.message}`);
    process.exit(1);
  }
}
