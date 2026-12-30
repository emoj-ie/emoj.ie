import { test, expect, type Page } from '@playwright/test';

/** Faults an independent review found in the redesign; each stays fixed. */

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());
const hexes = (text: string) => [...text].map((c) => c.codePointAt(0)!.toString(16)).join('-');

async function toIrish(page: Page) {
  await page.locator('.burger').click();
  await page.locator('dialog').getByText('Gaeilge').click();
  await expect(page).toHaveURL(/\/ga\//);
}

test('Irish flag pages survive waking up', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const path of ['/ga/flags/flag/', '/ga/emoji/bratach-dhubh/']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.breadcrumbs')).toBeVisible();
    await expect(page.locator('h1')).toHaveText(/bratach/i);
  }
  expect(errors).toEqual([]);
});

test('recents copies exactly the emoji it was given', async ({ page }) => {
  const kept = ['1f469-200d-2764-fe0f-200d-1f48b-200d-1f468', '1f3cb', '1f3f3-fe0f-200d-1f308'];
  await page.addInitScript((k) => localStorage.setItem('recentEmojis', JSON.stringify(k)), kept);
  await page.goto('/');
  const strip = page.locator('[data-testid="recents-strip"] .c');
  await expect(strip.first()).toHaveAttribute('aria-label', /kiss/i);
  for (const [i, want] of [kept[0], '1f3cb-fe0f', kept[2]].entries()) {
    await strip.nth(i).click();
    await expect.poll(async () => hexes(await clipboard(page))).toBe(want);
  }
});

test('favourites and recents change language with the page', async ({ page }) => {
  await page.setViewportSize({ width: 342, height: 740 });
  await page.addInitScript(() => {
    localStorage.setItem('recentEmojis', '["1f600"]');
    localStorage.setItem('favoriteEmojisV1', '["1f600"]');
  });
  await page.goto('/favourites/');
  const tile = page.locator('.favourites .c');
  await expect(tile).toHaveAttribute('aria-label', 'grinning face');
  await toIrish(page);
  await expect(tile).not.toHaveAttribute('aria-label', 'grinning face');
  await tile.click();
  const details = await page.locator('.bar a').getAttribute('href');
  expect((await page.request.get(details!)).status()).toBe(200);

  await page.goto('/');
  const recent = page.locator('[data-testid="recents-strip"] .c').first();
  await expect(recent).toHaveAttribute('aria-label', 'grinning face');
  await toIrish(page);
  await expect(recent).not.toHaveAttribute('aria-label', 'grinning face');
});

test('a saved picture with no character opens instead of copying', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('favoriteEmojisV1', '["e040"]'));
  await page.goto('/favourites/');
  await expect(page.locator('.favourites a.c')).toHaveCount(1);
  await expect(page.locator('.favourites button.c')).toHaveCount(0);
});

test('the full builder says so, in the tray, in the page language', async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem(
      'emojie-builder',
      JSON.stringify({ active: true, items: Array(50).fill('😀') })
    )
  );
  await page.goto('/ga/');
  await page.locator('.m .c').first().click();
  await expect(page.locator('.tray .builder-note')).toContainText('50');
  await expect(page.locator('.tray .go')).toHaveText('Cóipeáil gach rud');
  await page.locator('.tray').getByRole('button', { name: 'Glan' }).click();
  await expect(page.locator('.tray .builder-empty')).toContainText('Tapáil');
  await expect(page.locator('.tray .shut')).toBeFocused();
});

test('the open tray never hides the last results or the end of the page', async ({ page }) => {
  await page.setViewportSize({ width: 342, height: 700 });
  await page.addInitScript(() =>
    sessionStorage.setItem('emojie-builder', '{"active":true,"items":["😀"]}')
  );
  await page.goto('/');
  await page.locator('.header-search input').fill('heart');
  await expect(page.locator('.search-result').first()).toBeVisible();
  const last = page.locator('.search-result').last();
  await last.scrollIntoViewIfNeeded();
  const tray = (await page.locator('.tray').boundingBox())!;
  const box = (await last.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(tray.y + 1);

  await page.keyboard.press('Escape');
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const foot = (await page.locator('footer p').last().boundingBox())!;
  expect(foot.y + foot.height).toBeLessThanOrEqual(tray.y + 1);
});

test('compare adds to an open builder', async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem('emojie-builder', '{"active":true,"items":[]}')
  );
  await page.goto('/compare/');
  await page.locator('.cmps a').first().click();
  await page.locator('.two button').first().click();
  await expect(page.locator('.builder-item')).toHaveCount(1);
});

test('variants use the saved skin tone and copy format', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('skinTone', '1f3fd'));
  await page.goto('/emoji/person-running/');
  await page
    .locator('.vs')
    .last()
    .getByRole('button', { name: 'man running', exact: true })
    .click();
  await expect.poll(async () => hexes(await clipboard(page))).toMatch(/^1f3c3-1f3fd-200d-2642/);
});

test('the keyboard goes back to the emoji when the bar closes', async ({ page }) => {
  await page.goto('/people-body/');
  const hand = page.locator('.m .c').first();
  await hand.focus();
  await page.keyboard.press('Enter');
  const tone = page.locator('.bar [aria-expanded]');
  await tone.click();
  await page.locator('.bar .tones button').nth(2).click();
  await expect(tone).toBeFocused();
  await page.locator('.bar').getByRole('button', { name: 'Close' }).click();
  await expect(hand).toBeFocused();
});

test('text in the search box can be selected and replaced with results open', async ({ page }) => {
  await page.goto('/');
  const input = page.locator('.header-search input');
  await input.fill('hearts');
  await expect(page.locator('.search-result').first()).toBeVisible();
  await input.press('ArrowRight');
  const active = await input.getAttribute('aria-activedescendant');
  await input.press('Shift+ArrowLeft');
  await input.press('Shift+ArrowLeft');
  expect(await input.getAttribute('aria-activedescendant')).toBe(active);
  await page.keyboard.type('d');
  await expect(input).toHaveValue('heard');
});

for (const [width, height] of [
  [342, 700],
  [800, 700],
  [1280, 560],
]) {
  test(`the copied bar never hides the last result at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.locator('.header-search input').fill('heart');
    await page.locator('.search-result').first().click();
    const bar = page.locator('.bar');
    await expect(bar).toBeVisible();
    await bar.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await page.locator('.search-overlay').evaluate((el) => el.scrollTo(0, el.scrollHeight));
    const last = (await page.locator('.search-result').last().boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual((await bar.boundingBox())!.y + 1);
  });
}

test('shortcodes are the ones apps know, in both languages', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('copyMode', 'shortcode'));
  for (const [home, word] of [
    ['/', 'joy'],
    ['/ga/', 'deora'],
  ]) {
    const codes = page.waitForResponse('**/shortcodes.json');
    await page.goto(home);
    await (await codes).finished();
    await page.locator('.m .c', { hasText: '👍' }).first().click();
    await expect.poll(() => clipboard(page)).toBe(':+1:');
    await page.locator('.header-search input').fill(word);
    await page.locator('.search-result', { hasText: '😂' }).click();
    await expect.poll(() => clipboard(page)).toBe(':joy:');
  }
});

test('the longest word in the Irish menu fits its tile, clear of the picture', async ({ page }) => {
  await page.setViewportSize({ width: 342, height: 760 });
  await page.goto('/ga/');
  await page.getByRole('button', { name: 'Roghchlár' }).first().click();
  const tile = page.locator('.mg a[href$="/emoji-messages/"]');
  const word = (await tile.locator('b').boundingBox())!;
  const picture = (await tile.locator('.e').boundingBox())!;
  expect(await tile.locator('b').evaluate((b) => b.scrollWidth <= b.clientWidth)).toBe(true);
  expect(word.y + word.height).toBeLessThanOrEqual(picture.y + 6);
});
