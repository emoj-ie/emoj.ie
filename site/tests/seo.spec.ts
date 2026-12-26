import { test, expect } from '@playwright/test';

// Issue #23: templates + internal-linking rules.

test('category page title carries the browse & copy count template', async ({ page }) => {
  await page.goto('/activities/');
  await expect(page).toHaveTitle(/activities emoji — browse & copy all \d+ \| emoj\.ie/);
});

test('category pages link sibling categories', async ({ page }) => {
  await page.goto('/activities/');
  const nav = page.locator('.sibling-nav');
  await expect(nav.getByRole('link', { name: 'smileys emotion' })).toBeVisible();
  // Does not link itself.
  await expect(nav.getByRole('link', { name: 'activities' })).toHaveCount(0);
});

test('detail pages link back to collections that contain them (cap 3)', async ({ page }) => {
  await page.goto('/emoji/party-popper/');
  const links = page.locator('.collection-links a');
  await expect(links.first()).toBeVisible();
  expect(await links.count()).toBeLessThanOrEqual(3);
  const href = await links.first().getAttribute('href');
  expect(href).toMatch(/^\/collections\/.+\//);
});

test('detail titles include the emoji character for uniqueness', async ({ page }) => {
  await page.goto('/emoji/shamrock/');
  await expect(page).toHaveTitle(/shamrock ☘️ emoji — copy, meaning, codes \| emoj\.ie/);
});

test('GA detail pages have no collection links (collections are EN-only)', async ({ page }) => {
  await page.goto('/ga/emoji/seamrog/');
  await expect(page.locator('.collection-links')).toHaveCount(0);
});
