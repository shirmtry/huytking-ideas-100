import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyProject, validateShot, validateProject, importProject, exportProject, filterShots, groupShots, moveShot, shotsToCsv, MAX_SHOTS } from '../src/core.mjs';
const shot = (id = 'a', changes = {}) => ({ id, description: 'Cận tay rót cà phê', location: 'Quầy pha chế', status: 'planned', notes: 'Máy tĩnh\nGiữ 8 giây', ...changes });
const project = (shots = [shot()]) => ({ version: 1, name: 'Buổi sáng', topic: 'Một ly cà phê', shots });

test('empty projects are independent and exportable', () => {
  const a = emptyProject(); a.shots.push(shot());
  assert.equal(emptyProject().shots.length, 0);
  assert.deepEqual(importProject(exportProject(emptyProject())), emptyProject());
});
test('normalizes surrounding spaces and line endings without changing input', () => {
  const original = project([shot('a', { description: '  Toàn cảnh  ', location: ' Cửa tiệm ', notes: '  Dòng 1\r\nDòng 2\rDòng 3  ' })]);
  const checked = validateProject(original);
  assert.equal(checked.shots[0].description, 'Toàn cảnh');
  assert.equal(checked.shots[0].location, 'Cửa tiệm');
  assert.equal(checked.shots[0].notes, 'Dòng 1\nDòng 2\nDòng 3');
  assert.equal(original.shots[0].description, '  Toàn cảnh  ');
});
test('strips unknown fields including HTML-related properties', () => {
  const checked = validateProject({ ...project([{ ...shot(), innerHTML: '<script>bad()</script>' }]), extra: true });
  assert.equal('extra' in checked, false);
  assert.equal('innerHTML' in checked.shots[0], false);
});
test('rejects missing description and illegal shot IDs or status', () => {
  for (const changed of [{ description: ' ' }, { id: '../x' }, { id: '' }, { status: 'toString' }, { status: 'done' }, { notes: null }, { location: 5 }]) assert.throws(() => validateShot(shot('a', changed)));
});
test('field length limits are enforced at their actual boundaries', () => {
  assert.equal(validateShot(shot('a', { description: 'a'.repeat(240), location: 'b'.repeat(120), notes: 'c'.repeat(2000) })).notes.length, 2000);
  for (const changed of [{ description: 'a'.repeat(241) }, { location: 'a'.repeat(121) }, { notes: 'a'.repeat(2001) }]) assert.throws(() => validateShot(shot('a', changed)));
  assert.throws(() => validateProject({ ...project(), name: 'a'.repeat(121) }));
  assert.throws(() => validateProject({ ...project(), topic: 'a'.repeat(2001) }));
});
test('rejects control characters but preserves Unicode, tabs and multiline notes', () => {
  assert.throws(() => validateShot(shot('a', { notes: 'a\u0000b' })));
  assert.equal(validateShot(shot('a', { notes: 'Dòng\t1\nCà phê ☕' })).notes, 'Dòng\t1\nCà phê ☕');
});
test('requires supported project shape and reports the bad shot number', () => {
  for (const value of [null, [], {}, { ...project(), version: 2 }, { ...project(), version: '1' }, { ...project(), shots: {} }]) assert.throws(() => validateProject(value));
  assert.throws(() => validateProject(project([shot(), shot('b', { description: '' })])), /Cảnh 2/);
});
test('rejects duplicate IDs while allowing separate shots with the same description', () => {
  assert.throws(() => validateProject(project([shot(), shot()])), /trùng/);
  assert.equal(validateProject(project([shot(), shot('b')])).shots.length, 2);
});
test('accepts maximum shot count and rejects overflow', () => {
  const shots = Array.from({ length: MAX_SHOTS }, (_, index) => shot('s' + index));
  assert.equal(validateProject(project(shots)).shots.length, MAX_SHOTS);
  assert.throws(() => validateProject(project([...shots, shot('overflow')])), /1000/);
});
test('JSON backup round trip and UTF-8 BOM preserve project, order and Unicode', () => {
  const value = project([shot('b'), shot('a', { status: 'filmed' })]);
  assert.deepEqual(importProject('\ufeff' + exportProject(value)), value);
});
test('malformed or oversized JSON is rejected atomically', () => {
  const current = project();
  for (const raw of ['no json', 'null', '{"version":1}', ' '.repeat(5_000_001)]) assert.throws(() => importProject(raw));
  assert.throws(() => importProject(JSON.stringify(project([shot(), shot('b', { status: 'invalid' })]))));
  assert.deepEqual(current, project());
});
test('search handles Vietnamese without accents and searches description, location and notes', () => {
  const shots = [shot('a', { location: 'Đường lớn' }), shot('b', { description: 'Toàn cảnh biển', location: '', notes: 'Chụp lúc hoàng hôn' })];
  assert.deepEqual(filterShots(shots, { query: 'DUONG LON' }).map(s => s.id), ['a']);
  assert.deepEqual(filterShots(shots, { query: 'HOANG HON' }).map(s => s.id), ['b']);
  assert.deepEqual(filterShots(shots, { query: 'ca phe' }).map(s => s.id), ['a']);
});
test('combines filters while preserving source order and original arrays', () => {
  const shots = [shot('a'), shot('b', { status: 'filmed' }), shot('c', { location: 'Ngoài trời', status: 'filmed' })];
  assert.deepEqual(filterShots(shots, { query: 'tay', location: 'Quầy pha chế', status: 'filmed' }).map(s => s.id), ['b']);
  assert.equal(shots.length, 3);
});
test('groups in first-location order and keeps unassigned location separate', () => {
  const shots = [shot('a', { location: 'B' }), shot('b', { location: '' }), shot('c', { location: 'A' }), shot('d', { location: 'B' })];
  const groups = groupShots(shots);
  assert.deepEqual(groups.map(g => g.location), ['B', '', 'A']);
  assert.deepEqual(groups[0].shots.map(s => s.id), ['a', 'd']);
});
test('reorders one position with boundary no-ops without mutation', () => {
  const shots = [shot('a'), shot('b'), shot('c')];
  assert.deepEqual(moveShot(shots, 'b', -1).map(s => s.id), ['b', 'a', 'c']);
  assert.deepEqual(moveShot(shots, 'b', 1).map(s => s.id), ['a', 'c', 'b']);
  assert.deepEqual(moveShot(shots, 'a', -1), shots);
  assert.deepEqual(moveShot(shots, 'missing', 1), shots);
  assert.deepEqual(shots.map(s => s.id), ['a', 'b', 'c']);
  assert.throws(() => moveShot(shots, 'a', 4));
});
test('CSV preserves Unicode, comma, quotes, multiline and filtered row order', () => {
  const csv = shotsToCsv([shot('b', { description: 'Cảnh, "đặc biệt"', status: 'filmed' })], 'Dự án');
  assert.ok(csv.startsWith('\ufeff'));
  assert.ok(csv.includes('"Cảnh, ""đặc biệt"""'));
  assert.ok(csv.includes('"Máy tĩnh\nGiữ 8 giây"'));
  assert.ok(csv.includes('"Đã quay"'));
  assert.ok(csv.endsWith('\r\n'));
});
test('CSV neutralizes spreadsheet formulas in each user-controlled field', () => {
  for (const value of ['=1+1', '+cmd', '-1', '@SUM(A1)', '  =HYPERLINK(1)', '\t=1']) {
    const csv = shotsToCsv([shot('a', { description: value, location: value, notes: value })], value);
    assert.equal(csv.split('"\'' + value + '"').length - 1, 4);
  }
});
