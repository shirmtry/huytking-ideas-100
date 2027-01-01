export const FORMAT = 'huytking-interview';
export const VERSION = 1;
export const MAX_QUESTIONS = 200;
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const GROUPS = [
  { id: 'opening', title: 'Mở đầu', hint: 'Mời người đối diện bước vào câu chuyện.', number: '01' },
  { id: 'deep', title: 'Đào sâu', hint: 'Đi theo chi tiết, trải nghiệm và lựa chọn.', number: '02' },
  { id: 'closing', title: 'Khép lại', hint: 'Để lại một điều đáng nhớ trước khi kết thúc.', number: '03' }
];
function text(value, label, max, required = false) {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) throw new Error(`${label}: ${required ? 'cần có nội dung; ' : ''}tối đa ${max} ký tự.`);
  return value.trim();
}
export function validateQuestion(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Thẻ câu hỏi không hợp lệ.');
  if (!GROUPS.some(group => group.id === input.group)) throw new Error('Nhóm câu hỏi không hợp lệ.');
  return { id: text(input.id, 'Mã thẻ', 100, true), group: input.group, prompt: text(input.prompt, 'Câu hỏi', 1000, true), followUp: text(input.followUp, 'Câu hỏi tiếp nối / Ghi chú', 1000) };
}
export function validateProject(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || input.format !== FORMAT || input.version !== VERSION) throw new Error('Cần bản sao lưu Thẻ phỏng vấn phiên bản 1.');
  if (!Array.isArray(input.questions) || input.questions.length > MAX_QUESTIONS) throw new Error(`Mỗi dự án có tối đa ${MAX_QUESTIONS} câu hỏi.`);
  const questions = input.questions.map(validateQuestion);
  if (new Set(questions.map(question => question.id)).size !== questions.length) throw new Error('Mã thẻ câu hỏi bị trùng.');
  return { format: FORMAT, version: VERSION, title: text(input.title, 'Tên dự án', 120, true), guest: text(input.guest, 'Người được phỏng vấn', 120), objective: text(input.objective, 'Mục tiêu cuộc trò chuyện', 500), questions };
}
export function parseProject(json) {
  if (typeof json !== 'string' || new TextEncoder().encode(json).byteLength > MAX_FILE_BYTES) throw new Error('Bản sao lưu phải nhỏ hơn hoặc bằng 2 MiB.');
  let data;
  try { data = JSON.parse(json.replace(/^\uFEFF/u, '')); } catch { throw new Error('Tệp JSON bị lỗi định dạng.'); }
  return validateProject(data);
}
export function emptyProject() {
  return { format: FORMAT, version: VERSION, title: 'Cuộc trò chuyện mới', guest: '', objective: '', questions: [] };
}
export function demoProject() {
  return { ...emptyProject(), title: 'Từ ý tưởng đến việc bắt tay làm', guest: 'Một người vừa hoàn thành dự án đầu tiên', objective: 'Tìm hiểu bước khởi đầu, những lần điều chỉnh và bài học có thể thử ngay.', questions: [
    { id: 'demo-opening', group: 'opening', prompt: 'Nếu kể về dự án của bạn trong một câu, bạn sẽ bắt đầu thế nào?', followUp: 'Điều gì khiến bạn muốn làm việc này vào thời điểm đó?' },
    { id: 'demo-deep-1', group: 'deep', prompt: 'Kể lại một thời điểm kế hoạch ban đầu không còn phù hợp. Bạn đã quyết định thay đổi ra sao?', followUp: 'Bạn nhìn thấy dấu hiệu nào? Ai hoặc điều gì đã giúp bạn chọn hướng đi tiếp?' },
    { id: 'demo-deep-2', group: 'deep', prompt: 'Có chi tiết nhỏ nào trong quá trình làm mà người ngoài thường không nhìn thấy?', followUp: '' },
    { id: 'demo-closing', group: 'closing', prompt: 'Nếu bắt đầu lại vào ngày mai, bạn sẽ giữ một thói quen nào và thay đổi điều gì?', followUp: 'Còn điều gì quan trọng mà tôi chưa hỏi tới không?' }
  ] };
}
export function saveQuestion(project, input, editingId = null) {
  const question = validateQuestion(input);
  if (editingId !== null) {
    if (question.id !== editingId || !project.questions.some(item => item.id === editingId)) throw new Error('Không tìm thấy thẻ cần sửa.');
    return validateProject({ ...project, questions: project.questions.map(item => item.id === editingId ? question : item) });
  }
  return validateProject({ ...project, questions: [...project.questions, question] });
}
export function moveQuestion(project, id, direction) {
  if (direction !== -1 && direction !== 1) throw new Error('Hướng di chuyển không hợp lệ.');
  const index = project.questions.findIndex(question => question.id === id);
  if (index < 0) return project;
  const groupIndices = project.questions.flatMap((question, i) => question.group === project.questions[index].group ? [i] : []);
  const position = groupIndices.indexOf(index);
  const target = groupIndices[position + direction];
  if (target === undefined) return project;
  const questions = [...project.questions];
  [questions[index], questions[target]] = [questions[target], questions[index]];
  return { ...project, questions };
}
