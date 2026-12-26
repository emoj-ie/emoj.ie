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
  await page.getByRole('button', { name: /Build/ }).click();
  await expect(page.getByRole('toolbar', { name: 'Emoji builder tray' })).toBeVisible();
}

test('mode off: tile Enter copies a single emoji (regression guard)', async ({ page }) => {
  await page.goto(GRID_PAGE);
  const tile = page.locator('.panel-card').first();
  await tile.focus();
  await page.keyboard.press('Enter');
  expect((await clipboardText(page)).length).toBeGreaterThan(0);
  await expect(page.getByRole('toolbar', { name: 'Emoji builder tray' })).toHaveCount(0);
});

test('mode on: add three, reorder, copy all equals reordered concatenation', async ({ page }) => {
  await page.goto(GRID_PAGE);
  await enableBuilder(page);
  const tray = page.getByRole('toolbar', { name: 'Emoji builder tray' });

  // Add the first three tiles by click (click appends in builder mode).
  const tiles = page.locator('.panel-card');
  const expected: string[] = [];
  for (let i = 0; i < 3; i += 1) {
    await tiles.nth(i).click();
    expected.push((await tiles.nth(i).getAttribute('title'))!);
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
  const tray = page.getByRole('toolbar', { name: 'Emoji builder tray' });
  const tiles = page.locator('.panel-card');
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
  const tray = page.getByRole('toolbar', { name: 'Emoji builder tray' });
  const tiles = page.locator('.panel-card');
  await tiles.nth(0).click();
  await tiles.nth(1).click();
  await expect(tray.locator('.builder-item')).toHaveCount(2);
  await tray.locator('.builder-item').first().click();
  await expect(tray.locator('.builder-item')).toHaveCount(1);
});

test('tray state survives internal navigation', async ({ page }) => {
  await page.goto(GRID_PAGE);
  await enableBuilder(page);
  await page.locator('.panel-card').first().click();
  await page.locator('.panel-card').nth(1).click();

  // Client-side navigate home via the logo.
  await page.locator('a.logo').click();
  await page.waitForURL('**/');
  const tray = page.getByRole('toolbar', { name: 'Emoji builder tray' });
  await expect(tray.locator('.builder-item')).toHaveCount(2);

  // Full reload in the same tab: sessionStorage keeps it alive.
  await page.reload();
  await expect(
    page.getByRole('toolbar', { name: 'Emoji builder tray' }).locator('.builder-item')
  ).toHaveCount(2);
});

test('fresh tab starts clean (sessionStorage, not localStorage)', async ({ browser }) => {
  const context = await browser.newContext();
  const pageA = await context.newPage();
  await pageA.goto(GRID_PAGE);
  await pageA.getByRole('button', { name: /Build/ }).click();
  await pageA.locator('.panel-card').first().click();
  await expect(
    pageA.getByRole('toolbar', { name: 'Emoji builder tray' }).locator('.builder-item')
  ).toHaveCount(1);

  // A brand-new tab shares localStorage but NOT sessionStorage.
  const pageB = await context.newPage();
  await pageB.goto(GRID_PAGE);
  await expect(pageB.getByRole('toolbar', { name: 'Emoji builder tray' })).toHaveCount(0);
  await context.close();
});

test('keyboard-only journey: toggle, add, reorder, copy', async ({ page }) => {
  await page.goto(GRID_PAGE);
  // Reach the Build toggle with the keyboard and activate it.
  await page.getByRole('button', { name: /Build/ }).focus();
  await page.keyboard.press('Enter');
  const tray = page.getByRole('toolbar', { name: 'Emoji builder tray' });
  await expect(tray).toBeVisible();

  const tiles = page.locator('.panel-card');
  await tiles.first().focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(tray.locator('.builder-item')).toHaveCount(2);

  await tray.locator('.builder-item').first().focus();
  await page.keyboard.press('Shift+ArrowRight');
  await tray.getByRole('button', { name: 'Copy all' }).focus();
  await page.keyboard.press('Enter');
  expect((await clipboardText(page)).length).toBeGreaterThan(0);
});

test('axe: zero serious/critical with the tray open', async ({ page }) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  await page.goto(GRID_PAGE);
  await enableBuilder(page);
  await page.locator('.panel-card').first().click();
  const results = await new AxeBuilder({ page }).analyze();
  const bad = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''));
  expect(bad.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
});
