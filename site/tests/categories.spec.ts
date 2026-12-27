import { test, expect } from '@playwright/test';

test.describe('all categories', () => {
  for (const [route, heading] of [
    ['/categories/', 'All categories'],
    ['/ga/categories/', 'Gach catagóir'],
  ]) {
    test(`${route} lists every group with a working link`, async ({ page, request }) => {
      await page.goto(route);
      await expect(page.locator('h1')).toHaveText(heading);
      // Unicode's nine, plus the OpenMoji and Unicode extras.
      await expect(page.locator('.grp')).toHaveCount(11);
      const links = await page
        .locator('.grp a')
        .evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
      expect(links.length).toBeGreaterThan(100);
      const statuses = await Promise.all(links.map(async (l) => (await request.get(l)).status()));
      expect(statuses.filter((s) => s !== 200)).toEqual([]);
    });
  }

  test('a phone reaches it from home and from the menu', async ({ page }) => {
    await page.setViewportSize({ width: 342, height: 740 });
    await page.goto('/');
    await expect(page.locator('.links')).toBeHidden();
    await page.getByRole('link', { name: 'All categories' }).click();
    await page.waitForURL('**/categories/');
    await page.goto('/emoji/shamrock/');
    await page.waitForLoadState('networkidle');
    await page.locator('.burger').click();
    await page.locator('dialog').getByRole('link', { name: 'Categories' }).click();
    await page.waitForURL('**/categories/');
    await expect(page.locator('dialog')).toBeHidden();
  });
});

test('a favourite is kept on this device and listed', async ({ page }) => {
  await page.goto('/emoji/shamrock/');
  await page.waitForLoadState('networkidle');
  await page.locator('.favorite-btn').click();
  await expect(page.locator('.favorite-btn')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/favourites/');
  await expect(page.locator('.favourites .c')).toHaveCount(1);
  await expect(page.locator('.favourites .c')).toHaveAccessibleName('shamrock');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('searching "heart" leads with the red heart', async ({ page }) => {
  await page.goto('/');
  await page.locator('.search-island input').fill('heart');
  await expect(page.locator('.search-result').first()).toHaveAttribute('href', '/emoji/red-heart/');
});

test('text typed before the page wakes up is searched, not lost', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/_app/immutable/**/*.js', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  await page.locator('.search-island input').pressSequentially('shamrock');
  release();
  await expect(page.locator('.search-result').first()).toHaveAttribute('href', '/emoji/shamrock/');
  await expect(page.locator('.search-island input')).toHaveValue('shamrock');
});
