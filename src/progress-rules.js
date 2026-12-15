import { courses, getLessons, makeQuestions, normalize } from './courses.js';
import { grammar } from './grammar.js';
import { stories } from './stories.js';

export class ProgressError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function dayFor(timeZone, now = new Date()) {
  if (typeof timeZone === 'string') {
    try {
      // Storage and calendar arithmetic use ISO dates. Intl supplies the learner's local Gregorian date parts.
      const format = new Intl.DateTimeFormat('en', {
        timeZone, calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: '2-digit', day: '2-digit',
      });
      const parts = Object.fromEntries(format.formatToParts(now).map(({ type, value }) => [type, value]));
      return `${parts.year.padStart(4, '0')}-${parts.month}-${parts.day}`;
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
    }
  }
  return now.toISOString().slice(0, 10);
}

export function activity(totals, today) {
  function shiftDay(amount) {
    const date = new Date(today + 'T00:00:00Z');
    date.setUTCDate(date.getUTCDate() + amount);
    return date.toISOString().slice(0, 10);
  }

  const week = Array.from({ length: 7 }, (_, index) => {
    const day = shiftDay(index - 6);
    return { day, xp: totals[day] || 0 };
  });
  const todayXp = totals[today] || 0;
  const totalXp = Object.values(totals).reduce((total, xp) => total + xp, 0);
  let streak = 0;
  // A streak earned through yesterday remains active until the current day ends.
  let offset = todayXp ? 0 : -1;
  while (totals[shiftDay(offset)]) {
    streak++;
    offset--;
  }
  return { week, streak, todayXp, totalXp };
}

export function validateAttempt({ course, lesson: lessonId, mode, answers, attemptId, questionSet = 1 }) {
  const lessons = Object.hasOwn(courses, course) ? getLessons(courses[course]) : [];
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  if (index < 0 || !['lesson', 'review'].includes(mode) || typeof attemptId !== 'string' || !/^[a-f0-9-]{36}$/.test(attemptId)) {
    throw new ProgressError(400, 'Choose a valid lesson.');
  }
  if (![1, 2].includes(questionSet)) throw new ProgressError(400, 'Unknown exercise format.');
  const questions = makeQuestions(lessons[index], mode === 'review', questionSet);
  if (!Array.isArray(answers) || answers.length !== questions.length || answers.some((answer) => typeof answer !== 'string' || answer.length > 200)) {
    throw new ProgressError(400, 'Submit an answer for every question.');
  }
  const score = questions.filter((question, position) => normalize(question.answer) === normalize(answers[position])).length;
  return { score, prerequisite: lessons[index - 1]?.id };
}

export function awardAttempt(completed, { lesson, mode }, { score, prerequisite }) {
  const repeat = completed.includes(lesson);
  if (prerequisite && !completed.includes(prerequisite) && !repeat) {
    throw new ProgressError(409, 'Finish the previous lesson to unlock this one.');
  }
  // A first pass earns 15 XP. Reviews and repeat passes earn 10 XP. Three correct answers are required.
  const xp = score >= 3 ? (mode === 'review' || repeat ? 10 : 15) : 0;
  return { score, xp };
}

export function readSettings({ name, course, goal }) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 28 || !Object.hasOwn(courses, course) || ![10, 20, 30, 50].includes(goal)) {
    throw new ProgressError(400, 'Check your name, course and daily goal.');
  }
  return { name: name.trim(), course, goal };
}

export function validateBookmark(courseId, { word, saved }) {
  const course = courses[courseId];
  const words = getLessons(course).flatMap((lesson) => lesson.phrases.map(([phrase]) => phrase));
  if (![...words, course.word[0]].includes(word) || typeof saved !== 'boolean') {
    throw new ProgressError(400, 'Choose a word from the active course.');
  }
}

export function validateReading({ course, story }) {
  if (!Object.hasOwn(stories, course) || !stories[course].some(({ id }) => id === story)) {
    throw new ProgressError(400, 'Choose a story from a course.');
  }
}

export function validateGrammar({ course, lesson: lessonId, answers }) {
  const lesson = Object.hasOwn(grammar, course) && grammar[course].find(({ id }) => id === lessonId);
  if (!lesson || !Array.isArray(answers) || answers.length !== lesson.checks.length) {
    throw new ProgressError(400, 'Choose a grammar lesson and answer every question.');
  }
  if (!lesson.checks.every(([, , correct], index) => answers[index] === correct)) {
    throw new ProgressError(422, 'Correct each answer to finish the grammar lesson.');
  }
}
