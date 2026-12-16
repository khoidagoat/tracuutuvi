# Căn cứ và nét riêng của lời luận

> For agentic workers, execute this approved scope inline with superpowers:executing-plans. Use test-driven-development and verification-before-completion.

**Goal** Make the four existing readings more specific to actual chart combinations and let readers expand the factual basis beside each reading.

**Architecture** A shared, typed evidence model and accessible disclosure component. Tu Vi evidence preserves natal/local/projected distinctions. Each domain builds its own interpretation from actual sources. Scoring and chart engines remain unchanged.

**Tech Stack** Existing Next.js static export, TypeScript, React, static JSON.

**Spec** User approved proposal items 2 and 3 and requested thorough tests and push to GitHub. No further product decision is needed. Existing prose rules, shared theme and four routes remain applicable.

## Approach

Use a structured observation → meaning model with explicit source locations. Enrich combinations of major stars, brightness, local versus projected support, tension and Tuần/Triệt. Keep existing specialist narratives. Do not use random variants or names as a source of personality. Do not guarantee wholly unique text for identical signals.

## Review focus

- Same major stars with different auxiliary conditions must change meaning, not only names.
- Borrowed majors and projected stars must retain the actual host and relationship.
- Mixed support and pressure must be read together and respect low scores.
- Natal content remains stable across viewing years. Annual evidence must use the selected year and cycle.
- No invented stars, locations, missing signals, fixed-life scenarios or mutated input.

## Tasks

- [x] Add failing tests in src/lib/tuvi-reading-basis.test.tsx for structured evidence in personal, spouse, couple and Bat Tu reports, source fidelity, counterfactual changes, score invariance and disclosure rendering.
- [x] Add src/lib/reading-basis-types.ts, src/lib/tuvi-reading-basis.ts and static interaction prose. Build ranked, deduplicated observations with meaningful combination paragraphs.
- [x] Integrate palace evidence and replace the generic first paragraph. Enrich four spouse cards and couple chapters with relevant, named comparisons.
- [x] Add Bat Tu section evidence from pillars, season, exposed/hidden gods, real relationships and selected transits. Enrich sections using those differences without recalculating scores.
- [x] Add shared ReadingBasis component to all four reading UIs and relevant annual blocks. Preserve existing contents and export paths.
- [x] Run focused tests through red/green, then npm test, lint with zero warnings, static build and couple distribution check. Compare a seeded corpus before/after and inspect responsive disclosures with Playwright.
- [x] Review the diff and evidence mappings. Release to origin main after the verified local checks, then record the commit and deployment status in the final report.

## Rulings

- Work on main is explicitly authorized by the existing project workflow and the current request to push this release.
- No new service, dependency or prediction metric is needed.
- Existing reading structures are retained. New evidence provides explanations rather than another list of unconnected star names.

## Verification ledger

- 14 new regression tests completed through observed red/green runs. All 122 tests pass.
- An independent read-only reviewer identified a Mệnh/Phu Thê source mix-up and truncation of pressure evidence. Both corrected with failing regression tests before fixes.
- Baseline corpus of 80 profiles preserves all numeric outputs. The 105-couple distribution script remains unchanged.
- Fresh lint and static build pass. All 32 responsive/theme combinations and six interaction flows pass without console or hydration errors.
