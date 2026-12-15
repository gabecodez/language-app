# Working on LingoTrail

- Run `npm ci` with the Node version in `.node-version`. Use `npm test`, `npm run build`, and `npm run build:static` before submitting shared app changes.
- Read [the development guide](docs/development.md) for the API contract and course content formats and [the deployment guide](docs/deployment.md) for hosting and mobile builds. Update the relevant guide when changing a documented command or behavior.
- `src/app.js` and `src/styles.css` render the shared UI. Courses, stories, and grammar live in `src/courses.js`, `src/stories.js`, and `src/grammar.js`.
- `src/platform.js` selects persistence. The public web app and native builds use `src/local-progress.js`. The self-hosted build uses `server.js` with SQLite. Keep validation, scoring, and calendar rules in `src/progress-rules.js` so the two storage paths agree.
- `npm run sync:android` and `npm run sync:ios` rebuild the static bundle before copying it into the native projects. Commit native source and project settings. Keep generated assets, local databases, and signing material out of Git.
- Preserve course, lesson, story, and grammar IDs when editing content. Saved progress references these IDs.
- The `Build and deploy` workflow checks web and mobile builds. GitHub Pages deploys from `main`.
