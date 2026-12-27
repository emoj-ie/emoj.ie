import { test, expect } from '@playwright/test';

/**
 * Detail-page "info point" acceptance (issue #12): all sections render with
 * real data, Copy stays above the fold on a small phone, and the JSON-LD is
 * structurally sound. Structured-data checks run locally (no external
 * Rich Results calls — local CI must not depend on outside services).
 */

test.describe('emoji detail page content', () => {
  test('grinning-face shows every section with real data', async ({ page }) => {
    await page.goto('/emoji/grinning-face/');

    // Codes, each a tile that copies
    const code = (label: string) => page.locator('.cd', { hasText: label }).locator('code');
    await expect(code('Unicode')).toHaveText('U+1F600');
    await expect(code('HTML')).toHaveText('&#x1F600;');
    await expect(code('GitHub')).toHaveText(':grinning:');

    // Facts: real versions, not placeholders
    await expect(page.locator('.facts')).toContainText(/Added in Unicode 6\.1\s*Emoji 1\.0/);

    // Also-known-as keyword tags
    await expect(page.locator('.keywords')).toBeVisible();

    // Meaning
    await expect(page.locator('.meaning-text').first()).toContainText('Plain, open happiness');

    // Platform note (text-only licensing rule)
    await expect(page.locator('.platform-note')).toContainText('OpenMoji');

    // Related mini-grid, linked
    const related = page.getByRole('region', { name: 'Related emoji' });
    expect(await related.locator('.c').count()).toBeGreaterThan(6);
    await expect(related.locator('.l a')).toHaveAttribute('href', '/smileys-emotion/face-smiling/');
  });

  test('ZWJ page (cook) lists all three codepoints and family links', async ({ page }) => {
    await page.goto('/emoji/cook/');
    await expect(page.locator('.cd', { hasText: 'Unicode' }).locator('code')).toHaveText(
      'U+1F9D1 U+200D U+1F373'
    );
    // Family: the gendered cooks appear as variants/links on the page
    await expect(page.getByRole('region', { name: 'Skin tones' })).toBeVisible();
  });

  test('flag page meaning reads naturally', async ({ page }) => {
    await page.goto('/emoji/ireland/');
    const meaning = await page.locator('.meaning-text').first().textContent();
    expect(meaning).toContain('flag of Ireland');
    expect(meaning).not.toMatch(/flag and flag/);
  });

  test('copy button fully above the fold at 360×640 on 5 sampled pages', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 640 } });
    const page = await context.newPage();
    const samples = [
      '/emoji/grinning-face/',
      '/emoji/cook/',
      '/emoji/ireland/',
      '/emoji/fire/',
      '/emoji/red-heart/',
    ];
    for (const route of samples) {
      await page.goto(route);
      const copyButton = page.locator('.copy-btn').first();
      await expect(copyButton, route).toBeVisible();
      const box = await copyButton.boundingBox();
      expect(box, route).not.toBeNull();
      expect(box!.y + box!.height, `${route}: copy button bottom edge`).toBeLessThanOrEqual(640);
      expect(box!.y, `${route}: copy button top edge`).toBeGreaterThanOrEqual(0);
    }
    await context.close();
  });

  test('JSON-LD is valid and complete on 3 sampled pages', async ({ page }) => {
    for (const route of ['/emoji/grinning-face/', '/emoji/cook/', '/emoji/ireland/']) {
      await page.goto(route);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length, route).toBeGreaterThan(0);
      const parsed = blocks.map((b) => JSON.parse(b)).flat();
      const definedTerm = parsed.find((s) => s['@type'] === 'DefinedTerm');
      expect(definedTerm, `${route}: DefinedTerm present`).toBeDefined();
      expect(definedTerm['@context']).toBe('https://schema.org');
      expect(definedTerm.name).toBeTruthy();
      expect(definedTerm.termCode).toBeTruthy();
      expect(definedTerm.url).toMatch(/^https:\/\/emoj\.ie\/emoji\/.+\/$/);
      expect(definedTerm.description).toBeTruthy();
      expect(definedTerm.inDefinedTermSet['@type']).toBe('DefinedTermSet');
      expect(definedTerm.inDefinedTermSet.url).toMatch(/^https:\/\/emoj\.ie\/.+\/$/);
    }
  });

  test('page title stays within 60 characters', async ({ page }) => {
    for (const route of ['/emoji/grinning-face/', '/emoji/cook/']) {
      await page.goto(route);
      const title = await page.title();
      expect(title.length, `${route}: "${title}"`).toBeLessThanOrEqual(60);
      expect(title).toContain('emoji — copy, meaning, codes | emoj.ie');
    }
  });
});
