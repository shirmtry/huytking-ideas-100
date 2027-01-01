import { test,expect } from '@playwright/test';
test('nested UTM tool preserves query/hash and persists saved links',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));await page.goto('./tools/utm/');
  await page.getByLabel('URL đích',{exact:false}).fill('https://example.com/page?ref=keep&utm_source=old#section');
  await page.getByLabel('Nguồn truy cập',{exact:false}).fill('facebook');await page.getByLabel('Kênh tiếp thị',{exact:false}).fill('social');await page.getByLabel('Tên chiến dịch',{exact:false}).fill('Mùa xuân');
  await page.getByRole('button',{name:/Tạo đường link/}).click();
  await expect(page.locator('#results')).toContainText('utm_source=facebook');await expect(page.locator('#results')).toContainText('ref=keep');await expect(page.locator('#results')).toContainText('#section');
  await page.getByRole('button',{name:'Lưu vào thư viện'}).click();await expect(page.locator('#library-count')).toHaveText('1');await page.reload();await expect(page.locator('#library-count')).toHaveText('1');
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Xuất CSV ↓'}).click();const file=await downloadPromise;expect(file.suggestedFilename()).toMatch(/\.csv$/);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
test('nested UTM validation rejects unsafe URL and links its actual public source',async({page})=>{
  await page.goto('./tools/utm/');await page.getByLabel('URL đích',{exact:false}).fill('javascript:alert(1)');await page.getByLabel('Nguồn truy cập',{exact:false}).fill('newsletter');await page.getByLabel('Kênh tiếp thị',{exact:false}).fill('email');await page.getByLabel('Tên chiến dịch',{exact:false}).fill('test');await page.getByRole('button',{name:/Tạo đường link/}).click();await expect(page.getByRole('alert')).toBeVisible();await expect(page.locator('#results')).toBeEmpty();await expect(page.getByRole('link',{name:'Mã nguồn ↗'})).toHaveAttribute('href','https://github.com/shirmtry/huytking-ideas-100/tree/main/tools/utm');
});
test('UTM library stays in sync when two tabs save and delete links',async({page,context})=>{
  await page.goto('./tools/utm/');await page.locator('#demo').click();await page.locator('#save-all').click();await expect(page.locator('#library-count')).toHaveText('2');
  const other=await context.newPage();await other.goto('./tools/utm/');await expect(other.locator('#library-count')).toHaveText('2');await other.locator('#demo').click();await other.locator('#source').fill('second-tab');await other.getByRole('button',{name:'Tạo đường link'}).click();await other.locator('#save-all').click();await expect(page.locator('#library-count')).toHaveText('4');
  await page.locator('.delete-button').first().click();await expect(other.locator('#library-count')).toHaveText('3');await other.close();
});
