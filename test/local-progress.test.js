import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { requestLocal } from '../src/local-progress.js';

test('local progress persists across requests and isolates courses', async () => {
  let saved = null;
  const storage = { get: () => saved, set: (value) => { saved = value; } };
  const now = new Date('2026-12-15T00:30:00Z');
  const request = (route, body) => requestLocal(storage, 'America/New_York', route, body, now);
  const lesson = {
    course: 'es', lesson: '1-1', mode: 'lesson', attemptId: randomUUID(),
    answers: ['hello', 'good morning', 'adios', 'Hola'], questionSet: 2,
  };

  assert.equal((await request('state')).totalXp, 0);
  await assert.rejects(request('attempt', { ...lesson, lesson: '1-2' }), { status: 409 });
  assert.equal(saved, null);
  assert.deepEqual((await request('attempt', lesson)).result, { score: 4, xp: 15 });
  assert.equal((await request('attempt', lesson)).state.totalXp, 15);
  await request('bookmark', { word: 'adiós', saved: true });
  await request('reading', { course: 'es', story: 'hello' });
  await assert.rejects(request('grammar', { course: 'es', lesson: 'introductions', answers: [0, 0] }), { status: 422 });
  await request('grammar', { course: 'es', lesson: 'introductions', answers: [0, 1] });

  const original = await request('state');
  assert.deepEqual(original.completed, ['1-1']);
  assert.deepEqual(original.history.map(({ day }) => day), ['2026-12-14']);
  assert.deepEqual(original.bookmarks, ['adiós']);
  assert.deepEqual(original.readStories, ['hello']);
  assert.deepEqual(original.grammarCompleted, ['introductions']);
  assert.equal(original.streak, 1);
  assert.equal(original.todayLessons, 1);

  await request('settings', { name: 'Test Learner', course: 'fr', goal: 30 });
  const french = await request('state');
  assert.equal(french.totalXp, 15);
  assert.deepEqual(french.completed, []);
  assert.deepEqual(french.bookmarks, []);
  assert.deepEqual(french.readStories, []);
  assert.deepEqual(french.grammarCompleted, []);
  await request('settings', { name: original.name, course: 'es', goal: original.goal });
  assert.deepEqual(await request('state'), original);
});
