# Catos — offline CET training

Android-first practice arcade for MAH MBA CET, inspired by Munnicato. Package: `com.catos.cet`. Android 6+ with a current Android System WebView.

## Catos Learn Vocab · 0.10.0

Open Learn → My vocabulary. Enter up to 50 English words separated by commas or line breaks. Saved words remain available offline. Catos sends pending words to the [Free Dictionary API](https://dictionaryapi.dev/) when online, including after reopening the app. The first available definition may differ from the passage. Tap Edit to correct it or add your own sentence. Review uses 1, 3, 7, 15 and 30 day intervals. Missed cards return tomorrow.

The [Arcade workflow](https://github.com/chaitanya-92/catos/actions/workflows/arcade.yml) builds Catos-Learn-Vocab-0.10.0.apk for Android 8+. It installs separately from Learn and Roots. To transfer progress, export from the old app and import into the new one under Progress before practising. Vocabulary is included in file backups and stays out of account sync.

## Root Quest · 0.9.0

Use Play roots in Arcade, AIR 1 training, Practice → VARC or Learn → VARC. A web URL ending in #roots launches the game. The Android 8+ build Catos Roots installs alongside Catos Learn so the old app can still export a backup. Import the file in Progress before starting new sessions, since importing replaces the destination's history.

Study 60 Greek and Latin root families, then practise identifying word parts, definitions and related words. CET mode uses new prompts with 20 terms from CETKing’s 2023–26 reports. Each feedback panel links to its source chapter. Content works offline. Active time on answered items counts towards daily VARC. Hints and mistakes stay due, and successful reviews advance after 1, 3, 7, 14 and 30 days.

Run `node --test tests/roots.test.cjs` for content validation, navigation and review scheduling.

## Catos Learn for Android

Open Learn on the Arcade screen for 70 foundation lessons and seven exam skills. Each skill has a worked example, guided turn, independent recall and scheduled review. The default daily recall target is 15 minutes. The 0.8.0 learning edition installs alongside 0.7.0. Transfer a backup through Progress or connect the same account under AIR 1 → Sync.

[Download the standalone Arcade build](https://github.com/chaitanya-92/catos/actions/workflows/arcade.yml) by choosing a successful run and its Catos-Learn-0.8.0 artifact. Extract and install the APK. This debug build runs on Android 8+ with a current Android System WebView. The purple cat icon opens Daily Sprint and the game library directly.

The standalone package `com.catos.cet.arcade.study` can coexist with Classic. It uses the shared game, artwork, fonts and questions from `app/src/main/assets/air`. You can play offline. To transfer completed progress, use Progress → Export progress and then Import progress on the other device, or sign into AIR 1 → Sync for shared summaries. Active sessions stay on their original device. Save a backup before changing builds because debug signing keys may vary.

To compile locally with JDK 17, Gradle 8.9 and Android SDK 35, run `gradle :arcade:assembleDebug`. The Arcade workflow checks the package, signature and installed app on an Android 14 emulator.

## Classic download
Open [Android APK builds](https://github.com/chaitanya-92/catos/actions/workflows/android-apk.yml), choose a successful run, download **Catos-Android-0.6.0**, extract the ZIP and install app-debug.apk. This is a debug-signed sideload build, not a Play Store release. Builds from different ephemeral debug signing keys may not upgrade each other; uninstalling clears progress. A stable release signing key is needed for persistent upgrades.

## AIR 1 training

Open AIR 1 from the Play screen. The standalone training module bundles eight full mocks, 20 timed challenges, and sectional tests locally. Network access is for opt-in PrepAtlas sync. Source links open in the browser. Classic history is kept separate.

## Features
- 1,144 standalone verbal questions across 9 topics, 41 complete RC passages (199 questions), 1,347 LR questions across 30 chapters; 312 generated abstract figure puzzles across five families; 3,002 questions total.
- Fresh, mixed, timed sprint, mistake battle, saved questions, spaced review, and reserved unseen checkpoints. LR puzzle and RC sets stay together.
- Daily targets, daily mixed sprint, streaks, chapter progress, first-attempt accuracy and answer time.
- Native SharedPreferences persistence for progress and unfinished rounds. Classic mode uses local storage. AIR 1 adds optional account sync. The Android WebView displays bundled local files.
- No claims of official PYQ provenance or independently calibrated CET difficulty. Content is a snapshot of original Munnicato and PrepAtlas practice, structurally screened; content accuracy and difficulty require further human review. RC checkpoint exposure elsewhere cannot be detected.

## Game-first upgrade
- Phaser 3.90 runtime is bundled at build time for local particles and combo effects; reading and answer controls remain accessible HTML.
- One-tap game tiles, tap-to-order para jumbles, Reading Quest evidence selection, immediate solutions after correct and incorrect answers, and a reserved 110-question checkpoint (60 LR, 40 VARC including RC, 10 abstract). Its 85-minute budget is a training choice, not an official exam time limit. The checkpoint withholds solutions until submission.
- Cetking paper index: https://cetking.com/mba-cet-actual-papers/ (22 papers, 2023–2026). The public repository does not contain a copied Cetking collection. Bundled original practice is not official PYQ or independently difficulty-validated.
- Other proposed bespoke game mechanics and further abstract families are pending; no full-mark guarantee.

## Build
GitHub Actions builds on pushes to main. Alternatively use JDK 17, Gradle 8.9 and Android SDK 35, then:
```sh
npm install --prefix /tmp/catos-game phaser@3.90.0
mkdir -p app/src/main/assets/vendor
cp /tmp/catos-game/node_modules/phaser/dist/phaser.min.js app/src/main/assets/vendor/
cp /tmp/catos-game/node_modules/phaser/LICENSE.md app/src/main/assets/vendor/PHASER-LICENSE.md
node --test tests/*.test.cjs
gradle :app:assembleDebug
```
APK: app/build/outputs/apk/debug/app-debug.apk.

Progress stays on this device; no cloud sync, export or account recovery in v0.6.0.

### Terminal edition
Near-black terminal chrome, local monospace UI, command-style controls, green PASS / red FAIL feedback, and readable sans-serif prose for RC and question text. Android status/navigation bars match the theme.

### Focus edition (default)
White background, subtle code-style icons, one-tap five-question quick play, a direct RC tab, compact visual answer grid, fixed Next/Skip controls, expandable custom configuration, and quieter feedback. Terminal edition is superseded as the default.

### Focus polish
Unified spacing and color rules; compact filtered results; side-by-side answer figures; tap-to-build sentence slots; LR scratchpad; option elimination; per-passage evidence highlights; live streak and question progress. Ending casual play preserves answered questions without treating unvisited questions as attempts; checkpoints retain full scoring. Existing source and content-verification limits still apply.
