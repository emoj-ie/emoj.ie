import { test, expect, type Page } from '@playwright/test';

/**
 * Regression guard for issue #47: a broken category tile image on the live
 * homepage. Every emoji <img> on launch-critical surfaces must either have
 * loaded successfully or have been replaced by the intentional fallback
 * (image hidden, native emoji glyph revealed by the emojiImageFallback
 * action). A visible broken-image glyph is never acceptable.
 *
 * Most tiles draw the visitor's own emoji glyph (see rendersNatively), so
 * artwork appears where device fonts can't be trusted: flags, the newest
 * emoji, OpenMoji extras. Those surfaces reference only local SVGs, so there every image must actually load — the fallback state is
 * allowed only for CDN-sourced images (e.g. skin-tone variants), whose
 * availability this test environment cannot guarantee.
 */

const ARTWORK_PAGES = [
  '/flags/',
  '/flags/country-flag/',
  '/new/',
  '/new/emoji-15-1/',
  '/extras-openmoji/',
  '/emoji/grinning-face/',
];

interface ImgReport {
  src: string;
  ok: boolean;
  fallbackShown: boolean;
}

async function auditEmojiImages(page: Page): Promise<ImgReport[]> {
  // Force lazy images into view, then wait for the network to settle.
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) {
      img.loading = 'eager';
    }
    await Promise.all(
      Array.from(document.images)
        .filter((img) => !img.complete)
        .map(
          (img) =>
            new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            })
        )
    );
  });
  await page.waitForLoadState('networkidle');

  return page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLImageElement>('.emoji-image-wrap img, img[data-cdn-src]')
    ).map((img) => {
      const fallback = img.parentElement?.querySelector<HTMLElement>('.emoji-image-fallback');
      const fallbackShown =
        img.style.visibility === 'hidden' && !!fallback && fallback.style.opacity === '1';
      return {
        src: img.getAttribute('src') || '',
        ok: img.complete && img.naturalWidth > 0,
        fallbackShown,
      };
    })
  );
}

/**
 * Watch the network for local emoji assets that fail. Reading img.src after
 * the fact is not enough: the error handler may already have SWAPPED a
 * failed local src to the CDN URL, and the element would then escape a
 * `src.startsWith('/assets/')` filter entirely. A response listener sees
 * the original local request no matter what the DOM does afterwards.
 */
function trackLocalAssetFailures(page: import('@playwright/test').Page): string[] {
  const failed: string[] = [];
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/assets/emoji/') && response.status() >= 400) {
      failed.push(url.pathname);
    }
  });
  return failed;
}

test.describe('No broken emoji images', () => {
  for (const path of ARTWORK_PAGES) {
    test(`local images all load on ${path}`, async ({ page }) => {
      const failedLocal = trackLocalAssetFailures(page);
      await page.goto(path);
      const report = await auditEmojiImages(page);
      expect(report.length).toBeGreaterThan(0);

      const localImages = report.filter((r) => r.src.startsWith('/assets/'));
      expect(localImages.length).toBeGreaterThan(0);

      const broken = report.filter((r) => !r.ok && !r.fallbackShown);
      expect(broken, `broken images without fallback: ${JSON.stringify(broken)}`).toEqual([]);

      // First-screen local assets must genuinely load — fallback is not
      // good enough here, the files are supposed to exist. Checked at the
      // network layer so a src swapped to the CDN cannot hide the miss.
      expect(failedLocal, `local SVG requests that failed: ${failedLocal.join(', ')}`).toEqual([]);
      const localBroken = localImages.filter((r) => !r.ok);
      expect(localBroken, `missing local SVGs: ${JSON.stringify(localBroken)}`).toEqual([]);
    });
  }

  test('subgroup grid images all load', async ({ page }) => {
    const failedLocal = trackLocalAssetFailures(page);
    await page.goto('/flags/subdivision-flag/');
    const report = await auditEmojiImages(page);
    const localBroken = report.filter((r) => r.src.startsWith('/assets/') && !r.ok);
    expect(localBroken, `missing local SVGs: ${JSON.stringify(localBroken)}`).toEqual([]);
    expect(failedLocal, `local SVG requests that failed: ${failedLocal.join(', ')}`).toEqual([]);
  });

  test('the local-asset detector actually fires when a tile is missing (canary)', async ({
    page,
  }) => {
    const failedLocal = trackLocalAssetFailures(page);
    let sabotaged = '';
    // Deliberately 404 the first grid SVG requested: the checks above are
    // only trustworthy if this makes them scream.
    await page.route('**/assets/emoji/base/*.svg', (route) => {
      const pathname = new URL(route.request().url()).pathname;
      if (!sabotaged) {
        sabotaged = pathname;
        return route.fulfill({ status: 404, body: 'not here' });
      }
      return route.continue();
    });
    await page.goto('/flags/country-flag/');
    await auditEmojiImages(page);
    expect(sabotaged).not.toBe('');
    expect(failedLocal).toContain(sabotaged);
  });

  test('detail page with skin tones never shows a broken image', async ({ page }) => {
    await page.goto('/emoji/flexed-biceps/');
    const report = await auditEmojiImages(page);
    expect(report.length).toBeGreaterThan(0);
    const broken = report.filter((r) => !r.ok && !r.fallbackShown);
    expect(broken, `broken images without fallback: ${JSON.stringify(broken)}`).toEqual([]);
  });
});
