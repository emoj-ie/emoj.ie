import { expect, test, type Page } from '@playwright/test';

const pick = (page: Page, style: string) =>
  page.addInitScript((s) => localStorage.setItem('emojiStyle', s), style);
const picture = (dir: string, hex: string) => new RegExp(`/assets/emoji/${dir}/${hex}\\.svg`);

test('without a picked style, nothing extra is loaded', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => asked.push(new URL(r.url()).pathname));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(asked.filter((p) => /^\/styles\/|emoji\/(?!base)/.test(p))).toEqual([]);
  await expect(page.locator('[data-pic]')).toHaveCount(0);
});

test('picking a style in the menu redraws the site, stays, and can be undone', async ({ page }) => {
  await page.setViewportSize({ width: 342, height: 740 });
  await page.goto('/');
  await page.locator('.burger').click();
  await page.locator('dialog').getByRole('button', { name: 'Noto' }).click();
  await expect(page.locator('#set-style')).toHaveText('Emoji style: Noto');
  await page.locator('dialog .mg a').first().click();
  await expect(page).toHaveURL('/categories/');
  const rail = page.locator('.rail .e').first();
  await expect(rail).toHaveCSS('background-image', picture('noto', '1F600'));

  await page.goto('/people-body/');
  const hand = page.locator('.m .c').first();
  await expect(hand).toHaveCSS('background-image', picture('noto', '1F44B'));
  await expect(hand).toHaveText('👋');

  await page.locator('.burger').click();
  await page.locator('dialog').getByRole('button', { name: 'My device' }).click();
  await expect(page.locator('[data-pic]')).toHaveCount(0);
  await expect(hand).toHaveCSS('background-image', 'none');
  expect(await page.evaluate(() => localStorage.getItem('emojiStyle'))).toBeNull();
});

test('a picked style reaches flags, search and the copy bar', async ({ page }) => {
  await pick(page, 'twemoji');
  await page.goto('/flags/');
  await expect(page.locator('.m .c img').first()).toHaveAttribute('src', picture('twemoji', '.+'));
  await page.locator('.header-search input').fill('fire');
  const first = page.locator('.search-result-emoji').first();
  await expect(first).toHaveCSS('background-image', picture('twemoji', '1F525'));
  // The next search reuses the same tiles.
  await page.locator('.header-search input').fill('red heart');
  await expect(first).toHaveCSS('background-image', picture('twemoji', '2764'));
  await page.keyboard.press('Enter');
  await expect(page.locator('.bar .g')).toHaveCSS('background-image', picture('twemoji', '2764'));
});

test('skin tones are drawn in the picked style', async ({ page }) => {
  await pick(page, 'noto');
  await page.goto('/emoji/waving-hand/');
  const dark = page.locator('.vs .c').nth(5);
  await expect(dark).toHaveCSS('background-image', picture('noto', '1F44B-1F3FF'));
  await dark.click();
  const toned = picture('noto', '1F44B-1F3FF');
  await expect(page.locator('.stage .e')).toHaveCSS('background-image', toned);
  await expect(page.locator('.bar .g')).toHaveCSS('background-image', toned);
});

test('an emoji the style lacks keeps the device’s own', async ({ page }) => {
  // EmojiTwo has no handshake in different skin tones.
  await pick(page, 'emojitwo');
  await page.goto('/emoji/handshake/');
  const mixed = page.getByRole('button', { name: 'handshake: light skin tone, dark skin tone' });
  await mixed.scrollIntoViewIfNeeded();
  await expect(mixed).toHaveAttribute('data-own', '');
  await expect(mixed).toHaveCSS('background-image', 'none');
});

test('if the pictures cannot be fetched, the device’s emoji show', async ({ page }) => {
  await page.route('**/styles/*.json', (route) => route.abort());
  await pick(page, 'fluent');
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-style');
});

test('a style can be picked from an emoji page and from the header', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/emoji/red-heart/');
  const use = page.getByRole('button', { name: 'Use everywhere: Fluent', exact: true });
  await use.click();
  await expect(use).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.stage .e')).toHaveCSS('background-image', picture('fluent', '2764'));
  // The six samples still show their own style.
  await expect(page.locator('.st img').nth(1)).toHaveAttribute('src', picture('twemoji', '2764'));
  await page.locator('.style-btn').click();
  await page.locator('#style-pop').getByRole('button', { name: 'EmojiTwo' }).click();
  await expect(page.locator('.stage .e')).toHaveCSS(
    'background-image',
    picture('emojitwo', '2764')
  );
  await page.keyboard.press('Escape');
  await expect(page.locator('#style-pop')).toBeHidden();
});
