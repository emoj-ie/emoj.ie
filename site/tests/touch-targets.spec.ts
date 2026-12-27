import { test, expect, type Page } from '@playwright/test';

/**
 * Touch targets (issue #16): every interactive element on home, one
 * category, and one detail page offers a hit area of at least 44×44, the size
 * Apple and WCAG 2.5.5 ask for. It was 56 until the emoji grids went seven
 * across, which a phone's width only allows at just under 49 —
 * either its own bounding box or an expanded ::after hit area (the
 * .hit-target utility).
 */

const PAGES = [
  '/',
  '/categories/',
  '/smileys-emotion/',
  '/smileys-emotion/face-smiling/',
  '/emoji/grinning-face/',
];
const MIN = 44;

async function offenders(page: Page): Promise<string[]> {
  return page.evaluate((min) => {
    const bad: string[] = [];
    const elements = document.querySelectorAll<HTMLElement>(
      'a[href], button, [role="button"], input, select, textarea'
    );
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 && rect.height <= 1) continue; // hidden
      if (el.matches('.skip-link')) continue; // keyboard only
      // Links inside a sentence are exempt (WCAG 2.5.8), as they always are.
      if (el.matches('p a')) continue;
      let w = rect.width;
      let h = rect.height;
      const after = getComputedStyle(el, '::after');
      if (after.content === '""' && after.position === 'absolute') {
        w = Math.max(w, parseFloat(after.width) || 0);
        h = Math.max(h, parseFloat(after.height) || 0);
      }
      if (w < min || h < min) {
        const label = (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30);
        bad.push(
          `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} "${label}" ${Math.round(w)}x${Math.round(h)}`
        );
      }
    }
    return bad;
  }, MIN);
}

for (const route of PAGES) {
  test(`every interactive element on ${route} has a ≥44px hit area`, async ({ page }) => {
    await page.setViewportSize({ width: 342, height: 740 });
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    // The menu's own controls count too.
    await page.locator('.burger').click();
    await expect(page.locator('dialog')).toBeVisible();
    const bad = await offenders(page);
    expect(bad, bad.join('\n')).toEqual([]);
  });
}
