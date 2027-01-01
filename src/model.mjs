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
export const integratedTools = {
  "huytking-utm-builder": "utm",
  "teleprompter-desk": "teleprompter",
  "broll-checklist": "broll",
  "interview-cue-cards": "interview",
  "continuity-notebook": "continuity-notebook",
  "story-beat-board": "story-beat-board",
  "take-logbook": "take-logbook",
  "location-call-sheet": "location-call-sheet",
  "video-loop-planner": "video-loop-planner",
  "headline-ab-desk": "headline-ab-desk",
  "landing-brief-builder": "landing-brief-builder",
  "launch-calendar": "launch-calendar",
  "audience-persona-cards": "audience-persona-cards",
  "faq-workshop": "faq-workshop",
  "positioning-matrix": "positioning-matrix",
  "email-subject-preview": "email-subject-preview",
  "testimonial-cards": "testimonial-cards",
  "content-repurpose-map": "content-repurpose-map",
  "json-schema-workshop": "json-schema-workshop",
  "yaml-json-bridge": "yaml-json-bridge",
  "sql-query-canvas": "sql-query-canvas",
  "cron-calendar-preview": "cron-calendar-preview",
  "semver-release-planner": "semver-release-planner",
  "api-request-notebook": "api-request-notebook",
  "http-status-cards": "http-status-cards",
  "css-easing-lab": "css-easing-lab",
  "css-grid-blueprint": "css-grid-blueprint",
  "openapi-reader": "openapi-reader",
  "meeting-decision-log": "meeting-decision-log",
  "sop-builder": "sop-builder",
  "changelog-composer": "changelog-composer",
  "weekly-report-desk": "weekly-report-desk",
  "bilingual-glossary": "bilingual-glossary",
  "reference-shelf": "reference-shelf",
  "document-review-checklist": "document-review-checklist",
  "booklet-imposition": "booklet-imposition",
  "outline-inspector": "outline-inspector",
  "evidence-matrix": "evidence-matrix",
  "jsonl-inspector": "jsonl-inspector",
  "json-redaction-desk": "json-redaction-desk",
  "log-timeline": "log-timeline",
  "sensor-gap-checker": "sensor-gap-checker",
  "geojson-inspector": "geojson-inspector",
  "fixture-data-garden": "fixture-data-garden",
  "timezone-meeting-grid": "timezone-meeting-grid",
  "date-format-inspector": "date-format-inspector",
  "unicode-inspector": "unicode-inspector",
  "dimensional-analysis-lab": "dimensional-analysis-lab",
  "fair-rota-planner": "fair-rota-planner",
  "skill-swap-board": "skill-swap-board",
  "volunteer-coverage": "volunteer-coverage",
  "club-equipment-booking": "club-equipment-booking",
  "event-seating-desk": "event-seating-desk",
  "weighted-choice-board": "weighted-choice-board",
  "retrospective-board": "retrospective-board",
  "room-usage-planner": "room-usage-planner",
  "reading-circle-cards": "reading-circle-cards",
  "community-info-kiosk": "community-info-kiosk",
  "paper-box-dieline": "paper-box-dieline",
  "wood-cut-list": "wood-cut-list",
  "cross-stitch-grid": "cross-stitch-grid",
  "origami-instruction-cards": "origami-instruction-cards",
  "balcony-garden-layout": "balcony-garden-layout",
  "seed-sowing-calendar": "seed-sowing-calendar",
  "bead-pattern-designer": "bead-pattern-designer",
  "paper-fold-calculator": "paper-fold-calculator",
  "fabric-cut-layout": "fabric-cut-layout",
  "display-shelf-planner": "display-shelf-planner",
  "reading-ruler": "reading-ruler",
  "readability-type-preview": "readability-type-preview",
  "alt-text-inventory": "alt-text-inventory",
  "keyboard-audit-log": "keyboard-audit-log",
  "caption-style-preview": "caption-style-preview",
  "reduced-motion-gallery": "reduced-motion-gallery",
  "color-vision-preview": "color-vision-preview",
  "accessible-table-builder": "accessible-table-builder",
  "plain-language-review": "plain-language-review",
  "landmark-outline": "landmark-outline",
  "spacing-scale-studio": "spacing-scale-studio",
  "fluid-type-designer": "fluid-type-designer",
  "css-shadow-workbench": "css-shadow-workbench",
  "radius-sketchbook": "radius-sketchbook",
  "css-pattern-loom": "css-pattern-loom",
  "icon-manifest-builder": "icon-manifest-builder",
  "responsive-frame-desk": "responsive-frame-desk",
  "svg-sprite-browser": "svg-sprite-browser",
  "design-token-mapper": "design-token-mapper",
  "print-grid-generator": "print-grid-generator",
  "sorting-steps-lab": "sorting-steps-lab",
  "state-machine-playground": "state-machine-playground",
  "logic-gate-sandbox": "logic-gate-sandbox",
  "cellular-automata-garden": "cellular-automata-garden",
  "probability-bag-lab": "probability-bag-lab",
  "geometry-transform-lab": "geometry-transform-lab",
  "fraction-strips": "fraction-strips",
  "graph-path-explorer": "graph-path-explorer",
  "stack-machine-lab": "stack-machine-lab",
  "balance-beam-simulator": "balance-beam-simulator"
};
export function releaseLocation(slug) {
  if (Object.hasOwn(integratedTools, slug)) return { repository: 'huytking-ideas-100', path: 'huytking-ideas-100/tools/' + integratedTools[slug] + '/' };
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
export function batchProgress(ideas, completed) { const done = new Set(completed.filter(isReleased).map(item => item.slug)); return { total: ideas.length, done: ideas.filter(item => done.has(item.slug)).length }; }
export function readView(search) { const params = new URLSearchParams(search); return { tab: params.get('view') === 'done' ? 'done' : 'pending', query: (params.get('q') || '').slice(0, 500), category: (params.get('category') || '').slice(0, 100), savedOnly: params.get('saved') === '1' }; }
export function viewQuery({ tab, query, category, savedOnly }) { const params = new URLSearchParams(); if (tab === 'done') params.set('view', tab); if (query) params.set('q', query); if (category) params.set('category', category); if (savedOnly) params.set('saved', '1'); return params.size ? '?' + params : ''; }
