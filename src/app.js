import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/fraunces';
import './styles.css';
import {
  ArrowRight, AudioLines, BarChart3, BookOpen, Bookmark,
  Check, ChevronDown, ChevronRight, Compass, CupSoda, Flame, Flag, Hand,
  Headphones, HeartHandshake, LockKeyhole, Map as MapIcon, MapPin, MessagesSquare, Search,
  Settings2, LibraryBig, NotebookPen, Target, Utensils, Volume2, X, Zap,
} from 'lucide-static';
import { courses, getLessons, makeQuestions, normalize } from './courses.js';
import { stories } from './stories.js';
import { drawIllustrations } from './characters.js';
import { grammar } from './grammar.js';
import { cue, setSoundEnabled, soundEnabled } from './sound.js';
import { isNative, request, speakOnDevice, stopSpeech } from './platform.js';

const icons = {
  'arrow-right': ArrowRight,
  'audio-lines': AudioLines, 'bar-chart-3': BarChart3, 'book-open': BookOpen, bookmark: Bookmark,
  check: Check, 'chevron-down': ChevronDown, 'chevron-right': ChevronRight,
  compass: Compass, 'cup-soda': CupSoda, flame: Flame, flag: Flag, hand: Hand,
  headphones: Headphones, 'heart-handshake': HeartHandshake, lock: LockKeyhole, map: MapIcon,
  'map-pin': MapPin, 'messages-square': MessagesSquare, search: Search, settings: Settings2,
  library: LibraryBig, grammar: NotebookPen, target: Target, utensils: Utensils, volume: Volume2, x: X, zap: Zap,
};
const icon = (name) => (icons[name] || Compass).replace('<svg', '<svg aria-hidden="true" focusable="false"');
const app = document.querySelector('#app');
const announcement = document.querySelector('#announcement');
const labels = { learn: 'Learn', practice: 'Practice', stories: 'Stories', grammar: 'Grammar', words: 'Vocabulary', progress: 'Progress', settings: 'Settings' };
const navItems = [
  ['learn', 'map', 'Learn'],
  ['practice', 'headphones', 'Practice'],
  ['stories', 'library', 'Stories'],
  ['grammar', 'grammar', 'Grammar'],
  ['words', 'book-open', 'Vocabulary'],
  ['progress', 'bar-chart-3', 'Progress'],
];
// Templates are assigned to innerHTML. Escape profile names, search input, and content before interpolating them.
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const action = (name, extra = '') => `data-action="${name}" ${extra}`;
const flag = (code) => `<span class="language-flag ${code}" aria-hidden="true"></span>`;
const button = (label, name, style = 'primary', extra = '') => `<button class="button ${style}" ${action(name, extra)}>${label}</button>`;
const illustration = (name) => `<canvas class="illustration" data-character="${name}" aria-hidden="true" width="${name === 'trail' ? 600 : 300}" height="${name === 'trail' ? 328 : 268}"></canvas>`;
const bar = (value, max, color = 'lime') => `<div class="meter ${color}" role="progressbar" aria-valuenow="${Math.min(value, max)}" aria-valuemin="0" aria-valuemax="${max}" aria-label="Quest progress"><span style="width:${Math.min(100, value / max * 100)}%"></span></div>`;

let state;
let page = 'learn';
let storyId;
let grammarId;
let grammarAnswers = [];
let activeGloss;
let lessonSession;
let courseMenu = false;
let wordFilter = 'course';
let wordQuery = '';
let pending = false;
let toastTimeout;
let onNextPaint;

function courseData() {
  return courses[state.course];
}

function currentLesson() {
  return getLessons(courseData()).find((lesson) => !state.completed.includes(lesson.id));
}

function shortDay(day, format) {
  return new Intl.DateTimeFormat('en', { timeZone: 'UTC', ...format }).format(new Date(day + 'T00:00:00Z'));
}

function toast(message) {
  clearTimeout(toastTimeout);
  announcement.textContent = message;
  announcement.className = 'toast visible';
  toastTimeout = setTimeout(() => {
    announcement.classList.remove('visible');
  }, 3500);
}

function navItem([id, glyph, label]) {
  return `<a href="#${id}" class="nav-item ${page === id ? 'active' : ''}" aria-label="${label}" ${page === id ? 'aria-current="page"' : ''}>${icon(glyph)}<span>${label}</span></a>`;
}

function render() {
  if (lessonSession) {
    app.innerHTML = lessonView();
  } else {
    const course = courseData();
    const initials = state.name.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join('').toUpperCase();
    app.innerHTML = `
      <aside class="sidebar">
        <a class="brand" href="#learn" aria-label="LingoTrail home"><span class="brand-mark">${icon('compass')}</span><span>Lingo<span>Trail</span></span></a>
        <nav class="side-nav" aria-label="Main navigation">
          ${navItems.map(navItem).join('')}
        </nav>
        <div class="side-bottom">
          ${navItem(['settings', 'settings', 'Settings'])}
          <a class="profile-link" href="#settings" aria-label="Profile settings">
            <span class="avatar">${escapeHtml(initials)}</span>
            <span class="profile-name"><strong>${escapeHtml(state.name)}</strong><small>Local profile</small></span>
            ${icon('chevron-right')}
          </a>
        </div>
      </aside>
      <div class="workspace">
        <header class="topbar">
          <div class="topbar-inner">
            <div class="course-selector">
              <button class="course-button" ${action('course-menu')} aria-expanded="${courseMenu}" aria-controls="course-options">
                ${flag(course.flag)}<span>${course.name}</span>${icon('chevron-down')}
              </button>
              ${courseMenu ? `<div class="dropdown" id="course-options">${Object.entries(courses).map(([code, item]) => `<button ${action('switch-course', `data-course="${code}"`)}>${flag(item.flag)}${item.name}${code === state.course ? icon('check') : ''}</button>`).join('')}</div>` : ''}
            </div>
            <div class="header-stats">
              <a class="stat-link orange" href="#progress" aria-label="${state.streak} day streak">${icon('flame')}<span>${state.streak}</span></a>
              <a class="stat-link gold" href="#progress" aria-label="${state.totalXp} total experience points">${icon('zap')}<span>${state.totalXp} XP</span></a>
              <a class="icon-button mobile-settings" href="#settings" aria-label="Settings">${icon('settings')}</a>
            </div>
          </div>
        </header>
        <main class="dashboard" id="main-content">
          <div class="main-column">${{ learn: learnView, practice: practiceView, stories: storiesView, grammar: grammarView, words: wordsView, progress: progressView, settings: settingsView }[page]()}</div>
          <aside class="right-rail" aria-label="Learning overview">${questCard()}${streakCard()}${(page === 'learn' ? readingCard() : wordCard())}</aside>
        </main>
      </div>
    `;
  }
  activeGloss = undefined;
  drawIllustrations(app);
  onNextPaint?.();
  onNextPaint = undefined;
}

function learnView() {
  const course = courseData();
  const next = currentLesson();
  const activeUnit = next ? Number(next.id.split('-')[0]) - 1 : course.units.length - 1;
  return `
    <div class="page-intro">
      <h1>Learn ${course.name}</h1>
      <p>Beginner course <span class="inline-dot">·</span> ${getLessons(course).length} lessons</p>
    </div>
    <section class="hero" aria-labelledby="unit-title">
      <div class="hero-copy">
        <span class="hero-tag">Unit ${activeUnit + 1} of ${course.units.length}</span>
        <h2 id="unit-title">${course.units[activeUnit].title}</h2>
        <p>${course.units[activeUnit].description}</p>
        ${button((next ? 'Start lesson' : 'Review course') + icon('arrow-right'), next ? 'start' : 'open-practice', 'primary', next ? `data-id="${next.id}"` : '')}
      </div>
      <div class="hero-art">${illustration('trail')}</div>
    </section>
    <section class="path-section" aria-labelledby="path-title">
      <div class="section-title">
        <div><h2 id="path-title">Learning path</h2><p>Complete each lesson to unlock the next.</p></div>
        <span class="completion">${icon('flag')} ${state.completed.length} / ${getLessons(course).length} lessons</span>
      </div>
      <div class="path-map">
        ${course.units.map((unit, index) => {
          const count = unit.lessons.filter((lesson) => state.completed.includes(lesson.id)).length;
          return `<section class="path-unit">
            <div class="unit-label"><h3><span>Unit ${index + 1}</span> ${unit.title}</h3></div>
            <div class="trail">
              ${unit.lessons.map((lesson, i) => {
                const done = state.completed.includes(lesson.id);
                const active = next?.id === lesson.id;
                const status = done ? 'done' : active ? 'current' : 'locked';
                return `<div class="path-step step-${i} ${status}">
                  <div class="node-wrap">
                    <button class="lesson-node" ${action('start', `data-id="${lesson.id}"`)} ${!done && !active ? 'disabled' : ''} aria-label="${lesson.name} · ${done ? 'Review lesson' : active ? 'Start lesson' : 'Locked'}">
                      ${icon(done ? 'check' : active ? lesson.icon : i === 3 ? 'flag' : 'lock')}
                    </button>
                  </div>
                  <div class="node-caption"><strong>${lesson.name}</strong><small>${done ? 'Completed' : active ? 'Ready to start' : 'Locked'}</small></div>
                </div>`;
              }).join('')}
            </div>
            ${count === unit.lessons.length ? `<p class="unit-completed">${icon('check')} Unit complete</p>` : ''}
          </section>`;
        }).join('')}
      </div>
    </section>
  `;
}

function questCard() {
  return `<section class="rail-card quest-card">
    <div class="card-title"><div class="card-icon lime">${icon('target')}</div><h2>Daily goals</h2></div>
    <div class="quest">
      <div class="quest-symbol gold">${icon('zap')}</div>
      <div class="quest-details"><div><strong>Earn ${state.goal} XP</strong><span>${Math.min(state.todayXp, state.goal)}/${state.goal}</span></div>${bar(state.todayXp, state.goal)}</div>
    </div>
    <div class="quest">
      <div class="quest-symbol purple">${icon('book-open')}</div>
      <div class="quest-details"><div><strong>Finish a lesson</strong><span>${Math.min(state.todayLessons, 1)}/1</span></div>${bar(state.todayLessons, 1, 'purple')}</div>
    </div>
  </section>`;
}

function streakCard() {
  return `<section class="rail-card streak-card">
    <div class="card-title"><div class="card-icon orange">${icon('flame')}</div><div><h2>${state.streak}-day streak</h2><p>Last seven days</p></div></div>
    <div class="week">${state.week.map(({ day, xp }, index) => `
      <div class="week-day ${index === 6 ? 'today' : ''} ${xp ? 'earned' : ''}" title="${shortDay(day, { weekday: 'long', month: 'short', day: 'numeric' })} · ${xp} XP">
        <small>${shortDay(day, { weekday: 'short' }).slice(0, 1)}</small><span>${xp ? icon('check') : ''}</span>
      </div>`).join('')}</div>
  </section>`;
}

function wordCard() {
  const [word, sound, definition] = courseData().word;
  return `<section class="rail-card word-card">
    <div class="word-kicker">Word spotlight</div>
    <div class="spotlight-word" lang="${state.course}">${word}</div>
    <div class="pronunciation">/${sound}/</div>
    <p>${definition}</p>
    <button class="word-play" ${action('speak', `data-word="${escapeHtml(word)}"`)}>${icon('volume')} Hear pronunciation</button>
  </section>`;
}

function readingCard() {
  const next = stories[state.course].find(({ id }) => !state.readStories.includes(id));
  return `<section class="rail-card reading-card">
    <div class="reading-card-copy"><h2>Stories</h2>
    <p>Read along with Pip and Roux.</p>
    <a href="#stories${next ? '/' + next.id : ''}">${next ? 'Read a story' : 'Browse stories'} ${icon('arrow-right')}</a></div>
    ${illustration('pip')}
  </section>`;
}

function storiesView() {
  const collection = stories[state.course];
  const story = collection.find(({ id }) => id === storyId);
  if (story) return storyReader(story);
  return `${sectionIntro('Stories', `Short stories in ${courseData().name}. Tap words as you read to see what they mean in context.`)}
    <div class="story-grid">${collection.map(({ id, title, subtitle, unit, character }) => `
      <a class="story-card" href="#stories/${id}">
        <div class="story-cover story-cover-${id}">
          ${illustration(character)}
          ${state.readStories.includes(id) ? `<span class="story-read">${icon('check')} Read</span>` : ''}
        </div>
        <div class="story-card-copy">
          <small>Unit ${unit} · ${courseData().units[unit - 1].title}</small>
          <h2 lang="${state.course}">${escapeHtml(title)}</h2>
          <p>${escapeHtml(subtitle)}</p>
        </div>
      </a>`).join('')}</div>`;
}

function storyReader(story) {
  const { id, title, subtitle, character, lines } = story;
  const read = state.readStories.includes(id);
  return `<article class="story-reader">
    <a href="#stories" class="story-back">All stories</a>
    <header class="story-heading">
      <div><h1 lang="${state.course}" tabindex="-1">${escapeHtml(title)}</h1><p>${escapeHtml(subtitle)}</p></div>
      ${illustration(character)}
    </header>
    <section class="story-page" aria-label="Story text">
      <p class="reading-note">Tap any word for its meaning here.</p>
      ${lines.map(({ parts }, index) => {
        const words = parts.map(({ text }, part) => text.split(/([\p{L}\p{M}]+(?:[’'-][\p{L}\p{M}]+)*)/u).map((token, tokenIndex) =>
          tokenIndex % 2 ? `<button class="story-word" type="button" ${action('gloss', `data-line="${index}" data-part="${part}"`)} aria-pressed="false" aria-controls="gloss-${index}">${escapeHtml(token)}</button>` : escapeHtml(token)
        ).join('')).join(' ');
        return `<div class="story-line">
          <button class="icon-button sentence-audio" aria-label="Listen to sentence ${index + 1}" ${action('speak', `data-word="${escapeHtml(parts.map(({ text }) => text).join(' '))}"`)}>${icon('volume')}</button>
          <div><p lang="${state.course}">${words}</p>
          <div class="story-gloss" id="gloss-${index}" role="status"></div></div>
        </div>`;
      }).join('')}
      <details class="story-translation">
        <summary>English translation</summary>
        ${lines.map(({ translation }) => `<p>${escapeHtml(translation)}</p>`).join('')}
      </details>
    </section>
    <div class="story-footer">${read ? `<span class="story-read">${icon('check')} Read</span>` : button('Mark as read' + icon('check'), 'read-story', 'primary', `data-id="${id}"`)}</div>
  </article>`;
}

function closeGloss() {
  if (!activeGloss) return;
  activeGloss.setAttribute('aria-pressed', 'false');
  document.getElementById(activeGloss.getAttribute('aria-controls'))?.replaceChildren();
  activeGloss = undefined;
}

function showGloss(target) {
  const previousGloss = activeGloss;
  closeGloss();
  if (previousGloss === target) return;
  cue('tap');
  const { line, part } = target.dataset;
  const { text, meaning, note } = stories[state.course].find(({ id }) => storyId === id).lines[line].parts[part];
  activeGloss = target;
  target.setAttribute('aria-pressed', 'true');
  document.getElementById('gloss-' + line).innerHTML = `<strong lang="${state.course}">${escapeHtml(text)}</strong><span>${escapeHtml(meaning)}</span>${note ? `<small>${escapeHtml(note)}</small>` : ''}`;
}

function grammarView() {
  const lessons = grammar[state.course];
  const lesson = lessons.find(({ id }) => id === grammarId);
  if (lesson) return grammarReader(lesson);
  return `${sectionIntro('Grammar', `Study how ${courseData().name} works, then check what you learned.`)}
    <div class="grammar-library">${lessons.map(({ id, title, topic }, index) => `
      <a class="grammar-entry" href="#grammar/${id}">
        <span class="row-icon">${icon('grammar')}</span>
        <span><small>Unit ${index + 1} · ${escapeHtml(topic)}</small><strong>${escapeHtml(title)}</strong></span>
        ${state.grammarCompleted.includes(id) ? `<span class="story-read">${icon('check')} <span>Complete</span></span>` : icon('chevron-right')}
      </a>`).join('')}</div>`;
}

function grammarReader({ id, title, topic, explanation, examples, note, checks }) {
  const completed = state.grammarCompleted.includes(id);
  const ready = checks.every(([, , correct], index) => grammarAnswers[index] === correct);
  return `
    <a href="#grammar" class="story-back">All grammar lessons</a>
    <header class="grammar-heading">
      <h1 tabindex="-1">${escapeHtml(title)}</h1><p>${escapeHtml(topic)}</p>
    </header>
    <section class="grammar-guide" aria-labelledby="grammar-guide">
      <h2 id="grammar-guide">How it works</h2>
      <p>${escapeHtml(explanation)}</p>
      <ul class="grammar-examples">${examples.map(([phrase, translation]) => `<li>
        <span lang="${state.course}">${escapeHtml(phrase)}</span><small>${escapeHtml(translation)}</small>
        <button class="icon-button" ${action('speak', `data-word="${escapeHtml(phrase)}"`)} aria-label="Hear ${escapeHtml(phrase)}">${icon('volume')}</button>
      </li>`).join('')}</ul>
      <p class="grammar-note">${escapeHtml(note)}</p>
    </section>
    <section class="grammar-guide grammar-checks" aria-labelledby="grammar-checks">
      <h2 id="grammar-checks">Check your understanding</h2>
      ${checks.map(([prompt, options, correct, reason], index) => {
        const answer = grammarAnswers[index];
        return `<fieldset class="grammar-check">
          <legend>${escapeHtml(prompt)}</legend>
          <div class="grammar-options">${options.map((option, choice) => {
            const selected = answer === choice;
            const verdict = selected ? choice === correct ? 'correct' : 'incorrect' : '';
            return `<button type="button" class="option ${verdict}" aria-pressed="${selected}"
              ${action('grammar-answer', `data-index="${index}" data-choice="${choice}"`)}>${escapeHtml(option)}</button>`;
          }).join('')}</div>
          <p class="grammar-feedback ${answer === correct ? 'right' : 'try'}" role="status">${answer === undefined ? '' : answer === correct ? escapeHtml(reason) : 'Try another answer.'}</p>
        </fieldset>`;
      }).join('')}
      ${completed ? `<span class="story-read">${icon('check')} Lesson complete</span>`
        : button('Finish grammar lesson' + icon('check'), 'finish-grammar', 'primary', `data-id="${id}" ${ready ? '' : 'disabled'}`)}
    </section>`;
}

function sectionIntro(title, description) {
  return `<div class="page-intro"><h1>${title}</h1><p>${description}</p></div>`;
}

function practiceView() {
  const lessons = getLessons(courseData());
  const choices = [...new Set([...state.review, ...state.completed, currentLesson()?.id].filter(Boolean))];
  return `${sectionIntro('Practice', 'Review past topics with listening, translation and fill-in-the-blank exercises.')}
    <div class="feature-panel">
      <span class="card-icon purple">${icon('headphones')}</span>
      <div><h2>Quick review</h2><p>Four questions from a topic you’ve started.</p></div>
      ${button('Start review' + icon('arrow-right'), 'review', 'primary', `data-id="${choices[0]}"`)}
    </div>
    <div class="section-title subheading"><div><h2>Review by topic</h2></div></div>
    <div class="list-panel">${choices.map((id) => {
      const lesson = lessons.find((item) => item.id === id);
      if (!lesson) return '';
      return `<button class="list-row" ${action('review', `data-id="${id}"`)}>
        <span class="row-icon">${icon(lesson.icon)}</span><span><strong>${lesson.name}</strong><small>4 questions</small></span>${icon('chevron-right')}</button>`;
    }).join('')}</div>`;
}

function vocabulary() {
  const course = courseData();
  const byPhrase = new Map();
  for (const lesson of getLessons(course)) {
    if (!state.completed.includes(lesson.id)) continue;
    for (const [word, meaning] of lesson.phrases) byPhrase.set(word, meaning);
  }
  byPhrase.set(course.word[0], course.word[2]);
  return [...byPhrase];
}

function wordRows() {
  const words = vocabulary().filter(([word, meaning]) =>
    (wordFilter !== 'saved' || state.bookmarks.includes(word)) &&
    normalize(word + ' ' + meaning).includes(normalize(wordQuery))
  );
  return words.length ? words.map(([word, meaning]) => {
    const saved = state.bookmarks.includes(word);
    return `<div class="list-row">
      <button class="row-icon icon-button" aria-label="Hear ${escapeHtml(word)}" ${action('speak', `data-word="${escapeHtml(word)}"`)}>${icon('volume')}</button>
      <span><strong lang="${state.course}">${escapeHtml(word)}</strong><small>${escapeHtml(meaning)}</small></span>
      <button class="icon-button bookmark ${saved ? 'saved' : ''}" aria-label="${saved ? 'Remove' : 'Save'} ${escapeHtml(word)}" aria-pressed="${saved}" ${action('bookmark', `data-word="${escapeHtml(word)}"`)}>${icon('bookmark')}</button>
    </div>`;
  }).join('') : `<p class="empty">${wordQuery ? 'No words match your search.' : 'Save a word to find it here.'}</p>`;
}

function wordsView() {
  return `${sectionIntro('Vocabulary', 'Hear, search and save words from completed lessons.')}
    <div class="toolbar">
      <div class="tabs" aria-label="Vocabulary filter">
        <button ${action('filter', 'data-filter="course"')} aria-pressed="${wordFilter === 'course'}">All words</button>
        <button ${action('filter', 'data-filter="saved"')} aria-pressed="${wordFilter === 'saved'}">Saved</button>
      </div>
      <label class="search-field">${icon('search')}<input id="word-search" value="${escapeHtml(wordQuery)}" type="search" aria-label="Search words" placeholder="Search words"></label>
    </div>
    <div class="list-panel" id="word-list">${wordRows()}</div>`;
}

function progressView() {
  const max = Math.max(state.goal, ...state.week.map(({ xp }) => xp));
  return `${sectionIntro('Progress', 'Track completed lessons and XP.')}
    <div class="metrics">
      <section><span class="card-icon gold">${icon('zap')}</span><strong>${state.totalXp}</strong><small>Total XP</small></section>
      <section><span class="card-icon lime">${icon('flag')}</span><strong>${state.completed.length}</strong><small>${courseData().name} lessons</small></section>
      <section><span class="card-icon orange">${icon('flame')}</span><strong>${state.streak}</strong><small>Day streak</small></section>
    </div>
    <section class="chart-panel">
      <h2>Last seven days</h2>
      <div class="chart">${state.week.map(({ day, xp }) => `<div class="chart-day" aria-label="${day}, ${xp} XP">
        <div class="chart-track"><span style="height:${xp / max * 100}%"><b>${xp}</b></span></div><small>${shortDay(day, { weekday: 'short' })}</small>
      </div>`).join('')}</div>
    </section>
    <div class="section-title subheading"><div><h2>Recent activity</h2></div></div>
    <div class="list-panel">${state.history.length ? state.history.map((item) => {
      const course = courses[item.course];
      const lesson = getLessons(course).find(({ id }) => id === item.lesson);
      return `<div class="list-row"><span class="row-icon">${icon(item.mode === 'review' ? 'headphones' : 'check')}</span>
        <span><strong>${lesson?.name || 'Lesson'}</strong><small>${course.name} · ${item.mode === 'review' ? 'Review' : 'Lesson'} · ${shortDay(item.day, { month: 'short', day: 'numeric' })}</small></span>
        <strong class="gold">+${item.xp} XP</strong></div>`;
    }).join('') : '<p class="empty">Finish a lesson to see your activity here.</p>'}</div>`;
}

function settingsView() {
  return `${sectionIntro('Settings', 'Manage your learner profile and daily target.')}
    <form class="settings-panel" id="settings-form">
      <label>Display name<input name="name" value="${escapeHtml(state.name)}" required maxlength="28" autocomplete="nickname"></label>
      <label>Learning language<select name="course">${Object.entries(courses).map(([code, course]) => `<option value="${code}" ${code === state.course ? 'selected' : ''}>${course.name}</option>`).join('')}</select></label>
      <label>Daily XP goal<select name="goal">${[10, 20, 30, 50].map((goal) => `<option value="${goal}" ${goal === state.goal ? 'selected' : ''}>${goal} XP</option>`).join('')}</select></label>
      <div class="sound-setting"><div><strong>Sound effects</strong><p>Answer sounds and celebrations on this device.</p></div>
        <button type="button" class="sound-toggle" role="switch" aria-label="Sound effects" aria-checked="${soundEnabled()}" ${action('toggle-sound')}><span></span></button>
      </div>
      <button type="submit" class="button primary">Save settings</button>
    </form>`;
}
function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const picked = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[picked]] = [copy[picked], copy[index]];
  }
  return copy;
}

function openLesson(id, mode) {
  if (pending) return;
  const lesson = getLessons(courseData()).find((item) => item.id === id);
  if (!lesson || (!state.completed.includes(id) && currentLesson()?.id !== id)) return;
  // Keep the attempt ID with the session so retrying a failed save cannot award XP twice.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const key = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const attemptId = key.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  lessonSession = {
    lesson, mode, attemptId, index: 0, answers: [], input: '', checked: false, revealed: false,
    preview: mode === 'lesson' && !state.completed.includes(id) && lesson.icon !== 'flag',
    questions: makeQuestions(lesson, mode === 'review').map((question) => ({
      ...question, options: shuffle(question.options),
    })),
  };
  window.scrollTo(0, 0);
  focusAfter('#question-title');
  render();
}

function lessonView() {
  const session = lessonSession;
  if (session.preview) {
    return `<main class="lesson-shell">
      <header class="lesson-top">
        <button class="icon-button exit-lesson" ${action('finish')} aria-label="Exit lesson">${icon('x')}</button>
        <span>Lesson preview</span>
      </header>
      <div class="exercise lesson-preview">
        <div class="eyebrow"><span class="online-dot"></span> ${courseData().name.toUpperCase()}</div>
        <h1 id="question-title" tabindex="-1">${session.lesson.name}</h1>
        <p>Read each phrase and tap the speaker to hear how it sounds.</p>
        <div class="list-panel">
          ${session.lesson.phrases.map(([phrase, meaning]) => `<div class="list-row">
            <button class="row-icon icon-button" ${action('speak', `data-word="${escapeHtml(phrase)}"`)} aria-label="Hear ${escapeHtml(phrase)}">${icon('volume')}</button>
            <span><strong lang="${state.course}">${escapeHtml(phrase)}</strong><small>${escapeHtml(meaning)}</small></span>
          </div>`).join('')}
        </div>
        ${button('Start exercises' + icon('arrow-right'), 'exercises')}
      </div>
    </main>`;
  }
  if (session.result) {
    const { score, xp } = session.result;
    return `<main class="lesson-shell result-screen">
      <a class="brand result-brand" href="#learn" ${action('finish')}><span class="brand-mark">${icon('compass')}</span>LingoTrail</a>
      <div class="result-content">
        <div class="result-art">${xp ? celebration() : ''}${illustration(xp ? 'pip' : 'roux')}</div>
        <h1 id="result-title" tabindex="-1">${xp ? session.mode === 'review' ? 'Review complete!' : 'Lesson complete!' : 'Ready for another try?'}</h1>
        ${xp ? '' : '<p>Get at least three questions right to pass this lesson.</p>'}
        <div class="result-metrics"><span>${icon('check')} <strong>${score}/${session.questions.length}</strong> correct</span><span>${icon('zap')} <strong>+${xp}</strong> XP</span></div>
        <div class="result-actions">${button(xp ? 'Continue' + icon('arrow-right') : 'Try again' + icon('arrow-right'), xp ? 'finish' : 'retry')}${xp ? '' : button('Back to path', 'finish', 'secondary')}</div>
      </div>
    </main>`;
  }

  const { index, questions, checked, input, revealed } = session;
  const question = questions[index];
  const correct = checked && normalize(input) === normalize(question.answer);
  const listening = question.type === 'listen';
  const cloze = question.type === 'cloze';
  const typing = question.type === 'translate';
  const [before, after] = cloze ? question.prompt.split('___') : [];
  return `<main class="lesson-shell">
    <header class="lesson-top ${checked && !pending ? 'question-checked' : ''}">
      <button class="icon-button exit-lesson" ${action('finish')} aria-label="Exit lesson">${icon('x')}</button>
      <div class="lesson-progress" role="progressbar" aria-label="Questions completed" aria-valuemin="0" aria-valuemax="${questions.length}" aria-valuenow="${index + Number(checked)}"><span style="--prior:${index / questions.length * 100}%;width:${(index + Number(checked)) / questions.length * 100}%"></span></div>
      <span>${index + 1} / ${questions.length}</span>
    </header>
    <form class="exercise" id="exercise-form">
      <div class="eyebrow"><span class="online-dot"></span> ${session.lesson.name.toUpperCase()}</div>
      <h1 id="question-title" tabindex="-1">${cloze ? 'Fill in the blank' : listening ? 'Listen and choose' : typing ? `Write this in ${courseData().name}` : 'What does this mean?'}</h1>
      ${cloze ? `<div class="cloze-prompt">
        <p lang="${state.course}">${escapeHtml(before)}<span id="cloze-blank" class="cloze-blank ${checked ? correct ? 'filled correct' : 'filled incorrect' : input ? 'filled' : ''}" aria-label="${input ? escapeHtml(input) : 'blank'}">${escapeHtml(input)}</span>${escapeHtml(after)}</p>
        <p class="cloze-hint">${escapeHtml(question.hint)}</p>
      </div>` : `
      <div class="prompt">
        ${typing ? '' : `<button type="button" class="audio-button" aria-label="Play the phrase" ${action('speak', `data-word="${escapeHtml(question.phrase)}"`)}>${icon(listening ? 'audio-lines' : 'volume')}</button>`}
        ${!listening || revealed ? `<strong lang="${typing ? 'en' : state.course}">${escapeHtml(question.prompt)}</strong>` : `<button class="text-button" type="button" ${action('reveal')}>Show phrase</button>`}
      </div>
      `}
      ${typing ? `<label class="answer-label" for="translation">Your translation</label><input class="translation" id="translation" name="answer" placeholder="Type your answer" value="${escapeHtml(input)}" maxlength="200" ${checked ? 'readonly' : ''} autocomplete="off">` :
      `<div class="options">${question.options.map((option, i) => {
        const selected = input === option;
        const verdict = checked && option === question.answer ? 'correct' : checked && selected ? 'incorrect' : selected ? 'selected' : '';
        return `<button type="button" class="option ${verdict}" aria-pressed="${selected}" aria-keyshortcuts="${i + 1}" ${checked ? 'disabled' : ''} ${action('option', `data-answer="${escapeHtml(option)}"`)}><span aria-hidden="true">${i + 1}</span>${escapeHtml(option)}</button>`;
      }).join('')}</div>`}
      <div class="exercise-bottom ${checked ? correct ? 'feedback-good' : 'feedback-bad' : ''}">
        <div class="feedback" aria-live="polite">${checked ? correct ? '<strong>Nicely done!</strong>' : `<strong>Keep going!</strong><small>Answer: ${escapeHtml(question.answer)}</small>` : ''}</div>
        <button id="check-answer" class="button primary" type="submit" ${!input.trim() || pending ? 'disabled' : ''}>${pending ? 'Saving…' : checked ? 'Continue' : 'Check'} ${icon(checked ? 'arrow-right' : 'check')}</button>
      </div>
    </form>
  </main>`;
}

function celebration() {
  const pieces = [[-124, -55], [-94, -100], [-65, -75], [-46, -122], [0, -135], [31, -106], [62, -139], [87, -104], [112, -69], [128, -39]];
  return `<div class="celebration" aria-hidden="true">${pieces.map(([x, y], index) =>
    `<i style="--x:${x}px;--y:${y}px;--turn:${index * 41}deg;--delay:${index % 4 * 36}ms"></i>`).join('')}</div>`;
}

function speak(word) {
  if (isNative) {
    const { locale, name } = courseData();
    speakOnDevice(word, locale).catch(() => toast(`Check your device's ${name} text-to-speech settings.`));
    return;
  }
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    toast('Pronunciation audio is unavailable in this browser.');
    return;
  }
  const speech = new SpeechSynthesisUtterance(word);
  speech.lang = courseData().locale;
  const voices = speechSynthesis.getVoices();
  const voice = voices.find((item) => item.lang === speech.lang) || voices.find((item) => item.lang.startsWith(state.course));
  if (voices.length && !voice) {
    toast(`Install a ${courseData().name} voice in your device settings to hear pronunciation.`);
    return;
  }
  if (voice) speech.voice = voice;
  speech.rate = 0.85;
  speech.onerror = (event) => {
    if (!['interrupted', 'canceled'].includes(event.error)) toast('Pronunciation audio is unavailable on this device.');
  };
  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
}

function focusAfter(selector) {
  // Rendering replaces the focused element. Move focus to its replacement after the new view is in the DOM.
  onNextPaint = () => app.querySelector(selector)?.focus({ preventScroll: true });
}

function navigate() {
  const [hash, id] = location.hash.slice(1).split('/');
  const oldPage = page;
  const previousStory = storyId;
  const previousGrammar = grammarId;
  page = Object.hasOwn(labels, hash) ? hash : 'learn';
  storyId = page === 'stories' ? id : undefined;
  grammarId = page === 'grammar' ? id : undefined;
  if (previousGrammar !== grammarId) grammarAnswers = [];
  if (lessonSession) stopSpeech();
  lessonSession = undefined;
  courseMenu = false;
  if (oldPage !== page || previousStory !== storyId || previousGrammar !== grammarId) window.scrollTo(0, 0);
  if (storyId) focusAfter('.story-heading h1');
  if (grammarId) focusAfter('.grammar-heading h1');
  if (state) render();
}

function finishLesson() {
  lessonSession = undefined;
  stopSpeech();
  window.scrollTo(0, 0);
  render();
}

async function update(route, body, message, sound) {
  if (pending) return;
  pending = true;
  try {
    const data = await request(route, body);
    state = data.state;
    render();
    if (sound) cue(sound);
    if (message) toast(message);
  } catch (error) {
    toast(error.message);
  } finally {
    pending = false;
  }
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (courseMenu && !event.target.closest('.course-selector')) {
    courseMenu = false;
    const menu = app.querySelector('.dropdown');
    menu?.remove();
    app.querySelector('.course-button')?.setAttribute('aria-expanded', 'false');
  }
  if (!target || (!state && target.dataset.action !== 'reload')) return;
  const { action: type, course, id, filter, word, answer } = target.dataset;
  switch (type) {
    case 'course-menu':
      courseMenu = !courseMenu;
      focusAfter('.course-button');
      render();
      break;
    case 'switch-course':
      courseMenu = false;
      wordQuery = '';
      wordFilter = 'course';
      if (course !== state.course) grammarAnswers = [];
      render();
      if (course !== state.course) update('settings', { name: state.name, goal: state.goal, course }, `Switched to ${courses[course].name}.`);
      break;
    case 'start':
    case 'review':
      openLesson(id, type === 'start' ? 'lesson' : 'review');
      break;
    case 'exercises':
      lessonSession.preview = false;
      focusAfter('#question-title');
      render();
      break;
    case 'open-practice':
      location.hash = 'practice';
      break;
    case 'speak':
      speak(word);
      break;
    case 'gloss':
      showGloss(target);
      break;
    case 'read-story':
      update('reading', { course: state.course, story: id }, 'Story marked as read.', 'correct');
      break;
    case 'grammar-answer': {
      const { index, choice } = target.dataset;
      const lesson = grammar[state.course].find(({ id }) => id === grammarId);
      grammarAnswers[index] = Number(choice);
      cue(grammarAnswers[index] === lesson.checks[index][2] ? 'correct' : 'retry');
      focusAfter(`[data-action="grammar-answer"][data-index="${index}"][data-choice="${choice}"]`);
      render();
      break;
    }
    case 'finish-grammar':
      update('grammar', { course: state.course, lesson: id, answers: grammarAnswers }, 'Grammar lesson complete.', 'finish');
      break;
    case 'toggle-sound':
      setSoundEnabled(!soundEnabled());
      target.setAttribute('aria-checked', String(soundEnabled()));
      break;
    case 'filter':
      wordFilter = filter;
      focusAfter(`[data-filter="${filter}"]`);
      render();
      break;
    case 'bookmark':
      update('bookmark', { word, saved: !state.bookmarks.includes(word) });
      break;
    case 'option':
      if (lessonSession.input !== answer) cue('tap');
      lessonSession.input = answer;
      app.querySelectorAll('.option').forEach((option) => {
        option.classList.toggle('selected', option === target);
        option.setAttribute('aria-pressed', String(option === target));
      });
      const blank = app.querySelector('#cloze-blank');
      if (blank) {
        blank.classList.add('filled');
        blank.textContent = answer;
        blank.setAttribute('aria-label', answer);
      }
      app.querySelector('#check-answer').disabled = false;
      break;
    case 'reveal':
      lessonSession.revealed = true;
      focusAfter('.audio-button');
      render();
      break;
    case 'finish':
      event.preventDefault();
      if (!pending) finishLesson();
      break;
    case 'retry':
      openLesson(lessonSession.lesson.id, lessonSession.mode);
      break;
    case 'reload':
      location.reload();
      break;
  }
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'word-search') {
    wordQuery = event.target.value;
    app.querySelector('#word-list').innerHTML = wordRows();
  } else if (event.target.id === 'translation' && lessonSession) {
    lessonSession.input = event.target.value;
    app.querySelector('#check-answer').disabled = !lessonSession.input.trim();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activeGloss) closeGloss();
  if (lessonSession && !lessonSession.checked && /^[1-4]$/.test(event.key) && !event.altKey && !event.ctrlKey && !event.metaKey) {
    const option = app.querySelector(`.option[aria-keyshortcuts="${event.key}"]`);
    if (option) {
      event.preventDefault();
      option.focus();
      option.click();
    }
  }
  if (event.key === 'Escape' && courseMenu) {
    courseMenu = false;
    focusAfter('.course-button');
    render();
  }
});

// The exercise uses one submit button for checking, moving to the next question, and saving the final attempt.
document.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  if (pending) return;
  if (form.id === 'settings-form') {
    const data = Object.fromEntries(new FormData(form));
    await update('settings', { ...data, goal: Number(data.goal) }, 'Settings saved.');
    return;
  }
  if (form.id !== 'exercise-form' || !lessonSession?.input.trim()) return;
  const session = lessonSession;
  if (!session.checked) {
    cue(normalize(session.input) === normalize(session.questions[session.index].answer) ? 'correct' : 'retry');
    session.answers.push(session.input.trim());
    session.checked = true;
    focusAfter('#check-answer');
    render();
    return;
  }
  if (session.index + 1 < session.questions.length) {
    Object.assign(session, { index: session.index + 1, input: '', checked: false, revealed: false });
    focusAfter('#question-title');
    render();
    return;
  }
  pending = true;
  render();
  try {
    const response = await request('attempt', {
      attemptId: session.attemptId, course: state.course, lesson: session.lesson.id,
      mode: session.mode, answers: session.answers, questionSet: 2,
    });
    state = response.state;
    session.result = response.result;
    cue(response.result.xp ? 'finish' : 'retry');
    focusAfter('#result-title');
  } catch (error) {
    toast(error.message);
    focusAfter('#check-answer');
  } finally {
    pending = false;
    render();
  }
});

window.addEventListener('hashchange', navigate);
try {
  state = await request('state');
  navigate();
} catch (error) {
  app.innerHTML = `<main class="startup-error"><h1>LingoTrail couldn’t connect</h1><p>${escapeHtml(error.message)}</p>${button('Try again', 'reload')}</main>`;
}
