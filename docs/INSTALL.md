# Install ConjuLibre

## Web and progressive web app

Open https://librelabu.github.io/ConjuLibre/ in a browser. On Android use the browser's Install app or Add to Home Screen option if available. On iOS use Safari's Share → Add to Home Screen. Open the app online initially so its offline resources can be cached, then test an offline restart. Browser support varies.

## Android APK (Android 7.0 or later)

The first official release is pending publication. Once available, download the APK and checksum from [GitHub Releases](https://github.com/librelabu/ConjuLibre/releases). The stable APK URL will be https://github.com/librelabu/ConjuLibre/releases/latest/download/ConjuLibre.apk. Do not install debug or unsigned CI artifacts as production builds.

Save both files in the same directory and verify on Linux:

```sh
sha256sum -c ConjuLibre.apk.sha256
```

Expect ConjuLibre.apk: OK. If verification fails, do not install. The checksum detects corruption; authenticity also depends on obtaining the files from the trusted repository and verifying the signing identity. With Android SDK Build Tools installed, run:

```sh
apksigner verify --verbose --print-certs ConjuLibre.apk
```

The expected signing certificate SHA-256 fingerprint is:

`26:B8:6E:92:0F:88:E6:7F:3F:C3:C3:A4:6B:71:CC:6D:26:63:CA:CB:BB:E1:16:86:4F:1D:3E:5E:48:CA:ED:EC`

Open the verified APK on Android. If prompted, temporarily allow installation from the browser or file manager used to open it. Disable that permission afterwards.

## Updates with Obtainium

After the first release is published, add https://github.com/librelabu/ConjuLibre in [Obtainium](https://github.com/ImranR98/Obtainium). Select the official APK if prompted. Integration testing is pending publication. Install updates over the existing installation; do not uninstall first. F-Droid distribution is planned, not currently available.

## Backups and switching distributions

In Settings → Progress & data, export a backup or generate a text backup and save it outside the app. Import it on the destination installation. Browser origins, devices and native Android installations have separate local progress. Clearing site/app data or uninstalling may erase progress. Back up before switching from Verbo or between web and native apps. Differently signed Android distributions may require uninstalling before switching; back up first.

## Source and licences

Source code and build instructions are in the [repository](https://github.com/librelabu/ConjuLibre). See [software licence](../LICENSE), [data provenance](DATA.md) and [third-party notices](../LICENSES/). The app includes offline licence notices under Settings → About ConjuLibre & data sources.
