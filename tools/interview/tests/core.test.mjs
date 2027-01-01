import test from 'node:test';
import assert from 'node:assert/strict';
import { demoProject, emptyProject, validateQuestion, validateProject, parseProject, saveQuestion, moveQuestion, MAX_QUESTIONS, MAX_FILE_BYTES } from '../src/core.mjs';

test('original sample covers all three rounds and survives JSON round trip', () => {
  const project = demoProject();
  assert.equal(project.questions.length, 4);
  assert.deepEqual(new Set(project.questions.map(question => question.group)), new Set(['opening', 'deep', 'closing']));
  assert.deepEqual(parseProject(JSON.stringify(project)), project);
  assert.deepEqual(parseProject(String.fromCharCode(0xFEFF) + JSON.stringify(project)), project);
  assert.equal(validateProject(emptyProject()).questions.length, 0);
});
test('validation trims text, keeps Unicode, and excludes unrecognized fields', () => {
  const project = demoProject();
  const question = { ...project.questions[0], id: '  số-1  ', prompt: '  Câu hỏi tiếng Việt?  ', followUp: ' Ví dụ cụ thể? ', unknown: 'discard' };
  const clean = validateProject({ ...project, title: ' Bộ thẻ ', ignored: true, questions: [question] });
  assert.equal(clean.title, 'Bộ thẻ');
  assert.equal(clean.questions[0].id, 'số-1');
  assert.equal(clean.questions[0].prompt, 'Câu hỏi tiếng Việt?');
  assert.equal(clean.questions[0].followUp, 'Ví dụ cụ thể?');
  assert.equal(Object.hasOwn(clean, 'ignored'), false);
  assert.equal(Object.hasOwn(clean.questions[0], 'unknown'), false);
});
test('imports reject wrong app/version, malformed fields and duplicate trimmed IDs', () => {
  const project = demoProject();
  for (const input of [null, [], {}, { ...project, format: 'other-app' }, { ...project, version: 2 }, { ...project, title: '   ' }, { ...project, guest: null }, { ...project, objective: 2 }, { ...project, questions: {} }]) assert.throws(() => validateProject(input));
  const a = { ...project.questions[0], id: ' same ' };
  const b = { ...project.questions[1], id: 'same' };
  assert.throws(() => validateProject({ ...project, questions: [a, b] }), /trùng/);
  for (const change of [{ prompt: '' }, { prompt: ' '.repeat(10) }, { group: 'unknown' }, { followUp: null }, { id: 3 }, { prompt: 'a'.repeat(1001) }, { followUp: 'a'.repeat(1001) }]) assert.throws(() => validateQuestion({ ...a, ...change }));
});
test('question add/edit preserves original, rejects missing edits and duplicate adds', () => {
  const project = demoProject();
  const question = { id: 'new', group: 'closing', prompt: 'Bạn muốn kể thêm điều gì?', followUp: '' };
  const added = saveQuestion(project, question);
  assert.equal(added.questions.length, 5);
  assert.equal(project.questions.length, 4);
  const edited = saveQuestion(added, { ...question, group: 'deep', followUp: 'Một ví dụ?' }, 'new');
  assert.equal(edited.questions.find(item => item.id === 'new').group, 'deep');
  assert.equal(added.questions.find(item => item.id === 'new').group, 'closing');
  assert.throws(() => saveQuestion(added, question), /trùng/);
  assert.throws(() => saveQuestion(added, question, 'missing'), /tìm thấy/);
  assert.throws(() => saveQuestion(added, { ...question, id: 'other' }, 'new'), /tìm thấy/);
});
test('reorder stays within a group, preserves other rounds and handles boundaries', () => {
  const project = demoProject();
  const before = JSON.stringify(project);
  const moved = moveQuestion(project, 'demo-deep-2', -1);
  assert.deepEqual(moved.questions.map(question => question.id), ['demo-opening', 'demo-deep-2', 'demo-deep-1', 'demo-closing']);
  assert.equal(JSON.stringify(project), before);
  assert.strictEqual(moveQuestion(project, 'demo-opening', -1), project);
  assert.strictEqual(moveQuestion(project, 'demo-deep-2', 1), project);
  assert.strictEqual(moveQuestion(project, 'missing', 1), project);
  assert.throws(() => moveQuestion(project, 'demo-deep-2', 0));
  const interleaved = { ...project, questions: [project.questions[1], project.questions[0], project.questions[3], project.questions[2]] };
  assert.deepEqual(moveQuestion(interleaved, 'demo-deep-2', -1).questions.map(question => question.id), ['demo-deep-2', 'demo-opening', 'demo-closing', 'demo-deep-1']);
});
test('caps permit exactly 200 questions and reject oversized byte-oriented backups', () => {
  const question = demoProject().questions[0];
  const project = { ...emptyProject(), questions: Array.from({ length: MAX_QUESTIONS }, (_, i) => ({ ...question, id: 'q-' + i })) };
  assert.equal(validateProject(project).questions.length, MAX_QUESTIONS);
  assert.throws(() => saveQuestion(project, { ...question, id: 'extra' }), /200/);
  assert.throws(() => parseProject(' '.repeat(MAX_FILE_BYTES + 1)), /2 MiB/);
  assert.throws(() => parseProject('😀'.repeat(MAX_FILE_BYTES / 3)), /2 MiB/);
  assert.throws(() => parseProject('{invalid'), /định dạng/);
  assert.throws(() => parseProject({}), /2 MiB/);
});
