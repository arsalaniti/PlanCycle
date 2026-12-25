# NityDo 6.0 — Intuitive Intelligence
Offline Android planner. Independent source folder, same existing app ID and storage key.
- Schema 6 migration snapshots existing data; recurring task definitions with rolling 60-day materialized occurrences, immutable past completion, date exceptions.
- Calendar selector supports Solar Hijri and Gregorian, local date arithmetic, day-specific rotation overrides.
- Task/group views, long-press selection, checklist expansion, day rating, analysis tabs, templates, guided sandbox modules.
- Structured NITY/JSON, text, CSV and Excel; NityDo-generated PDF/PNG embed the structured dataset; DOCX text import/export. Arbitrary PDF extraction or OCR is not supported.
- Android controls actual system notification style and permissions; offline recurrence materialization refreshes on opening/resuming the app.
- Run `node tests/core.test.cjs` and `node tests/ui.test.cjs` (Chrome installed) then `gradle assembleRelease bundleRelease`. Signing keys remain outside Git.
