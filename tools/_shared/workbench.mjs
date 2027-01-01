import { escapeHTML as esc } from './helpers.mjs';

export function mount(spec) {
  if (!spec?.id || typeof (spec.run || spec.compute) !== 'function') throw Error('Invalid workbench spec');
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('./workbench.css', import.meta.url);
  document.head.append(css);
  document.documentElement.lang = 'vi';
  document.title = spec.title + ' · HUYTKING';
  const root = document.createElement('main');
  root.className = 'workbench';
  root.innerHTML = '<header><nav><a href="../../">← Bàn 100 công cụ</a></nav><h1>' + esc(spec.title) + '</h1><p>' + esc(spec.description) + '</p><p class="help">Dữ liệu được xử lý tại thiết bị. Lưu bản sao JSON để chuyển máy hoặc phục hồi.</p></header><div class="layout"><form id="tool-form" novalidate><div id="fields"></div><div class="toolbar"><button id="run" type="submit">Cập nhật kết quả</button><button id="reset" type="button">Khôi phục mẫu</button></div><div id="actions" class="toolbar"></div><details><summary>Bản sao dữ liệu</summary><div class="toolbar"><button id="backup" type="button">Tải bản sao JSON</button><label>Nhập bản sao JSON<input id="restore" type="file" accept="application/json,.json"></label></div></details><div id="history-host"></div></form><section aria-label="Kết quả"><div id="status" role="status" aria-live="polite"></div><p id="summary" class="summary"></p><div id="custom"></div><iframe id="preview" title="Xem trước kết quả" sandbox="allow-same-origin allow-modals" hidden></iframe><pre id="output" tabindex="0"></pre><div id="downloads" class="toolbar"></div><button id="print" type="button">In kết quả</button></section></div>';
  document.body.replaceChildren(root);
  const $ = selector => root.querySelector(selector);
  const form = $('form'), fields = spec.fields || [], key = 'huytking-tool-' + spec.id;
  const run = spec.run || spec.compute;
  let storageOK = true, locked = false, lastStored = null, timer, revision = 0, stateRevision = 0, importRevision = 0, dragState = null;
  const defaults = () => Object.fromEntries(fields.map(f => [f.key, structuredClone(f.value ?? f.default ?? (f.type === 'rows' ? [] : f.type === 'checkbox' ? false : ''))]));
  let values = defaults();

  function status(message, error = false) {
    $('#status').textContent = message;
    $('#status').dataset.error = String(error);
  }
  function scalar(f, value) {
    if (f.type === 'checkbox') {
      if (typeof value !== 'boolean') throw Error('Ô chọn ' + f.label + ' phải là boolean');
    } else if (!['string', 'number'].includes(typeof value) || typeof value === 'number' && !Number.isFinite(value)) {
      throw Error('Trường ' + f.label + ' không hợp lệ');
    }
    if (f.type === 'select' && !(f.options || []).some(option => String(typeof option === 'object' ? option.value : option) === String(value))) {
      throw Error('Lựa chọn ' + f.label + ' không hợp lệ');
    }
    return value;
  }
  function validState(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Bản sao phải là một đối tượng dữ liệu');
    const result = {};
    for (const field of fields) {
      if (!Object.hasOwn(value, field.key)) throw Error('Thiếu trường ' + field.label);
      if (field.type === 'rows') {
        if (!Array.isArray(value[field.key]) || value[field.key].length > 2000) throw Error('Bảng ' + field.label + ' không hợp lệ');
        result[field.key] = value[field.key].map(row => {
          if (!row || typeof row !== 'object' || Array.isArray(row)) throw Error('Dòng dữ liệu không hợp lệ');
          return Object.fromEntries(field.columns.map(column => {
            if (!Object.hasOwn(row, column.key)) throw Error('Thiếu cột ' + column.label);
            return [column.key, scalar(column, row[column.key])];
          }));
        });
      } else result[field.key] = scalar(field, value[field.key]);
    }
    return structuredClone(result);
  }
  function durable(source = values) {
    const safe = structuredClone(source), base = defaults();
    for (const field of fields) {
      if (field.persist === false) safe[field.key] = base[field.key];
      if (field.type === 'rows') for (const row of safe[field.key]) for (const column of field.columns) {
        if (column.persist === false) row[column.key] = structuredClone(column.value ?? column.default ?? (column.type === 'checkbox' ? false : ''));
      }
    }
    return spec.sanitize ? spec.sanitize(safe) : safe;
  }
  try {
    lastStored = localStorage.getItem(key);
    if (lastStored) values = validState(durable(validState(JSON.parse(lastStored))));
  } catch {
    storageOK = false;
    locked = true;
  }
  function invalidate() {
    stateRevision++;
    revision++;
    clearTimeout(timer);
  }
  function persist() {
    invalidate();
    try {
      if (locked || localStorage.getItem(key) !== lastStored) {
        locked = true;
        throw Error('Dữ liệu gốc đã thay đổi hoặc bị lỗi');
      }
      const serialized = JSON.stringify(durable());
      localStorage.setItem(key, serialized);
      lastStored = serialized;
      storageOK = true;
    } catch {
      storageOK = false;
    }
    if (!storageOK) status('Không lưu được hoặc dữ liệu gốc đã thay đổi. Hãy tải bản sao JSON trước khi đóng trang.', true);
  }
  window.addEventListener('storage', event => {
    if ((event.key === key || event.key === null) && event.newValue !== lastStored) {
      invalidate();
      locked = true;
      storageOK = false;
      status('Tab khác đã cập nhật dữ liệu. Tải bản sao JSON trước khi mở lại trang.', true);
    }
  });
  const optionHTML = options => (options || []).map(option => {
    const value = typeof option === 'object' ? option.value : option, label = typeof option === 'object' ? option.label : option;
    return '<option value="' + esc(value) + '">' + esc(label) + '</option>';
  }).join('');
  function input(field, value, id, label, onchange) {
    const element = document.createElement(field.type === 'textarea' ? 'textarea' : field.type === 'select' ? 'select' : 'input');
    if (element.tagName === 'INPUT') element.type = ['number', 'range', 'color', 'date', 'datetime-local', 'checkbox', 'file', 'time', 'email', 'url'].includes(field.type) ? field.type : 'text';
    element.id = id;
    element.setAttribute('aria-label', label);
    if (field.type === 'select') element.innerHTML = optionHTML(field.options);
    for (const attribute of ['min', 'max', 'step', 'accept', 'placeholder']) if (field[attribute] !== undefined) element.setAttribute(attribute, field[attribute]);
    if (field.type === 'checkbox') element.checked = !!value;
    else if (field.type !== 'file') element.value = value ?? '';
    element.addEventListener('input', () => {
      if (field.type !== 'file') onchange(field.type === 'checkbox' ? element.checked : element.value);
    });
    let fileRevision = 0;
    if (field.type === 'file') element.addEventListener('change', async () => {
      const started = stateRevision, read = ++fileRevision;
      try {
        const file = element.files[0];
        if (!file) return;
        if (file.size > 10e6) throw Error('Tệp vượt 10 MB');
        const text = await file.text();
        if (read !== fileRevision || started !== stateRevision || !element.isConnected) throw Error('Dữ liệu đã thay đổi trong lúc đọc tệp; hãy chọn lại tệp');
        onchange(text);
        await compute();
      } catch (error) {
        if (read === fileRevision) status(error.message, true);
      } finally {
        if (read === fileRevision) element.value = '';
      }
    });
    return element;
  }
  function changed() {
    persist();
    if (spec.live) timer = setTimeout(compute, 120);
  }
  function button(label, handler) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', handler);
    return element;
  }
  function moveRow(field, from, to) {
    const rows = values[field.key];
    if (from < 0 || to < 0 || from >= rows.length || to >= rows.length || from === to) return;
    rows.splice(to, 0, rows.splice(from, 1)[0]);
    renderFields();
    persist();
    compute();
    const focus = document.getElementById(field.key + '-row-' + to + '-drag');
    focus?.focus({ preventScroll: true });
  }
  function renderFields() {
    const host = $('#fields');
    host.replaceChildren();
    for (const field of fields) {
      const box = document.createElement(field.type === 'rows' ? 'fieldset' : 'div');
      box.className = 'field';
      if (field.type === 'rows') {
        const legend = document.createElement('legend');
        legend.textContent = field.label;
        box.append(legend);
        const hint = document.createElement('p');
        hint.className = 'help';
        hint.textContent = 'Kéo tay nắm ↕ sang hàng khác để đổi thứ tự, hoặc dùng nút ↑ / ↓.';
        box.append(hint);
        const wrap = document.createElement('div');
        wrap.className = 'rows-wrap';
        const table = document.createElement('table'), head = document.createElement('thead');
        head.innerHTML = '<tr>' + field.columns.map(column => '<th scope="col">' + esc(column.label) + '</th>').join('') + '<th scope="col">Sắp xếp</th></tr>';
        table.append(head);
        const body = document.createElement('tbody');
        (values[field.key] || []).forEach((row, index) => {
          const tr = document.createElement('tr');
          tr.dataset.rowField = field.key;
          tr.dataset.rowIndex = index;
          tr.addEventListener('dragover', event => {
            if (dragState?.field !== field.key || dragState.index === index) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
            tr.classList.add('drop-target');
          });
          tr.addEventListener('dragleave', () => tr.classList.remove('drop-target'));
          tr.addEventListener('drop', event => {
            event.preventDefault();
            tr.classList.remove('drop-target');
            const drag = dragState;
            dragState = null;
            if (!drag || drag.field !== field.key || drag.index === index) return;
            if (drag.revision !== stateRevision) { status('Dữ liệu đã thay đổi trong lúc kéo; hãy thử lại.', true); return; }
            moveRow(field, drag.index, index);
          });
          for (const column of field.columns) {
            const td = document.createElement('td');
            td.append(input(column, row[column.key], field.key + '-' + index + '-' + column.key, field.label + ' ' + column.label + ' ' + (index + 1), value => { row[column.key] = value; changed(); }));
            tr.append(td);
          }
          const td = document.createElement('td'), controls = document.createElement('div');
          controls.className = 'row-controls';
          const handle = button('↕', () => {});
          handle.id = field.key + '-row-' + index + '-drag';
          handle.className = 'drag-handle';
          handle.draggable = true;
          handle.setAttribute('aria-label', 'Kéo sắp xếp ' + field.label + ' ' + (index + 1));
          handle.addEventListener('dragstart', event => {
            dragState = { field: field.key, index, revision: stateRevision };
            if (event.dataTransfer) {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', field.label + ' ' + (index + 1));
            }
            tr.classList.add('dragging');
          });
          handle.addEventListener('dragend', () => {
            dragState = null;
            tr.classList.remove('dragging');
            root.querySelectorAll('.drop-target').forEach(element => element.classList.remove('drop-target'));
          });
          handle.addEventListener('keydown', event => {
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault();
              moveRow(field, index, index + (event.key === 'ArrowDown' ? 1 : -1));
            }
          });
          controls.append(handle);
          const up = button('↑', () => moveRow(field, index, index - 1));
          up.setAttribute('aria-label', '↑ ' + field.label + ' ' + (index + 1));
          up.disabled = index === 0;
          const down = button('↓', () => moveRow(field, index, index + 1));
          down.setAttribute('aria-label', '↓ ' + field.label + ' ' + (index + 1));
          down.disabled = index === values[field.key].length - 1;
          const remove = button('Xóa', () => { values[field.key].splice(index, 1); renderFields(); persist(); compute(); });
          remove.setAttribute('aria-label', 'Xóa ' + field.label + ' ' + (index + 1));
          controls.append(up, down, remove);
          td.append(controls);
          tr.append(td);
          body.append(tr);
        });
        table.append(body);
        wrap.append(table);
        box.append(wrap, button('Thêm ' + field.label, () => {
          if (values[field.key].length >= 2000) { status('Tối đa 2000 dòng', true); return; }
          values[field.key].push(Object.fromEntries(field.columns.map(column => [column.key, structuredClone(column.value ?? column.default ?? (column.type === 'checkbox' ? false : column.type === 'select' ? (typeof column.options?.[0] === 'object' ? column.options[0].value : column.options?.[0] ?? '') : ''))])));
          renderFields();
          persist();
          compute();
        }));
      } else {
        const label = document.createElement('label');
        label.htmlFor = 'field-' + field.key;
        label.textContent = field.label;
        box.append(label, input(field, values[field.key], 'field-' + field.key, field.label, value => { values[field.key] = value; changed(); }));
      }
      if (field.help) {
        const hint = document.createElement('p');
        hint.className = 'help';
        hint.textContent = field.help;
        box.append(hint);
      }
      host.append(box);
    }
  }
  function download(name, type, content) {
    const url = URL.createObjectURL(new Blob([content], { type: type || 'text/plain;charset=utf-8' })), anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = String(name).replace(/[\\/]/g, '_');
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  async function compute() {
    clearTimeout(timer);
    const token = ++revision, snapshot = structuredClone(values);
    try {
      const result = await run(snapshot);
      if (token !== revision) return;
      $('#summary').textContent = result.summary || '';
      $('#output').textContent = result.text ?? '';
      const preview = result.html || result.svg;
      $('#preview').hidden = !preview;
      if (preview) $('#preview').srcdoc = '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:16px/1.6 system-ui;padding:16px;overflow-wrap:anywhere}svg,img{max-width:100%;height:auto}table{border-collapse:collapse}th,td{border:1px solid #aaa;padding:6px}*{box-sizing:border-box}</style></head><body>' + preview + '</body></html>';
      $('#downloads').replaceChildren(...(result.files || []).map(file => button('Tải ' + file.name, () => download(file.name, file.type, file.content))));
      status(storageOK ? 'Đã cập nhật kết quả. Dữ liệu được giữ trên thiết bị.' : 'Không lưu được trên thiết bị. Hãy tải bản sao JSON.', !storageOK);
      root.dispatchEvent(new CustomEvent('workbench:result', { detail: { result, values: snapshot } }));
    } catch (error) {
      if (token !== revision) return;
      $('#summary').textContent = '';
      $('#output').textContent = '';
      $('#preview').hidden = true;
      $('#downloads').replaceChildren();
      status(error.message || String(error), true);
    }
  }
  function setValues(patch) {
    values = validState({ ...values, ...structuredClone(patch) });
    renderFields();
    persist();
    compute();
  }
  form.addEventListener('submit', event => { event.preventDefault(); persist(); compute(); });
  $('#reset').addEventListener('click', () => { values = defaults(); renderFields(); persist(); compute(); });
  $('#backup').addEventListener('click', () => download(spec.id + '-backup.json', 'application/json', JSON.stringify({ tool: spec.id, version: 1, values: durable() }, null, 2)));
  $('#restore').addEventListener('change', async event => {
    const started = stateRevision, imported = ++importRevision;
    try {
      const file = event.target.files[0];
      if (!file) return;
      if (file.size > 10e6) throw Error('Tệp vượt 10 MB');
      const data = JSON.parse(await file.text());
      if (data.tool !== spec.id || data.version !== 1) throw Error('Bản sao không đúng công cụ hoặc phiên bản');
      const next = validState(data.values);
      await run(structuredClone(next));
      if (started !== stateRevision || imported !== importRevision) throw Error('Dữ liệu đã thay đổi trong lúc nhập; hãy mở lại tệp');
      values = next;
      renderFields();
      persist();
      await compute();
    } catch (error) {
      if (imported === importRevision) status('Không nhập được: ' + error.message, true);
    } finally {
      if (imported === importRevision) event.target.value = '';
    }
  });

  if (spec.history || spec.id === 'meeting-decision-log') {
    const historyKey = key + '-history';
    let entries = [], historyStored = null, historyLocked = false;
    try {
      historyStored = localStorage.getItem(historyKey);
      if (historyStored) {
        const parsed = JSON.parse(historyStored);
        if (!Array.isArray(parsed) || parsed.length > 20) throw Error('Lịch sử không hợp lệ');
        entries = parsed.map(entry => {
          if (typeof entry.name !== 'string' || !Number.isFinite(Date.parse(entry.at))) throw Error('Phiên bản không hợp lệ');
          return { name: entry.name.slice(0, 100), at: entry.at, values: validState(durable(validState(entry.values))) };
        });
      }
    } catch { historyLocked = true; }
    const host = $('#history-host');
    host.innerHTML = '<details id="history"><summary>Lịch sử phiên bản</summary><label for="version-name">Tên phiên bản</label><input id="version-name" maxlength="100" placeholder="Ví dụ: Sau cuộc họp ngày 4/1"><div class="toolbar"><button type="button" id="save-version">Lưu phiên bản</button></div><p class="help">Giữ tối đa 20 phiên bản gần nhất trên thiết bị. Bản sao JSON chứa dữ liệu hiện tại.</p><ol id="version-list"></ol></details>';
    function renderHistory() {
      $('#version-list').replaceChildren(...entries.map((entry, index) => {
        const li = document.createElement('li'), title = document.createElement('p');
        title.textContent = (entry.name || 'Không đặt tên') + ' · ' + new Date(entry.at).toLocaleString('vi');
        const restore = button('Khôi phục phiên bản ' + (index + 1), async () => {
          const started = stateRevision;
          try {
            const next = validState(structuredClone(entry.values));
            await run(structuredClone(next));
            if (started !== stateRevision) throw Error('Dữ liệu đã thay đổi trong lúc mở phiên bản');
            values = next;
            renderFields();
            persist();
            await compute();
            status(storageOK ? 'Đã khôi phục phiên bản ' + (index + 1) + '.' : 'Đã mở phiên bản tạm; hãy tải bản sao JSON vì không lưu được trên thiết bị.', !storageOK);
          } catch (error) { status(error.message, true); }
        });
        li.append(title, restore);
        return li;
      }));
    }
    $('#save-version').addEventListener('click', async () => {
      const started = stateRevision, snapshot = structuredClone(values), name = $('#version-name').value.trim();
      try {
        await run(structuredClone(snapshot));
        if (started !== stateRevision) throw Error('Dữ liệu đã thay đổi trong lúc lưu phiên bản');
        if (locked || historyLocked || localStorage.getItem(historyKey) !== historyStored) { historyLocked = true; throw Error('Lịch sử gốc đã thay đổi hoặc bị lỗi; hãy tải bản sao JSON'); }
        const next = [{ name, at: new Date().toISOString(), values: durable(snapshot) }, ...entries].slice(0, 20);
        const serialized = JSON.stringify(next);
        localStorage.setItem(historyKey, serialized);
        historyStored = serialized;
        entries = next;
        $('#version-name').value = '';
        renderHistory();
        status('Đã lưu phiên bản. Lịch sử giữ trên thiết bị này.');
      } catch (error) { status('Không lưu phiên bản: ' + error.message, true); }
    });
    renderHistory();
  }

  $('#print').addEventListener('click', () => {
    const preview = $('#preview');
    if (!preview.hidden) {
      try { preview.contentWindow.focus(); preview.contentWindow.print(); } catch { window.print(); }
    } else window.print();
  });
  for (const action of spec.actions || []) $('#actions').append(button(action.label, async () => {
    const started = stateRevision;
    try {
      const patch = await action.run(structuredClone(values));
      if (started !== stateRevision) throw Error('Dữ liệu đã thay đổi trong lúc chạy thao tác; hãy thử lại');
      if (patch) setValues(patch);
    } catch (error) { status(error.message, true); }
  }));
  renderFields();
  spec.enhance?.({ root, form, getValues: () => structuredClone(values), setValues, compute, status });
  compute();
  return { root, getValues: () => structuredClone(values), setValues, compute, status };
}
