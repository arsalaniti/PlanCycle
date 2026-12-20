# PlanCycle
Offline Persian weekly planner. Android Java WebView shell, local HTML/CSS/JS, no network permission or external runtime dependencies. Android 6+.

## Build
Open in Android Studio with JDK 17 and Android SDK 35, or run `gradle assembleDebug` with Gradle 8.9. APK: `app/build/outputs/apk/debug/app-debug.apk`.

## GitHub
Upload the contents of this folder to a repository root, including `.github/workflows/build.yml`. In Actions run **Build Android APK**, then download the PlanCycle-APK artifact. This is a debug-signed APK for personal installation, not a Play Store release.

## Data
Stored locally in WebView localStorage. Clearing app data/uninstalling may remove history. Import accepts day headings and time/title rows (including Markdown tables). Preview counts before saving. Editing retains matching task completion and day ratings.

## Validation
JavaScript syntax checked locally; Android SDK and Gradle unavailable in authoring environment, so APK compilation and device testing remain required.

## Version 1.2
Native SharedPreferences storage with migration from legacy WebView localStorage where accessible. Empty week creation, text import preview, manual task CRUD, ratings and reports. Run `node tests/plan.test.cjs app/src/main/assets/index.html` for functional state regression tests. Debug signing keys may vary between CI builds; install compatibility depends on signing certificate.
