# Catos — offline CET training

Android-first practice arcade for MAH MBA CET, inspired by Munnicato. Package: `com.catos.cet`. Android 6+ with a current Android System WebView.

## Download
Open [Android APK builds](https://github.com/chaitanya-92/catos/actions/workflows/android-apk.yml), choose a successful run, download **Catos-Android-0.1.0**, extract the ZIP and install app-debug.apk. This is a debug-signed sideload build, not a Play Store release. Builds from different ephemeral debug signing keys may not upgrade each other; uninstalling clears progress. A stable release signing key is needed for persistent upgrades.

## Features
- 1,144 standalone verbal questions across 9 topics, 41 complete RC passages (199 questions), 1,347 LR questions across 30 chapters; 2,690 questions total.
- Fresh, mixed, timed sprint, mistake battle, saved questions, spaced review, and reserved unseen checkpoints. LR puzzle and RC sets stay together.
- Daily targets, daily mixed sprint, streaks, chapter progress, first-attempt accuracy and answer time.
- Native SharedPreferences persistence for progress and unfinished rounds. No internet permission, no backend, no sign-in, and no remote assets. The Android WebView displays bundled local files.
- No claims of official PYQ provenance or independently calibrated CET difficulty. Content is a snapshot of original Munnicato and PrepAtlas practice, structurally screened; content accuracy and difficulty require further human review. RC checkpoint exposure elsewhere cannot be detected.

## Build
GitHub Actions builds on pushes to main. Alternatively use JDK 17, Gradle 8.9 and Android SDK 35, then:
```sh
node --test tests/*.test.cjs
gradle :app:assembleDebug
```
APK: app/build/outputs/apk/debug/app-debug.apk.

Progress stays on this device; no cloud sync, export or account recovery in v0.1.0.
