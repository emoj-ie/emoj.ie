import { test, expect } from '@playwright/test';

/**
 * 404 as a recovery surface + old addresses (issue #15): the /emoji/
 * and /category/ ones forward to today's page; for any other, the 404 page
 * helps, including by parsing the old "--{hex}" pattern.
 */

test.describe('404 recovery', () => {
  test('404 page shows friendly copy and a working search box', async ({ page }) => {
    await page.goto('/definitely-not-a-page/');
    await expect(page.locator('h1')).toHaveText('Page not found');
    // The header search is the recovery surface: it must work right here.
    const input = page.locator('.search-island input[type="search"]');
    await expect(input).toBeVisible();
    await input.click();
    await input.fill('fire');
    await expect(page.locator('.search-island .search-result').first()).toBeVisible();
  });

  test('an Irish address that does not exist is in Irish', async ({ page }) => {
    await page.goto('/ga/nil-se-ann/');
    await expect(page.locator('h1')).toHaveText('Níor aimsíodh an leathanach');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ga');
    await expect(page.locator('.search-island input')).toHaveAttribute('placeholder', /Cuardaigh/);
    await expect(page.locator('main')).not.toContainText('Food');
  });

  test('legacy --hex URL offers the right emoji', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/grinning-face--1f600/');
    await expect(page.locator('h1')).toHaveText('Page not found');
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
    await expect(page.locator('h1')).toHaveText('Page not found');
    await expect(page.locator('.rescue-link')).toHaveCount(0);
  });
});

test('an unknown page settles instead of reloading', async ({ page }) => {
  let documents = 0;
  page.on('request', (request) => {
    if (request.isNavigationRequest()) documents += 1;
  });
  await page.goto('/not-a-page/');
  await expect(page.locator('h1')).toHaveText('Page not found');
  await page.waitForTimeout(1000);
  expect(documents).toBe(1);
});

for (const [from, to] of [
  ['/emoji/grinning-face--1f600/', '/emoji/grinning-face/'],
  ['/emoji/recycling-symbol--267b/', '/emoji/recycling-symbol/'],
  ['/category/', '/categories/'],
  ['/category/activities/sport/', '/activities/sport/'],
]) {
  test(`${from} forwards to ${to}`, async ({ page }) => {
    await page.goto(from);
    await page.waitForURL(`**${to}`);
    await expect(page.locator('h1')).toBeVisible();
  });
}
