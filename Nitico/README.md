# Nitico 0.1 beta

Experimental offline fork of NityDo 4.2. Android package: com.arsalanity.nitico. Installs separately from NityDo.

- Simple tasks, multi-item checklists and instruction-only blocks.
- Nested groups, group paths, safe deletion moves children and weeks to their parent.
- Share a week or group as plain text, PDF, PNG or importable JSON. No scores, private notes or completion history are included; JSON merges plans without replacing the existing database.
- Rotating routines: choose an anchor date, phase lengths and times (including overnight shifts), skipped phases, and generate up to 90 days at a time. Regenerating does not duplicate dates.
- Existing backups can be restored manually. No online account, server or automatic coach-to-student synchronization.

Run tests: `node tests/plan.test.cjs app/src/main/assets/index.html`. Build: `gradle assembleDebug` with JDK 17, Android SDK 36 and Gradle 8.11.1. The debug-signed APK is intended for experimental installation, not store submission.
