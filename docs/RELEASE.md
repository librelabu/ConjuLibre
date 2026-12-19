# First public release checklist

This source tree targets ConjuLibre version 1.0, Android versionCode 1 and package ID `org.conjulibre.app`. Do not tag it as a stable release until the build and smoke checks below succeed.

## GitHub
1. Work from the existing public repository [librelabu/ConjuLibre](https://github.com/librelabu/ConjuLibre). Keep signing material outside tracked files.
2. Make changes on a separate branch, open a pull request, review the diff and wait for CI. Merge only with explicit owner approval; never push directly to protected main or force-push.
3. GitHub Actions will run the test suites, native lint and Android builds. Download the debug APK from a successful run. Do not distribute unsigned or debug builds as production releases.
4. Smoke-test on physical Android: first launch offline, study and daily goal, all themes (light/dark), small viewport, reveal/rating buttons, pronunciation with installed local es-ES voice, system and left-edge back, library sorting/filter, text backup and import of old Verbo progress. Check PWA install and offline restart on iOS Safari and Android browser. Add genuine screen captures to `fastlane/metadata/android/en-US/images/phoneScreenshots/`. Fix build and device failures before continuing.
5. Confirm data provenance, including the historical RAE frequency-dictionary licence (documented via Conjugar; original archived dataset not independently retrieved) and attribution in the actual app. Check package/name availability in relevant app stores.
6. Once successful, commit final fixes and screenshots, then follow [the protected draft release procedure](GITHUB-RELEASES.md) for tag `v1.0.0` and publish only after approval. Public APK distribution needs a properly managed release signing key. If GitHub builds use an upstream signing key, keep it under the project owner's control, encrypted and backed up; do not publish it. Do not use the old Verbo signing key by default. F-Droid generally builds and signs from public source, so its installs may be signed differently from GitHub builds; users may need to uninstall one distribution's APK before installing the other. Back up progress before switching.
7. For the web version, host the entire `web/` directory on HTTPS (e.g. GitHub Pages with a workflow that uploads that directory). Test service-worker updates; never publish private data.

## F-Droid
Official [quick-start guide](https://f-droid.org/docs/Submitting_to_F-Droid_Quick_Start_Guide/) and [inclusion policy](https://f-droid.org/docs/Inclusion_Policy/). The preferred path is a merge request to [fdroiddata](https://gitlab.com/fdroid/fdroiddata); alternatively a [request for packaging](https://gitlab.com/fdroid/rfp) starts the review. Inclusion is not guaranteed.

After a public repository and verified release tag exist:
- Search fdroiddata and the RFP tracker for duplicates. Verify licensing and all dependencies against the policy.
- Confirm the included upstream Fastlane store metadata and add actual screenshots. Use the example `fdroid-metadata.yml.example` as a starting point for `metadata/org.conjulibre.app.yml` in fdroiddata. Verify the repository URLs, then adjust the commit/build recipe based on the verified build.
- Test the recipe in fdroidserver (lint, build, scan) using the instructions in the official guide. The app has no runtime dependencies outside the Android SDK and no network permission. F-Droid maintainers make the final decision about build compatibility, source and inclusion.
- File the merge request with a concise description, source URL, verified release tag, GPL-3.0-only licence, separate data/font notices and build instructions. Alternatively adapt `fdroid-request.md` for a packaging request. Never mark unchecked requirements as completed.

Other open-source distribution options: once a signed GitHub release exists, users can add it in Obtainium, and other F-Droid-compatible repository operators can consider it. Do not claim a listing before it exists.
