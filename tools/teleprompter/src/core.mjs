export const MAX_TEXT = 200000;
export const DEFAULT_SCRIPT = 'Chào bạn. Đây là bàn nhắc lời của HUYTKING.\n\nDán kịch bản của bạn vào ô bên trái. Chọn tốc độ vừa với giọng đọc, rồi bắt đầu.\n\nNhấn phím cách để tạm dừng. Phím mũi tên lên và xuống giúp bạn tìm lại đoạn đang đọc.\n\nHít thở, nhìn vào ống kính và kể câu chuyện của bạn.';
export const defaults = { title: 'Kịch bản của tôi', text: '', speed: 45, fontSize: 48, lineHeight: 1.7, mirror: false };
export function validateProject(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Tệp phải chứa một kịch bản JSON.');
  if (input.format != null && (input.format !== 'huytking-teleprompter' || input.version !== 1)) throw Error('Không hỗ trợ định dạng hoặc phiên bản tệp này.');
  if (typeof input.text !== 'string' || input.text.length > MAX_TEXT) throw Error('Kịch bản cần là văn bản, tối đa 200.000 ký tự.');
  if (input.title != null && (typeof input.title !== 'string' || input.title.length > 120)) throw Error('Tên kịch bản tối đa 120 ký tự.');
  const result = { ...defaults, text: input.text.replace(/\r\n?/g, '\n'), title: input.title ?? defaults.title };
  for (const [key, min, max] of [['speed', 5, 200], ['fontSize', 24, 100], ['lineHeight', 1.2, 2.4]]) {
    if (input[key] != null) {
      if (typeof input[key] !== 'number' || !Number.isFinite(input[key]) || input[key] < min || input[key] > max) throw Error('Thiết lập ' + key + ' không hợp lệ.');
      result[key] = input[key];
    }
  }
  if (input.mirror != null && typeof input.mirror !== 'boolean') throw Error('Thiết lập đảo gương không hợp lệ.');
  result.mirror = input.mirror ?? false;
  return result;
}
export function serialize(project) { return JSON.stringify({ format: 'huytking-teleprompter', version: 1, ...validateProject(project) }, null, 2) + '\n'; }
export function wordCount(text) { return String(text).trim().split(/\s+/u).filter(Boolean).length; }
export function advance(position, pixelsPerSecond, deltaSeconds, maximum) {
  return Math.max(0, Math.min(Math.max(0, maximum), position + pixelsPerSecond * Math.max(0, Math.min(0.1, deltaSeconds))));
}
export function safeName(title) { return (title || 'kich-ban').replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').replace(/[ .]+$/g, '').slice(0, 80) || 'kich-ban'; }
