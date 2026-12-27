import { test, expect } from '@playwright/test';

/**
 * The content security policy is on every page, allows only what the site
 * uses, and nothing the site does breaks it.
 */

const ROUTES = ['/', '/ga/', '/categories/', '/flags/', '/emoji/ireland/', '/not-a-page/'];

for (const route of ROUTES) {
  test(`${route} carries the policy and does not violate it`, async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (message) => {
      if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
    });
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    const policy = await page
      .locator('meta[http-equiv="content-security-policy"]')
      .getAttribute('content');
    expect(policy).toContain("default-src 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'none'");
    const scripts = policy!.split(';').find((d) => d.trim().startsWith('script-src'))!;
    expect(scripts).not.toMatch(/unsafe-inline|unsafe-eval|\*/);
    // The theme script ran, so its hash is right.
    await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/);
    expect(violations).toEqual([]);
  });
}

test('an injected inline script does not run', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.__injected = true';
    document.body.append(script);
  });
  expect(await page.evaluate(() => '__injected' in window)).toBe(false);
});
