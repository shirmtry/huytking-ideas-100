import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const id="outline-inspector",selector="#field-source",value="# Tiêu đề mới\nNội dung kiểm tra",expected="Cấu trúc hợp lệ";

test(id+' computes edited data, persists and exports a usable artifact',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/tools/'+id+'/');
 await expect(page.locator('#status')).toHaveAttribute('data-error','false');await expect(page.locator('#output')).not.toBeEmpty();
 await page.locator(selector).fill(value);await page.locator('#run').click();await expect(page.locator('#output')).toContainText(expected);
 await page.reload();await expect(page.locator(selector)).toHaveValue(value);await expect(page.locator('#output')).toContainText(expected);
 const ready=page.waitForEvent('download');await page.locator('#downloads button').first().click();const dl=await ready;const content=await readFile(await dl.path(),'utf8');expect(content).toContain(expected);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
test(id+' restores validated backups and preserves data after a corrupt import',async({page})=>{
 await page.goto('/tools/'+id+'/');await page.locator(selector).fill(value);await page.locator('#run').click();
 await page.getByText('Bản sao dữ liệu',{exact:true}).click();const ready=page.waitForEvent('download');await page.locator('#backup').click();const backup=await readFile(await(await ready).path(),'utf8');expect(JSON.parse(backup).tool).toBe(id);
 await page.locator('#reset').click();await page.locator('#restore').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(backup)});await expect(page.locator(selector)).toHaveValue(value);
 await page.locator('#restore').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{bad')});await expect(page.locator('#status')).toContainText('Không nhập được');await expect(page.locator(selector)).toHaveValue(value);
});
