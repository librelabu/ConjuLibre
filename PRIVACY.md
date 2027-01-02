# Privacy

ConjuLibre is designed for local, offline study. It does not create user accounts, serve advertisements, include analytics SDKs, or send study history to a ConjuLibre service.

## Local data

The application stores preferences, selected practice filters, saved verbs, review results and recent study activity using local storage in the browser or Android WebView. This supports adaptive practice, daily goals and mastery tracking. Use Settings to reset progress or rankings, or clear the application's storage through your device settings. Uninstalling or deleting local browser data can remove your progress. Android automatic backup is disabled.

You may explicitly export a JSON/text backup and import it on another device. Backups contain study preferences and history; recipients can read them. ConjuLibre does not automatically transmit backups to any server.

## Network and platform services

The Android wrapper does not declare Android's internet permission, and blocks WebView network loads. Source and documentation links open in your device's external browser when tapped. That browser is subject to its own privacy policies.

The web/PWA version requests its bundled static files from its hosting service and uses a service worker to cache them locally. Static hosts may maintain ordinary request/access logs. The app itself does not send study history or telemetry to the host. A device may need a connection for initial installation and updates.

Optional pronunciation uses a text-to-speech voice on your device for the language you study: Spanish (Spain), Italian or French; network-required voices are not selected. The operating system or installed speech engine is maintained separately and has its own policies. Installing a voice may require downloading its voice data through the device's settings.

Questions or concerns can be raised in the public project issue tracker after publication. Do not post personal information, exported backups or sensitive security details in public issues.
