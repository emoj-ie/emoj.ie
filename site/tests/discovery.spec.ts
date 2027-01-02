import { test, expect, type Page } from '@playwright/test';

/** Grant clipboard + return its text (same approach as keyboard.spec). */
async function clipboardText(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test.describe('emoji of the day', () => {
  test('shows an emoji, why it was picked, and copies it', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-20T12:00:00Z'));
    await page.goto('/');
    const box = page.locator('.day');
    await expect(box.locator('.discovery-emoji')).toBeVisible();
    await expect(box.locator('p')).toHaveText(/^penguin\s*Penguin Awareness Day$/);
    const detail = box.getByRole('link', { name: 'About it' });
    await expect(detail).toHaveAttribute('href', /^\/emoji\/.+\/$/);
    await box.getByRole('button', { name: 'Copy' }).click();
    expect((await clipboardText(page)).length).toBeGreaterThan(0);
  });

  test('has a page with the whole year, which knows today', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-28T12:00:00Z'));
    await page.goto('/');
    await page.getByRole('link', { name: 'Emoji of the day' }).click();
    await page.waitForURL('**/emoji-of-the-day/');
    await expect(page.locator('.day p')).toHaveText(/Easter Sunday$/);
    await expect(page.locator('.meanings article')).toHaveCount(371);
    // Easter in a year the page does not list, on what is otherwise April Fools' Day.
    await page.clock.setFixedTime(new Date('2029-04-01T12:00:00Z'));
    for (const path of ['/', '/emoji-of-the-day/']) {
      await page.goto(path);
      await expect(page.locator('.day p')).toHaveText(/Easter Sunday$/);
    }
    await page.goto('/emoji/penguin/');
    await expect(page.locator('.on-day')).toHaveText(
      /Emoji of the day on 20\s+January: Penguin Awareness Day\./
    );
  });

  test('same pick across reloads (deterministic for the day)', async ({ page }) => {
    await page.goto('/');
    const first = await page.locator('.day .discovery-emoji').textContent();
    await page.reload();
    await expect(page.locator('.day .discovery-emoji')).toBeVisible();
    const second = await page.locator('.day .discovery-emoji').textContent();
    expect(second).toBe(first);
  });
});

test.describe('surprise me', () => {
  test('one tap copies a random emoji; another tap changes it', async ({ page }) => {
    await page.goto('/');
    const tile = page.locator('.sur');
    await expect(tile).toBeEnabled();
    await tile.click();
    const first = await tile.locator('.e').textContent();
    expect(first).not.toBe('🎲');
    await expect.poll(() => clipboardText(page)).toBe(first);
    await tile.click();
    await expect(tile.locator('.e')).not.toHaveText(first!);
  });
});

test.describe('collections', () => {
  test('index lists all 36 and links through', async ({ page }) => {
    await page.goto('/collections/');
    await expect(page.locator('.collection-card')).toHaveCount(36);
    await page.locator('.collection-card', { hasText: 'Irish Weather' }).click();
    await page.waitForURL('**/collections/irish-weather/');
    await expect(page.locator('h1')).toContainText('Irish Weather');
  });

  test('collection page tiles copy on Enter', async ({ page }) => {
    await page.goto('/collections/party-time/');
    const tile = page.locator('.nm .c').first();
    await tile.focus();
    await page.keyboard.press('Enter');
    expect((await clipboardText(page)).length).toBeGreaterThan(0);
  });

  test('every collection page prerendered with a populated grid', async ({ page }) => {
    for (const slug of [
      'party-time',
      'cozy-night-in',
      'food-fight',
      'nature-walk',
      'love-notes',
      'game-night',
      'spooky-season',
      'winter-warmers',
      'sea-and-sunshine',
      'study-sesh',
      'big-mood-energy',
      'irish-weather',
    ]) {
      const response = await page.goto(`/collections/${slug}/`);
      expect(response?.status(), slug).toBe(200);
      expect(await page.locator('.nm .c').count(), slug).toBeGreaterThanOrEqual(12);
    }
  });
});

test.describe('pages people search for', () => {
  test('a text face copies exactly as shown', async ({ page }) => {
    await page.goto('/text-faces/');
    await page.waitForLoadState('networkidle');
    await page.locator('#shrug button').first().click();
    await expect.poll(() => clipboardText(page)).toBe('¯\\_(ツ)_/¯');
  });

  test('an emoji combination copies whole', async ({ page }) => {
    await page.goto('/emoji-combinations/');
    await page.waitForLoadState('networkidle');
    await page.locator('#love button').nth(1).click();
    await expect.poll(() => clipboardText(page)).toBe('❤️‍🔥💋');
  });

  test('an emoji page has its combinations, and leads to the themes', async ({ page }) => {
    await page.setViewportSize({ width: 342, height: 740 });
    for (const path of ['/emoji/fox/', '/ga/emoji/seamrog/']) {
      await page.goto(path);
      const more = page.locator('#combinations a.end');
      const fits = await more.evaluate(
        (a) => a.scrollWidth <= a.clientWidth && a.getBoundingClientRect().right <= innerWidth
      );
      expect(fits, path).toBe(true);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      ).toBeLessThanOrEqual(0);
    }
    await page.goto('/emoji/fox/');
    await page.waitForLoadState('networkidle');
    await page.locator('#combinations button').first().click();
    await expect.poll(() => clipboardText(page)).toBe('🦊🌲');
    await page.getByRole('link', { name: 'More combinations' }).click();
    await page.locator('#birthday h2 a').click();
    await expect(page).toHaveURL('/emoji-combinations/birthday/');
    await expect(page.locator('h1')).toHaveText('Birthday emoji combinations');
    await expect(page.locator('#two button')).toHaveCount(24);
    await expect(page.locator('#three button')).toHaveCount(12);
  });

  test('a flag in a combination is drawn, and copies as text', async ({ page }) => {
    await page.goto('/emoji-combinations/');
    await page.waitForLoadState('networkidle');
    const button = page.locator('#ireland button').nth(1);
    await button.scrollIntoViewIfNeeded();
    const flag = button.locator('img');
    await expect(flag).toHaveAttribute('src', '/assets/emoji/base/1F1EE-1F1EA.svg');
    await expect
      .poll(() => flag.evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0);
    await expect(page.locator('#ireland img')).toHaveCount(2);
    await button.click();
    await expect.poll(() => clipboardText(page)).toBe('🇮🇪☘️');
  });

  test('a text symbol copies and has a spoken name', async ({ page }) => {
    await page.goto('/text-symbols/');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'black star', exact: true }).click();
    await expect.poll(() => clipboardText(page)).toBe('★');
  });

  test('all 24 hearts have a meaning, copy, and link to their page', async ({ page }) => {
    for (const path of ['/heart-emoji-meanings/', '/ga/heart-emoji-meanings/']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('.meanings article')).toHaveCount(24);
      for (const text of await page.locator('.meanings p').allTextContents())
        expect(text.length).toBeGreaterThan(20);
      await page.locator('.meanings button').nth(1).click();
      await expect.poll(() => clipboardText(page)).toBe('🧡');
    }
    const href = await page.locator('.meanings h3 a').first().getAttribute('href');
    expect((await page.goto(href!))?.status()).toBe(200);
  });

  test('a message copies whole, and each page keeps to its language', async ({ page }) => {
    await page.goto('/emoji-messages/');
    await page.locator('.tiles .card').first().click();
    await expect(page).toHaveURL('/emoji-messages/new-year/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.messages .say')).toHaveCount(12);
    await page.locator('.messages .say').first().click();
    await expect.poll(() => clipboardText(page)).toBe('Happy New Year! 🎆🥂');
    await expect(page.locator('main [lang]')).toHaveCount(0);
    await page.goto('/ga/emoji-messages/new-year/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.messages .say')).toHaveCount(6);
    await expect(page.locator('main')).not.toContainText('Happy New Year');
    await page.getByRole('button', { name: /^Athbhliain faoi mhaise duit/ }).click();
    await expect.poll(() => clipboardText(page)).toBe('Athbhliain faoi mhaise duit! 🎆');
  });

  test('St Brigid’s Day has its messages in Irish, and they copy', async ({ page }) => {
    await page.goto('/ga/emoji-messages/st-brigids-day/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1')).toHaveText('Lá Fhéile Bríde');
    await expect(page.locator('.messages .say')).toHaveCount(6);
    await page.getByRole('button', { name: /^Rinne mé Cros Bhríde/ }).click();
    await expect.poll(() => clipboardText(page)).toBe('Rinne mé Cros Bhríde! 🌾');
  });

  test('a computer copies: it has no share buttons', async ({ page }) => {
    await page.goto('/emoji-messages/birthday/');
    await expect(page.locator('.messages .share').first()).toBeHidden();
    await expect(page.locator('label', { hasText: 'Add a link to emoj.ie' })).toBeHidden();
  });

  test('the lists of meanings say something about every emoji, and copy', async ({ page }) => {
    for (const [set, count] of Object.entries({ faces: 132, hands: 45, food: 137, flags: 270 })) {
      await page.goto(`/emoji-meanings/${set}/`);
      await expect(page.locator('.meanings article')).toHaveCount(count);
      await expect(page.locator('.meanings p')).toHaveCount(count);
      const broken = await page
        .locator('.jump a')
        .evaluateAll((all) => all.filter((a) => !document.querySelector(a.getAttribute('href')!)));
      expect(broken).toHaveLength(0);
    }
    await page.waitForLoadState('networkidle');
    await page.locator('.meanings button').first().click();
    await expect.poll(() => clipboardText(page)).toBe('🇮🇪');
  });

  test('every colour page has its emoji, copies, and leads back', async ({ page }) => {
    await page.goto('/emoji-by-colour/');
    await expect(page.locator('.colour-card')).toHaveCount(12);
    const links = await page
      .locator('.colour-card[href^="/emoji-by-colour/"]')
      .evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
    expect(links).toHaveLength(10);
    for (const href of links) {
      expect((await page.goto(href))?.status(), href).toBe(200);
      const count = await page.locator('.nm .c').count();
      expect(count, href).toBeGreaterThanOrEqual(24);
      expect(await page.title()).toContain(`${count} to copy and paste`);
    }
    await page.goto('/ga/emoji-by-colour/blue/');
    await page.waitForLoadState('networkidle');
    await page.locator('.nm .c').first().click();
    await expect.poll(() => clipboardText(page)).toBe('💙');
    await page.locator('.nm .end').click();
    await expect(page).toHaveURL('/ga/emoji-by-colour/');
  });

  test('how to type emoji answers match the search data', async ({ page }) => {
    await page.goto('/how-to-type-emoji/');
    const shown = await page.locator('.ways h3').allTextContents();
    const data = await page.locator('script[type="application/ld+json"]').allTextContents();
    const faq = data.map((d) => JSON.parse(d)).find((d) => d['@type'] === 'FAQPage');
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(shown);
  });
});

test.describe('sharing from a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

  const shared = (page: import('@playwright/test').Page) =>
    page.evaluate(() => (window as unknown as { shared: string[] }).shared.at(-1));
  test.beforeEach(({ page }) =>
    page.addInitScript(() => {
      const w = window as unknown as { shared: string[] };
      w.shared = [];
      navigator.share = async (data) => void w.shared.push(data!.text!);
    })
  );

  test('a message goes with its link, until that is turned off', async ({ page }) => {
    await page.goto('/emoji-messages/birthday/');
    await page.waitForLoadState('networkidle');
    const share = page.locator('.messages .share').first();
    await share.tap();
    await expect
      .poll(() => shared(page))
      .toBe('Happy birthday! 🎂🎉\n\nhttps://emoj.ie/emoji-messages/birthday/');
    await page.locator('label', { hasText: 'Add a link to emoj.ie' }).tap();
    await share.tap();
    await expect.poll(() => shared(page)).toBe('Happy birthday! 🎂🎉');
    await page.goto('/emoji-messages/thank-you/');
    await expect(page.locator('label input')).not.toBeChecked();
  });

  test('an Irish message goes with the Irish link', async ({ page }) => {
    await page.goto('/ga/emoji-messages/st-brigids-day/');
    await page.waitForLoadState('networkidle');
    await page.locator('.messages .share').first().tap();
    await expect
      .poll(() => shared(page))
      .toBe('Lá Fhéile Bríde sona duit! 🌱\n\nhttps://emoj.ie/ga/emoji-messages/st-brigids-day/');
  });

  test('the emoji of the day goes with its reason and link', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-28T12:00:00Z'));
    for (const path of ['/', '/emoji-of-the-day/']) {
      await page.goto(path);
      await page.getByRole('button', { name: 'Share today’s emoji' }).tap();
      await expect
        .poll(() => shared(page))
        .toMatch(/^Today’s emoji is \S+\nEaster Sunday\n\nhttps:\/\/emoj\.ie\/emoji-of-the-day\/$/);
    }
  });

  test('sympathy never brings a link', async ({ page }) => {
    await page.goto('/emoji-messages/sympathy/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('label', { hasText: 'Add a link to emoj.ie' })).toHaveCount(0);
    await page.locator('.messages .share').first().tap();
    await expect.poll(() => shared(page)).toBe('I’m so sorry for your loss 🕊️🤍');
  });

  test('a combination can be shared once it is copied', async ({ page }) => {
    await page.goto('/emoji-combinations/birthday/');
    await page.waitForLoadState('networkidle');
    const first = page.locator('.even button').first();
    const text = await first.getAttribute('aria-label');
    await first.tap();
    await page.locator('.bar .share').tap();
    const sent = await shared(page);
    expect(sent).toContain('\n\nhttps://emoj.ie/emoji-combinations/birthday/');
    expect(text).toContain(sent!.split('\n')[0]);
  });

  test('what is made in the builder can be shared', async ({ page }) => {
    await page.addInitScript(() =>
      sessionStorage.setItem(
        'emojie-builder',
        JSON.stringify({ active: true, items: ['🎉', '🥳'] })
      )
    );
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('.tray .share').tap();
    await expect.poll(() => shared(page)).toBe('🎉🥳\n\nhttps://emoj.ie/combine/#1f389.1f973');
  });
});

test('England, Scotland and Wales are with the countries, and the old page leads there', async ({
  page,
}) => {
  await page.goto('/flags/subdivision-flag/');
  await expect(page).toHaveURL(/\/flags\/country-flag\/$/);
  for (const slug of ['england', 'scotland', 'wales'])
    await expect(page.locator(`a[href="/emoji/${slug}/"]`).first()).toBeAttached();
});
