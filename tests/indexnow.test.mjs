import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { announce, changedRoutes, plan } from '../utils/ci/indexnow.mjs';

const KEY = '0123456789abcdef0123456789abcdef';
const siteUrl = 'https://example.test/';

function repo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'indexnow-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'user.name', 'test');
  git('config', 'user.email', 'test@example.test');
  git('config', 'commit.gpgsign', 'false');
  fs.mkdirSync(path.join(dir, 'site/static'), { recursive: true });
  return {
    dir,
    commit(pages, withKey = true) {
      fs.writeFileSync(path.join(dir, 'site/sitemap-dates.json'), JSON.stringify(pages));
      if (withKey) fs.writeFileSync(path.join(dir, `site/static/${KEY}.txt`), KEY);
      git('add', '-A');
      git('commit', '-qm', 'x', '--allow-empty');
      return git('rev-parse', 'HEAD');
    },
  };
}

const server = (status, seen) => async (url, options) => {
  if (!options.method) return new Response(KEY);
  seen.push({ url, body: JSON.parse(options.body) });
  return new Response('', { status });
};

test('changed, added and removed pages count; sitemaps and same pages do not', () => {
  const before = { '/': { h: 'a' }, '/b/': { h: 'b' }, '/gone/': { h: 'g' }, '/s.xml': { h: '1' } };
  const after = { '/': { h: 'a' }, '/b/': { h: 'B' }, '/new/': { h: 'n' }, '/s.xml': { h: '2' } };
  assert.deepEqual(changedRoutes(before, after), ['/b/', '/gone/', '/new/']);
});

test('the first release with a key sends every page, the next only what changed', async (t) => {
  const r = repo(t);
  const one = r.commit({ '/': { h: 'a' }, '/b/': { h: 'b' } }, false);
  const two = r.commit({ '/': { h: 'a' }, '/b/': { h: 'b' } });
  const three = r.commit({ '/': { h: 'a' }, '/b/': { h: 'c' } });
  const go = (sha, since) => plan({ source: r.dir, sha, since, siteUrl });
  assert.equal((await go(two, one)).urls.length, 2);
  assert.deepEqual((await go(three, two)).urls, ['https://example.test/b/']);
  assert.equal((await go(three, 'f'.repeat(40))).all, true);
  await assert.rejects(go(one), /no IndexNow key/);
});

test('sends addresses and the key only, and nothing when nothing changed', async (t) => {
  const r = repo(t);
  const one = r.commit({ '/': { h: 'a' } });
  const seen = [];
  assert.equal((await announce({ source: r.dir, sha: one, siteUrl }, server(202, seen))).sent, 1);
  assert.deepEqual(seen[0].body, {
    host: 'example.test',
    key: KEY,
    keyLocation: `https://example.test/${KEY}.txt`,
    urlList: ['https://example.test/'],
  });
  const none = await announce({ source: r.dir, sha: one, since: one, siteUrl }, server(200, seen));
  assert.equal(none.sent, 0);
  assert.equal(seen.length, 1);
});

test('a refusal is an error, not a success', async (t) => {
  const r = repo(t);
  const sha = r.commit({ '/': { h: 'a' } });
  await assert.rejects(announce({ source: r.dir, sha, siteUrl }, server(403, [])), /HTTP 403/);
});
