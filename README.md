# ConjuLibre

**Free, offline Spanish conjugation practice.** An open-source study app for European Spanish, with 2,000 base verbs, curated pronominal variants, adaptive flashcards and a searchable grammar and conjugation reference.

**[Open the web app](https://librelabu.github.io/ConjuLibre/)** · [Android releases](https://github.com/librelabu/ConjuLibre/releases) · [Installation guide](docs/INSTALL.md)

The web app and official signed Android releases are available now.

ConjuLibre is the open-source successor to the personal Verbo study app. The study interface uses a single flashcard, angular colour-coded tense labels, a continuous daily goal and rounded Nunito typography.

## Screenshots

<img src="fastlane/metadata/android/en-US/images/phoneScreenshots/01-practice.png" alt="Practice" width="180">
<img src="fastlane/metadata/android/en-US/images/phoneScreenshots/02-verbs.png" alt="Verb library" width="180">
<img src="fastlane/metadata/android/en-US/images/phoneScreenshots/03-reference.png" alt="Reference" width="180">
<img src="fastlane/metadata/android/en-US/images/phoneScreenshots/04-history.png" alt="History" width="180">
<img src="fastlane/metadata/android/en-US/images/phoneScreenshots/05-settings.png" alt="Settings" width="180">

## Features
- Self-rated flashcards: tap to reveal, then mark correct or incorrect. Practice adapts to your review history.
- Eleven simple practice tenses, European Spanish pronouns including vosotros, and configurable verb groups, frequency ranges and irregularity filters.
- Separate pronominal meanings, review rankings and verb-form selection; variants share their base verb frequency rank.
- Practice selector for conjugation, grammar and My Decks, with quick review shortcuts, independent review histories and a configurable startup set.
- Local delimited-text imports with optional headers, flexible separators, preview and per-deck CSV save and copy. Bilingual grammar and custom decks have a saved direction switch; verb conjugation can show either language or both. Review progress stays with each card. Grammar and custom-deck history include aggregate overviews and individual card rankings; archived decks can be included on demand. Includes a replayable first-launch tour.
- Bilingual Spanish/English search, frequency or alphabetical sorting, expandable conjugation tables and irregular-form highlighting.
- Compound tense reference, participles and gerunds, plus grammar, word formation and verb-family guides.
- Daily goals, a seven-day study history, three-star mastery, weakest-tense practice, saved verbs and progress backup/reset.
- Dark/light themes, compact/comfortable typography, back navigation and optional local Spanish pronunciation.
- No ads, accounts, analytics or Android internet permission.

The interface and card translations are available in English, German (beta) and French (beta), chosen separately in Settings; the target language is Spanish. See the [localization guide](docs/LOCALIZATION.md) to correct a translation or add a language.

## Installation

Use the [live web app](https://librelabu.github.io/ConjuLibre/) or install it as a PWA. For Android 7.0 or later, use the signed APK from GitHub Releases. See [installation and verification instructions](docs/INSTALL.md), including Obtainium and progress backups. F-Droid inclusion is planned, not confirmed.

## Web development

The application entry point is [web/index.html](web/index.html). Keep the complete `web/` directory together and open its index directly for offline study. For installation as a progressive web app (PWA), serve the complete `web/` directory on an HTTPS static host. Open it in Safari on iOS, use Share → Add to Home Screen, and open it online until offline files are cached. For local development:

```sh
python3 -m http.server 8000 --directory web
```

Open http://localhost:8000. Progress is stored on the current browser/device. Moving from Verbo? Export your progress as JSON (or use the text backup) in Verbo, then import in ConjuLibre settings. The Android package and web storage key are new so neither app overwrites the other.

The tour uses static, local PNG screenshots so it works offline and does not depend on nested app layouts. Before release, and after changing a visible tour screen, run `node scripts/update-tour-previews.cjs` with Chromium installed (or set `CHROME_BIN`), then inspect the four screenshots in the tour. The script captures the current app using isolated temporary browser profiles with demo data and updates the service-worker cache key. Run `node scripts/update-tour-previews.cjs --require-current` before release to reject previous-release images. The tour-visuals and browser layout tests check local image integrity and display.

### Source layout and portable builds

The browser/PWA and Android WebView use the same local files. There is no JavaScript package manager, transpiler, module loader or network fetch for the study data.

- `web/index.html` — navigation and ordered script entry points.
- `web/styles.css` and `web/assets/` — themes, Nunito fonts and tour screenshots.
- `web/js/conjugation.js` — European Spanish conjugation rules.
- `web/data/` — licensed ranked catalogue, stable pronominal keys, family definitions, offline notices and screenshot metadata.
- `web/locales/en/`, `web/locales/de/` and `web/locales/fr/` — interface text, verb meanings, tense labels and grammar/reference content in each language.
- `web/js/` — state, review logic, library, navigation, settings, CSV decks, history and startup.

After changing a bundled web asset, run `node scripts/update-web-cache.cjs` to refresh the explicit offline allowlist and cache key. The offline test verifies both. Existing PWA clients can finish using the previous version before an updated worker becomes active; close and reopen all app windows to receive the new version.

For a portable single-file offline copy (rather than an installable PWA), run:

```sh
node scripts/build-standalone.cjs /path/to/ConjuLibre.html
```

The generated copy is not a second source of truth. It embeds the same code, fonts, screenshots and licences and uses its browser's local storage; use backup/restore to move progress. Do not edit the generated file or place it in `web/`.

## Android build

- Application ID: `org.conjulibre.app`
- Target/compile SDK 36; minimum SDK 24 (Android 7.0)
- Android Gradle Plugin 8.13.2, Gradle 8.13, JDK 17, SDK Build Tools 35.0.0.
- No third-party runtime Android libraries; the wrapper uses Android's WebView and TextToSpeech APIs.

Install the Android command-line SDK, the platform/build tools above, Gradle 8.13 and a JDK 17. Set `ANDROID_HOME` to the SDK location. From the project root:

```sh
gradle --no-daemon :app:assembleDebug
gradle --no-daemon :app:lintRelease :app:assembleRelease :app:bundleRelease
```

The debug APK is under `app/build/outputs/apk/debug/` and is for testing only. The release outputs are unsigned until the distributor signs them. Never commit signing keys. No production signing key is included. See [release checklist](docs/RELEASE.md) for first-release validation.

GitHub Actions runs the tests and Android build once the source is pushed. Native builds and physical-device smoke tests have passed. Each new signed release must be verified against its exact source commit before publication.

## Tests and data

Node.js 22, no npm dependencies:

```sh
for test in tests/*.cjs; do node "$test" || exit $?; done
```

The tests cover the conjugation engine, practice/reveal and ratings, history and backup migration, temporary practice modes, navigation, attribution and licence notices, and offline service-worker behavior using mocked browser APIs. See [data provenance and accuracy](docs/DATA.md) for details and the optional independent data audit. These are not exhaustive linguistic or native-device tests.

## Contributing

Contributions to Spanish forms, translations, documentation, accessibility and platform support are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [PRIVACY.md](PRIVACY.md).

## License

ConjuLibre's original software, UI, examples and artwork are **GNU GPL-3.0-only**, see [LICENSE](LICENSE). The verb catalogue and frequency table use the separately licensed **CC BY-SA 4.0** data terms, and the independent source datasets are attributed in [docs/DATA.md](docs/DATA.md). Nunito is distributed under the **SIL Open Font License 1.1** ([license](LICENSES/OFL-1.1-Nunito.txt)). All relevant notices must accompany redistribution; no third-party app code or branding is used as part of the application.
