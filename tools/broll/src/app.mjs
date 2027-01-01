import { emptyProject, validateProject, validateShot, importProject, exportProject, filterShots, groupShots, moveShot, shotsToCsv, STATUSES } from './core.mjs';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'huytking.broll.v1';
let project = emptyProject();
let editingId = null;
let lastDeleted = null;
let snapshot = null;
let storageLocked = false;
let saveIssue = '';
let revision = 0;
let importGeneration = 0;

function node(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content !== undefined) el.textContent = content;
  return el;
}
function announce(message) { $('feedback').textContent = message; $('feedback').hidden = false; $('error').hidden = true; }
function showError(error) { $('error').textContent = error.message ?? String(error); $('error').hidden = false; $('feedback').hidden = true; $('error').tabIndex = -1; $('error').focus(); }
function createId() { return globalThis.crypto?.randomUUID?.() ?? 'shot_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2); }
function saveState(message, warning = false) { $('save-state').textContent = message; $('save-state').classList.toggle('storage-warning', warning); }

function persist() {
  try {
    if (storageLocked) throw new Error(saveIssue);
    const current = localStorage.getItem(STORAGE_KEY);
    if (current !== snapshot) {
      storageLocked = true;
      saveIssue = 'Bản lưu ở tab khác đã thay đổi. Sao lưu JSON trước khi tải lại trang.';
      throw new Error(saveIssue);
    }
    const raw = exportProject(project);
    localStorage.setItem(STORAGE_KEY, raw);
    snapshot = raw;
    saveState('● Đã lưu trên trình duyệt');
  } catch (error) {
    saveState('● Chỉ giữ trong phiên · ' + (error.message || 'Trình duyệt chặn lưu trữ.') + ' Hãy tải JSON để giữ dữ liệu.', true);
  }
}
function commit(next, message) {
  try { project = validateProject(next); } catch (error) { showError(error); return false; }
  revision++;
  persist();
  render();
  if (message) announce(message);
  return true;
}
function fillMetadata() { $('project-name').value = project.name; $('project-topic').value = project.topic; }
function resetEditor() { editingId = null; $('shot-form').reset(); $('composer-title').textContent = 'Thêm một góc nhìn'; $('save-shot').textContent = 'Thêm cảnh +'; $('cancel-edit').hidden = true; $('shot-description').removeAttribute('aria-invalid'); }
function resetFilters() { $('search').value = ''; $('location-filter').value = ''; $('status-filter').value = ''; }

function visibleShots() {
  let shots = filterShots(project.shots, { query: $('search').value, status: $('status-filter').value });
  if ($('location-filter').value) { const location = JSON.parse($('location-filter').value); shots = shots.filter(shot => shot.location === location); }
  return shots;
}
function displayGroups(shots) { return $('group-locations').checked ? groupShots(shots) : [{ location: null, shots }]; }
function updateLocations() {
  const previous = $('location-filter').value;
  $('location-filter').replaceChildren(new Option('Tất cả địa điểm', ''));
  const locations = [...new Set(project.shots.map(shot => shot.location))].sort((a, b) => a.localeCompare(b, 'vi'));
  $('known-locations').replaceChildren();
  for (const location of locations) {
    $('location-filter').append(new Option(location || 'Chưa ghi địa điểm', JSON.stringify(location)));
    if (location) $('known-locations').append(new Option(location, location));
  }
  if ([...$('location-filter').options].some(option => option.value === previous)) $('location-filter').value = previous;
}
function action(label, text, callback, className = '') {
  const el = node('button', className, text);
  el.type = 'button'; el.setAttribute('aria-label', label); el.addEventListener('click', callback); return el;
}
function renderCard(shot) {
  const index = project.shots.findIndex(item => item.id === shot.id);
  const article = node('article', 'shot-card ' + shot.status);
  article.dataset.shotId = shot.id;
  const head = node('div', 'shot-card-head');
  const check = node('input', 'shot-check'); check.type = 'checkbox'; check.checked = shot.status === 'filmed';
  check.setAttribute('aria-label', 'Đã quay: ' + shot.description);
  check.addEventListener('change', () => {
    commit({ ...project, shots: project.shots.map(item => item.id === shot.id ? { ...item, status: check.checked ? 'filmed' : 'planned' } : item) }, check.checked ? 'Đã đánh dấu cảnh đã quay.' : 'Đã chuyển cảnh về cần quay.');
  });
  const content = node('div', 'shot-content');
  content.append(node('h3', 'shot-title', shot.description));
  const meta = node('div', 'shot-meta');
  meta.append(node('span', 'shot-number', '#' + String(index + 1).padStart(2, '0')), node('span', 'status-tag', STATUSES[shot.status]), node('span', '', shot.location || 'Chưa ghi địa điểm'));
  content.append(meta); if (shot.notes) content.append(node('p', 'shot-notes', shot.notes));
  head.append(check, content);
  const actions = node('div', 'shot-actions');
  actions.append(action('Sửa: ' + shot.description, 'Sửa', () => editShot(shot)), action('Xóa: ' + shot.description, 'Xóa', () => {
    if (editingId === shot.id && !canDiscardEditor()) return;
    if (commit({ ...project, shots: project.shots.filter(item => item.id !== shot.id) }, 'Đã xóa cảnh. Có thể hoàn tác ở cuối danh sách.')) {
      lastDeleted = { shot, index }; $('undo-bar').hidden = false;
      if (editingId === shot.id) resetEditor();
      $('undo-delete').focus({ preventScroll: true });
    }
  }, 'delete'));
  for (const [direction, symbol, label] of [[-1, '↑', 'Đưa lên: '], [1, '↓', 'Đưa xuống: ']]) {
    const move = action(label + shot.description, symbol, () => {
      commit({ ...project, shots: moveShot(project.shots, shot.id, direction) }, 'Đã đổi thứ tự cảnh trong dự án.');
      document.querySelector('[data-shot-id="' + shot.id + '"] button[aria-label^="' + label + '"]')?.focus({ preventScroll: true });
    }, direction === -1 ? 'move-first' : '');
    move.disabled = direction === -1 ? index === 0 : index === project.shots.length - 1; actions.append(move);
  }
  article.append(head, actions); return article;
}
function render() {
  updateLocations();
  const visible = visibleShots();
  const filmed = project.shots.filter(shot => shot.status === 'filmed').length;
  $('total-count').textContent = String(project.shots.length);
  $('progress').max = Math.max(project.shots.length, 1); $('progress').value = filmed;
  $('progress-label').textContent = filmed + ' đã quay / ' + project.shots.length + ' cảnh';
  $('view-count').textContent = visible.length + ' / ' + project.shots.length + ' cảnh';
  for (const id of ['print', 'export-csv']) $(id).disabled = visible.length === 0;
  const list = $('shot-list'); list.replaceChildren();
  if (!visible.length) {
    const empty = node('div', 'empty-state'); empty.append(node('h3', '', project.shots.length ? 'Chưa có cảnh phù hợp.' : 'Cảnh đầu tiên đang chờ bạn.'), node('p', '', project.shots.length ? 'Thử đổi bộ lọc hoặc từ khóa tìm kiếm.' : 'Thêm cảnh minh họa ở biểu mẫu. Danh sách sẽ xuất hiện tại đây.')); list.append(empty);
  }
  for (const group of displayGroups(visible)) {
    const section = node('section', 'shot-group');
    if (group.location !== null) { const title = node('h3', 'group-title', group.location || 'Chưa ghi địa điểm'); title.append(node('span', '', group.shots.length + ' cảnh')); section.append(title); }
    for (const shot of group.shots) section.append(renderCard(shot));
    list.append(section);
  }
}
function editShot(shot) {
  if (editingId === shot.id) { $('shot-description').focus(); return; }
  if (!canDiscardEditor()) return;
  revision++;
  editingId = shot.id; $('shot-description').value = shot.description; $('shot-location').value = shot.location; $('shot-status').value = shot.status; $('shot-notes').value = shot.notes;
  $('composer-title').textContent = 'Chỉnh cảnh minh họa'; $('save-shot').textContent = 'Lưu thay đổi'; $('cancel-edit').hidden = false; $('shot-description').focus();
}
function download(filename, content, mime) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const anchor = node('a'); anchor.href = url; anchor.download = filename; document.body.append(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function hasEditorDraft() {
  const original = editingId ? project.shots.find(shot => shot.id === editingId) : null;
  return $('shot-description').value !== (original?.description ?? '') || $('shot-location').value !== (original?.location ?? '') || $('shot-status').value !== (original?.status ?? 'planned') || $('shot-notes').value !== (original?.notes ?? '');
}
function canDiscardEditor() { return !hasEditorDraft() || window.confirm('Bỏ thay đổi cảnh đang nhập để tiếp tục? Nội dung chưa lưu sẽ mất.'); }
function canReplace() { return !(project.shots.length || project.name || project.topic || hasEditorDraft()) || window.confirm('Thay toàn bộ dự án và bản nháp đang nhập? Hãy tải bản sao JSON trước nếu cần giữ lại.'); }
function replaceProject(next, message) {
  try { snapshot = localStorage.getItem(STORAGE_KEY); storageLocked = false; saveIssue = ''; } catch { /* Session mode remains usable. */ }
  if (commit(next, message)) { lastDeleted = null; $('undo-bar').hidden = true; resetEditor(); fillMetadata(); resetFilters(); render(); }
}

$('shot-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const shot = validateShot({ id: editingId ?? createId(), description: $('shot-description').value, location: $('shot-location').value, status: $('shot-status').value, notes: $('shot-notes').value });
    const shots = editingId ? project.shots.map(item => item.id === editingId ? shot : item) : [...project.shots, shot];
    if (commit({ ...project, shots }, editingId ? 'Đã cập nhật cảnh minh họa.' : 'Đã thêm một cảnh mới.')) { resetEditor(); $('shot-description').focus(); }
  } catch (error) { $('shot-description').setAttribute('aria-invalid', 'true'); showError(error); }
});
$('cancel-edit').addEventListener('click', () => { if (canDiscardEditor()) { revision++; resetEditor(); $('shot-description').focus(); } });
$('shot-form').addEventListener('input', () => { revision++; });
for (const id of ['project-name', 'project-topic']) $(id).addEventListener('input', () => { commit({ ...project, name: $('project-name').value, topic: $('project-topic').value }); });
for (const id of ['search', 'location-filter', 'status-filter', 'group-locations']) $(id).addEventListener(id === 'search' ? 'input' : 'change', render);
$('undo-delete').addEventListener('click', () => {
  if (!lastDeleted) return;
  const shots = [...project.shots]; shots.splice(Math.min(lastDeleted.index, shots.length), 0, lastDeleted.shot);
  if (commit({ ...project, shots }, 'Đã khôi phục cảnh vừa xóa.')) { lastDeleted = null; $('undo-bar').hidden = true; $('search').focus({ preventScroll: true }); }
});
$('export-json').addEventListener('click', () => { download('du-canh-backup.json', exportProject(project), 'application/json;charset=utf-8'); announce('Đã tải bản sao JSON của toàn bộ dự án.'); });
$('export-csv').addEventListener('click', () => { const shots = displayGroups(visibleShots()).flatMap(group => group.shots); download('du-canh-danh-sach.csv', shotsToCsv(shots, project.name), 'text/csv;charset=utf-8'); announce('Đã xuất ' + shots.length + ' cảnh đang xem thành CSV.'); });
$('import-json').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async event => {
  const file = event.target.files?.[0]; if (!file) return;
  const generation = ++importGeneration;
  const startedAt = revision;
  try {
    if (file.size > 5_000_000) throw new Error('Chọn tệp JSON dưới 5 MB.');
    const incoming = importProject(await file.text());
    if (generation !== importGeneration) return;
    if (startedAt !== revision) throw new Error('Dự án hoặc bản nháp đã thay đổi khi đọc tệp. Chọn lại tệp nếu vẫn muốn nhập; các thay đổi mới của bạn được giữ nguyên.');
    if (canReplace()) replaceProject(incoming, 'Đã khôi phục dự án: ' + incoming.shots.length + ' cảnh.');
  } catch (error) { if (generation === importGeneration) showError(error); } finally { if (generation === importGeneration) event.target.value = ''; }
});
$('new-project').addEventListener('click', () => { if (canReplace()) replaceProject(emptyProject(), 'Đã tạo dự án trống.'); });
$('example').addEventListener('click', () => {
  if (!canReplace()) return;
  replaceProject({ version: 1, name: 'Một buổi sáng ở tiệm cà phê', topic: 'Theo chân một ly cà phê: từ quầy pha chế đến vị khách đầu ngày.', shots: [
    { id: createId(), description: 'Toàn cảnh mặt tiền lúc mở cửa', location: 'Trước cửa tiệm', status: 'planned', notes: 'Giữ máy tĩnh 8 giây, lấy cả biển hiệu và người mở cửa.' },
    { id: createId(), description: 'Cận tay cân hạt cà phê', location: 'Quầy pha chế', status: 'planned', notes: 'Lấy thêm âm thanh hạt rơi để nối cảnh.' },
    { id: createId(), description: 'Chi tiết giọt cà phê rơi qua phin', location: 'Quầy pha chế', status: 'filmed', notes: 'Mẫu minh họa trạng thái đã quay; thay bằng cảnh thực tế của bạn.' },
    { id: createId(), description: 'Góc qua vai khách nhìn ly cà phê', location: 'Bàn cạnh cửa sổ', status: 'planned', notes: 'Xin phép người xuất hiện trong cảnh trước khi quay.' }
  ] }, 'Đã mở dự án mẫu. Chỉnh lại để dùng cho buổi quay của bạn.');
});
function preparePrint() {
  const sheet = $('print-sheet'); sheet.replaceChildren(node('h1', '', project.name || 'Danh sách B-roll'));
  if (project.topic) sheet.append(node('p', 'print-topic', project.topic));
  sheet.append(node('p', 'print-info', visibleShots().length + ' / ' + project.shots.length + ' cảnh · Danh sách đang xem · ' + new Date().toLocaleDateString('vi-VN') + ' · Đủ Cảnh / Huytking'));
  for (const group of displayGroups(visibleShots())) {
    if (group.location !== null) sheet.append(node('h2', '', group.location || 'Chưa ghi địa điểm'));
    for (const shot of group.shots) {
      const row = node('article', 'print-item'); const index = project.shots.findIndex(item => item.id === shot.id);
      row.append(node('h3', '', (shot.status === 'filmed' ? '☑ ' : '☐ ') + String(index + 1).padStart(2, '0') + ' / ' + shot.description), node('p', 'print-meta', STATUSES[shot.status] + ' · ' + (shot.location || 'Chưa ghi địa điểm')));
      if (shot.notes) row.append(node('p', '', shot.notes)); sheet.append(row);
    }
  }
}
$('print').addEventListener('click', () => { preparePrint(); window.print(); });
window.addEventListener('beforeprint', preparePrint);

try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw !== null) project = importProject(raw);
  snapshot = raw; saveState(raw === null ? '● Lưu tại trình duyệt này' : '● Đã khôi phục bản lưu');
} catch (error) {
  storageLocked = true; saveIssue = 'Không đọc được bản lưu: ' + error.message; saveState('● Chỉ giữ trong phiên · ' + saveIssue + ' Tải JSON để giữ dữ liệu mới.', true);
}
window.addEventListener('storage', event => {
  if ((event.key === STORAGE_KEY || event.key === null) && event.newValue !== snapshot) { revision++; storageLocked = true; saveIssue = 'Bản lưu đã thay đổi ở tab khác. Tải JSON trước khi tải lại trang.'; saveState('● Chỉ giữ trong phiên · ' + saveIssue, true); }
});
fillMetadata(); render();
