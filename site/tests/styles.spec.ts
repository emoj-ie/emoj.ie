import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

/** Every free pack's drawing of an emoji, on its own page. */

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('shows every pack that draws the emoji, and all of them load', async ({ page }) => {
  await page.goto('/emoji/red-heart/');
  const styles = page.getByRole('region', { name: 'Styles' });
  await expect(styles.locator('h3')).toHaveText([
    'emoj.ie',
    'OpenMoji',
    'Twemoji',
    'Fluent',
    'Fluent flat',
    'Noto',
    'EmojiTwo',
  ]);
  await styles.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      styles
        .locator('img')
        .evaluateAll((all) => all.filter((i) => (i as HTMLImageElement).naturalWidth > 0).length)
    )
    .toBe(7);
});

test('copies the picture itself, as a PNG an app can paste', async ({ page }) => {
  await page.goto('/emoji/red-heart/');
  const copy = page.getByRole('button', { name: 'Copy: Fluent', exact: true });
  await copy.click();
  await expect(copy).toHaveText('Copied');
  const picture = await page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    const bitmap = await createImageBitmap(await item.getType('image/png'));
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const pen = canvas.getContext('2d')!;
    pen.drawImage(bitmap, 0, 0);
    const [r, g, b, a] = pen.getImageData(256, 256, 1, 1).data;
    return { width: bitmap.width, red: r > g && r > b, solid: a === 255 };
  });
  expect(picture).toEqual({ width: 512, red: true, solid: true });
});

test('says so when the browser refuses the picture', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.write = () => Promise.reject(new Error('refused'));
  });
  await page.goto('/emoji/red-heart/');
  await page.getByRole('button', { name: 'Copy: Noto' }).click();
  await expect(page.getByText("Couldn't copy").last()).toBeVisible();
});

test('saves the file under a useful name', async ({ page }) => {
  await page.goto('/emoji/red-heart/');
  const saving = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Save SVG: Noto' }).click();
  expect((await saving).suggestedFilename()).toBe('red-heart-noto.svg');
});

test('saves a PNG, 512 pixels across', async ({ page }) => {
  await page.goto('/emoji/red-heart/');
  await page.waitForLoadState('networkidle');
  const saving = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save PNG: emoj.ie' }).click();
  const file = await saving;
  expect(file.suggestedFilename()).toBe('red-heart-emojie.png');
  const bytes = readFileSync(await file.path());
  expect(bytes.subarray(1, 4).toString()).toBe('PNG');
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([512, 512]);
});

test('lists only the packs that have it: no Noto or Fluent flags', async ({ page }) => {
  await page.goto('/emoji/ireland/');
  await expect(page.getByRole('region', { name: 'Styles' }).locator('h3')).toHaveText([
    'emoj.ie',
    'OpenMoji',
    'Twemoji',
    'EmojiTwo',
  ]);
});

test('is in Irish on Irish pages', async ({ page }) => {
  await page.goto('/ga/emoji/seamrog/');
  await expect(page.getByRole('region', { name: 'Stíleanna' }).locator('.st')).toHaveCount(7);
});

test('nothing is loaded until it is needed, and never on the home page', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => asked.push(new URL(r.url()).pathname));
  await page.goto('/');
  await page.waitForLoadState('load');
  expect(asked.filter((p) => /\/emoji\/(emojie|twemoji|fluent|noto|emojitwo)/.test(p))).toEqual([]);
});

test('every pack is credited, and its licence is served with it', async ({ page, request }) => {
  await page.goto('/about/licensing/');
  for (const name of ['emoj.ie', 'OpenMoji', 'Twemoji', 'Fluent Emoji', 'Noto Emoji', 'EmojiTwo'])
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  for (const dir of ['emojie', 'twemoji', 'fluent', 'fluent-flat', 'noto', 'emojitwo'])
    expect((await request.get(`/assets/emoji/${dir}/LICENSE.txt`)).status(), dir).toBe(200);
});

test('our own pictures carry their licence, on the site and in the file', async ({ request }) => {
  const licence = await (await request.get('/assets/emoji/emojie/LICENSE.txt')).text();
  expect(licence).toContain('emoj.ie Emoji Licence');
  expect(licence).toContain('personal,\n   non-commercial use');
  const file = await (await request.get('/assets/emoji/emojie/1F98A.svg')).text();
  expect(file).toContain('© 2026 emoj.ie, all rights reserved');
});

test('the styles follow the chosen skin tone', async ({ page }) => {
  await page.goto('/emoji/waving-hand/');
  const noto = page.locator('.st').filter({ hasText: 'Noto' });
  await expect(noto.locator('img')).toHaveAttribute('src', '/assets/emoji/noto/1F44B.svg');
  await page.locator('.vs .c').nth(3).click();
  await expect(noto.locator('img')).toHaveAttribute('src', '/assets/emoji/noto/1F44B-1F3FD.svg');
  await expect(noto.locator('a')).toHaveAttribute('href', '/assets/emoji/noto/1F44B-1F3FD.svg');
});

test('a remembered skin tone is shown from the start, and only that one is marked', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('skinTone', '1f3fd'));
  await page.goto('/emoji/handshake/');
  const noto = page.locator('.st').filter({ hasText: 'Noto' });
  await expect(noto.locator('img')).toHaveAttribute('src', '/assets/emoji/noto/1F91D-1F3FD.svg');
  await expect(noto.locator('a')).toHaveAttribute('href', '/assets/emoji/noto/1F91D-1F3FD.svg');
  await expect(page.locator('.vs .c.on')).toHaveCount(1);
});
