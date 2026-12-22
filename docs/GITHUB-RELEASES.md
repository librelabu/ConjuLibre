# GitHub Android releases

This procedure supplements the release checklist in RELEASE.md; its provenance, screenshots and device checks still apply. Increment versionCode and update versionName in a reviewed PR. VersionCode monotonicity must be checked against the previous published release by the owner; the workflow checks positivity, not release history.

1. After merging and verifying main, manually run **Draft Android release** on main with the matching version (for example `1.3.0`). Do not create the tag beforehand. The workflow refuses existing tags or releases.
2. Review and approve the existing `android-signing` environment only after checking the source commit. Build and signing use separate runners. The final job has contents write access but no signing secrets.
3. Confirm the workflow succeeded, then inspect the draft release, target commit, APK and checksum. Download the assets, run `sha256sum -c ConjuLibre.apk.sha256`, verify the APK certificate with apksigner and smoke-test on a physical device. Verify upgrade compatibility for subsequent releases.
4. Only after explicit owner approval, publish the draft through GitHub Releases. GitHub creates the tag at the specified target when publishing. Confirm the tag points to the tested commit. Never move a published tag. If a draft is incomplete or targets an outdated commit, inspect and record its metadata, then delete it manually only with owner approval before retrying. Check for an existing tag; never move or delete a published tag. Do not overwrite published assets.
5. After publication verify the anonymous download URL https://github.com/librelabu/ConjuLibre/releases/latest/download/ConjuLibre.apk and configure Obtainium with https://github.com/librelabu/ConjuLibre. Back up progress before switching to differently signed distributions.

PR runs validate version metadata and the unsigned build only. Signing and draft creation are restricted to manual runs on main. The existing Sign Android APK workflow remains available for testing without a release. No workflow publishes a release automatically.
