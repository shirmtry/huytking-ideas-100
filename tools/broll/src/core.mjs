export const MAX_SHOTS = 1000;
export const STATUSES = Object.freeze({ planned: 'Cần quay', filmed: 'Đã quay', skipped: 'Bỏ qua' });

function text(value, label, limit, required = false) {
  if (typeof value !== 'string') throw new Error(label + ' phải là văn bản.');
  const cleaned = value.replace(/\r\n?/gu, '\n').trim();
  if (cleaned.length > limit) throw new Error(label + ' tối đa ' + limit + ' ký tự.');
  if (required && !cleaned) throw new Error('Nhập ' + label.toLocaleLowerCase('vi') + '.');
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(cleaned)) throw new Error(label + ' có ký tự điều khiển chưa hợp lệ.');
  return cleaned;
}

export function emptyProject() { return { version: 1, name: '', topic: '', shots: [] }; }

export function validateShot(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Cảnh quay chưa đúng cấu trúc.');
  if (typeof value.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/u.test(value.id)) throw new Error('Mã cảnh quay chưa hợp lệ.');
  if (!Object.hasOwn(STATUSES, value.status)) throw new Error('Trạng thái cảnh quay chưa hợp lệ.');
  return { id: value.id, description: text(value.description, 'Cảnh minh họa', 240, true), location: text(value.location, 'Địa điểm', 120), status: value.status, notes: text(value.notes, 'Ghi chú', 2000) };
}

export function validateProject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1) throw new Error('Cần bản sao dự án B-roll version 1.');
  if (!Array.isArray(value.shots) || value.shots.length > MAX_SHOTS) throw new Error('Dự án chứa tối đa ' + MAX_SHOTS + ' cảnh quay.');
  const ids = new Set();
  const shots = value.shots.map((shot, index) => {
    try {
      const checked = validateShot(shot);
      if (ids.has(checked.id)) throw new Error('Mã cảnh quay bị trùng.');
      ids.add(checked.id);
      return checked;
    } catch (error) { throw new Error('Cảnh ' + (index + 1) + ': ' + error.message); }
  });
  return { version: 1, name: text(value.name, 'Tên dự án', 120), topic: text(value.topic, 'Chủ đề', 2000), shots };
}

export function importProject(raw) {
  if (typeof raw !== 'string' || raw.length > 5_000_000) throw new Error('Chọn tệp JSON dưới 5 MB.');
  let value;
  try { value = JSON.parse(raw.replace(/^\ufeff/u, '')); } catch { throw new Error('Tệp không phải JSON hợp lệ.'); }
  return validateProject(value);
}
export function exportProject(value) { return JSON.stringify(validateProject(value), null, 2) + '\n'; }
export function searchText(value) { return value.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/gu, 'd').toLocaleLowerCase('vi'); }

export function filterShots(shots, { query = '', location = '', status = '' } = {}) {
  const needle = searchText(query.trim());
  return shots.filter(shot => (!location || shot.location === location) && (!status || shot.status === status) && (!needle || searchText([shot.description, shot.location, shot.notes].join(' ')).includes(needle)));
}
export function groupShots(shots) {
  const groups = new Map();
  for (const shot of shots) {
    if (!groups.has(shot.location)) groups.set(shot.location, []);
    groups.get(shot.location).push(shot);
  }
  return [...groups.entries()].map(([location, items]) => ({ location, shots: items }));
}
export function moveShot(shots, id, direction) {
  if (![-1, 1].includes(direction)) throw new Error('Hướng sắp xếp chưa hợp lệ.');
  const index = shots.findIndex(shot => shot.id === id);
  const next = [...shots];
  const target = index + direction;
  if (index < 0 || target < 0 || target >= shots.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function csvCell(value) {
  const str = String(value ?? '');
  return '"' + (/^\s*[=+@-]/u.test(str) || /^[\t\r\n]/u.test(str) ? "'" : '') + str.replaceAll('"', '""') + '"';
}
export function shotsToCsv(shots, projectName = '') {
  const rows = [['Dự án', 'STT', 'Cảnh minh họa', 'Địa điểm', 'Trạng thái', 'Ghi chú'], ...shots.map((shot, index) => [projectName, index + 1, shot.description, shot.location, STATUSES[shot.status], shot.notes])];
  return '\ufeff' + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
