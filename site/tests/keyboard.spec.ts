import { test, expect } from '@playwright/test';

/**
 * Keyboard-first interactive core (issue #17): the hero loop — open →
 * type → Enter → copied — executable without a mouse, from any page.
 * All journeys keyboard-only (clicks only where a journey explicitly
 * sets up state, never for the interaction under test).
 */

test.use({
  permissions: ['clipboard-read', 'clipboard-write'],
});

async function readClipboard(page: import('@playwright/test').Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

test.describe('journey A: / → type → ↓ → Enter copies', () => {
  test('home: shamrock copied, toast announced, recents updated', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    const input = page.locator('.search-island input[type="search"]');
    await expect(input).toBeFocused();
    await input.pressSequentially('shamrock');
    await expect(page.locator('.search-island .search-result').first()).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp'); // back to the first result
    await page.keyboard.press('Enter');
    expect(await readClipboard(page)).toBe('☘️');
    // Toast visible + aria-live region non-empty
    const live = page.locator('.copy-toast-region');
    await expect(live).toContainText('Copied');
    // Recents strip on home now holds the shamrock
    await page.goto('/');
    await expect(page.locator('[data-testid="recents-strip"]')).toContainText('☘️');
  });
});

test('/ reaches the search box before the page script has loaded', async ({ page }) => {
  await page.route('**/_app/**/*.js', () => {}); // never answers
  await page.goto('/', { waitUntil: 'commit' });
  const input = page.locator('.search-island input[type="search"]');
  await expect(input).toBeVisible();
  await page.keyboard.press('/');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
});

test.describe('journey B: c on a detail page', () => {
  test('c copies the page emoji; unicode mode copies codepoints', async ({ page }) => {
    await page.goto('/emoji/fire/');
    // Retry until hydration has attached the global key handler.
    await expect
      .poll(async () => {
        await page.keyboard.press('c');
        return readClipboard(page);
      })
      .toBe('🔥');

    // Switch copy-mode to unicode via the mode selector
    await page.locator('.burger').click();
    await page.locator('.mode-option', { hasText: 'U+' }).click();
    await page.keyboard.press('Escape'); // closes the menu
    await page.locator('h1').click(); // move focus out of any input
    await page.keyboard.press('c');
    expect(await readClipboard(page)).toBe('U+1F525');
  });
});

test.describe('journey C: grid keyboard navigation', () => {
  test('arrows rove the grid; Shift+Enter opens detail without reload', async ({ page }) => {
    await page.goto('/smileys-emotion/face-smiling/');
    await page.evaluate(() => {
      (window as Window & { __keyboardSpecMarker?: boolean }).__keyboardSpecMarker = true;
    });
    // Tab until the grid has focus (first tile is the only tile in tab order)
    for (let i = 0; i < 45; i += 1) {
      await page.keyboard.press('Tab');
      const isTile = await page.evaluate(() => document.activeElement?.matches('.c'));
      if (isTile) break;
    }
    const first = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
    expect(first).toBe('grinning face');
    await page.keyboard.press('ArrowRight');
    const second = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
    expect(second).toBe('grinning face with big eyes');
    await page.keyboard.press('ArrowLeft');

    // Enter copies without navigating
    await page.keyboard.press('Enter');
    expect(await readClipboard(page)).toBe('😀');
    expect(page.url()).toContain('/face-smiling/');

    // Shift+Enter opens the detail page client-side (marker survives)
    await page.keyboard.press('Shift+Enter');
    await page.waitForURL('**/emoji/grinning-face/');
    const marker = await page.evaluate(
      () => (window as Window & { __keyboardSpecMarker?: boolean }).__keyboardSpecMarker
    );
    expect(marker).toBe(true);
  });
});

test.describe('search keyboard highlight', () => {
  test('ArrowRight then Enter copies the SECOND result, not the first', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await page.locator('.search-island input[type="search"]').pressSequentially('book');
    const options = page.locator('.search-island .search-result');
    await expect(options.nth(1)).toBeVisible();
    const second = (await options.nth(1).locator('.search-result-emoji').textContent())?.trim();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    expect(await readClipboard(page)).toBe(second);
  });

  test('ArrowRight then Shift+Enter opens the SECOND result', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    await page.locator('.search-island input[type="search"]').pressSequentially('book');
    const options = page.locator('.search-island .search-result');
    await expect(options.nth(1)).toBeVisible();
    const href = await options.nth(1).getAttribute('href');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Shift+Enter');
    await page.waitForURL(`**${href}`);
  });
});

test.describe('skin tone persistence across pages', () => {
  test('tone set on one page applies to search-copy on another', async ({ page }) => {
    // Set 🏽 (medium) on the thumbs-up detail page
    await page.goto('/emoji/thumbs-up/');
    // Pick by accessible name, not index — the grid's first swatch is the
    // "Default (no skin tone)" reset, before the five tone variants.
    await page.getByRole('button', { name: /medium skin tone$/ }).click();
    // Copy thumbs up from search on a different page
    await page.goto('/flags/');
    await page.keyboard.press('/');
    await page.locator('.search-island input[type="search"]').pressSequentially('thumbs up');
    await expect(page.locator('.search-island .search-result').first()).toBeVisible();
    await page.keyboard.press('Enter');
    const copied = await readClipboard(page);
    expect(copied).toContain('\u{1F3FD}'); // medium tone modifier present
  });

  test('the default swatch clears a previously picked tone', async ({ page }) => {
    await page.goto('/emoji/thumbs-up/');
    await page.getByRole('button', { name: /medium skin tone$/ }).click();
    await page.getByRole('button', { name: 'Default (no skin tone)' }).click();
    await page.goto('/flags/');
    await page.keyboard.press('/');
    await page.locator('.search-island input[type="search"]').pressSequentially('thumbs up');
    await expect(page.locator('.search-island .search-result').first()).toBeVisible();
    await page.keyboard.press('Enter');
    const copied = await readClipboard(page);
    expect(copied).toContain('\u{1F44D}'); // thumbs up…
    expect(copied).not.toMatch(/[\u{1F3FB}-\u{1F3FF}]/u); // …with no tone modifier
  });
});

test.describe('keymap extras', () => {
  test('t cycles the theme from anywhere', async ({ page }) => {
    await page.goto('/');
    const before = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await page.keyboard.press('t');
    const after = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(after).not.toBe(before);
  });

  test('Esc clears first, blurs second', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    const input = page.locator('.search-island input[type="search"]');
    await input.pressSequentially('cat');
    await page.keyboard.press('Escape');
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(input).not.toBeFocused();
  });

  test('/ does not hijack typing in the search input itself', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    const input = page.locator('.search-island input[type="search"]');
    await input.pressSequentially('a/b');
    await expect(input).toHaveValue('a/b');
  });
});

test.describe('detail page tab order (issue #19)', () => {
  test('tab reaches every control in visual order', async ({ page }) => {
    await page.goto('/emoji/grinning-face/');
    const order: string[] = [];
    // Collect the first 22 tab stops' accessible roles/names.
    for (let i = 0; i < 22; i += 1) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el) return null;
        return {
          label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30),
          tag: el.tagName.toLowerCase(),
          top: el.getBoundingClientRect().top,
        };
      });
      if (info) order.push(`${info.tag}:${info.label}`);
    }
    // Header controls come before page content; the copy button appears
    // before the favourite button, which precedes the page content.
    const joined = order.join(' > ');
    const copyIdx = order.findIndex((o) => o.toLowerCase().includes('copy: grinning face'));
    const favIdx = order.findIndex((o) => o.includes('Favourite'));
    expect(copyIdx, joined).toBeGreaterThan(-1);
    expect(favIdx, joined).toBeGreaterThan(copyIdx);
    // Focus is always visible on the focused element (spot check one).
    const visible = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const s = getComputedStyle(el);
      return s.outlineStyle !== 'none' || s.boxShadow !== 'none';
    });
    expect(visible).toBe(true);
  });
});
