import { test, expect } from '@playwright/test';

/**
 * Issue #26: stub window.plausible before the app loads, run the keyboard
 * journey, and assert each event fires exactly once per triggering action
 * and carries no free-text user input.
 */

declare global {
  interface Window {
    __events: Array<{ name: string; props: Record<string, string> }>;
  }
}

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test.beforeEach(async ({ page }) => {
  // The real Plausible script (app.html, defer) unconditionally reassigns
  // window.plausible when it loads, clobbering the stub on any machine that
  // can reach plausible.io. Keep it off the wire entirely.
  await page.route('**://plausible.io/**', (route) => route.abort());
  await page.addInitScript(() => {
    window.__events = [];
    (window as unknown as { plausible: unknown }).plausible = (
      name: string,
      options?: { props: Record<string, string> }
    ) => {
      window.__events.push({ name, props: options?.props ?? {} });
    };
  });
});

test('journey: focus → type → Enter fires one search and one copy event', async ({ page }) => {
  await page.goto('/');
  const input = page.locator('.header-search input');
  await input.click();
  await input.pressSequentially('shamrock');
  await expect(page.locator('.search-result').first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('.copy-toast-region')).toContainText('Copied');

  const events = await page.evaluate(() => window.__events);
  const search = events.filter((e) => e.name === 'search');
  const copy = events.filter((e) => e.name === 'copy');
  expect(search).toHaveLength(1); // once per typing session, not per keystroke
  expect(copy).toHaveLength(1);
  expect(copy[0].props).toEqual({ format: 'emoji', source: 'search', locale: 'en' });

  // No event prop anywhere carries the query text.
  for (const e of events) {
    for (const v of Object.values(e.props)) {
      expect(v.toLowerCase()).not.toContain('shamrock');
    }
  }
});

test('search event re-arms after blur, copy from grid is source=grid', async ({ page }) => {
  await page.goto('/smileys-emotion/face-smiling/');
  const input = page.locator('.header-search input');
  await input.click();
  await input.pressSequentially('cat');
  await expect(page.locator('.search-result').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('h1').click(); // neutral ground: tiles fill the rest of main
  await input.click();
  await input.pressSequentially('sun');
  await expect(page.locator('.search-result').first()).toBeVisible();

  await page.keyboard.press('Escape');
  // Grid copy is keyboard-first: focus the first tile, Enter copies.
  await page.locator('.panel-grid a.panel-card').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.copy-toast-region')).toContainText('Copied');

  const events = await page.evaluate(() => window.__events);
  expect(events.filter((e) => e.name === 'search')).toHaveLength(2);
  const copy = events.filter((e) => e.name === 'copy');
  expect(copy).toHaveLength(1);
  expect(copy[0].props.source).toBe('grid');
});

test('GA pages report locale=ga', async ({ page }) => {
  await page.goto('/ga/smileys-emotion/face-smiling/');
  await page.locator('.panel-grid a.panel-card').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.copy-toast-region')).toContainText('Copied');
  const events = await page.evaluate(() => window.__events);
  const copy = events.filter((e) => e.name === 'copy');
  expect(copy).toHaveLength(1);
  expect(copy[0].props.locale).toBe('ga');
});

test('collection view fires once with the slug only', async ({ page }) => {
  await page.goto('/collections/');
  const first = page.locator('.collection-card').first();
  await first.click();
  await page.waitForLoadState('networkidle');
  const events = await page.evaluate(() => window.__events);
  const views = events.filter((e) => e.name === 'collection-view');
  expect(views).toHaveLength(1);
  expect(Object.keys(views[0].props)).toEqual(['slug']);
});
