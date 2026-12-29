import { test, expect, type Page } from '@playwright/test';

/**
 * Multi-select builder (issue #21): acceptance journeys.
 */

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

async function clipboardText(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

const GRID_PAGE = '/smileys-emotion/face-smiling/';

async function enableBuilder(page: Page) {
  await page.evaluate(() => sessionStorage.setItem('emojie-builder', '{"active":true,"items":[]}'));
  await page.reload();
  await expect(page.getByRole('toolbar', { name: 'Emoji to combine' })).toBeVisible();
}

test('mode off: tile Enter copies a single emoji (regression guard)', async ({ page }) => {
  await page.goto(GRID_PAGE);
  const tile = page.locator('.nm .c').first();
  await tile.focus();
  await page.keyboard.press('Enter');
  expect((await clipboardText(page)).length).toBeGreaterThan(0);
  await expect(page.getByRole('toolbar', { name: 'Emoji to combine' })).toHaveCount(0);
});

test('mode on: add three, reorder, copy all equals reordered concatenation', async ({ page }) => {
  await page.goto(GRID_PAGE);
  await enableBuilder(page);
  const tray = page.getByRole('toolbar', { name: 'Emoji to combine' });

  // Add the first three tiles by click (click appends in builder mode).
  const tiles = page.locator('.nm .c');
  const expected: string[] = [];
  for (let i = 0; i < 3; i += 1) {
    await tiles.nth(i).click();
    expected.push((await tiles.nth(i).textContent())!);
  }
  await expect(tray.locator('.builder-item')).toHaveCount(3);
  const items = await tray.locator('.builder-item').allTextContents();
  const [a, b, c] = items.map((t) => t.trim());

  // Reorder: move the first item one step right (Shift+ArrowRight).
  await tray.locator('.builder-item').first().focus();
  await page.keyboard.press('Shift+ArrowRight');
  await expect(tray.locator('.builder-item').nth(1)).toHaveText(a);

  await tray.getByRole('button', { name: 'Copy all' }).click();
  expect(await clipboardText(page)).toBe([b, a, c].join(''));
  await expect(page.locator('.copy-toast-region')).toContainText('Copied 3 emoji');
});

test('remove middle via Delete; Clear empties; Close restores single-copy', async ({ page }) => {
  await page.goto(GRID_PAGE);
  await enableBuilder(page);
  const tray = page.getByRole('toolbar', { name: 'Emoji to combine' });
  const tiles = page.locator('.nm .c');
  for (let i = 0; i < 3; i += 1) await tiles.nth(i).click();
  await expect(tray.locator('.builder-item')).toHaveCount(3);
  const before = await tray.locator('.builder-item').allTextContents();

  // Delete the middle item from the keyboard.
  await tray.locator('.builder-item').nth(1).focus();
  await page.keyboard.press('Delete');
  await expect(tray.locator('.builder-item')).toHaveCount(2);
  const after = await tray.locator('.builder-item').allTextContents();
  expect(after).toEqual([before[0], before[2]]);

  await tray.getByRole('button', { name: 'Clear' }).click();
  await expect(tray.locator('.builder-item')).toHaveCount(0);
  await expect(tray.locator('.builder-empty')).toBeVisible();

  await tray.getByRole('button', { name: 'Close' }).click();
  await expect(tray).toHaveCount(0);

  // Single-copy semantics restored.
  const tile = tiles.first();
  await tile.focus();
  await page.keyboard.press('Enter');
  expect((await clipboardText(page)).length).toBeGreaterThan(0);
});

test('tap a tray item to remove it', async ({ page }) => {
  await page.goto(GRID_PAGE);
  await enableBuilder(page);
  const tray = page.getByRole('toolbar', { name: 'Emoji to combine' });
  const tiles = page.locator('.nm .c');
  await tiles.nth(0).click();
  await tiles.nth(1).click();
  await expect(tray.locator('.builder-item')).toHaveCount(2);
  await tray.locator('.builder-item').first().click();
  await expect(tray.locator('.builder-item')).toHaveCount(1);
});

test('tray state survives internal navigation', async ({ page }) => {
  await page.goto(GRID_PAGE);
  await enableBuilder(page);
  await page.locator('.nm .c').first().click();
  await page.locator('.nm .c').nth(1).click();

  // Client-side navigate home via the logo.
  await page.locator('a.logo').click();
  await page.waitForURL('**/');
  const tray = page.getByRole('toolbar', { name: 'Emoji to combine' });
  await expect(tray.locator('.builder-item')).toHaveCount(2);

  // Full reload in the same tab: sessionStorage keeps it alive.
  await page.reload();
  await expect(
    page.getByRole('toolbar', { name: 'Emoji to combine' }).locator('.builder-item')
  ).toHaveCount(2);
});

test('fresh tab starts clean (sessionStorage, not localStorage)', async ({ browser }) => {
  const context = await browser.newContext();
  const pageA = await context.newPage();
  await pageA.goto(GRID_PAGE);
  await pageA.evaluate(() =>
    sessionStorage.setItem('emojie-builder', '{"active":true,"items":[]}')
  );
  await pageA.reload();
  await pageA.locator('.nm .c').first().click();
  await expect(
    pageA.getByRole('toolbar', { name: 'Emoji to combine' }).locator('.builder-item')
  ).toHaveCount(1);

  // A brand-new tab shares localStorage but NOT sessionStorage.
  const pageB = await context.newPage();
  await pageB.goto(GRID_PAGE);
  await expect(pageB.getByRole('toolbar', { name: 'Emoji to combine' })).toHaveCount(0);
  await context.close();
});

test('keyboard-only journey: open, add, reorder, copy', async ({ page }) => {
  await page.goto(GRID_PAGE);
  await page.getByRole('link', { name: 'Combine', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL('**/combine/');
  const stage = page.getByRole('toolbar', { name: 'Emoji to combine' });
  await expect(stage).toBeVisible();

  await page.locator('.m .c').first().focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(stage.locator('.builder-item')).toHaveCount(2);

  await stage.locator('.builder-item').first().focus();
  await page.keyboard.press('Shift+ArrowRight');
  await stage.getByRole('button', { name: 'Copy all' }).focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => clipboardText(page)).not.toBe('');
});

test('a row can be sent as a link, which opens it and leaves no trace of it', async ({
  page,
  browser,
}) => {
  await page.goto('/combine/');
  await page.waitForLoadState('networkidle');
  await page.locator('.m .c').nth(0).click();
  await page.locator('.m .c').nth(1).click();
  const row = await page.locator('.builder-item').allTextContents();
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect.poll(() => clipboardText(page)).toContain('https://emoj.ie/combine/#');
  const { pathname, hash } = new URL(await clipboardText(page));

  const other = await (await browser.newContext()).newPage();
  const asked: string[] = [];
  other.on('request', (r) => asked.push(`${r.url()} ${r.postData() ?? ''}`));
  await other.goto(`${new URL(page.url()).origin}${pathname}${hash}`);
  await expect(other.locator('.builder-item')).toHaveText(row);
  await expect(other).toHaveURL('/combine/');
  expect(asked.filter((r) => r.includes(hash.slice(1)))).toEqual([]);
  // Theirs to change, and kept on a reload.
  await other.locator('.builder-item').first().click();
  await other.reload();
  await expect(other.locator('.builder-item')).toHaveText(row.slice(1));
  await other.context().close();
});

test('what is picked goes along to the next page; nothing picked, nothing changes', async ({
  page,
}) => {
  await page.goto('/combine/');
  await page.waitForLoadState('networkidle');
  await page.locator('a.logo').click();
  await page.waitForURL('**/');
  await expect(page.locator('.tray')).toHaveCount(0);
  await page.goto('/combine/');
  await page.waitForLoadState('networkidle');
  await page.locator('.m .c').first().click();
  await page.locator('a.logo').click();
  await page.waitForURL('**/');
  await expect(page.locator('.tray .builder-item')).toHaveCount(1);
});

test('a ready-made combination can be carried on with', async ({ page }) => {
  await page.goto('/ga/emoji-combinations/birthday/');
  await page.waitForLoadState('networkidle');
  await page.locator('.even button').first().click();
  await expect(page.locator('.bar .x')).toContainText('🎂🎉');
  await page.locator('.bar').getByRole('button', { name: 'Cumaisc' }).click();
  await page.waitForURL('**/ga/combine/');
  await expect(page.locator('.builder-item')).toHaveText(['🎂', '🎉']);
  // While combining, tapping another one adds it.
  await page.goto('/emoji-combinations/birthday/');
  await page.waitForLoadState('networkidle');
  await page.locator('.even button').nth(1).click();
  await expect(page.locator('.tray .builder-item')).toHaveCount(4);
});

test('axe: zero serious/critical with the tray open', async ({ page }) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  await page.goto(GRID_PAGE);
  await enableBuilder(page);
  await page.locator('.nm .c').first().click();
  const results = await new AxeBuilder({ page }).analyze();
  const bad = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''));
  expect(bad.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
});
