# Developing LingoTrail

Use the Node version in [`.node-version`](../.node-version) and install dependencies with `npm ci`.

| Command | Purpose |
| --- | --- |
| `npm run dev:static` | Run the local-first browser edition with Vite. Use this to preview the mobile UI. |
| `npm run dev` | Run the Node API and Vite together for the SQLite-backed edition. |
| `npm test` | Check the local progress implementation and exercise the self-hosted API against a temporary SQLite database. |
| `npm run build` | Build the self-hosted site into `dist/`. Run `npm start` to serve it with the API. |
| `npm run build:static` | Build the Pages and mobile bundle into `dist-static/` with relative asset URLs. |
| `npm run sync:android` and `npm run sync:ios` | Build and copy the static bundle into the corresponding native project. |

## Where to make changes

| File | Responsibility |
| --- | --- |
| [`src/app.js`](../src/app.js) and [`src/styles.css`](../src/styles.css) | Navigation, lesson sessions, rendering, and responsive layout. |
| [`src/courses.js`](../src/courses.js), [`src/stories.js`](../src/stories.js), and [`src/grammar.js`](../src/grammar.js) | Spanish and French content. The same modules run in the UI and validate progress. |
| [`src/progress-rules.js`](../src/progress-rules.js) | Shared validation, lesson prerequisites, scoring, XP, and streak calculations. |
| [`src/platform.js`](../src/platform.js) and [`src/local-progress.js`](../src/local-progress.js) | Select a storage backend and handle local progress. Browsers use local storage. Native builds use Capacitor Preferences and the system text-to-speech engine. |
| [`server.js`](../server.js) | HTTP API, cookie-based profiles, SQLite, and built-file serving for self-hosting. |

### Editing courses

- Keep existing course codes, lesson order, story IDs, and grammar IDs stable. Lesson IDs follow `unit-lesson`, so moving a lesson can change which lesson existing progress refers to.
- Lesson phrases use `phrase|English meaning`. Each lesson supplies four phrases, and its final cloze question has a prompt with `___`, a correct answer, an English hint, and distractors.
- In stories, use `|` between text fragments and `~` between a fragment’s text, gloss, and optional usage note. In grammar quizzes, the correct option is a zero-based index.
- Verify both the question and answer in the UI after editing. Check translation accents, punctuation, cloze word forms, and the story’s tap-to-define fragments.

### Self-hosted HTTP API

The server identifies the profile with the `trail` cookie. Keep that cookie across requests. The optional `X-Trail-Timezone` header accepts an IANA time zone such as `America/New_York` for streak and XP dates. Send mutations as JSON with `Content-Type: application/json`.

| Method and path | Input |
| --- | --- |
| `GET /api/state` | Return the active profile, current course, and progress. |
| `POST /api/settings` | `name`, `course` (`es` or `fr`), and `goal` (`10`, `20`, `30`, or `50`). |
| `POST /api/bookmark` | `word` in the active course and Boolean `saved`. |
| `POST /api/attempt` | `course`, `lesson`, `mode` (`lesson` or `review`), `attemptId`, `answers` in question order, and `questionSet`. Current clients send `questionSet: 2`. Reuse an attempt ID if retrying the same submission. |
| `POST /api/reading` | `course` and `story` ID. |
| `POST /api/grammar` | `course`, `lesson` ID, and `answers` as option indexes in question order. |

Mutations return `{ state }`. Attempts also return `result` with the `score` and `xp` awarded. Request errors return `{ error }` and a non-2xx status. The Pages edition and native apps run equivalent progress operations locally.

## Before opening a pull request

Run the tests and both web builds. Check a phone-width viewport and a desktop viewport for UI changes. For persistence changes, complete a lesson, reload, and confirm the XP and unlocked lesson. For native changes, sync and build the affected app. Record which checks ran in the PR.
