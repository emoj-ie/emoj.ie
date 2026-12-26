import { test, expect, type Page } from '@playwright/test';

/**
 * Touch targets (issue #16): every interactive element on home, one
 * category, and one detail page offers a hit area of at least 56×56 —
 * either its own bounding box or an expanded ::after hit area (the
 * .hit-target utility).
 */

const PAGES = ['/', '/smileys-emotion/', '/smileys-emotion/face-smiling/', '/emoji/grinning-face/'];
const MIN = 56;

async function offenders(page: Page): Promise<string[]> {
  return page.evaluate((min) => {
    const bad: string[] = [];
    const elements = document.querySelectorAll<HTMLElement>(
      'a[href], button, [role="button"], input, select, textarea'
    );
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue; // hidden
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
  test(`every interactive element on ${route} has a ≥56px hit area`, async ({ page }) => {
    await page.goto(route);
    // Open the copy-mode selector on detail pages so its options are counted.
    const modeToggle = page.locator('.mode-toggle');
    if (await modeToggle.count()) {
      await modeToggle.click();
    }
    const bad = await offenders(page);
    expect(bad, bad.join('\n')).toEqual([]);
  });
}
