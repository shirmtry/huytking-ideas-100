import { defaults, validateProject, serialize, wordCount, advance, safeName, DEFAULT_SCRIPT, MAX_TEXT } from './core.mjs';
const $ = id => document.getElementById(id), key = 'huytking-teleprompter-v1';
let project = { ...defaults }, storage, restored = false, running = false, frame, lastTime = null, position = 0;
let importVersion = 0, presentationVersion = 0, returnFocus;
let storageSnapshot = null, storageLocked = false, unsavedChanges = false;
const inertSiblings = [];
try { storage = window.localStorage; const raw = storage.getItem(key); if (raw) { project = validateProject(JSON.parse(raw)); restored = true; } storageSnapshot = raw; } catch { storageLocked = true; $('storage-note').textContent = 'Không thể đọc bản lưu. Bạn vẫn có thể làm việc và tải bản sao JSON. Bản lưu cũ được giữ nguyên.'; }
function message(text) { $('message').textContent = text; $('message').hidden = false; clearTimeout(message.timer); message.timer = setTimeout(() => { $('message').hidden = true; }, 5000); }
function persist() {
  try {
    if (storageLocked) throw Error('Bản lưu được giữ nguyên.');
    if (storage.getItem(key) !== storageSnapshot) { storageLocked = true; throw Error('Bản lưu ở tab khác đã thay đổi.'); }
    const raw = serialize(project); storage.setItem(key, raw); storageSnapshot = raw; unsavedChanges = false;
    $('storage-note').textContent = 'Đã lưu trên trình duyệt này. Dùng Sao lưu JSON để giữ một bản riêng.';
  } catch { unsavedChanges = true; $('storage-note').textContent = 'Chưa lưu được trên trình duyệt. Bản cũ được giữ nguyên. Hãy dùng Sao lưu JSON trước khi đóng trang hoặc tải lại để mở bản lưu mới nhất.'; }
}
function maximum() { return Math.max(0, $('viewport').scrollHeight - $('viewport').clientHeight); }
function progress() { $('progress').value = maximum() ? $('viewport').scrollTop / maximum() * 100 : 0; }
function pause(state = 'Đã tạm dừng') { running = false; cancelAnimationFrame(frame); lastTime = null; $('play').textContent = 'Bắt đầu'; $('read-state').textContent = state; }
function seek(value) { position = Math.max(0, Math.min(maximum(), value)); $('viewport').scrollTop = position; progress(); }
function layout() {
  const height = $('viewport').clientHeight;
  $('reader').style.paddingTop = height * 0.25 + 'px';
  $('reader').style.paddingBottom = height * 0.75 + 'px';
  seek($('viewport').scrollTop);
}
function render() {
  $('title').value = project.title; $('script').value = project.text;
  $('reader').textContent = project.text || 'Kịch bản của bạn sẽ xuất hiện ở đây.';
  for (const name of ['speed', 'fontSize', 'lineHeight']) $(name).value = project[name];
  $('speed-value').textContent = project.speed + ' px/s'; $('font-value').textContent = project.fontSize + ' px'; $('line-value').textContent = project.lineHeight.toFixed(1);
  $('reader').style.fontSize = project.fontSize + 'px'; $('reader').style.lineHeight = project.lineHeight;
  $('reader').classList.toggle('mirrored', project.mirror); $('mirror').setAttribute('aria-pressed', String(project.mirror));
  $('word-count').textContent = wordCount(project.text) + ' từ'; $('play').disabled = !project.text.trim();
  $('download').disabled = $('backup').disabled = !project.text.length; layout();
}
function tick(now) {
  if (!running) return;
  position = advance(position, project.speed, lastTime === null ? 0 : (now - lastTime) / 1000, maximum());
  lastTime = now; $('viewport').scrollTop = position; progress();
  if (position >= maximum()) { pause('Đã đọc hết'); return; }
  frame = requestAnimationFrame(tick);
}
function toggle() {
  if (running) { pause(); return; }
  if (!project.text.trim()) return;
  if ($('viewport').scrollTop >= maximum() - 1) seek(0);
  position = $('viewport').scrollTop; running = true; lastTime = null; $('play').textContent = 'Tạm dừng'; $('read-state').textContent = 'Đang đọc'; frame = requestAnimationFrame(tick);
}
function replace(next, state) {
  if (project.text.trim() && !window.confirm('Thay kịch bản hiện tại? Hãy sao lưu nếu bạn muốn giữ bản cũ.')) return false;
  pause(state); project = next; render(); seek(0); persist(); return true;
}
function download(data, type, extension) { const url = URL.createObjectURL(new Blob([data], { type })), link = document.createElement('a'); link.href = url; link.download = safeName(project.title) + extension; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
$('script').addEventListener('input', () => { pause('Kịch bản đã cập nhật'); project.text = $('script').value; $('reader').textContent = project.text || 'Kịch bản của bạn sẽ xuất hiện ở đây.'; $('word-count').textContent = wordCount(project.text) + ' từ'; $('play').disabled = !project.text.trim(); $('download').disabled = $('backup').disabled = !project.text.length; seek(0); persist(); });
$('title').addEventListener('input', () => { project.title = $('title').value; persist(); });
for (const name of ['speed', 'fontSize', 'lineHeight']) $(name).addEventListener('input', () => { project[name] = Number($(name).value); render(); persist(); });
$('play').addEventListener('click', toggle);
$('restart').addEventListener('click', () => { pause('Sẵn sàng'); seek(0); });
$('mirror').addEventListener('click', () => { project.mirror = !project.mirror; render(); persist(); });
$('sample').addEventListener('click', () => replace({ ...defaults, title: 'Làm quen với bàn nhắc lời', text: DEFAULT_SCRIPT }, 'Đã mở mẫu'));
$('clear-script').addEventListener('click', () => replace({ ...defaults }, 'Sẵn sàng'));
$('backup').addEventListener('click', () => download(serialize(project), 'application/json;charset=utf-8', '.json'));
$('download').addEventListener('click', () => download(project.text, 'text/plain;charset=utf-8', '.txt'));
$('import').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async () => {
  const file = $('file').files[0]; $('file').value = ''; if (!file) return;
  const version = ++importVersion;
  const snapshot = JSON.stringify(project);
  try {
    if (file.size > 2_000_000) throw Error('Tệp tối đa 2 MB. Kịch bản tối đa 200.000 ký tự.');
    if (!/\.(txt|json)$/i.test(file.name)) throw Error('Hãy chọn tệp .txt hoặc .json. Kịch bản hiện tại vẫn được giữ.');
    const raw = (await file.text()).replace(/^\uFEFF/, '');
    if (version !== importVersion) return;
    const next = /\.json$/i.test(file.name) ? validateProject(JSON.parse(raw)) : validateProject({ ...project, title: file.name.replace(/\.[^.]+$/, '').slice(0,120), text: raw });
    if (next.text.length > MAX_TEXT) throw Error('Kịch bản tối đa 200.000 ký tự.');
    if (snapshot !== JSON.stringify(project)) throw Error('Kịch bản vừa thay đổi trong lúc đọc tệp. Hãy mở tệp lại.');
    if (replace(next, 'Đã mở tệp')) message('Đã nhập kịch bản.');
  } catch (error) { if (version === importVersion) message(error instanceof SyntaxError ? 'Tệp JSON không hợp lệ. Bản đang làm vẫn được giữ.' : error.message); }
});
function isPresenting() { return $('reader-panel').classList.contains('presenting'); }
function presenting(value) {
  if (value === isPresenting()) return;
  if (value) {
    returnFocus = document.activeElement;
    $('reader-panel').setAttribute('role', 'dialog');
    $('reader-panel').setAttribute('aria-modal', 'true');
    // Keep the fallback presentation as a keyboard-accessible modal too.
    for (let branch = $('reader-panel'); branch.parentElement; branch = branch.parentElement) {
      for (const sibling of branch.parentElement.children) {
        if (sibling !== branch && sibling.id !== 'message' && !['SCRIPT', 'STYLE', 'LINK'].includes(sibling.tagName) && !sibling.inert) { inertSiblings.push(sibling); sibling.inert = true; }
      }
    }
  } else {
    $('reader-panel').removeAttribute('role');
    $('reader-panel').removeAttribute('aria-modal');
    for (const sibling of inertSiblings.splice(0)) sibling.inert = false;
  }
  $('reader-panel').classList.toggle('presenting', value); $('fullscreen').setAttribute('aria-pressed', String(value)); $('fullscreen').textContent = value ? 'Thoát màn hình' : 'Toàn màn hình';
  requestAnimationFrame(() => {
    if (value !== isPresenting()) return;
    layout();
    if (value) $('viewport').focus({ preventScroll: true });
    else if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  });
}
async function togglePresentation() {
  const value = !isPresenting(), version = ++presentationVersion;
  presenting(value);
  if (!value) { if (document.fullscreenElement === $('reader-panel')) await document.exitFullscreen().catch(() => {}); return; }
  try {
    await $('reader-panel').requestFullscreen();
    if (!isPresenting() && document.fullscreenElement === $('reader-panel')) await document.exitFullscreen();
  } catch { if (version === presentationVersion && isPresenting()) message('Đã mở chế độ trình chiếu trong cửa sổ. Nhấn Escape hoặc Thoát màn hình để quay lại.'); }
}
$('fullscreen').addEventListener('click', togglePresentation);
document.addEventListener('keydown', event => {
  if (!isPresenting()) return;
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); void togglePresentation(); return; }
  if (event.key !== 'Tab') return;
  const items = [...$('reader-panel').querySelectorAll('button:enabled,input:enabled,a[href],[tabindex="0"]')].filter(item => item.getClientRects().length);
  const first = items[0], last = items.at(-1);
  if (event.shiftKey && (document.activeElement === first || !$('reader-panel').contains(document.activeElement))) { event.preventDefault(); last?.focus(); }
  else if (!event.shiftKey && (document.activeElement === last || !$('reader-panel').contains(document.activeElement))) { event.preventDefault(); first?.focus(); }
}, true);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) presenting(false); });
$('reader-panel').addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input,textarea,select,button,summary,a')) return;
  if (event.repeat && [' ', 'm', 'M', 'f', 'F'].includes(event.key)) { event.preventDefault(); return; }
  const action = { ' ': toggle, ArrowUp: () => seek($('viewport').scrollTop - project.fontSize * project.lineHeight), ArrowDown: () => seek($('viewport').scrollTop + project.fontSize * project.lineHeight), PageUp: () => seek($('viewport').scrollTop - $('viewport').clientHeight * 0.8), PageDown: () => seek($('viewport').scrollTop + $('viewport').clientHeight * 0.8), Home: () => { pause('Sẵn sàng'); seek(0); }, End: () => { pause('Đã đọc hết'); seek(maximum()); }, m: () => $('mirror').click(), M: () => $('mirror').click(), f: () => $('fullscreen').click(), F: () => $('fullscreen').click() }[event.key];
  if (action) { event.preventDefault(); action(); }
});
// Native scrolling rounds pixels; retain the fractional animation position between frames.
$('viewport').addEventListener('scroll', () => { progress(); if (!running) position = $('viewport').scrollTop; });
for (const name of ['wheel', 'touchstart', 'pointerdown']) $('viewport').addEventListener(name, () => { if (running) pause(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden && running) pause('Tạm dừng khi rời trang'); });
window.addEventListener('resize', layout);
window.addEventListener('storage', event => {
  if ((event.key === key || event.key === null) && event.storageArea === storage && event.newValue !== storageSnapshot) {
    storageLocked = true; unsavedChanges = true; pause('Bản lưu ở tab khác đã thay đổi');
    $('storage-note').textContent = 'Bản lưu đã thay đổi ở tab khác. Hãy Sao lưu JSON của phiên này trước khi tải lại trang để mở bản mới nhất.';
  }
});
window.addEventListener('beforeunload', event => { if (unsavedChanges) { event.preventDefault(); event.returnValue = ''; } });
render(); if (restored) $('read-state').textContent = 'Đã khôi phục bản lưu';
