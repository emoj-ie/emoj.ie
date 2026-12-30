/**
 * Writes a forwarding page at each address the site used until August 2026:
 * /emoji/{name}--{hex}/ and /category/{group}/. GitHub Pages has no server
 * redirects; search engines treat an instant refresh as a permanent one.
 * An address with no page to go to today fails the build.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDir = path.join(siteDir, 'build');
const read = (file) => JSON.parse(fs.readFileSync(path.join(siteDir, file), 'utf8'));

const old = read('scripts/old-addresses.json');
const bare = (hex) => hex.toUpperCase().replaceAll('-FE0F', '');
const data = read('src/lib/data/generated/emoji.json');
const slugs = new Map((data.records ?? data).map((e) => [bare(e.hexcode), e.slug]));

const forwards = [
  ...old.emoji.map((name) => [
    `/emoji/${name}/`,
    `/emoji/${slugs.get(bare(name.slice(name.lastIndexOf('--') + 2)))}/`,
  ]),
  // Its flags are on the country flags page now.
  ...old.category.map((key) => [
    `/category/${key ? `${key}/` : ''}`,
    key === 'extras-unicode/subdivision-flag'
      ? '/flags/country-flag/'
      : `/${key ? `${key}/` : 'categories/'}`,
  ]),
];

const at = (route) => path.join(buildDir, route, 'index.html');
for (const [from, to] of forwards) {
  if (!fs.existsSync(at(to))) throw new Error(`${from} has no page to forward to: ${to}`);
  if (fs.existsSync(at(from))) throw new Error(`${from} is a page of today's site`);
  const url = `https://emoj.ie${to}`;
  fs.mkdirSync(path.dirname(at(from)), { recursive: true });
  fs.writeFileSync(
    at(from),
    `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>emoj.ie</title>
<meta http-equiv="refresh" content="0; url=${to}">
<link rel="canonical" href="${url}">
<a href="${to}">${url}</a>
</html>
`
  );
}
console.log(`forwards: ${forwards.length} old addresses`);
