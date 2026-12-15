# LingoTrail

LingoTrail teaches introductory Spanish and French to English speakers. Each course has 12 lessons across three units, plus translation and listening exercises, vocabulary, stories, grammar quizzes, and progress tracking.

[Play in your browser](https://gabecodez.github.io/language-app/) · [Download test builds from GitHub Actions](https://github.com/gabecodez/language-app/actions/workflows/build.yml) · [Contribute](CONTRIBUTING.md)

The public web app saves progress in the current browser. Android and iOS save progress on the device and can run lessons offline. Pronunciation depends on the voices available on the device. Progress is independent across browsers, installations, and the self-hosted edition.

## Web and mobile builds

Use Node.js 22.21.1 or later. `.node-version` lists the version used in CI.

```sh
npm ci
npm run dev:static   # Preview the public web and mobile experience
npm run build:static # Write a deployable site to dist-static/
```

| Target | Build |
| --- | --- |
| Android | Install [Android Studio](https://capacitorjs.com/docs/v8/getting-started/environment-setup), JDK 21 and Android SDK 36. Run `npm run sync:android`, then run `./gradlew assembleDebug` from `android/` (`gradlew.bat` on Windows). The APK is in `android/app/build/outputs/apk/debug/`. |
| iOS | On a Mac with Xcode 26, run `npm run sync:ios` and open `ios/App/App.xcodeproj`. Select the `App` scheme and run on an iOS simulator. |

Successful workflow runs upload an Android debug APK and an iOS simulator app. Test the iOS build by unzipping it and running `xcrun simctl install booted App.app` with a simulator open. Physical iOS devices require a signed build. Google Play and App Store distribution require store accounts and release signing.

## Self-host from source

```sh
npm ci
npm run build
npm start
```

Open [http://localhost:5173](http://localhost:5173). For local development, run `npm run dev`.

## Run with Docker Compose

```sh
docker compose up --build -d
```

Open the same address. Compose keeps SQLite data in the `learning-data` volume across container restarts and rebuilds.

## Configuration

| Variable | Default | Use |
| --- | --- | --- |
| `HOST` | `0.0.0.0` | Server listen address |
| `PORT` | `5173` | Server listen port |
| `DATA_DIR` | `./data` | Directory containing the SQLite database. The container uses `/data`. |
| `COOKIE_SECURE` | unset | Set to `1` when serving the app over HTTPS. |

The server creates a profile per browser and identifies it with a cookie. Progress persists on the server while that browser can access its profile cookie. Separate browsers and devices create separate profiles. The app has no sign-in or account recovery. Pronunciation uses the browser’s speech synthesis and depends on available device voices. Listening exercises include a show-phrase control.

Course content lives in `src/courses.js`. For a filesystem backup, stop the app and copy the SQLite data directory or Docker volume contents.

Run the persistence and lesson-unlock integration test with `npm test`.

## Artwork and sound

Pip and Roux are drawn in Canvas in `src/characters.js`. The app plays synthesized sound cues for answers and lesson completion. Learners can mute effects from Settings. Celebration motion follows the device’s reduced-motion preference.
