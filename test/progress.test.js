import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';

async function launch(dataDir) {
  const child = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: '0', DATA_DIR: dataDir, COOKIE_SECURE: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const [, port] = await new Promise((resolve, reject) => {
    let output = '';
    child.stdout.setEncoding('utf8').on('data', (chunk) => {
      output += chunk;
      const match = output.match(/http:\/\/localhost:(\d+)/);
      if (match) resolve(match);
    });
    child.once('error', reject);
    child.once('exit', (code) => reject(new Error('Server stopped before starting, exit code ' + code)));
  });
  return {
    base: 'http://127.0.0.1:' + port + '/api/',
    async stop() {
      if (child.exitCode !== null || child.signalCode !== null) return;
      const stopped = once(child, 'exit');
      child.kill();
      await stopped;
    },
  };
}

test('lessons, cloze scores, stories and grammar persist per browser profile', { timeout: 15000 }, async () => {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'lingotrail-test-'));
  let server;
  let cookie = '';
  async function request(route, body) {
    const response = await fetch(server.base + route, {
      headers: { Cookie: cookie, ...(body && { 'Content-Type': 'application/json' }) },
      method: body ? 'POST' : 'GET',
      body: body && JSON.stringify(body),
    });
    if (!cookie) cookie = response.headers.get('set-cookie')?.split(';')[0] || '';
    return { status: response.status, data: await response.json() };
  }

  try {
    server = await launch(dataDir);
    assert.deepEqual((await request('state')).data.completed, []);
    const lesson = {
      course: 'es', lesson: '1-1', mode: 'lesson', attemptId: randomUUID(),
      answers: ['hello', 'good morning', 'adios', 'good night'],
    };

    assert.equal((await request('attempt', { ...lesson, lesson: '1-2' })).status, 409);
    const failure = await request('attempt', { ...lesson, attemptId: randomUUID(), answers: ['', '', '', 'good night'] });
    assert.deepEqual(failure.data.result, { score: 1, xp: 0 });
    assert.deepEqual(failure.data.state.completed, []);

    const clozeLesson = { ...lesson, questionSet: 2, answers: ['hello', 'good morning', 'adios', 'Hola'] };
    const success = await request('attempt', clozeLesson);
    assert.deepEqual(success.data.result, { score: 4, xp: 15 });
    assert.deepEqual(success.data.state.completed, ['1-1']);
    assert.equal((await request('attempt', clozeLesson)).data.state.totalXp, 15);
    assert.equal((await request('bookmark', { word: 'adiós', saved: true })).status, 200);
    assert.equal((await request('reading', { course: 'es', story: 'hello' })).status, 200);
    assert.equal((await request('reading', { course: 'es', story: 'unknown' })).status, 400);
    const grammar = { course: 'es', lesson: 'introductions', answers: [0, 1] };
    assert.equal((await request('grammar', { ...grammar, answers: [0, 0] })).status, 422);
    assert.deepEqual((await request('grammar', grammar)).data.state.grammarCompleted, ['introductions']);

    const settings = { name: 'Test Learner', course: 'fr', goal: 30 };
    const french = await request('settings', settings);
    assert.deepEqual(french.data.state.completed, []);
    assert.deepEqual(french.data.state.readStories, []);
    assert.deepEqual(french.data.state.grammarCompleted, []);
    assert.equal(french.data.state.totalXp, 15);
    await request('settings', { ...settings, course: 'es' });

    await server.stop();
    server = await launch(dataDir);
    const restored = (await request('state')).data;
    assert.equal(restored.name, settings.name);
    assert.equal(restored.goal, 30);
    assert.deepEqual(restored.completed, ['1-1']);
    assert.deepEqual(restored.bookmarks, ['adiós']);
    assert.deepEqual(restored.readStories, ['hello']);
    assert.deepEqual(restored.grammarCompleted, ['introductions']);
    assert.equal(restored.todayLessons, 1);
    assert.equal(restored.streak, 1);

    cookie = '';
    const separate = (await request('state')).data;
    assert.deepEqual(separate.completed, []);
    assert.deepEqual(separate.readStories, []);
    assert.deepEqual(separate.grammarCompleted, []);
    assert.equal(separate.totalXp, 0);
    assert.equal(separate.name, 'Trail Learner');
  } finally {
    await server?.stop();
    await rm(dataDir, { recursive: true, force: true });
  }
});
