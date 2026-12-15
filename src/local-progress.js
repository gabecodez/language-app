import {
  activity, awardAttempt, dayFor, readSettings, validateAttempt, validateBookmark,
  validateGrammar, validateReading,
} from './progress-rules.js';

export const progressKey = 'lingotrail.progress.v1';

function completedLessons(attempts, course) {
  const passed = attempts.filter((attempt) => attempt.course === course && attempt.mode === 'lesson' && attempt.xp > 0);
  return [...new Set(passed.map((attempt) => attempt.lesson))];
}

function summarize({ settings, attempts, bookmarks, readings, grammar }, today) {
  const { course } = settings;
  const totals = {};
  let todayLessons = 0;
  const mistakes = new Map();
  for (const attempt of attempts) {
    if (attempt.xp > 0) {
      totals[attempt.day] = (totals[attempt.day] || 0) + attempt.xp;
      if (attempt.day === today && attempt.mode === 'lesson') todayLessons++;
    }
    // Attempts are newest first, so lessons with equal missed-answer totals keep their recency order after sorting.
    if (attempt.course === course) {
      mistakes.set(attempt.lesson, (mistakes.get(attempt.lesson) || 0) + 4 - attempt.score);
    }
  }
  return {
    ...settings, ...activity(totals, today), todayLessons,
    completed: completedLessons(attempts, course),
    bookmarks: bookmarks[course] || [],
    readStories: readings[course] || [],
    grammarCompleted: grammar[course] || [],
    history: attempts.slice(0, 12).map(({ course, lesson, mode, xp, score, day }) => ({ course, lesson, mode, xp, score, day })),
    review: [...mistakes.keys()].sort((a, b) => mistakes.get(b) - mistakes.get(a)),
  };
}

function setItems(collection, course, item, add = true) {
  const items = new Set(collection[course]);
  if (add) items.add(item);
  else items.delete(item);
  collection[course] = [...items];
}

export async function requestLocal(storage, timeZone, route, body, now) {
  // Read the last saved snapshot inside the request lock so a second tab can contribute progress safely.
  const saved = await storage.get();
  const progress = saved === null ? {
    settings: { name: 'Trail Learner', course: 'es', goal: 20 },
    attempts: [], bookmarks: {}, readings: {}, grammar: {},
  } : JSON.parse(saved);
  const today = dayFor(timeZone, now);
  if (route === 'state') return summarize(progress, today);

  let result;
  switch (route) {
    case 'settings':
      progress.settings = readSettings(body);
      break;
    case 'bookmark':
      validateBookmark(progress.settings.course, body);
      setItems(progress.bookmarks, progress.settings.course, body.word, body.saved);
      break;
    case 'reading':
      validateReading(body);
      setItems(progress.readings, body.course, body.story);
      break;
    case 'grammar':
      validateGrammar(body);
      setItems(progress.grammar, body.course, body.lesson);
      break;
    case 'attempt': {
      const attempt = validateAttempt(body);
      const { course, lesson, mode, attemptId } = body;
      const existing = progress.attempts.find(({ id }) => id === attemptId);
      if (existing) return { state: summarize(progress, today), result: { score: existing.score, xp: existing.xp } };
      result = awardAttempt(completedLessons(progress.attempts, course), body, attempt);
      progress.attempts.unshift({ id: attemptId, course, lesson, mode, day: today, ...result });
      break;
    }
    default:
      throw new Error('This endpoint does not exist.');
  }

  await storage.set(JSON.stringify(progress));
  return { state: summarize(progress, today), result };
}
