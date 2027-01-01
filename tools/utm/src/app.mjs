import { buildBatch, readCampaign, validateRecords, importLibrary, exportLibrary, toCsv, PARAMS, MAX_LINKS } from './core.mjs';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'huytking-utm-builder.v1';
let library = [];
let generated = [];
let stale = false;
let lastDeleted = null;
let storageSnapshot = null;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function clearError() { $('error').hidden = true; $('error').textContent = ''; }
function announce(message) {
  clearError();
  $('feedback').textContent = message;
  $('feedback').hidden = false;
}
function showError(error) {
  $('feedback').hidden = true;
  $('error').textContent = error.message ?? String(error);
  $('error').hidden = false;
  $('error').tabIndex = -1;
  $('error').focus();
}

function persist(next) {
  const checked = validateRecords(next);
  let current;
  try { current = localStorage.getItem(STORAGE_KEY); }
  catch { throw new Error('Không lưu được trên trình duyệt. Kiểm tra quyền lưu trữ hoặc dung lượng. Dữ liệu hiện có vẫn giữ nguyên; bạn có thể tải CSV hoặc JSON.'); }
  if (current !== storageSnapshot) {
    syncLibrary(current);
    throw new Error('Thư viện vừa thay đổi ở tab khác. Danh sách đã được cập nhật; hãy thực hiện lại thao tác để giữ các link mới.');
  }
  const serialized = exportLibrary(checked);
  try { localStorage.setItem(STORAGE_KEY, serialized); }
  catch { throw new Error('Không lưu được trên trình duyệt. Kiểm tra quyền lưu trữ hoặc dung lượng. Dữ liệu hiện có vẫn giữ nguyên; bạn có thể tải CSV hoặc JSON.'); }
  storageSnapshot = serialized;
  library = checked;
  renderLibrary();
}

function syncLibrary(serialized) {
  const checked = serialized === null ? [] : importLibrary(serialized).links;
  library = checked;
  storageSnapshot = serialized;
  renderLibrary();
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? ('link_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2));
}

async function copyText(text) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
    announce('Đã copy. Đường link sẵn sàng để chia sẻ.');
  } catch {
    let dialog = $('manual-copy');
    if (!dialog) {
      dialog = node('dialog', 'copy-dialog');
      dialog.id = 'manual-copy';
      dialog.setAttribute('aria-labelledby', 'copy-title');
      const heading = node('h2', '', 'Sao chép thủ công');
      heading.id = 'copy-title';
      const label = node('label', '', 'Trình duyệt chặn clipboard. Chọn toàn bộ nội dung bên dưới rồi sao chép.');
      label.htmlFor = 'copy-content';
      const area = node('textarea');
      area.id = 'copy-content';
      area.readOnly = true;
      area.rows = 7;
      const close = node('button', 'button primary', 'Đóng');
      close.type = 'button';
      close.addEventListener('click', () => dialog.close());
      dialog.append(heading, label, area, close);
      document.body.append(dialog);
    }
    $('copy-content').value = text;
    dialog.showModal();
    $('copy-content').focus();
    $('copy-content').select();
  }
}

function download(filename, content, mime) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const anchor = node('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function exportCsv(records, filename) {
  if (!records.length) return;
  try {
    download(filename, '\ufeff' + toCsv(records), 'text/csv;charset=utf-8');
    announce('Đã xuất ' + records.length + ' link thành CSV. Các ô bắt đầu bằng ký tự công thức được thêm dấu nháy đơn để mở an toàn trong bảng tính.');
  } catch (error) { showError(error); }
}

function resultRecords() {
  return generated.map((result) => ({ name: (result.params.campaign + ' · ' + new URL(result.url).hostname).slice(0, 240), url: result.url, createdAt: new Date().toISOString() }));
}

function renderResults() {
  const container = $('results');
  container.replaceChildren();
  $('result-count').textContent = String(generated.length).padStart(2, '0');
  $('empty-results').hidden = generated.length > 0;
  $('result-actions').hidden = generated.length === 0;
  for (const [index, result] of generated.entries()) {
    const card = node('article', 'result-card');
    const head = node('div', 'result-head');
    head.append(node('span', 'result-index', String(index + 1).padStart(2, '0')), node('span', 'result-domain', new URL(result.url).hostname));
    const url = node('p', 'result-url', result.url);
    const tags = node('div', 'tag-list');
    for (const key of ['source', 'medium', 'campaign']) tags.append(node('span', 'tag', key + ': ' + result.params[key]));
    const copy = node('button', 'text-button', 'Copy link ↗');
    copy.type = 'button';
    copy.setAttribute('aria-label', 'Copy link ' + (index + 1));
    copy.disabled = stale;
    copy.addEventListener('click', () => copyText(result.url));
    card.append(head, url, tags, copy);
    container.append(card);
  }
  setStale(stale);
}

function setStale(value) {
  stale = value && generated.length > 0;
  $('stale-note').hidden = !stale;
  for (const button of document.querySelectorAll('#results button, #result-actions button')) button.disabled = stale;
}

function renderLibrary() {
  const query = $('search').value.trim().toLocaleLowerCase('vi');
  const filtered = library.filter((item) => (item.name + ' ' + item.url).toLocaleLowerCase('vi').includes(query));
  const container = $('saved-links');
  container.replaceChildren();
  $('nav-count').textContent = String(library.length);
  $('library-count').textContent = String(library.length);
  $('filter-count').textContent = query ? filtered.length + ' / ' + library.length + ' link' : '';
  $('library-empty').hidden = library.length > 0;
  for (const id of ['export-json', 'export-library']) $(id).disabled = !library.length;
  if (library.length && !filtered.length) container.append(node('p', 'library-empty', 'Không tìm thấy link phù hợp. Hãy thử tên chiến dịch hoặc nguồn khác.'));
  for (const record of [...filtered].reverse()) {
    const card = node('article', 'saved-card');
    const info = node('div', 'saved-info');
    const title = node('h3', 'saved-title', record.name);
    const url = node('p', 'saved-url', record.url);
    const params = readCampaign(record.url);
    const meta = node('div', 'saved-meta');
    const date = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(new Date(record.createdAt));
    meta.append(node('span', '', params.source + ' / ' + params.medium), node('span', '', 'Lưu ' + date));
    info.append(title, url, meta);
    const actions = node('div', 'saved-actions');
    const copy = node('button', 'text-button', 'Copy ↗');
    copy.type = 'button';
    copy.setAttribute('aria-label', 'Copy ' + record.name);
    copy.addEventListener('click', () => copyText(record.url));
    const remove = node('button', 'text-button delete-button', 'Xóa');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Xóa ' + record.name);
    remove.addEventListener('click', () => {
      try {
        const index = library.findIndex((item) => item.id === record.id);
        persist(library.filter((item) => item.id !== record.id));
        lastDeleted = { record, index };
        $('undo-bar').hidden = false;
        announce('Đã xóa link khỏi thư viện. Có thể hoàn tác ngay bên dưới danh sách.');
        $('undo-delete').focus();
      } catch (error) { showError(error); }
    });
    actions.append(copy, remove);
    card.append(info, actions);
    container.append(card);
  }
}

$('campaign-form').addEventListener('submit', (event) => {
  event.preventDefault();
  clearError();
  for (const field of document.querySelectorAll('#campaign-form [aria-invalid]')) field.removeAttribute('aria-invalid');
  try {
    const values = Object.fromEntries(PARAMS.map((key) => [key, $(key).value]));
    for (const key of ['source', 'medium', 'campaign']) if (!values[key].trim()) $(key).setAttribute('aria-invalid', 'true');
    generated = buildBatch($('urls').value, values);
    stale = false;
    renderResults();
    announce('Đã tạo ' + generated.length + ' đường link. Kiểm tra kết quả rồi copy, lưu hoặc tải CSV.');
    $('output-title').tabIndex = -1;
    $('output-title').focus({ preventScroll: true });
  } catch (error) {
    if (error.message.startsWith('Dòng ') || !$('urls').value.trim()) $('urls').setAttribute('aria-invalid', 'true');
    setStale(true);
    showError(error);
  }
});

$('campaign-form').addEventListener('input', () => { clearError(); setStale(true); });
$('demo').addEventListener('click', () => {
  $('urls').value = 'https://example.com/ca-phe?size=250g#huong-vi\nhttps://example.com/bo-suu-tap?lang=vi';
  $('source').value = 'newsletter';
  $('medium').value = 'email';
  $('campaign').value = 'ra_mat_mua_xuan';
  $('term').value = '';
  $('content').value = 'nut_kham_pha';
  $('campaign-form').requestSubmit();
});

$('save-all').addEventListener('click', () => {
  if (stale || !generated.length) return;
  try {
    const urls = new Set(library.map((item) => item.url));
    const fresh = resultRecords().filter((record) => {
      if (urls.has(record.url)) return false;
      urls.add(record.url);
      return true;
    }).map((record) => ({ ...record, id: createId() }));
    if (!fresh.length) { announce('Tất cả link này đã có trong thư viện.'); return; }
    if (library.length + fresh.length > MAX_LINKS) throw new Error('Thư viện tối đa ' + MAX_LINKS + ' link. Xóa bớt hoặc sao lưu trước khi lưu thêm.');
    persist([...library, ...fresh]);
    announce('Đã lưu ' + fresh.length + ' link mới. Bỏ qua ' + (generated.length - fresh.length) + ' link trùng.');
  } catch (error) { showError(error); }
});
$('copy-all').addEventListener('click', () => { if (!stale) copyText(generated.map((item) => item.url).join('\n')); });
$('export-results').addEventListener('click', () => { if (!stale) exportCsv(resultRecords(), 'gan-link-ket-qua.csv'); });
$('export-library').addEventListener('click', () => exportCsv(library, 'gan-link-thu-vien.csv'));
$('search').addEventListener('input', renderLibrary);
$('export-json').addEventListener('click', () => {
  try { download('gan-link-backup.json', exportLibrary(library), 'application/json;charset=utf-8'); announce('Đã tải bản sao JSON. Cất tệp này để khôi phục trên trình duyệt hoặc máy khác.'); }
  catch (error) { showError(error); }
});
$('import-json').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    if (file.size > 10_000_000) throw new Error('Tệp vượt quá 10 MB. Chọn tệp JSON nhỏ hơn.');
    const result = importLibrary(await file.text(), library);
    persist(result.links);
    announce('Đã nhập ' + result.added + ' link; bỏ qua ' + result.skipped + ' link trùng. Dữ liệu cũ được giữ lại.');
  } catch (error) { showError(error); }
  finally { event.target.value = ''; }
});
$('undo-delete').addEventListener('click', () => {
  if (!lastDeleted) return;
  try {
    if (library.some((record) => record.url === lastDeleted.record.url)) { announce('Link này đã có lại trong thư viện.'); }
    else {
      const next = [...library];
      const restored = { ...lastDeleted.record };
      if (next.some((record) => record.id === restored.id)) restored.id = createId();
      next.splice(Math.min(lastDeleted.index, next.length), 0, restored);
      persist(next);
      announce('Đã khôi phục link vừa xóa.');
    }
    lastDeleted = null;
    $('undo-bar').hidden = true;
    $('search').focus();
  } catch (error) { showError(error); }
});

try {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored !== null) library = importLibrary(stored).links;
  storageSnapshot = stored;
} catch (error) {
  showError(new Error('Không đọc được thư viện: ' + error.message + ' Bản lưu cũ được giữ lại. Hãy sao chép dữ liệu cần giữ rồi xóa dữ liệu hỏng trong cài đặt trình duyệt trước khi nhập bản sao JSON hoặc lưu tiếp.'));
}
renderLibrary();
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  try {
    syncLibrary(event.key === null ? null : event.newValue);
    announce('Thư viện đã cập nhật từ tab khác.');
  } catch (error) {
    showError(new Error('Bản lưu từ tab khác chưa hợp lệ: ' + error.message + ' Dữ liệu đang xem vẫn được giữ lại.'));
  }
});
