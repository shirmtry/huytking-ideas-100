import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function addShot(page, description, location = '', notes = '') {
  await page.locator('#shot-description').fill(description);
  await page.locator('#shot-location').fill(location);
  await page.locator('#shot-notes').fill(notes);
  await page.locator('#save-shot').click();
}

test('B-roll supports editing, grouping, ordering, completion and Vietnamese filters', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('./tools/broll/');
  await page.locator('#save-shot').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.locator('#project-name').fill('Bình minh ở tiệm cà phê');
  await page.locator('#project-topic').fill('Kể về buổi sáng ở Đà Lạt.');
  await addShot(page, 'Cận tay rót cà phê', 'Quầy', 'Giữ máy 8 giây.');
  await addShot(page, 'Toàn cảnh đường phố', 'Ngoài trời');
  await addShot(page, 'Biển hiệu ở cửa');
  await expect(page.locator('.shot-card')).toHaveCount(3);
  await expect(page.locator('.shot-group')).toHaveCount(3);
  await page.locator('#group-locations').uncheck();
  await expect(page.locator('.shot-group')).toHaveCount(1);
  await page.getByRole('button', { name: 'Đưa lên: Toàn cảnh đường phố', exact: true }).click();
  await expect(page.locator('.shot-title').first()).toHaveText('Toàn cảnh đường phố');
  await page.getByRole('button', { name: 'Sửa: Toàn cảnh đường phố', exact: true }).click();
  await page.locator('#shot-description').fill('Toàn cảnh đường phố lúc bình minh');
  await page.locator('#shot-notes').fill('Lấy cả âm thanh hiện trường.');
  await page.locator('#save-shot').click();
  await expect(page.locator('.shot-title').first()).toHaveText('Toàn cảnh đường phố lúc bình minh');
  await page.getByRole('checkbox', { name: 'Đã quay: Cận tay rót cà phê', exact: true }).check();
  await expect(page.locator('#progress-label')).toHaveText('1 đã quay / 3 cảnh');
  await page.locator('#status-filter').selectOption('filmed');
  await expect(page.locator('.shot-card')).toHaveCount(1);
  await expect(page.locator('.shot-title')).toHaveText('Cận tay rót cà phê');
  await page.locator('#status-filter').selectOption('');
  await page.locator('#search').fill('DUONG PHO');
  await expect(page.locator('.shot-card')).toHaveCount(1);
  await page.locator('#search').fill('');
  await page.locator('#location-filter').selectOption(JSON.stringify(''));
  await expect(page.locator('.shot-title')).toHaveText('Biển hiệu ở cửa');
  await page.locator('#location-filter').selectOption('');
  await page.getByRole('button', { name: 'Xóa: Biển hiệu ở cửa', exact: true }).click();
  await expect(page.locator('.shot-card')).toHaveCount(2);
  await page.locator('#undo-delete').click();
  await expect(page.locator('.shot-card')).toHaveCount(3);
  await page.reload();
  await expect(page.locator('#project-name')).toHaveValue('Bình minh ở tiệm cà phê');
  await expect(page.locator('#total-count')).toHaveText('3');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('B-roll exports filtered CSV and print, keeps full JSON, and validates imports', async ({ page }) => {
  await page.goto('./tools/broll/');
  await page.locator('#example').click();
  await expect(page.locator('#total-count')).toHaveText('4');
  await page.locator('#location-filter').selectOption(JSON.stringify('Quầy pha chế'));
  await page.locator('#status-filter').selectOption('planned');
  await expect(page.locator('.shot-card')).toHaveCount(1);
  const csvWait = page.waitForEvent('download'); await page.locator('#export-csv').click();
  const csv = await readFile(await (await csvWait).path());
  expect([...csv.subarray(0, 3)]).toEqual([239, 187, 191]);
  expect(csv.toString('utf8')).toContain('Cận tay cân hạt cà phê');
  expect(csv.toString('utf8')).not.toContain('Toàn cảnh mặt tiền');
  await page.evaluate(() => { window.print = () => { window.__brollPrinted = true; }; });
  await page.locator('#print').click();
  await expect(page.locator('.print-item')).toHaveCount(1);
  await expect(page.locator('#print-sheet')).toContainText('Quầy pha chế');
  expect(await page.evaluate(() => window.__brollPrinted)).toBe(true);
  const jsonWait = page.waitForEvent('download'); await page.locator('#export-json').click();
  const backup = JSON.parse(await readFile(await (await jsonWait).path(), 'utf8'));
  expect(backup.shots).toHaveLength(4);
  await page.locator('#import-file').setInputFiles({ name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from('{"version":1,"shots":[]}') });
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('#total-count')).toHaveText('4');
  backup.shots[0].description = '<img src=x onerror=alert(1)>';
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#import-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from('\ufeff' + JSON.stringify(backup)) });
  await expect(page.locator('#feedback')).toContainText('Đã khôi phục dự án: 4 cảnh');
  await expect(page.locator('.shot-title').first()).toHaveText('<img src=x onerror=alert(1)>');
  await expect(page.locator('#shot-list img')).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(page.locator('.print-item')).toHaveCount(4);
});

test('B-roll remains usable and exportable when browser storage is blocked', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Storage denied'); }; });
  await page.goto('./tools/broll/');
  await addShot(page, 'Cảnh quay khi chặn lưu trữ', 'Cửa tiệm');
  await expect(page.locator('#total-count')).toHaveText('1');
  await expect(page.locator('#save-state')).toContainText('Chỉ giữ trong phiên');
  const downloadWait = page.waitForEvent('download'); await page.locator('#export-json').click();
  const backup = JSON.parse(await readFile(await (await downloadWait).path(), 'utf8'));
  expect(backup.shots[0].description).toBe('Cảnh quay khi chặn lưu trữ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('B-roll preserves another tab\'s saved changes while keeping local session edits', async ({ page, context }) => {
  await page.goto('./tools/broll/');
  await addShot(page, 'Cảnh đã lưu');
  const otherTab = await context.newPage(); await otherTab.goto('./tools/broll/');
  await page.locator('#project-name').fill('Tên mới từ tab đầu');
  await expect(otherTab.locator('#save-state')).toContainText('tab khác');
  await addShot(otherTab, 'Cảnh chỉ giữ trong phiên');
  await expect(otherTab.locator('#total-count')).toHaveText('2');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('huytking.broll.v1')).shots.length)).toBe(1);
  const downloadWait = otherTab.waitForEvent('download'); await otherTab.locator('#export-json').click();
  const backup = JSON.parse(await readFile(await (await downloadWait).path(), 'utf8'));
  expect(backup.shots).toHaveLength(2);
  await otherTab.close();
});

test('B-roll confirms replacing unsaved drafts and switching dirty edit targets', async ({ page }) => {
  await page.goto('./tools/broll/');
  await page.locator('#shot-description').fill('Bản nháp chưa thêm');
  page.once('dialog', dialog => dialog.dismiss());
  await page.locator('#new-project').click();
  await expect(page.locator('#shot-description')).toHaveValue('Bản nháp chưa thêm');
  page.once('dialog', dialog => dialog.dismiss());
  await page.locator('#example').click();
  await expect(page.locator('#shot-description')).toHaveValue('Bản nháp chưa thêm');
  await page.locator('#save-shot').click();
  await addShot(page, 'Cảnh thứ hai');
  await page.getByRole('button', { name: 'Sửa: Bản nháp chưa thêm', exact: true }).click();
  await page.locator('#shot-description').fill('Cảnh đang sửa dở');
  page.once('dialog', dialog => dialog.dismiss());
  await page.getByRole('button', { name: 'Sửa: Cảnh thứ hai', exact: true }).click();
  await expect(page.locator('#shot-description')).toHaveValue('Cảnh đang sửa dở');
  page.once('dialog', dialog => dialog.dismiss());
  await page.locator('#cancel-edit').click();
  await expect(page.locator('#shot-description')).toHaveValue('Cảnh đang sửa dở');
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Sửa: Cảnh thứ hai', exact: true }).click();
  await expect(page.locator('#shot-description')).toHaveValue('Cảnh thứ hai');
});

test('B-roll rejects late imports after an editor change and ignores superseded file reads', async ({ page }) => {
  await page.goto('./tools/broll/');
  await page.evaluate(() => {
    const originalText = File.prototype.text;
    window.__brollReads = [];
    File.prototype.text = function () { return new Promise(resolve => window.__brollReads.push(() => originalText.call(this).then(resolve))); };
  });
  const backup = { version: 1, name: 'Từ bản sao', topic: '', shots: [] };
  await page.locator('#import-file').setInputFiles({ name: 'late.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
  await page.locator('#shot-description').fill('Giữ bản nháp mới này');
  await page.evaluate(() => window.__brollReads[0]());
  await expect(page.getByRole('alert')).toContainText('đã thay đổi khi đọc tệp');
  await expect(page.locator('#shot-description')).toHaveValue('Giữ bản nháp mới này');
  await expect(page.locator('#project-name')).toHaveValue('');
  await page.locator('#shot-description').fill('');
  await page.locator('#import-file').setInputFiles({ name: 'first.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...backup, name: 'Bản cũ' })) });
  await page.locator('#import-file').setInputFiles({ name: 'second.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...backup, name: 'Bản mới' })) });
  await page.evaluate(() => window.__brollReads[2]());
  await expect(page.locator('#project-name')).toHaveValue('Bản mới');
  await page.evaluate(() => window.__brollReads[1]());
  await expect(page.locator('#project-name')).toHaveValue('Bản mới');
});
