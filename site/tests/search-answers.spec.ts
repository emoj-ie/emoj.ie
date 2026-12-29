import { test, expect } from '@playwright/test';

/** Search as people use it: slang, Irish life, and pasting an emoji in. */

for (const [query, first] of [
  ['wtf', '🤨'],
  ['gaa', '🏑'],
  ['coffee', '☕'],
  ['💀', '💀'],
  ['👍🏽', '👍'],
]) {
  test(`searching ${query} leads with ${first}`, async ({ page }) => {
    await page.goto('/');
    await page.locator('.header-search input').fill(query);
    await expect(page.locator('.search-result').first()).toContainText(first);
  });
}

test('an emoji pasted on an Irish page finds its Irish page', async ({ page }) => {
  await page.goto('/ga/');
  await page.locator('.header-search input').fill('☘️');
  const result = page.locator('.search-result').first();
  await expect(result).toContainText('☘');
  await expect(result).toHaveAttribute('href', '/ga/emoji/seamrog/');
});

test('a popular emoji says what people mean by it, on the page and to search engines', async ({
  page,
}) => {
  await page.goto('/emoji/skull/');
  await expect(page.locator('main')).toContainText('Laughing so hard you have died');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^💀 Skull emoji: .*I’m dead/
  );
});

test.describe('pasted emoji', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  for (const home of ['/', '/ga/']) {
    test(`the white flag is copied, not opened, from ${home}`, async ({ page }) => {
      await page.goto(home);
      await page.locator('.header-search input').fill('🏳️');
      await page.locator('.search-result').first().click();
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('🏳');
      expect(new URL(page.url()).pathname).toBe(home);
    });
  }
});

test('a short meaning still makes a useful search description', async ({ page }) => {
  await page.goto('/emoji/barber-pole/');
  await expect(page.locator('.meaning-text').first()).toHaveText(
    'A barber’s pole: time for a haircut.'
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    '💈 Barber pole emoji: A barber’s pole: time for a haircut. Copy it with one tap, save it as PNG or SVG, and see its codes.'
  );
});
