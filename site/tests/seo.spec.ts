import { test, expect } from '@playwright/test';

// Issue #23: templates + internal-linking rules.

test('category page title carries the browse & copy count template', async ({ page }) => {
  await page.goto('/activities/');
  await expect(page).toHaveTitle(/Activities emoji — browse & copy all \d+ \| emoj\.ie/);
});

test('category pages link sibling categories', async ({ page }) => {
  await page.goto('/activities/');
  const nav = page.locator('.sibling-nav');
  await expect(nav.getByRole('link', { name: 'Smileys & emotion' })).toBeVisible();
  // Does not link itself.
  await expect(nav.getByRole('link', { name: 'activities' })).toHaveCount(0);
});

test('detail pages link back to collections that contain them (cap 3)', async ({ page }) => {
  await page.goto('/emoji/party-popper/');
  const links = page.locator('.collection-links a');
  await expect(links.first()).toBeVisible();
  expect(await links.count()).toBeLessThanOrEqual(3);
  const href = await links.first().getAttribute('href');
  expect(href).toMatch(/^\/collections\/.+\//);
});

test('detail titles include the emoji character for uniqueness', async ({ page }) => {
  await page.goto('/emoji/shamrock/');
  await expect(page).toHaveTitle(/shamrock ☘️ emoji — copy, meaning, codes \| emoj\.ie/);
});

test('GA detail pages have no collection links (collections are EN-only)', async ({ page }) => {
  await page.goto('/ga/emoji/seamrog/');
  await expect(page.locator('.collection-links')).toHaveCount(0);
});

test.describe('GEO: AI-assistant discovery surface', () => {
  test('llms.txt is served with the curated index', async ({ request }) => {
    const res = await request.get('/llms.txt');
    expect(res.status()).toBe(200);
    const text = await res.text();
    expect(text).toContain('# emoj.ie');
    expect(text).toContain('/llms-full.txt');
    expect(text).toContain('/about/licensing/');
    expect(text).toContain('/ga/emoji/');
  });

  test('llms-full.txt lists every indexable emoji with codepoints and URL', async ({ request }) => {
    const res = await request.get('/llms-full.txt');
    expect(res.status()).toBe(200);
    const text = await res.text();
    const lines = text
      .split('\n')
      .filter((l) => / \| U\+.+ \| https:\/\/emoj\.ie\/emoji\//.test(l));
    expect(lines.length).toBeGreaterThan(1500);
    // Variation selectors must survive: the hexcode key drops FE0F.
    expect(text).toContain('☘️ shamrock | U+2618 U+FE0F | https://emoj.ie/emoji/shamrock/');
  });

  test('llms-full.txt code points reconstruct every listed emoji exactly', async ({ request }) => {
    const text = await (await request.get('/llms-full.txt')).text();
    const lines = text.split('\n').filter((l) => l.includes(' | U+'));
    expect(lines.length).toBeGreaterThan(1500);
    let zwjSeen = 0;
    for (const line of lines) {
      const [head, points] = line.split(' | ');
      const emoji = head.slice(0, head.indexOf(' '));
      const rebuilt = String.fromCodePoint(
        ...points.split(' ').map((p) => parseInt(p.slice(2), 16))
      );
      expect(rebuilt).toBe(emoji);
      if (points.includes('U+200D')) zwjSeen += 1;
    }
    expect(zwjSeen).toBeGreaterThan(100); // ZWJ sequences round-trip too
  });

  test('robots.txt allows AI crawlers explicitly', async ({ request }) => {
    const res = await request.get('/robots.txt');
    const text = await res.text();
    for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'CCBot']) {
      expect(text).toContain(`User-agent: ${bot}`);
    }
    expect(text).toContain('Sitemap: https://emoj.ie/sitemap.xml');
  });

  test('indexable pages carry the explicit robots meta with large previews', async ({ page }) => {
    await page.goto('/emoji/shamrock/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'index, follow, max-image-preview:large'
    );
  });
});

test.describe('GEO: per-emoji FAQ (issue #76)', () => {
  test('detail page shows question-form headings with answers', async ({ page }) => {
    await page.goto('/emoji/shamrock/');
    const questions = page.locator('.faq-q');
    expect(await questions.count()).toBeGreaterThanOrEqual(2);
    await expect(questions.first()).toHaveText('What does the shamrock emoji mean?');
  });

  test('FAQPage JSON-LD mirrors the visible questions', async ({ page }) => {
    await page.goto('/emoji/shamrock/');
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const faqBlock = blocks.map((b) => JSON.parse(b)).find((b) => b['@type'] === 'FAQPage');
    expect(faqBlock).toBeTruthy();
    const visible = await page.locator('.faq-q').allTextContents();
    expect(faqBlock.mainEntity.map((m: { name: string }) => m.name)).toEqual(visible);
  });

  test('GA detail page asks in Irish with the Irish name', async ({ page }) => {
    await page.goto('/ga/emoji/seamrog/');
    await expect(page.locator('.faq-q').first()).toHaveText('Cad a chiallaíonn seamróg?');
  });
});

test.describe('GEO: comparison pages (issue #76)', () => {
  test('compare index lists every pair and links work', async ({ page }) => {
    await page.goto('/compare/');
    const links = page.locator('.compare-list a');
    expect(await links.count()).toBeGreaterThanOrEqual(12);
    await expect(page).toHaveTitle(/Emoji comparisons/);
  });

  test('shamrock vs four-leaf clover page shows both sides and the difference', async ({
    page,
  }) => {
    await page.goto('/compare/shamrock-vs-four-leaf-clover/');
    await expect(page.locator('h1')).toContainText('Shamrock vs four-leaf clover');
    await expect(page.locator('.compare-difference')).toContainText('three');
    const sides = page.locator('.compare-side');
    await expect(sides).toHaveCount(2);
    await expect(sides.first().locator('.compare-link')).toHaveAttribute(
      'href',
      '/emoji/shamrock/'
    );
    await expect(sides.nth(1).locator('.compare-link')).toHaveAttribute(
      'href',
      '/emoji/four-leaf-clover/'
    );
  });

  test('detail pages link to the comparisons they appear in', async ({ page }) => {
    await page.goto('/emoji/shamrock/');
    const section = page.locator('section[aria-labelledby="in-comparisons-heading"]');
    await expect(section.getByRole('heading', { name: 'Easily confused' })).toBeVisible();
    const link = section.locator('a[href="/compare/shamrock-vs-four-leaf-clover/"]');
    await expect(link).toHaveCount(1);
    await expect(link).toContainText('☘️ or 🍀?');
    // GA detail pages don't link (comparisons are EN-only)…
    await page.goto('/ga/emoji/seamrog/');
    await expect(page.locator('section[aria-labelledby="in-comparisons-heading"]')).toHaveCount(0);
    // …and an emoji in no comparison has no section.
    await page.goto('/emoji/eggplant/');
    await expect(page.locator('section[aria-labelledby="in-comparisons-heading"]')).toHaveCount(0);
  });

  test('GA compare URLs 404 (EN-only editorial for now)', async ({ page }) => {
    const res = await page.goto('/ga/compare/shamrock-vs-four-leaf-clover/');
    expect(res!.status()).toBe(404);
  });
});
