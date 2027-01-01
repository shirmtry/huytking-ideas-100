import { GROUPS, MAX_QUESTIONS, MAX_FILE_BYTES, demoProject, emptyProject, parseProject, validateProject, saveQuestion, moveQuestion } from './core.mjs';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'huytking.interview-cue-cards.v1';
let project = demoProject();
let editingId = null;
let focusAfterDialog = null;
let pendingAction = null;
let storageWarning = '';
let unsavedChanges = false;
let storageSnapshot = null;
let storageLocked = false;
let revision = 0;
let importGeneration = 0;
try {
  storageSnapshot = localStorage.getItem(STORAGE_KEY);
  if (storageSnapshot !== null) project = parseProject(storageSnapshot);
} catch {
  storageLocked = true;
  storageWarning = 'Không đọc được bản nháp. Bản cũ chưa bị ghi đè và được giữ nguyên trong phiên này. Bạn vẫn soạn được; hãy Sao lưu JSON để giữ bản đang mở.';
}

function node(tag, className = '', content) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (content !== undefined) result.textContent = content;
  return result;
}
function notify(message, error = false) {
  $('notice').textContent = message + (storageWarning && message !== storageWarning ? ' ' + storageWarning : '');
  $('notice').classList.toggle('error', error || Boolean(storageWarning));
  $('notice').hidden = false;
}
function saveFailure(message) {
  unsavedChanges = true;
  storageWarning = message;
  $('save-status').textContent = 'Chưa lưu · hãy sao lưu JSON';
  document.body.classList.add('unsaved');
  notify(storageWarning, true);
}
function persist() {
  revision++;
  if (storageLocked) { saveFailure(storageWarning); return; }
  try {
    if (localStorage.getItem(STORAGE_KEY) !== storageSnapshot) {
      storageLocked = true;
      saveFailure('Bản nháp đã thay đổi ở tab khác. Dữ liệu đó được giữ nguyên; bản đang mở chỉ còn trong phiên này. Hãy Sao lưu JSON trước khi đóng trang.');
      return;
    }
    const serialized = JSON.stringify(project);
    localStorage.setItem(STORAGE_KEY, serialized);
    storageSnapshot = serialized;
    const recovered = Boolean(storageWarning);
    storageWarning = '';
    unsavedChanges = false;
    $('save-status').textContent = 'Đã lưu trên máy';
    document.body.classList.remove('unsaved');
    if (recovered) notify('Bản nháp đã được lưu trên máy.');
  } catch {
    saveFailure('Trình duyệt không lưu được bản nháp. Hãy Sao lưu JSON trước khi đóng trang.');
  }
}
function action(label, content, callback, disabled = false) {
  const button = node('button', 'card-action', content);
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.title = label;
  button.disabled = disabled;
  button.addEventListener('click', callback);
  return button;
}
function focusCard(id, key = 'edit') {
  const card = [...document.querySelectorAll('.question-card')].find(item => item.dataset.questionId === id);
  const target = card?.querySelector('[data-action="' + key + '"]:not(:disabled)') || card?.querySelector('button:not(:disabled)');
  target?.focus();
}
function render(focusId = null, focusKey = 'edit') {
  for (const field of ['title', 'guest', 'objective']) {
    $('project-' + field).value = project[field];
    $('project-' + field).setCustomValidity('');
  }
  $('question-total').textContent = project.questions.length + ' câu hỏi · 3 vòng trò chuyện';
  $('add-question').disabled = project.questions.length >= MAX_QUESTIONS;
  const board = $('question-board');
  board.replaceChildren();
  for (const group of GROUPS) {
    const section = node('section', 'group');
    section.dataset.group = group.id;
    section.setAttribute('aria-labelledby', 'group-' + group.id);
    const heading = node('div', 'group-heading');
    const title = node('h2', '', group.title);
    title.id = 'group-' + group.id;
    const questions = project.questions.filter(question => question.group === group.id);
    title.append(node('span', '', questions.length));
    heading.append(node('span', 'group-kicker', 'VÒNG ' + group.number), title, node('p', '', group.hint));
    const cards = node('div', 'cards');
    questions.forEach((question, index) => {
      const card = node('article', 'question-card');
      card.dataset.questionId = question.id;
      const label = 'câu ' + (index + 1) + ' · ' + group.title;
      card.setAttribute('aria-label', label);
      card.append(node('span', 'card-number', group.number + ' / ' + String(index + 1).padStart(2, '0')), node('h3', '', question.prompt));
      const followUp = node('div', 'follow-up');
      followUp.append(node('span', '', 'CÂU HỎI TIẾP NỐI / GHI CHÚ'), node('p', question.followUp ? '' : 'empty-note', question.followUp || 'Chừa một khoảng cho điều bạn sẽ nghe được.'));
      card.append(followUp);
      const controls = node('div', 'card-actions');
      for (const [direction, symbol, name] of [[-1, '↑', 'Chuyển lên '], [1, '↓', 'Chuyển xuống ']]) {
        const button = action(name + label, symbol, () => {
          project = moveQuestion(project, question.id, direction);
          persist();
          render(question.id, String(direction));
          notify('Đã đổi thứ tự trong vòng ' + group.title + '.');
        }, direction === -1 ? index === 0 : index === questions.length - 1);
        button.dataset.action = direction;
        controls.append(button);
      }
      const edit = action('Sửa ' + label, 'Sửa', () => openQuestion(group.id, question));
      edit.dataset.action = 'edit';
      const remove = action('Xóa ' + label, 'Xóa', () => confirmAction('Xóa thẻ câu hỏi?', 'Thẻ này sẽ được xóa khỏi dự án đang mở.', 'Xóa thẻ', () => {
        project = { ...project, questions: project.questions.filter(item => item.id !== question.id) };
        persist();
        render();
        notify('Đã xóa thẻ câu hỏi.');
        $('add-question').focus();
      }));
      remove.classList.add('delete');
      controls.append(edit, remove);
      card.append(controls);
      cards.append(card);
    });
    if (!questions.length) cards.append(node('p', 'empty-group', 'Chưa có câu hỏi. Bắt đầu bằng một điều bạn muốn hiểu rõ hơn.'));
    const add = node('button', 'add-group', '＋ Thêm vào ' + group.title);
    add.type = 'button';
    add.disabled = project.questions.length >= MAX_QUESTIONS;
    add.addEventListener('click', () => openQuestion(group.id));
    section.append(heading, cards, add);
    board.append(section);
  }
  if (focusId) focusCard(focusId, focusKey);
}
function confirmAction(title, message, label, callback) {
  if ($('confirm-dialog').open || $('question-dialog').open) {
    notify('Hãy đóng hộp đang mở rồi thực hiện lại thao tác này.', true);
    return;
  }
  $('confirm-heading').textContent = title;
  $('confirm-message').textContent = message;
  $('confirm-action').textContent = label;
  pendingAction = callback;
  $('confirm-dialog').returnValue = 'cancel';
  $('confirm-dialog').showModal();
  $('confirm-dialog').querySelector('[value="cancel"]').focus();
}
$('confirm-dialog').querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  const callback = pendingAction;
  pendingAction = null;
  const confirmed = event.submitter?.value === 'confirm';
  $('confirm-dialog').close(confirmed ? 'confirm' : 'cancel');
  if (confirmed) callback?.();
});
$('confirm-dialog').addEventListener('cancel', () => { pendingAction = null; });
function openQuestion(group = 'opening', question = null) {
  editingId = question?.id ?? null;
  focusAfterDialog = editingId;
  $('dialog-heading').textContent = question ? 'Sửa câu hỏi' : 'Thêm câu hỏi';
  $('question-group').value = question?.group ?? group;
  $('question-prompt').value = question?.prompt ?? '';
  $('question-follow-up').value = question?.followUp ?? '';
  $('form-error').hidden = true;
  $('question-dialog').showModal();
  $('question-prompt').focus();
}
$('add-question').addEventListener('click', () => openQuestion());
for (const id of ['close-question', 'cancel-question']) $(id).addEventListener('click', () => $('question-dialog').close());
$('question-dialog').addEventListener('close', () => { if (focusAfterDialog) focusCard(focusAfterDialog); });
$('question-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const id = editingId ?? crypto.randomUUID();
    project = saveQuestion(project, { id, group: $('question-group').value, prompt: $('question-prompt').value, followUp: $('question-follow-up').value }, editingId);
    persist();
    render();
    focusAfterDialog = id;
    $('question-dialog').close();
    notify(editingId ? 'Đã cập nhật câu hỏi.' : 'Đã thêm thẻ câu hỏi.');
  } catch (error) {
    $('form-error').textContent = error.message;
    $('form-error').hidden = false;
  }
});
for (const field of ['title', 'guest', 'objective']) {
  const input = $('project-' + field);
  input.addEventListener('input', () => {
    try {
      project = validateProject({ ...project, [field]: input.value });
      input.setCustomValidity('');
      persist();
    } catch (error) {
      input.setCustomValidity(error.message);
      $('save-status').textContent = 'Nội dung chưa hợp lệ · đang giữ bản trước';
    }
  });
  input.addEventListener('change', () => {
    if (!input.validity.valid) {
      const message = input.validationMessage;
      input.value = project[field];
      input.setCustomValidity('');
      notify(message + ' Đang giữ nội dung hợp lệ gần nhất.', true);
      $('save-status').textContent = unsavedChanges ? 'Chưa lưu · hãy sao lưu JSON' : 'Đang giữ nội dung đã lưu';
    }
  });
}
$('new-project').addEventListener('click', () => confirmAction('Tạo bộ câu hỏi mới?', 'Dự án trống sẽ thay bản nháp đang mở. Hãy hủy và Sao lưu JSON nếu cần giữ bộ câu hỏi hiện tại.', 'Tạo dự án mới', () => {
  project = emptyProject();
  persist();
  render();
  notify('Đã tạo dự án mới. Đặt tên và thêm câu hỏi của bạn.');
  $('project-title').focus();
  $('project-title').select();
}));
$('export-project').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json;charset=utf-8' }));
  const link = node('a');
  link.href = url;
  link.download = 'the-phong-van.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify('Đã tải bản sao lưu JSON. Giữ tệp này để mở lại hoặc chuyển máy.');
});
$('import-project').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  event.target.value = '';
  const generation = ++importGeneration;
  const importedAtRevision = revision;
  if (!file) return;
  try {
    if (file.size > MAX_FILE_BYTES) throw new Error('Tệp phải nhỏ hơn hoặc bằng 2 MiB.');
    const imported = parseProject(await file.text());
    if (generation !== importGeneration) return;
    if (revision !== importedAtRevision) {
      notify('Dự án đã thay đổi trong lúc đọc tệp. Hãy chọn lại tệp nếu vẫn muốn mở bản sao lưu.', true);
      return;
    }
    confirmAction('Mở bộ câu hỏi?', 'Dự án “' + imported.title + '” có ' + imported.questions.length + ' câu hỏi sẽ thay bản nháp hiện tại. Hãy hủy và sao lưu trước nếu cần.', 'Mở bộ câu hỏi', () => {
      if (revision !== importedAtRevision) { notify('Dự án đã thay đổi. Hãy chọn lại bản sao lưu.', true); return; }
      project = imported;
      persist();
      render();
      notify('Đã mở bộ câu hỏi từ bản sao lưu JSON.');
    });
  } catch (error) { if (generation === importGeneration) notify('Không mở được: ' + error.message, true); }
});
function renderPrint() {
  const area = $('print-area');
  area.replaceChildren(node('p', 'print-brand', 'HUYTKING / THẺ PHỎNG VẤN'), node('h1', '', project.title));
  if (project.guest) area.append(node('p', 'print-meta', 'Người được phỏng vấn: ' + project.guest));
  if (project.objective) area.append(node('p', 'print-meta', 'Mục tiêu: ' + project.objective));
  for (const group of GROUPS) {
    const questions = project.questions.filter(question => question.group === group.id);
    area.append(node('h2', '', group.number + ' / ' + group.title));
    if (!questions.length) area.append(node('p', 'print-empty', 'Chưa có câu hỏi trong vòng này.'));
    questions.forEach((question, index) => {
      const card = node('article', 'print-card');
      card.append(node('h3', '', (index + 1) + '. ' + question.prompt), node('p', 'print-label', 'CÂU HỎI TIẾP NỐI / GHI CHÚ'));
      if (question.followUp) card.append(node('p', '', question.followUp));
      for (let i = 0; i < 3; i++) card.append(node('div', 'writing-line'));
      area.append(card);
    });
  }
}
window.addEventListener('beforeprint', renderPrint);
$('print-cards').addEventListener('click', () => { renderPrint(); window.print(); });
window.addEventListener('beforeunload', event => {
  if (unsavedChanges) { event.preventDefault(); event.returnValue = ''; }
});
render();
$('save-status').textContent = storageWarning ? 'Bản nháp cần kiểm tra' : 'Tự lưu trong trình duyệt này';
if (storageWarning) notify(storageWarning, true);
