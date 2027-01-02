import { test, expect } from '@playwright/test';

/**
 * The shape of the design: square, edge to edge, and every row full. Checked
 * by geometry on real pages, because each of these once looked fine in code
 * and wrong on a phone.
 */

const WIDTHS = [320, 342, 360, 384, 412, 430, 768, 1280];
const ROUTES = [
  '/',
  '/ga/',
  '/categories/',
  '/ga/categories/',
  '/smileys-emotion/',
  '/ga/activities/',
  '/extras-openmoji/',
  '/animals-nature/plant-flower/',
  '/collections/',
  '/collections/irish-weather/',
  '/new/',
  '/new/emoji-15-1/',
  '/compare/',
  '/emoji/shamrock/',
  '/emoji/thumbs-up/',
  '/ga/emoji/seamrog/',
  '/emoji/japanese-congratulations-button/',
  '/emoji/ireland/',
  '/ga/people-body/',
  '/ga/flags/flag/',
  '/ga/smileys-emotion/face-smiling/',
  '/flags/',
  '/extras-unicode/',
  '/component/',
  '/emoji-combinations/',
  '/emoji-combinations/birthday/',
  '/emoji-messages/',
  '/emoji-messages/new-year/',
  '/emoji-messages/st-brigids-day/',
  '/ga/emoji-messages/st-brigids-day/',
  '/ga/emoji-messages/',
  '/combine/',
  '/emoji-of-the-day/',
  '/ga/combine/',
  '/ga/emoji-messages/thank-you/',
  '/ga/emoji-combinations/ireland/',
  '/text-faces/',
  '/ga/text-faces/',
  '/text-symbols/',
  '/ga/text-symbols/',
  '/heart-emoji-meanings/',
  '/emoji-meanings/',
  '/emoji-meanings/faces/',
  '/emoji-meanings/flags/',
  '/ga/emoji-meanings/hands/',
  '/ga/heart-emoji-meanings/',
  '/how-to-type-emoji/',
  '/emoji-by-colour/',
  '/ga/emoji-by-colour/',
  '/emoji-by-colour/blue/',
  '/emoji-by-colour/pink/',
  '/ga/emoji-by-colour/green/',
  '/ga/how-to-type-emoji/',
  '/collections/christmas/',
  '/emoji/ireland/',
  '/emoji/indonesia/',
  '/compare/ireland-vs-cote-d-ivoire-flag/',
  '/ga/compare/ireland-vs-cote-d-ivoire-flag/',
  '/new/emoji-18-0/',
  '/emoji/people-wrestling/',
  '/emoji/ballet-dancer/',
];

for (const width of WIDTHS) {
  test(`no gaps, no clipped words, no sideways scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    for (const route of ROUTES) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const faults = await page.evaluate(() => {
        const bad: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) bad.push('page scrolls sideways');
        // A grid with a hole in it covers less area than its box.
        for (const grid of document.querySelectorAll(
          '.m, .nm, .wall, .pn, .tiles, .cmps, .grp, .trio, .facts, .disc'
        )) {
          const box = grid.getBoundingClientRect();
          if (box.width === 0) continue;
          let filled = 0;
          for (const child of grid.children) {
            const r = child.getBoundingClientRect();
            filled += r.width * r.height;
          }
          const gap = 1 - filled / (box.width * box.height);
          if (gap > 0.005) bad.push(`${grid.className}: ${(gap * 100).toFixed(1)}% empty`);
        }
        for (const text of document.querySelectorAll<HTMLElement>(
          'main h1, .wall b, .pn b, .s b, .n span, .blk b, .end'
        )) {
          if (text.clientWidth > 1 && text.scrollWidth > text.clientWidth + 1)
            bad.push(`clipped: ${text.textContent}`);
        }
        // Two-line headings once lost the top of one line and the foot of the other.
        for (const words of document.querySelectorAll<HTMLElement>('.lt')) {
          const box = words.parentElement!.getBoundingClientRect();
          const r = document.createRange();
          r.selectNodeContents(words.firstChild!);
          const t = r.getBoundingClientRect();
          if (
            box.height &&
            (t.top < box.top - 1.5 ||
              t.bottom > box.bottom + 1.5 ||
              t.right > words.getBoundingClientRect().right + 1)
          )
            bad.push(
              `cut off: ${words.textContent} ${Math.round(t.height)}/${Math.round(box.height)}`
            );
        }
        return bad;
      });
      expect(faults, `${route} at ${width}px`).toEqual([]);
    }
  });
}

test('a phone shows search, all nine categories and popular emoji without scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 342, height: 740 });
  await page.goto('/');
  const bottoms = await page.evaluate(() => ({
    search: document.querySelector('.header-search')!.getBoundingClientRect().bottom,
    lastCategory: document.querySelector('.wall a:last-child')!.getBoundingClientRect().bottom,
    copyable: [...document.querySelectorAll('.m .c')].filter(
      (el) => el.getBoundingClientRect().height && el.getBoundingClientRect().bottom <= innerHeight
    ).length,
  }));
  expect(bottoms.search).toBeLessThan(130);
  expect(bottoms.lastCategory).toBeLessThan(450);
  expect(bottoms.copyable).toBeGreaterThanOrEqual(27);
});

test('nothing moves when recents appear', async ({ page }) => {
  await page.setViewportSize({ width: 342, height: 740 });
  await page.addInitScript(() => localStorage.setItem('recentEmojis', '["2618","1f525"]'));
  await page.addInitScript(() => {
    (window as unknown as { shift: number }).shift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        (window as unknown as { shift: number }).shift += (
          entry as unknown as { value: number }
        ).value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/');
  await expect(page.locator('[data-testid="recents-strip"]')).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(
    0.02
  );
});

test.describe('phone layout', () => {
  // The header once shipped with the search box crushed to a sliver on top of
  // the logo: nothing overflowed, so only a geometry check catches it.
  for (const width of [320, 360, 384, 430]) {
    test(`header fits at ${width}px with a usable search box`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const route of ['/', '/ga/', '/emoji/shamrock/']) {
        await page.goto(route);
        const search = await page.locator('.header-search input').boundingBox();
        // Home gives search the full width; elsewhere it shares the row.
        const share = /^\/(ga\/)?$/.test(route) ? 0.7 : 0.4;
        expect(search!.width, route).toBeGreaterThan(width * share);

        const overlaps = await page.evaluate(() => {
          const parts = [...document.querySelectorAll('.header-container > *')].map((el) => ({
            name: el.className,
            r: el.getBoundingClientRect(),
          }));
          const bad: string[] = [];
          parts.forEach((a, i) => {
            if (a.r.left < 0 || a.r.right > innerWidth) bad.push(`${a.name} off-screen`);
            for (const b of parts.slice(i + 1)) {
              const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
              const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
              if (x > 1 && y > 1) bad.push(`${a.name} overlaps ${b.name}`);
            }
          });
          if (document.documentElement.scrollWidth > innerWidth) bad.push('page scrolls sideways');
          return bad;
        });
        expect(overlaps, route).toEqual([]);
      }
    });
  }
});

test.describe('home popular wall', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('one tap copies, and builder mode collects instead', async ({ page }) => {
    await page.goto('/');
    const first = page.locator('.board .cq > .m:last-child .c').first();
    await first.click();
    await expect(page.locator('.copy-toast-region')).toContainText('Copied 😂');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('😂');

    await page.evaluate(() =>
      sessionStorage.setItem('emojie-builder', '{"active":true,"items":[]}')
    );
    await page.reload();
    await first.click();
    await expect(page.locator('.builder-item')).toHaveCount(1);
  });
});

for (const [width, height] of [
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
]) {
  test(`pages fill a ${width}px screen and never scroll sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const route of [
      '/',
      '/categories/',
      '/animals-nature/',
      '/animals-nature/animal-mammal/',
      '/collections/',
      '/collections/birthday/',
      '/emoji/fox/',
      '/compare/',
      '/emoji-combinations/',
      '/emoji-combinations/birthday/',
      '/ga/emoji-combinations/ireland/',
      '/about/licensing/',
      '/ga/',
      '/ga/food-drink/',
    ]) {
      await page.goto(route);
      const at = await page.evaluate(() => {
        const cut = [...document.querySelectorAll('.q')].filter(
          (q) => q.scrollWidth > q.clientWidth + 1 || q.getBoundingClientRect().right > innerWidth
        );
        return {
          sideways: document.documentElement.scrollWidth - innerWidth,
          main: document.querySelector('main')!.getBoundingClientRect().width,
          end: document.querySelector('footer')!.getBoundingClientRect().bottom + scrollY,
          cut: cut.length,
        };
      });
      expect(at.sideways, `${route} sideways`).toBeLessThanOrEqual(0);
      expect(at.main, `${route} width`).toBeGreaterThan(width - 20);
      expect(at.end, `${route} footer`).toBeGreaterThanOrEqual(height - 1);
      expect(at.cut, `${route} cut-off emoji`).toBe(0);
    }
  });
}

test('on a desk a category is one grid with every row full', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of [
    '/smileys-emotion/',
    '/animals-nature/',
    '/activities/',
    '/ga/people-body/',
  ]) {
    await page.goto(route);
    const rows = await page.locator('.flow').evaluate((flow) => {
      const right = flow.getBoundingClientRect().right;
      const ends = new Map<number, number>();
      for (const cell of flow.querySelectorAll('.c, .l, .end')) {
        const box = cell.getBoundingClientRect();
        const top = Math.round(box.top);
        ends.set(top, Math.max(ends.get(top) ?? 0, box.right));
      }
      return [...ends.values()].map((end) => Math.round(right - end));
    });
    expect(rows.length, route).toBeGreaterThan(5);
    expect(
      rows.filter((gap) => gap > 1),
      route
    ).toEqual([]);
  }
});
