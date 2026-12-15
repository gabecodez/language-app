# Deploying LingoTrail

## Public web app

The [build workflow](../.github/workflows/build.yml) tests and builds the web app on pull requests and pushes to `main`. Successful web builds on `main` publish `dist-static/` to [GitHub Pages](https://gabecodez.github.io/language-app/).

To publish from a fork, enable **GitHub Actions** as the publishing source under **Settings → Pages**, then run **Build and deploy** on `main`. To use another static host, run `npm ci && npm run build:static` and publish the contents of `dist-static/`. [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Self-hosted web app

From source, run `npm ci`, `npm run build`, then `npm start`. With Compose, run `docker compose up --build -d`. Both editions listen on port `5173` by default. Use a persistent data directory or Docker volume for SQLite.

| Variable | Default | Purpose |
| --- | --- | --- |
| `HOST` | `0.0.0.0` | HTTP listen address. |
| `PORT` | `5173` | HTTP listen port. Update the Compose port mapping if you change the port inside the container. |
| `DATA_DIR` | `./data`, or `/data` in Docker | Directory containing `lingotrail.sqlite` and its sidecar files. |
| `COOKIE_SECURE` | unset | Set to `1` when the public URL uses HTTPS. |

For public self-hosting, terminate HTTPS at your reverse proxy and pass traffic to the Node service. For a filesystem backup, stop the service and copy the entire SQLite data directory or volume. Restore it with the service stopped and ensure the Node process can write to the directory before restarting.

If the app reports missing built files, run `npm run build` before restarting. If progress resets after a container replacement, check that the `learning-data` volume still mounts at `/data`. If progress resets on every request, check browser cookie settings and the `COOKIE_SECURE` setting for your URL.

## Android and iOS builds

Open a successful [workflow run](https://github.com/gabecodez/language-app/actions/workflows/build.yml) on `main` and download its artifacts. GitHub requires sign-in to download Actions artifacts.

| Artifact | How to try it |
| --- | --- |
| `lingotrail-android-debug` | Extract `app-debug.apk` and install it on an Android 7.0+ test device or emulator with `adb install app-debug.apk`. |
| `lingotrail-ios-simulator` | On a Mac, unzip the artifact and the enclosed ZIP. Start an iOS simulator, then run `xcrun simctl install booted App.app` from the extracted folder and open LingoTrail. |

To build locally, follow the [target commands in the README](../README.md#web-and-mobile-builds). Sync the native project again after changing any web code or Capacitor plugins. If an Android debug install fails with a signature mismatch, use a build signed with the same key as the installed copy. Uninstalling the old copy to try a new signature can remove its progress.

For device or store distribution, configure release signing in Android Studio or Xcode. The repository’s build workflow produces a debug APK and a simulator app. Store publication requires the corresponding developer account, signing assets, and store listing.
