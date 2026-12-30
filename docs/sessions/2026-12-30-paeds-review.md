# Session plan: Wed 30 Dec 2026, W5 Paediatrics (Session A)

Goal: the Paediatrics pack's content for Sriram's review (diagnoses with ICD-10, investigations, weight-based formulary with neonatal notes, calculators, pick-lists, thesis scales, NMC competencies, logbook procedures with neonatal resuscitation first, postings incl. DRP), registered behind Beta with no new screens. Review PR only, not merged today.

Agents: clinical-content ∥ compliance → Lead assembles (`depts/paeds.js`, build, pack + e2e tests, docs) → qa-tester ∥ security-privacy (fresh contexts) as a pre-check for Saturday.

## Files
- `web/src/depts/paeds-data.js`, `paeds-calc.js` (clinical-content), `paeds-nmc.js` (compliance), `paeds.js` (Lead).
- Review docs: `docs/review/W5-paeds.md`, `docs/review/W5-paeds-nmc.md`.
- Tests: `paeds.test.js`, `paeds-nmc.test.js`, `paeds-pack.test.js`, `e2e-paeds.mjs`.

## Notes for Session B (2 Jan)
- Formulary rows carry two new text fields: `peds` (main children's dose text) and `neonate` (neonatal dosing, text only, never calculated). `views2.js` renders `peds`; the Paeds formulary screen must render both, and word the ceiling from `maxPer` as `surgMaxText` does. Microgram / unit / mL drugs have `kg: null` (no calculated dose).
- `PAEDS_CALC.Dehydration` has `isClassification: true` (like Robson). Ballard select options include negative values ('-1', '-2').
- Screens planned (tracker row 26): NICU/PICU flowsheet, growth chart, IAP immunisation schedule, milestones, calculators, formulary. Add workflow descriptors to `paeds.js` then, and `paeds` to `USAGE_ROUTES`.
- Neonatal doses and the score severity bands are all open questions: show a "verify with your unit" banner until Sriram answers.

## Done when
All unit and e2e tests pass, the review PR is open with REVIEW docs and labelled needs-sriram, and the tracker is updated.
