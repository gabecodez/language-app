import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { createReadStream, mkdirSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import {
  ProgressError as RequestError, activity, awardAttempt, dayFor, readSettings,
  validateAttempt, validateBookmark, validateGrammar, validateReading,
} from './src/progress-rules.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(process.env.DATA_DIR || path.join(root, 'data'));
const dist = path.join(root, 'dist');
mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, 'lingotrail.sqlite'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT 'Trail Learner',
    course TEXT NOT NULL DEFAULT 'es', goal INTEGER NOT NULL DEFAULT 20
  );
  CREATE TABLE IF NOT EXISTS attempts (
    profile TEXT NOT NULL, id TEXT NOT NULL, course TEXT NOT NULL, lesson TEXT NOT NULL,
    mode TEXT NOT NULL, score INTEGER NOT NULL, xp INTEGER NOT NULL, day TEXT NOT NULL,
    created TEXT NOT NULL,
    PRIMARY KEY (profile, id)
  );
  CREATE INDEX IF NOT EXISTS attempts_by_course ON attempts (profile, course, lesson, mode);
  CREATE TABLE IF NOT EXISTS bookmarks (
    profile TEXT NOT NULL, course TEXT NOT NULL, word TEXT NOT NULL,
    PRIMARY KEY (profile, course, word)
  );
  CREATE TABLE IF NOT EXISTS readings (
    profile TEXT NOT NULL, course TEXT NOT NULL, story TEXT NOT NULL,
    PRIMARY KEY (profile, course, story)
  );
  CREATE TABLE IF NOT EXISTS grammar_completions (
    profile TEXT NOT NULL, course TEXT NOT NULL, lesson TEXT NOT NULL,
    PRIMARY KEY (profile, course, lesson)
  );
`);

function getProfile(req, res) {
  // The opaque cookie points to a SQLite profile. A missing or unknown cookie creates a fresh profile.
  const id = req.headers.cookie?.match(/(?:^|;\s*)trail=([a-f0-9-]{36})(?:;|$)/)?.[1];
  const existing = id && db.prepare('SELECT * FROM profiles WHERE id = ?').get(id);
  if (existing) return existing;
  const fresh = randomUUID();
  db.prepare('INSERT INTO profiles (id) VALUES (?)').run(fresh);
  const secure = process.env.COOKIE_SECURE === '1' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `trail=${fresh}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`);
  return db.prepare('SELECT * FROM profiles WHERE id = ?').get(fresh);
}

function finished(id, course) {
  return db.prepare("SELECT DISTINCT lesson FROM attempts WHERE profile = ? AND course = ? AND mode = 'lesson' AND xp > 0")
    .all(id, course).map((row) => row.lesson);
}

function stateFor(profile, today) {
  const { id, name, course, goal } = profile;
  const completed = finished(id, course);
  const days = db.prepare('SELECT day, SUM(xp) AS xp FROM attempts WHERE profile = ? AND xp > 0 GROUP BY day').all(id);
  const totals = Object.fromEntries(days.map(({ day, xp }) => [day, xp]));
  return {
    name, course, goal, completed, ...activity(totals, today),
    todayLessons: db.prepare("SELECT COUNT(*) AS count FROM attempts WHERE profile = ? AND day = ? AND mode = 'lesson' AND xp > 0").get(id, today).count,
    bookmarks: db.prepare('SELECT word FROM bookmarks WHERE profile = ? AND course = ?').all(id, course).map((row) => row.word),
    readStories: db.prepare('SELECT story FROM readings WHERE profile = ? AND course = ?').all(id, course).map((row) => row.story),
    grammarCompleted: db.prepare('SELECT lesson FROM grammar_completions WHERE profile = ? AND course = ?').all(id, course).map((row) => row.lesson),
    history: db.prepare('SELECT course, lesson, mode, xp, score, day FROM attempts WHERE profile = ? ORDER BY created DESC, rowid DESC LIMIT 12').all(id),
    review: db.prepare('SELECT lesson FROM attempts WHERE profile = ? AND course = ? GROUP BY lesson ORDER BY SUM(4 - score) DESC, MAX(created) DESC')
      .all(id, course).map((row) => row.lesson),
  };
}

async function readBody(req) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > 4096) throw new RequestError(413, 'The request is too large.');
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString());
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    return body;
  } catch {
    throw new RequestError(400, 'Expected a JSON object.');
  }
}

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

function recordAttempt(profile, today, body) {
  const { course, lesson: lessonId, mode, attemptId } = body;
  const attempt = validateAttempt(body);

  // Check for duplicate submissions and read prerequisites in the same write transaction that awards XP.
  db.exec('BEGIN IMMEDIATE');
  try {
    const existing = db.prepare('SELECT score, xp FROM attempts WHERE profile = ? AND id = ?').get(profile.id, attemptId);
    if (existing) {
      db.exec('COMMIT');
      return existing;
    }
    const { score, xp } = awardAttempt(finished(profile.id, course), body, attempt);
    db.prepare('INSERT INTO attempts (profile, id, course, lesson, mode, score, xp, day, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(profile.id, attemptId, course, lessonId, mode, score, xp, today, new Date().toISOString());
    db.exec('COMMIT');
    return { score, xp };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

async function api(req, res, route) {
  if (req.method === 'POST' && !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
    throw new RequestError(415, 'Send the request as JSON.');
  }
  const profile = getProfile(req, res);
  const today = dayFor(req.headers['x-trail-timezone']);
  if (route === '/api/state' && req.method === 'GET') {
    send(res, 200, stateFor(profile, today));
    return;
  }
  if (req.method !== 'POST') throw new RequestError(404, 'This endpoint does not exist.');
  const body = await readBody(req);
  let result;
  if (route === '/api/settings') {
    const settings = readSettings(body);
    db.prepare('UPDATE profiles SET name = ?, course = ?, goal = ? WHERE id = ?').run(settings.name, settings.course, settings.goal, profile.id);
    Object.assign(profile, settings);
  } else if (route === '/api/bookmark') {
    validateBookmark(profile.course, body);
    if (body.saved) {
      db.prepare('INSERT OR IGNORE INTO bookmarks VALUES (?, ?, ?)').run(profile.id, profile.course, body.word);
    } else {
      db.prepare('DELETE FROM bookmarks WHERE profile = ? AND course = ? AND word = ?').run(profile.id, profile.course, body.word);
    }
  } else if (route === '/api/attempt') {
    result = recordAttempt(profile, today, body);
  } else if (route === '/api/reading') {
    validateReading(body);
    db.prepare('INSERT OR IGNORE INTO readings VALUES (?, ?, ?)').run(profile.id, body.course, body.story);
  } else if (route === '/api/grammar') {
    validateGrammar(body);
    db.prepare('INSERT OR IGNORE INTO grammar_completions VALUES (?, ?, ?)').run(profile.id, body.course, body.lesson);
  } else {
    throw new RequestError(404, 'This endpoint does not exist.');
  }
  send(res, 200, { state: stateFor(profile, today), result });
}

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
};

async function serve(req, res, pathname) {
  if (!['GET', 'HEAD'].includes(req.method)) throw new RequestError(405, 'Method not allowed.');
  const file = path.resolve(dist, '.' + decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
  const relative = path.relative(dist, file);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) throw new RequestError(404, 'File not found.');
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) throw new RequestError(404, 'File not found. Run npm run build before starting the server.');
  res.writeHead(200, {
    'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
    'Content-Length': info.size,
    'Cache-Control': relative.startsWith('assets' + path.sep) ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  if (req.method === 'HEAD') res.end();
  else createReadStream(file).on('error', () => res.destroy()).pipe(res);
}

export function start(frontend) {
  const host = process.env.HOST || '0.0.0.0';
  const port = Number(process.env.PORT || 5173);
  const server = createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, 'http://localhost').pathname;
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (pathname.startsWith('/api/')) await api(req, res, pathname);
      else if (frontend) frontend(req, res);
      else await serve(req, res, pathname);
    } catch (error) {
      if (!(error instanceof RequestError)) console.error(error);
      if (res.headersSent) res.destroy();
      else send(res, error.status || 500, { error: error.status ? error.message : 'Something went wrong. Try again in a moment.' });
    }
  });
  server.listen(port, host, () => console.log(`LingoTrail is running at http://localhost:${server.address().port}`));
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) start();
