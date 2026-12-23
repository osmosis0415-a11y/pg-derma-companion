# Session plan: Wed 23 Dec 2026, W4 Obstetrics & Gynaecology (Session A)

Goal: the OBG pack's content for Sriram's review (diagnoses with ICD-10, investigations, formulary, calculators, labour-room pick-lists, thesis scales, NMC competencies and logbook procedures), registered behind Beta with no new screens. Review PR only, not merged today.

Agents: clinical-content ∥ compliance → Lead assembles (`depts/obg.js`, build, pack + e2e tests, docs) → qa-tester ∥ security-privacy (fresh contexts) as a pre-check for Saturday.

## Files
- `web/src/depts/obg-data.js` (clinical-content), `obg-calc.js` (clinical-content), `obg-nmc.js` (compliance), `obg.js` (Lead).
- Review docs: `docs/review/W4-obg.md`, `docs/review/W4-obg-nmc.md`.
- Tests: `obg.test.js`, `obg-nmc.test.js`, `obg-pack.test.js`, `e2e-obg.mjs`.

## Notes for Session B (26 Dec)
- Calculator UI: the calculator renderers have no date input. EDD takes LMP as day / month / year numbers (`v.lmp` also accepts an ISO date). EDD, CRL, shock index (2 decimals), Ganzoni and methotrexate return values that are not "score / max", so they need their own display. Robson returns a group like "2a" and asks only the questions that apply.
- Modified Bishop is marked "verify before use": keep it hidden or behind a banner until Sriram / an OBG PG answers the open question.
- MEOWS treats 0 or blank as "not recorded".

## Done when
All unit and e2e tests pass, the review PR is open with REVIEW docs and labelled needs-sriram, and the tracker is updated.
