# Development guide

The web app and the Android app use the same files in `web/`. There is no package manager, framework, bundler or build step for the web app, and it never fetches study data from the network.

## Run it

```sh
python3 -m http.server 8000 --directory web
```

Open http://localhost:8000. You can also open `web/index.html` directly, but installing the app and offline caching need HTTP or HTTPS. Use a separate browser profile for testing, so your own progress stays untouched.

## Source layout

| Path | Contents |
|---|---|
| `web/index.html` | Navigation and the ordered list of scripts |
| `web/styles.css`, `web/assets/` | Themes, Nunito fonts and tour screenshots |
| `web/js/conjugation.js` | Conjugation rules for European Spanish |
| `web/js/conjugation-it.js`, `web/js/conjugation-fr.js` | Conjugation rules for Italian and French |
| `web/js/study-language.js`, `web/js/study-italian.js`, `web/js/study-french.js` | Choice of study language; separate progress; Italian or French content in place of Spanish |
| `web/js/i18n.js` | App and card language |
| `web/js/word-search.js` | Verbs and vocabulary switch, vocabulary search and the scroll handle of long lists |
| `web/js/` | Practice, review, library, reference, history, decks, settings and startup |
| `web/data/` | Verb ranking, *-se* variants, verb families, example sentence endings, levels, vocabulary themes and licence notices |
| `web/locales/` | Interface text, verb meanings and grammar content for each language |
| `web/sw.js` | Offline cache |
| `app/` | Android wrapper around the same web files |
| `tests/`, `scripts/`, `tools/` | Tests, maintenance scripts and data tools |

Scripts are loaded in order as classic scripts, so the app also works from local files. Keep the order in `web/index.html`.

Stored data and backups keep Spanish progress at the top level, as every released version expects, Italian progress under `italian` and French progress under `french`. Changing the study language reloads the app.

Saved progress refers to verb keys, tense IDs and grammar card IDs. Never change, reuse or remove a released ID.

## After changing web files

Update the offline file list and cache key:

```sh
node scripts/update-web-cache.cjs
```

If a screen shown in the introduction changed, retake its screenshots, which are taken once for each studied language. This needs Chromium or Chrome, or `CHROME_BIN` pointing to it:

```sh
node scripts/update-tour-previews.cjs
node scripts/update-tour-previews.cjs --require-current
```

App icons are drawn from `scripts/app-icon.cjs`. After changing it, redraw every web, Android and store icon, then update the cache key. This also needs Chromium or Chrome:

```sh
node scripts/update-icons.cjs
```

An installed web app keeps its current version until every window is closed, then opens the new one.

## Test

Tests need Node.js 22 and no other packages:

```sh
for test in tests/*.cjs; do node "$test" || exit $?; done
```

They cover conjugation, practice and ratings, history, backups, decks, navigation, languages, attribution and offline behaviour. The layout test runs in Chromium or Chrome and is skipped if neither is installed, but it always runs on GitHub. Automated tests do not replace trying a release on a real phone.

## Single-file copy

This creates one HTML file with everything inside, useful for previews:

```sh
node scripts/build-standalone.cjs /path/to/ConjuLibre.html
```

Do not edit that file or save it in `web/`.

## Build for Android

| | |
|---|---|
| Application ID | `org.conjulibre.app` |
| Android versions | minimum SDK 24 (Android 7.0), target and compile SDK 36 |
| Tools | JDK 17, Gradle 8.13, Android Gradle Plugin 8.13.2, Build Tools 35.0.0 |
| Libraries | none beyond the Android SDK |

Set `ANDROID_HOME` to your Android SDK, then run from the project root:

```sh
gradle --no-daemon :app:assembleDebug
gradle --no-daemon :app:lintRelease :app:assembleRelease :app:bundleRelease
```

The debug APK in `app/build/outputs/apk/debug/` is for testing only. Release builds are unsigned until they go through the protected signing workflow. Never commit signing keys.

GitHub runs the tests and Android builds for every pull request. Merging to `main` publishes the web app. See the [release checklist](RELEASE.md) and [GitHub release procedure](GITHUB-RELEASES.md).
