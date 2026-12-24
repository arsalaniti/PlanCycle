# NityDo 5.0 (Next)
Offline-first Android planner, rewritten modular data engine and UI; reused native Android document/export infrastructure. Original NityDo and Nitico sources remain unchanged.

## Build and tests
Gradle 8.11.1, JDK 17, compile/target SDK 36. `node tests/core.test.cjs`, `node tests/ui.test.cjs`, `gradle assembleRelease bundleRelease`. UI test uses Chrome in a 390px mobile viewport. CI outputs unsigned release packages; owner signs outside GitHub. Original package com.plancycle.app retained for store upgrades, existing release key required.

## Data
Schema 5: dated plans (1–30 days), stable task IDs, nested groups, recurring tasks, checklist/instruction types, actual duration, categories/tags, rotations and per-date overrides. NityDo 4.x/Nitico data migrates from weekly weekday indexing. NITY v1 contains selected plan data; full backup contains complete app state. No internet permission, account or server required. TXT/Markdown contain a lossless data footer, XLSX includes a NITY_JSON row. PDF/PNG are human-readable, send NITY alongside them for exact restoration. ICS supports standard timed events, no guarantee of advanced calendar interoperability. Android controls notification appearance/permission/DND; lock uses device credentials. App widget displays next remaining task and completion for simple/nonrecurring tasks. Debug or device testing does not replace physical notification and performance validation.

## References
Android offline-first: https://developer.android.com/topic/architecture/data-layer/offline-first
Apple Liquid Glass: https://developer.apple.com/documentation/TechnologyOverviews/liquid-glass
Todoist quick capture: https://www.todoist.com/features
