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

    // Copy formats
    await expect(page.locator('#copy-formats-heading')).toBeVisible();
    const codepointRow = page.locator('.copy-row', { hasText: 'Codepoints' });
    await expect(codepointRow.locator('.copy-row-value')).toHaveText('U+1F600');
    const htmlRow = page.locator('.copy-row', { hasText: 'HTML entities' });
    await expect(htmlRow.locator('.copy-row-value')).toHaveText('&#x1F600;');
    const githubRow = page.locator('.copy-row', { hasText: 'GitHub shortcode' });
    await expect(githubRow.locator('.copy-row-value')).toHaveText(':grinning:');

    // Facts: real versions, not placeholders
    await expect(page.locator('.emoji-meta')).toContainText('Added in Emoji 1.0 / Unicode 6.1');

    // Also-known-as keyword tags
    await expect(page.locator('.keyword-tags li').first()).toBeVisible();

    // Meaning
    await expect(page.locator('.meaning-text').first()).toContainText('grinning face emoji');

    // Platform note (text-only licensing rule)
    await expect(page.locator('.platform-note')).toContainText('OpenMoji');

    // Related mini-grid, linked
    const relatedLinks = page.locator('.related-grid a');
    expect(await relatedLinks.count()).toBeGreaterThan(0);
    await expect(relatedLinks.first()).toHaveAttribute('href', /^\/emoji\/.+\/$/);
  });

  test('ZWJ page (cook) lists all three codepoints and family links', async ({ page }) => {
    await page.goto('/emoji/cook/');
    const codepointRow = page.locator('.copy-row', { hasText: 'Codepoints' });
    await expect(codepointRow.locator('.copy-row-value')).toHaveText('U+1F9D1 U+200D U+1F373');
    // Family: the gendered cooks appear as variants/links on the page
    await expect(page.locator('.variant-section, .related-grid').first()).toBeVisible();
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
