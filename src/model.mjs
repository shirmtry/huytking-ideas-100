export function fold(value) { return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
export function publicLink(value, kind) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.search || url.hash) return null;
    const pattern = kind === 'repo' ? /^\/shirmtry\/[a-zA-Z0-9_-]+\/?$/ : /^\/(?:[a-zA-Z0-9_-]+\/)+$/;
    return url.hostname === (kind === 'repo' ? 'github.com' : 'shirmtry.github.io') && pattern.test(url.pathname) ? url.href : null;
  } catch { return null; }
}
export function releaseLocation(slug) {
  if (slug === 'huytking-utm-builder') return { repository: 'huytking-ideas-100', path: 'huytking-ideas-100/tools/utm/' };
  return { repository: slug, path: slug + '/' };
}
export function isReleased(item) {
  if (!item || !/^[a-z0-9-]+$/.test(item.slug || '') || !/^[a-f0-9]{40}$/i.test(item.commit || '') || !Number.isFinite(Date.parse(item.verifiedAt || ''))) return false;
  const location = releaseLocation(item.slug);
  return item.httpStatus === 200 && item.ciConclusion === 'success' && item.deploymentConclusion === 'success' && item.deploymentCommit === item.commit && publicLink(item.repo, 'repo') === 'https://github.com/shirmtry/' + location.repository && publicLink(item.website, 'site') === 'https://shirmtry.github.io/' + location.path;
}
export function pendingIdeas(ideas, completed) { const done = new Set(completed.filter(isReleased).map(item => item.slug)); return ideas.filter(item => !done.has(item.slug)); }
export function selectItems(items, { query = '', category = '', savedOnly = false, saved = [] } = {}) {
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  const bookmarks = new Set(saved);
  return items.filter(item => (!category || item.category === category) && (!savedOnly || bookmarks.has(item.slug)) && terms.every(term => fold([item.title, item.id, item.category, item.summary, item.slug].join(' ')).includes(term)));
}
export function csv(items) {
  const cell = value => { let text = String(value ?? ''); if (/^[\s]*[=+@-]/u.test(text)) text = "'" + text; return '"' + text.replaceAll('"', '""') + '"'; };
  return '\uFEFF' + [['ID', 'Ý tưởng', 'Nhóm', 'Quy mô', 'Phạm vi bản đầu', 'Trạng thái', 'Repo', 'Website'], ...items.map(i => [i.id, i.title, i.category, i.effort, i.summary, isReleased(i) ? 'done' : i.status, i.repo, i.website])].map(row => row.map(cell).join(',')).join('\r\n');
}
export function loadSaved(storage) { try { const value = JSON.parse(storage.getItem('huytking-ideas-saved') || '[]'); return Array.isArray(value) ? [...new Set(value.filter(item => typeof item === 'string' && item.length < 100))] : []; } catch { return []; } }
