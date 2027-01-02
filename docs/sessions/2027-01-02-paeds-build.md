# Session plan: Sat 2 Jan 2027, W5 Paediatrics (Session B)

Goal: Paediatrics workflows on top of the Paeds pack (PR #47), behind Beta: NICU/PICU flowsheet, WHO growth charts, IAP immunisation schedule, developmental milestones, calculators and formulary screens, with the neonatal resuscitation / procedure log tied to the logbook. Sriram has not commented on PR #47 yet, so pack content is unchanged and his 52 open questions stay open.

Agents: clinical-content (workflow data `depts/paeds-flow.js`: WHO growth LMS tables, IAP 2023 schedule, milestones with red flags, age-banded vital-sign ranges; review doc `docs/review/W5-paeds-flow.md`) ∥ frontend-builder (`paeds-core.js` + `paeds.js` screens) → qa-tester ∥ security-privacy (fresh contexts) → fix loop (max 2) → docs-release → Lead merges.

## Design
- Route `#/paeds?s=home|flow|growth|imm|mile|calc|form&p=<pid>&...`, only when Beta is on and Paediatrics is active. Files: `paeds-core.js` (pure helpers, no DOM), `paeds.js` (screens). Mirrors `obg.js` / `obg-core.js`.
- `D.paeds = {v:1, kids:[], flows:[], growth:[], imms:[], miles:[], resus:[]}`, created on first use, encrypted like the rest of D, one record per item so two phones merge in sync. Deleting a patient deletes their Paeds records.
- Growth: z-scores from WHO LMS tables (0–5 y standards; 5–19 y WHO 2007 reference), plotted as plain SVG with −3…+3 SD lines. Sex and date of birth come from the child's record.
- Immunisation: due / overdue / given per vaccine from date of birth; nothing is sent anywhere.
- Every neonatal resuscitation saved writes one linked logbook entry with the resident's role, locked on supervisor sign-off, as Surgery and OBG do.
- Prints de-identified by default. No dose, threshold or schedule typed in screen code: all from the pack / `PAEDS_FLOW`.

## Done when
Unit + all e2e green, QA PASS, security PASS, PR checks green, merged and deployed.
