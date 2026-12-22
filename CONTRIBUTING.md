# Contributing to ConjuLibre

Thank you for helping make language learning accessible and free.

- Use the issue tracker for bug reports, conjugation corrections, translation proposals and feature ideas. Search existing issues first.
- For conjugation corrections, include the infinitive, tense, person, displayed answer, expected answer and source. For display bugs, include the device/browser, theme and screen size. Avoid sharing private progress backups publicly.
- Keep the flashcard page simple. Daily goal, infinitive, definition, tense, pronoun, reveal and self-rating are the central interaction. Detailed progress belongs in History.
- After editing files under `web/`, run `node scripts/update-web-cache.cjs` to update the offline cache manifest and key. Run the Node tests and test the changed UI offline in a WebView/browser. If changing native code, run the Android lint and build commands in the [development guide](docs/DEVELOPMENT.md).
- Use small, focused pull requests. Preserve GPL-3.0-only notices, CC data attribution and OFL font terms. By submitting original code or text, you agree to license the contribution under the project's applicable license. For contributed third-party data, identify its original source and licence before including it.
- For new language support, see [docs/LOCALIZATION.md](docs/LOCALIZATION.md).

Please be respectful and constructive, and avoid submitting copyrighted material that you do not have permission to redistribute.
