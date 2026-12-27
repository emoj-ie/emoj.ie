import { test, expect } from '@playwright/test';

/**
 * 404 as a recovery surface + the legacy-URL stance (issue #15): no
 * redirects exist by decision, so the 404 page must help stray visitors
 * self-recover — including parsing the old "--{hex}" URL pattern.
 */

test.describe('404 recovery', () => {
  test('404 page shows friendly copy and a working search box', async ({ page }) => {
    await page.goto('/definitely-not-a-page/');
    await expect(page.locator('h1')).toHaveText('That page hopped away');
    // The header search is the recovery surface: it must work right here.
    const input = page.locator('.search-island input[type="search"]');
    await expect(input).toBeVisible();
    await input.click();
    await input.fill('fire');
    await expect(page.locator('.search-island .search-result').first()).toBeVisible();
  });

  test('legacy --hex URL offers the right emoji', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/grinning-face--1f600/');
    await expect(page.locator('h1')).toHaveText('That page hopped away');
    const rescue = page.locator('.rescue-link');
    await expect(rescue).toContainText('grinning face');
    await expect(rescue).toHaveAttribute('href', '/emoji/grinning-face/');
  });

  test('legacy URL with FE0F in the hex still rescues', async ({ page }) => {
    await page.goto('/symbols/other-symbol/recycling-symbol--267b-fe0f/');
    const rescue = page.locator('.rescue-link');
    await expect(rescue).toContainText('recycling symbol');
  });

  test('gibberish 404 shows no rescue link', async ({ page }) => {
    await page.goto('/this/never/existed/');
    await expect(page.locator('h1')).toHaveText('That page hopped away');
    await expect(page.locator('.rescue-link')).toHaveCount(0);
  });
});

test('an unknown page settles instead of reloading', async ({ page }) => {
  let documents = 0;
  page.on('request', (request) => {
    if (request.isNavigationRequest()) documents += 1;
  });
  await page.goto('/not-a-page/');
  await expect(page.locator('h1')).toHaveText('That page hopped away');
  await page.waitForTimeout(1000);
  expect(documents).toBe(1);
});
