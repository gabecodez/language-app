# Contributing to LingoTrail

Run `npm ci` using the Node version in `.node-version`. Use `npm run dev:static` for the local-first app and `npm run dev` for the SQLite-backed edition.

For a course change, check the affected lesson or story in the app. For a shared interface change, check a narrow phone viewport and a desktop viewport. When changing progress logic, run `npm test` and verify both the static and self-hosted builds. When changing a native plugin or native project, run the corresponding sync and build commands in the README.

Open a pull request with a short description and the checks you ran. Include a screenshot or recording for visual changes. Include the affected device, browser, course, and reproduction steps in bug reports.
