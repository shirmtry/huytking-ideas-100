import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const script = Array.from({ length: 35 }, (_, i) => `Đoạn ${i + 1}. Một câu chuyện mới bắt đầu từ những điều gần gũi quanh mình.`).join('\n\n');
async function slider(page, id, value) {
  await page.locator('#' + id).evaluate((input, next) => { input.value = next; input.dispatchEvent(new Event('input', { bubbles: true })); }, String(value));
}
async function download(page, id) {
  const waiting = page.waitForEvent('download');
  await page.locator('#' + id).click();
  const file = await waiting;
  return { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') };
}

test('teleprompter saves settings, scrolls with time, seeks by keyboard and exports complete backups', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./tools/teleprompter/');
  await expect(page.locator('#play')).toBeDisabled();
  await page.locator('#title').fill('Bài nói hôm nay');
  await page.locator('#script').fill(script);
  await slider(page, 'speed', 200);
  await slider(page, 'fontSize', 56);
  await slider(page, 'lineHeight', 1.9);
  await page.locator('#mirror').click();
  await expect(page.locator('#reader')).toHaveClass('mirrored');
  await page.locator('#play').click();
  await expect(page.locator('#read-state')).toHaveText('Đang đọc');
  await expect.poll(() => page.locator('#viewport').evaluate(el => el.scrollTop)).toBeGreaterThan(20);
  await page.locator('#play').click();
  await expect(page.locator('#read-state')).toHaveText('Đã tạm dừng');
  expect(await page.locator('#viewport').evaluate(async el => { const start = el.scrollTop; await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); return Math.abs(el.scrollTop - start); })).toBeLessThanOrEqual(1);
  await page.locator('#viewport').focus();
  await page.keyboard.press('Home');
  await expect.poll(() => page.locator('#viewport').evaluate(el => el.scrollTop)).toBe(0);
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => page.locator('#viewport').evaluate(el => el.scrollTop)).toBeGreaterThan(90);
  await page.keyboard.press('Space');
  await page.keyboard.press('PageDown');
  await expect.poll(() => page.locator('#viewport').evaluate(el => el.scrollTop)).toBeGreaterThan(300);
  await page.keyboard.press('End');
  await expect(page.locator('#read-state')).toHaveText('Đã đọc hết');
  await expect(page.locator('#progress')).toHaveJSProperty('value', 100);
  await page.keyboard.press('Home');
  await expect(page.locator('#progress')).toHaveJSProperty('value', 0);
  const backup = await download(page, 'backup');
  expect(backup.name).toBe('Bài nói hôm nay.json');
  expect(JSON.parse(backup.text)).toMatchObject({ format: 'huytking-teleprompter', version: 1, title: 'Bài nói hôm nay', text: script, speed: 200, fontSize: 56, lineHeight: 1.9, mirror: true });
  expect((await download(page, 'download')).text).toBe(script);
  await page.reload();
  await expect(page.locator('#script')).toHaveValue(script);
  await expect(page.locator('#title')).toHaveValue('Bài nói hôm nay');
  await expect(page.locator('#speed-value')).toHaveText('200 px/s');
  await expect(page.locator('#font-value')).toHaveText('56 px');
  await expect(page.locator('#line-value')).toHaveText('1.9');
  await expect(page.locator('#mirror')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('teleprompter validates import atomically and renders imported HTML as text', async ({ page }) => {
  await page.goto('./tools/teleprompter/');
  await page.locator('#script').fill('Kịch bản cần giữ nguyên');
  await page.locator('#title').fill('Bản gốc');
  for (const data of [
    { name: 'broken.json', text: '{ invalid json', notice: 'JSON không hợp lệ' },
    { name: 'invalid.json', text: JSON.stringify({ text: 'Không được thay nội dung', speed: '100' }), notice: 'speed không hợp lệ' },
    { name: 'wrong.csv', text: 'Không phải tệp hỗ trợ', notice: '.txt hoặc .json' }
  ]) {
    await page.locator('#file').setInputFiles({ name: data.name, mimeType: 'text/plain', buffer: Buffer.from(data.text) });
    await expect(page.locator('#message')).toContainText(data.notice);
    await expect(page.locator('#script')).toHaveValue('Kịch bản cần giữ nguyên');
    await expect(page.locator('#title')).toHaveValue('Bản gốc');
  }
  const imported = { text: '<img src=x onerror="window.injected=true">\n<script>window.injected=true</script>', title: 'Lời mới', speed: 88, mirror: true };
  const cancelDialog = page.waitForEvent('dialog');
  await page.locator('#file').setInputFiles({ name: 'cancel.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(imported)) });
  await (await cancelDialog).dismiss();
  await expect(page.locator('#script')).toHaveValue('Kịch bản cần giữ nguyên');
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#file').setInputFiles({ name: 'valid.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(imported)) });
  await expect(page.locator('#script')).toHaveValue(imported.text);
  await expect(page.locator('#reader')).toHaveText(imported.text);
  await expect(page.locator('#reader img, #reader script')).toHaveCount(0);
  expect(await page.evaluate(() => window.injected)).toBeUndefined();
  await expect(page.locator('#speed-value')).toHaveText('88 px/s');
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#file').setInputFiles({ name: 'tiếng-Việt.txt', mimeType: 'text/plain', buffer: Buffer.from('\uFEFFXin chào\r\nDòng hai') });
  await expect(page.locator('#title')).toHaveValue('tiếng-Việt');
  await expect(page.locator('#script')).toHaveValue('Xin chào\nDòng hai');
});

test('teleprompter remains usable and exports when browser storage is blocked', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage blocked'); } }));
  await page.goto('./tools/teleprompter/');
  await expect(page.locator('#storage-note')).toContainText('Không thể đọc');
  await page.locator('#script').fill('Lời vẫn viết được khi không lưu trữ');
  await expect(page.locator('#storage-note')).toContainText('Chưa lưu được');
  await expect(page.locator('#play')).toBeEnabled();
  expect(JSON.parse((await download(page, 'backup')).text).text).toBe('Lời vẫn viết được khi không lưu trữ');
  expect(errors).toEqual([]);
});

test('teleprompter delayed imports preserve edits and honor the latest file choice', async ({ page }) => {
  await page.addInitScript(() => {
    const original = File.prototype.text;
    window.pendingFileReads = [];
    File.prototype.text = function () { return new Promise(resolve => window.pendingFileReads.push({ name: this.name, finish: () => original.call(this).then(resolve) })); };
  });
  await page.goto('./tools/teleprompter/');
  await page.locator('#script').fill('Bản trước khi mở tệp');
  await page.locator('#file').setInputFiles({ name: 'delayed.txt', mimeType: 'text/plain', buffer: Buffer.from('Không được ghi đè') });
  await expect.poll(() => page.evaluate(() => window.pendingFileReads.length)).toBe(1);
  await page.locator('#script').fill('Lời vừa chỉnh cần được giữ');
  await page.evaluate(() => window.pendingFileReads.find(item => item.name === 'delayed.txt').finish());
  await expect(page.locator('#message')).toContainText('vừa thay đổi');
  await expect(page.locator('#script')).toHaveValue('Lời vừa chỉnh cần được giữ');
  for (const name of ['first.txt', 'latest.txt']) await page.locator('#file').setInputFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(name) });
  await expect.poll(() => page.evaluate(() => window.pendingFileReads.length)).toBe(3);
  page.once('dialog', dialog => dialog.accept());
  await page.evaluate(() => window.pendingFileReads.find(item => item.name === 'latest.txt').finish());
  await expect(page.locator('#script')).toHaveValue('latest.txt');
  await page.evaluate(() => window.pendingFileReads.find(item => item.name === 'first.txt').finish());
  await expect(page.locator('#script')).toHaveValue('latest.txt');
  await expect(page.locator('#title')).toHaveValue('latest');
});

test('teleprompter preserves newer scripts across tabs and protects a malformed initial backup', async ({ page, context }) => {
  const key = 'huytking-teleprompter-v1';
  await page.goto('./tools/teleprompter/');
  await page.locator('#script').fill('Bản mở ở hai thẻ');
  const stale = await context.newPage();
  await stale.goto('./tools/teleprompter/');
  await expect(stale.locator('#script')).toHaveValue('Bản mở ở hai thẻ');
  await page.locator('#script').fill('Bản mới cần giữ trong bộ nhớ');
  await stale.locator('#script').fill('Bản riêng ở thẻ cũ để tải xuống');
  expect(await page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)).text, key)).toBe('Bản mới cần giữ trong bộ nhớ');
  await expect(stale.locator('#storage-note')).toContainText('Bản cũ được giữ nguyên');
  expect(JSON.parse((await download(stale, 'backup')).text).text).toBe('Bản riêng ở thẻ cũ để tải xuống');
  expect(await page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)).text, key)).toBe('Bản mới cần giữ trong bộ nhớ');
  await stale.close();
  const malformed = '{ bản sao chưa đọc được, cần giữ nguyên';
  await page.evaluate(({ storageKey, raw }) => localStorage.setItem(storageKey, raw), { storageKey: key, raw: malformed });
  await page.reload();
  await page.locator('#script').fill('Nội dung mới vẫn có thể soạn và tải');
  expect(await page.evaluate(storageKey => localStorage.getItem(storageKey), key)).toBe(malformed);
  await expect(page.locator('#storage-note')).toContainText(/không|chưa|lỗi/i);
  expect(JSON.parse((await download(page, 'backup')).text).text).toBe('Nội dung mới vẫn có thể soạn và tải');
  expect(await page.evaluate(storageKey => localStorage.getItem(storageKey), key)).toBe(malformed);
});

test('teleprompter fullscreen fallback traps focus and Escape exits from sliders and buttons', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Element.prototype, 'requestFullscreen', { configurable: true, value() { return Promise.reject(new Error('Fullscreen unavailable')); } }));
  await page.goto('./tools/teleprompter/');
  await page.locator('#script').fill(script);
  await page.locator('#fullscreen').click();
  await expect(page.locator('#reader-panel')).toHaveAttribute('aria-modal', 'true');
  await expect(page.locator('#message')).toContainText('trong cửa sổ');
  await expect(page.locator('#viewport')).toBeFocused();
  await expect(page.locator('.editor')).toHaveJSProperty('inert', true);
  await page.locator('#speed').focus();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#fullscreen')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#speed')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#fullscreen')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#reader-panel')).not.toHaveClass(/presenting/);
  await expect(page.locator('.editor')).toHaveJSProperty('inert', false);
  await expect(page.locator('#fullscreen')).toBeFocused();
  await page.locator('#fullscreen').click();
  await page.locator('#mirror').focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('#reader-panel')).not.toHaveClass(/presenting/);
  await page.locator('#script').fill('Có thể sửa lại sau khi thoát');
  await expect(page.locator('#reader')).toHaveText('Có thể sửa lại sau khi thoát');
});
