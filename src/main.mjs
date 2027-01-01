import { pendingIdeas, selectItems, isReleased, publicLink, csv, loadSaved, batchProgress, readView, viewQuery } from './model.mjs';
const $ = id => document.getElementById(id);
const initialView = readView(location.search);
let ideas = [], completed = [], tab = initialView.tab, saved = [], loaded = false;
$('search').value = initialView.query; $('saved-only').checked = initialView.savedOnly;
let storage; try { storage = window.localStorage; saved = loadSaved(storage); } catch {}
function element(tag, text, className) { const item = document.createElement(tag); if (text != null) item.textContent = text; if (className) item.className = className; return item; }
function notify(message) { $('toast').textContent = message; $('toast').hidden = false; clearTimeout(notify.timer); notify.timer = setTimeout(() => { $('toast').hidden = true; }, 3500); }
function visible() { return selectItems(tab === 'pending' ? pendingIdeas(ideas, completed) : completed.filter(isReleased), { query: $('search').value, category: $('category').value, savedOnly: $('saved-only').checked, saved }); }
function anchor(text, url, kind) { const link = element('a', text, 'open-link'); link.href = publicLink(url, kind); link.target = '_blank'; link.rel = 'noreferrer'; return link; }
function render() {
  const pending = pendingIdeas(ideas, completed), done = completed.filter(isReleased), list = visible();
  $('pending-count').textContent = pending.length; $('done-count').textContent = done.length; $('pending-tab-count').textContent = pending.length; $('done-tab-count').textContent = done.length;
  const progress = batchProgress(ideas, completed);
  $('batch-progress').textContent = progress.done + ' / ' + progress.total + ' ý tưởng đã xong · ' + (progress.total - progress.done) + ' còn lại · ' + (done.length - progress.done) + ' công cụ từ đợt trước.';
  const shortcuts = document.querySelector('.launches nav');
  shortcuts.replaceChildren();
  for (const idea of ideas) {
    const release = done.find(item => item.slug === idea.slug);
    if (release) shortcuts.append(anchor(idea.title + ' ↗', release.website, 'site'));
  }
  if (loaded) { try { history.replaceState(null, '', location.pathname + viewQuery({ tab, query: $('search').value, category: $('category').value, savedOnly: $('saved-only').checked }) + location.hash); } catch {} }
  $('tab-pending').setAttribute('aria-pressed', String(tab === 'pending')); $('tab-done').setAttribute('aria-pressed', String(tab === 'done'));
  $('results').textContent = list.length + ' / ' + (tab === 'pending' ? pending.length : done.length) + ' mục · ' + (tab === 'pending' ? 'Hàng chờ' : 'Đã xong');
  $('view-note').textContent = tab === 'pending' ? 'Phạm vi cho bản đầu tiên · quy mô ước tính' : 'Repo public · CI thành công · website đã kiểm tra';
  $('grid').replaceChildren(); $('empty').hidden = list.length > 0; $('export').disabled = list.length === 0;
  for (const item of list) {
    const card = element('article', null, 'idea-card'); card.dataset.slug = item.slug;
    const header = element('div', null, 'card-header'); header.append(element('span', item.id || 'OPEN LAB', 'card-id'), element('span', item.category, 'category'));
    const title = element('h3', item.title), summary = element('p', item.summary, 'summary');
    const meta = element('div', null, 'meta');
    if (isReleased(item)) meta.append(element('span', 'Đã xuất bản', 'badge done'), element('span', 'Kiểm tra ' + new Date(item.verifiedAt).toLocaleDateString('vi-VN')));
    else meta.append(element('span', item.status === 'building' ? 'Đang xây' : 'Chưa bắt đầu', 'badge ' + (item.status === 'building' ? 'building' : '')), element('span', 'Quy mô ' + item.effort.toLowerCase()));
    const actions = element('div', null, 'actions');
    if (isReleased(item)) actions.append(anchor('Mở công cụ ↗', item.website, 'site'), anchor('Repo ↗', item.repo, 'repo'));
    else { const brief = element('button', 'Sao chép brief ↗', 'copy'); brief.type = 'button'; brief.addEventListener('click', async () => { const content = item.id + ' · ' + item.title + '\n' + item.category + '\n\nPhạm vi bản đầu: ' + item.summary + '\n\nQuy mô ước tính: ' + item.effort + '\nĐề xuất repo: ' + item.slug; try { await navigator.clipboard.writeText(content); notify('Đã sao chép brief.'); } catch { $('brief-title').textContent = item.title; $('brief-content').value = content; $('brief-dialog').showModal(); $('brief-content').focus(); $('brief-content').select(); } }); actions.append(brief); }
    const bookmark = element('button', saved.includes(item.slug) ? 'Đã lưu ★' : 'Lưu ☆', 'bookmark'); bookmark.type = 'button'; bookmark.setAttribute('aria-label', (saved.includes(item.slug) ? 'Bỏ lưu ' : 'Lưu ') + item.title); bookmark.setAttribute('aria-pressed', String(saved.includes(item.slug)));
    bookmark.addEventListener('click', () => { const index = list.indexOf(item); saved = saved.includes(item.slug) ? saved.filter(slug => slug !== item.slug) : [...saved, item.slug]; let persisted = false; try { storage.setItem('huytking-ideas-saved', JSON.stringify(saved)); persisted = true; } catch {} render(); const cards = [...$('grid').children]; (cards.find(card => card.dataset.slug === item.slug)?.querySelector('.bookmark') || cards[Math.min(index, cards.length - 1)]?.querySelector('.bookmark') || $('saved-only')).focus({ preventScroll: true }); notify(persisted ? 'Đã cập nhật mục lưu trên thiết bị.' : 'Đã cập nhật cho phiên này. Trình duyệt không cho lưu lâu dài.'); }); actions.append(bookmark);
    card.append(header, title, summary, meta, actions); $('grid').append(card);
  }
}
function fillCategories() { const previous = $('category').value; $('category').replaceChildren(new Option('Tất cả nhóm', '')); const items = tab === 'pending' ? pendingIdeas(ideas, completed) : completed.filter(isReleased); for (const name of [...new Set(items.map(item => item.category))].sort((a,b) => a.localeCompare(b,'vi'))) $('category').add(new Option(name, name)); if ([...$('category').options].some(o => o.value === previous)) $('category').value = previous; }
for (const name of ['pending', 'done']) $('tab-' + name).addEventListener('click', () => { tab = name; fillCategories(); render(); });
for (const id of ['search','category','saved-only']) $(id).addEventListener(id === 'search' ? 'input' : 'change', render);
$('clear').addEventListener('click', () => { $('search').value = ''; $('category').value = ''; $('saved-only').checked = false; render(); $('search').focus(); });
$('export').addEventListener('click', () => { const blob = new Blob([csv(visible())], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob), link = element('a'); link.href = url; link.download = 'huytking-' + tab + '.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
async function load() {
  $('error').hidden = true; $('empty').hidden = true; $('export').disabled = true; $('retry').disabled = true; $('results').textContent = 'Đang mở sổ ý tưởng…';
  try {
  const responses = await Promise.all([fetch('./data/ideas.json'), fetch('./data/completed.json')]);
  if (responses.some(response => !response.ok)) throw Error('Không đọc được dữ liệu.');
  [ideas, completed] = await Promise.all(responses.map(response => response.json()));
  if (!Array.isArray(ideas) || !Array.isArray(completed)) throw Error('Dữ liệu không đúng định dạng.');
  fillCategories(); if (!loaded && [...$('category').options].some(option => option.value === initialView.category)) $('category').value = initialView.category; loaded = true; render();
  } catch { $('error').hidden = false; $('results').textContent = 'Chưa thể tải danh sách'; $('export').disabled = true; }
  finally { $('retry').disabled = false; }
}
$('retry').addEventListener('click', load);
await load();
