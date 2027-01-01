import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWebUrl, buildUrl, buildBatch, normalizeParams, readCampaign, validateRecords, importLibrary, exportLibrary, toCsv, MAX_BATCH, MAX_LINKS } from '../src/core.mjs';

const params = { source: 'facebook', medium: 'social', campaign: 'mua_xuan', term: '', content: '' };
const makeRecord = (id = 'a', base = 'https://example.com/a', name = 'Mùa xuân') => ({ id, name, url: buildUrl(base, params), createdAt: '2027-01-01T00:00:00.000Z' });

test('replaces duplicate UTM keys and preserves unrelated duplicate query keys plus hash', () => {
  const result = new URL(buildUrl('https://example.com/p?size=small&size=big&utm_source=old&utm_source=older&utm_content=old&utm_custom=keep#specs', params));
  assert.deepEqual(result.searchParams.getAll('size'), ['small', 'big']);
  assert.deepEqual(result.searchParams.getAll('utm_source'), ['facebook']);
  assert.equal(result.searchParams.get('utm_custom'), 'keep');
  assert.equal(result.searchParams.has('utm_content'), false);
  assert.equal(result.hash, '#specs');
});

test('encodes Unicode and reserved characters without interpreting them as query syntax', () => {
  const input = { ...params, campaign: 'Ưu đãi & quà = 20% #1', content: 'ảnh + chữ' };
  const result = new URL(buildUrl('https://example.com/?q=a%2Bb', input));
  assert.equal(result.searchParams.get('q'), 'a+b');
  assert.equal(result.searchParams.get('utm_campaign'), input.campaign);
  assert.equal(result.searchParams.get('utm_content'), input.content);
  assert.equal(result.hash, '');
});

test('supports HTTP, IDN, localhost and trims boundary spaces', () => {
  assert.equal(parseWebUrl(' http://localhost:8080/p ').hostname, 'localhost');
  assert.equal(parseWebUrl('https://càphê.vn').hostname.startsWith('xn--'), true);
  assert.equal(buildUrl('https://example.com', { ...params, source: ' email ' }).includes('utm_source=email'), true);
});

test('rejects unsupported protocols, missing scheme, malformed host and embedded credentials', () => {
  for (const input of ['javascript:alert(1)', 'data:text/html,a', 'ftp://example.com', '//example.com', 'example.com', 'https://', 'https://a:invalid', 'https://u:p@example.com', 'https://a b.com', 'https://example.com/a\nb']) {
    assert.throws(() => parseWebUrl(input), Error, input);
  }
});

test('rejects blank required values, non-text, control characters and long params', () => {
  for (const source of ['', ' ', 5, 'a\nb', 'a'.repeat(241)]) assert.throws(() => normalizeParams({ ...params, source }), Error);
  assert.throws(() => normalizeParams(null));
  assert.throws(() => buildUrl('https://example.com/' + 'x'.repeat(15970), params), /16.000/);
});

test('blank optional fields remove previous term and content while unknown UTM stays', () => {
  const url = new URL(buildUrl('https://example.com/?utm_term=old&utm_content=old&utm_id=123', params));
  assert.equal(url.searchParams.has('utm_term'), false);
  assert.equal(url.searchParams.has('utm_content'), false);
  assert.equal(url.searchParams.get('utm_id'), '123');
});

test('batch accepts CRLF, ignores blank lines and reports original invalid line number', () => {
  assert.equal(buildBatch('\r\nhttps://example.com/a\r\n\r\nhttps://example.com/b\r\n', params).length, 2);
  assert.throws(() => buildBatch('https://example.com\n\ninvalid', params), /Dòng 3/);
  assert.throws(() => buildBatch(' \n ', params), /ít nhất/);
});

test('batch size limit is enforced and exact maximum works', () => {
  const lines = Array.from({ length: MAX_BATCH }, (_, index) => 'https://example.com/' + index).join('\n');
  assert.equal(buildBatch(lines, params).length, MAX_BATCH);
  assert.throws(() => buildBatch(lines + '\nhttps://example.com/overflow', params), /tối đa/);
});

test('JSON round trip keeps Unicode and strips unknown properties', () => {
  const record = { ...makeRecord(), extra: '<img src=x>' };
  const result = importLibrary(exportLibrary([record]));
  assert.equal(result.added, 1);
  assert.equal(result.links[0].name, 'Mùa xuân');
  assert.equal('extra' in result.links[0], false);
});

test('JSON import accepts UTF-8 BOM from text editors', () => {
  assert.equal(importLibrary('\ufeff' + exportLibrary([makeRecord()])).links[0].name, 'Mùa xuân');
});

test('JSON import merges without deleting existing and skips repeated URLs', () => {
  const existing = [makeRecord()];
  const incoming = [makeRecord('different_id'), makeRecord('b', 'https://example.com/b')];
  const result = importLibrary(exportLibrary(incoming), existing);
  assert.equal(result.added, 1);
  assert.equal(result.skipped, 1);
  assert.equal(result.links.length, 2);
  assert.deepEqual(existing, [makeRecord()]);
});

test('ID collisions receive fresh IDs and still validate', () => {
  const result = importLibrary(exportLibrary([makeRecord('a', 'https://example.com/b')]), [makeRecord()]);
  assert.equal(new Set(result.links.map((record) => record.id)).size, 2);
  assert.doesNotThrow(() => validateRecords(result.links));
});

test('JSON malformed payloads are rejected atomically', () => {
  const badPayloads = ['not json', 'null', '{}', '{"version":2,"links":[]}', '{"version":1,"links":{}}'];
  for (const payload of badPayloads) assert.throws(() => importLibrary(payload));
  const incoming = [makeRecord(), { ...makeRecord('b', 'https://example.com/b'), url: 'javascript:alert(1)' }];
  const existing = [makeRecord('c', 'https://example.com/c')];
  assert.throws(() => importLibrary(JSON.stringify({ version: 1, links: incoming }), existing), /Mục 2/);
  assert.equal(existing.length, 1);
});

test('saved links validate required UTM, duplicate IDs, duplicate URLs, names, dates and limits', () => {
  for (const changed of [{ id: '../unsafe' }, { name: '' }, { name: 'a\nb' }, { createdAt: 'yesterday' }, { createdAt: '2027-02-31T00:00:00.000Z' }, { url: 'https://example.com' }]) {
    assert.throws(() => validateRecords([{ ...makeRecord(), ...changed }]));
  }
  assert.throws(() => validateRecords([makeRecord(), makeRecord('a', 'https://example.com/b')]), /Mã link/);
  assert.throws(() => validateRecords([makeRecord(), makeRecord('b')]), /URL bị trùng/);
  assert.throws(() => validateRecords(new Array(MAX_LINKS + 1).fill(makeRecord())), /tối đa/);
});

test('import does not exceed merged library limit', () => {
  const existing = Array.from({ length: MAX_LINKS }, (_, index) => makeRecord('e' + index, 'https://example.com/' + index));
  assert.throws(() => importLibrary(exportLibrary([makeRecord('new', 'https://example.com/new')]), existing), /vượt quá/);
  assert.equal(existing.length, MAX_LINKS);
});

test('CSV escapes commas and quotes, uses CRLF, and exports decoded campaign columns', () => {
  const record = makeRecord('csv', 'https://example.com', 'Tên, "quảng cáo"');
  const csv = toCsv([record]);
  assert.ok(csv.startsWith('"name","url","utm_source"'));
  assert.ok(csv.includes('"Tên, ""quảng cáo"""'));
  assert.ok(csv.includes('"facebook","social","mua_xuan","",""'));
  assert.ok(csv.endsWith('\r\n'));
  assert.equal(csv.split('\r\n').length, 3);
});

test('CSV prevents spreadsheet formula interpretation in names and campaign fields', () => {
  for (const value of ['=1+1', '+cmd', '-1', '@SUM(A1)', '  =HYPERLINK(1)', '\t=1']) {
    const csv = toCsv([{ ...makeRecord(), name: value }]);
    assert.ok(csv.includes('"\'' + value.replaceAll('"', '""') + '"'));
  }
  const csv = toCsv([{ ...makeRecord(), url: buildUrl('https://example.com', { ...params, source: '=1+1' }) }]);
  assert.ok(csv.includes('"\'=1+1"'));
});

test('HTML in campaign values remains text data in generated URLs and exports', () => {
  const html = '<img src=x onerror=alert(1)>';
  const url = buildUrl('https://example.com', { ...params, campaign: html });
  assert.equal(readCampaign(url).campaign, html);
  assert.equal(url.includes('<img'), false);
  assert.equal(importLibrary(exportLibrary([{ ...makeRecord(), name: html, url }])).links[0].name, html);
});
