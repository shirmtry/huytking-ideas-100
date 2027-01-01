export const MAX_LINKS = 500;
export const MAX_BATCH = 100;
export const PARAMS = ['source', 'medium', 'campaign', 'term', 'content'];
const MAX_URL_LENGTH = 16000;

export function parseWebUrl(value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Nhập URL đích, ví dụ https://example.com/san-pham.');
  const input = value.trim();
  if (input.length > MAX_URL_LENGTH) throw new Error('URL quá dài. Giới hạn là 16.000 ký tự.');
  if (!/^https?:\/\//i.test(input)) throw new Error('URL phải bắt đầu bằng https:// hoặc http://.');
  if (/[\u0000-\u0020\u007f]/u.test(input)) throw new Error('URL có khoảng trắng hoặc ký tự điều khiển. Hãy mã hóa khoảng trắng thành %20.');
  let parsed;
  try { parsed = new URL(input); } catch { throw new Error('URL chưa hợp lệ. Kiểm tra tên miền và cổng kết nối.'); }
  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) throw new Error('Chỉ hỗ trợ URL HTTP hoặc HTTPS có tên miền.');
  if (parsed.username || parsed.password) throw new Error('URL chứa tên đăng nhập hoặc mật khẩu. Xóa chúng trước khi tạo link.');
  return parsed;
}

export function normalizeParams(values) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error('Thông số chiến dịch chưa hợp lệ.');
  return Object.fromEntries(PARAMS.map((key) => {
    const value = values[key] ?? '';
    if (typeof value !== 'string') throw new Error('Thông số ' + key + ' phải là văn bản.');
    const cleaned = value.trim();
    if (cleaned.length > 240) throw new Error('Thông số ' + key + ' vượt quá 240 ký tự.');
    if (/[\u0000-\u001f\u007f]/u.test(cleaned)) throw new Error('Thông số ' + key + ' có ký tự điều khiển không hợp lệ.');
    if (['source', 'medium', 'campaign'].includes(key) && !cleaned) throw new Error('Điền utm_' + key + ' để tạo link.');
    return [key, cleaned];
  }));
}

export function buildUrl(base, values) {
  const parsed = parseWebUrl(base);
  const params = normalizeParams(values);
  for (const key of PARAMS) {
    const name = 'utm_' + key;
    if (params[key]) parsed.searchParams.set(name, params[key]);
    else parsed.searchParams.delete(name);
  }
  if (parsed.href.length > MAX_URL_LENGTH) throw new Error('URL sau khi thêm UTM vượt quá 16.000 ký tự. Rút ngắn URL hoặc thông số.');
  return parsed.href;
}

export function buildBatch(input, values) {
  if (typeof input !== 'string') throw new Error('Danh sách URL phải là văn bản.');
  const lines = input.split(/\r?\n/u).map((url, index) => ({ url: url.trim(), line: index + 1 })).filter(({ url }) => url);
  if (!lines.length) throw new Error('Nhập ít nhất một URL đích. Mỗi URL nằm trên một dòng.');
  if (lines.length > MAX_BATCH) throw new Error('Mỗi lần tạo tối đa ' + MAX_BATCH + ' URL. Hãy chia danh sách thành nhiều lần.');
  const params = normalizeParams(values);
  return lines.map(({ url, line }) => {
    try { return { base: url, url: buildUrl(url, params), params }; }
    catch (error) { throw new Error('Dòng ' + line + ': ' + error.message); }
  });
}

export function readCampaign(url) {
  const parsed = parseWebUrl(url);
  return Object.fromEntries(PARAMS.map((key) => [key, parsed.searchParams.get('utm_' + key) ?? '']));
}

export function validateRecords(records) {
  if (!Array.isArray(records)) throw new Error('Danh sách link phải là một mảng.');
  if (records.length > MAX_LINKS) throw new Error('Thư viện chứa tối đa ' + MAX_LINKS + ' link.');
  const ids = new Set();
  const urls = new Set();
  return records.map((item, index) => {
    try {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Mục lưu không đúng cấu trúc.');
      if (typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/u.test(item.id) || ids.has(item.id)) throw new Error('Mã link bị trùng hoặc chưa hợp lệ.');
      if (typeof item.name !== 'string' || !item.name.trim() || item.name.length > 240 || /[\u0000-\u001f\u007f]/u.test(item.name)) throw new Error('Tên link phải có từ 1 đến 240 ký tự và không chứa ký tự điều khiển.');
      const parsed = parseWebUrl(item.url);
      normalizeParams(readCampaign(parsed.href));
      if (urls.has(parsed.href)) throw new Error('URL bị trùng trong tệp.');
      if (typeof item.createdAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(item.createdAt) || Number.isNaN(Date.parse(item.createdAt)) || new Date(item.createdAt).toISOString() !== item.createdAt) throw new Error('Thời gian lưu chưa hợp lệ. Dùng định dạng ISO từ bản sao JSON của công cụ.');
      ids.add(item.id);
      urls.add(parsed.href);
      return { id: item.id, name: item.name.trim(), url: parsed.href, createdAt: new Date(item.createdAt).toISOString() };
    } catch (error) { throw new Error('Mục ' + (index + 1) + ': ' + error.message); }
  });
}

export function importLibrary(text, existing = []) {
  if (typeof text !== 'string' || text.length > 10_000_000) throw new Error('Tệp quá lớn hoặc không phải văn bản. Giới hạn 10 MB.');
  let payload;
  try { payload = JSON.parse(text.replace(/^\ufeff/u, '')); } catch { throw new Error('Tệp không phải JSON hợp lệ. Chọn tệp sao lưu từ công cụ này.'); }
  if (!payload || payload.version !== 1) throw new Error('Phiên bản tệp chưa được hỗ trợ. Cần tệp sao lưu version 1.');
  const incoming = validateRecords(payload.links);
  const current = validateRecords(existing);
  const urls = new Set(current.map((link) => link.url));
  const ids = new Set(current.map((link) => link.id));
  let skipped = 0;
  for (const record of incoming) {
    if (urls.has(record.url)) { skipped++; continue; }
    let id = record.id;
    let suffix = 1;
    while (ids.has(id)) id = 'import_' + suffix++ + '_' + record.id.slice(0, 50);
    current.push({ ...record, id });
    urls.add(record.url);
    ids.add(id);
  }
  if (current.length > MAX_LINKS) throw new Error('Sau khi nhập vượt quá ' + MAX_LINKS + ' link. Xóa bớt hoặc nhập tệp nhỏ hơn.');
  return { links: current, added: incoming.length - skipped, skipped };
}

export function exportLibrary(records) {
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), links: validateRecords(records) }, null, 2);
}

function csvCell(value) {
  let text = String(value ?? '');
  if (/^[\s]*[=+@-]/u.test(text) || /^[\t\r\n]/u.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function toCsv(records) {
  const rows = [['name', 'url', ...PARAMS.map((key) => 'utm_' + key), 'created_at']];
  for (const record of records) {
    const params = readCampaign(record.url);
    rows.push([record.name ?? '', record.url, ...PARAMS.map((key) => params[key]), record.createdAt ?? '']);
  }
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
