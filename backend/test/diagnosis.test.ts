import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeAnswer, DiagnosisUnavailable, parseDiagnosis } from '../src/lib/groq';
import { store } from '../src/lib/store';

const good = {
  correct: false,
  severity: 'high',
  misconception_name: 'Impetus Theory',
  explanation: 'You said it needs a push to keep going.',
  correct_understanding: 'Motion continues unless a force changes it.',
  confidence: 91.6,
  check_question: 'A puck slides on ice with no friction. What happens to its speed?',
};

test('accepts a valid reply, even inside a code fence', () => {
  const d = parseDiagnosis('```json\n' + JSON.stringify(good) + '\n```');
  assert.equal(d.misconception_name, 'Impetus Theory');
  assert.equal(d.confidence, 92);
  assert.ok(d.check_question);
});

test('rejects broken or incomplete replies', () => {
  assert.throws(() => parseDiagnosis('sorry'), /Could not parse/);
  assert.throws(() => parseDiagnosis(JSON.stringify({ ...good, severity: 'huge' })), /Could not parse/);
});

test('a right answer has no check question', () => {
  assert.equal(parseDiagnosis(JSON.stringify({ ...good, correct: true })).check_question, undefined);
});

test('without a key it fails clearly instead of inventing a diagnosis', async () => {
  delete process.env.GROQ_API_KEY;
  await assert.rejects(analyzeAnswer('Why does it stop?', 'It ran out of force'), DiagnosisUnavailable);
});

test('the class map counts who got past a misconception', () => {
  const base = { sessionId: 's', topic: 'Physics', question: 'q', answer: 'a', timestamp: new Date().toISOString() };
  const before = store.getSessionStats('s').total;
  const d = { ...parseDiagnosis(JSON.stringify(good)), misconception_name: 'Test idea' };
  store.addSubmission({ ...base, id: 'a1', diagnosis: d });
  store.addSubmission({ ...base, id: 'b1', diagnosis: { ...d, misconception_name: 'test IDEA' } });
  store.addSubmission({ ...base, id: 'a2', followUpOf: 'a1', diagnosis: { ...d, correct: true } });
  store.addSubmission({ ...base, id: 'b2', followUpOf: 'b1', diagnosis: d });
  const stats = store.getSessionStats('s');
  const entry = stats.misconceptionMap.find((m) => m.name.toLowerCase() === 'test idea')!;
  assert.equal(stats.total, before + 2);
  assert.deepEqual([entry.count, entry.checked, entry.shifted], [2, 2, 1]);
});
