# Session plan: Sat 19 Dec 2026, W3 Surgery (Session B)

Goal: OT log, WHO surgical safety checklist and operation notes on top of the Surgery pack (PR #39), behind Beta. Sriram has not commented on PR #39 yet, so clinical content is unchanged and his open questions stay open.

Agents: frontend-builder → qa-tester ∥ security-privacy (fresh contexts) → fix loop (max 2) → docs-release → Lead merges.

## Design
- Route `#/surg?s=ot|who|note|calc|form&p=<pid>&o=<otId>`, only when Beta is on and Surgery is active. Files: `surg-core.js` (pure), `surg.js` (screens), `depts/surgery-who.js` (checklist items as data).
- `D.surg = {v:1, ots:[], comps:[], checks:[], notes:[]}`, created on first use, encrypted like the rest of D. One complication is one record, so two phones adding complications both survive sync. One checklist per operation; its answers merge per item.
- Every operation saved writes one linked logbook entry (`D.logbook[].otId`), so supervisor sign-off, weekly status and the NMC export work without extra screens. A signed (locked) logbook entry freezes the fields it carries (procedure, role, date, supervisor, patient).
- Deleting a patient deletes their checklists, op notes and complications, and unlinks the operation (training record stays, as the logbook already does).
- Print is de-identified by default; identifiers for one print only.

## Done when
Unit + all e2e green, QA PASS, security PASS, PR checks green, merged and deployed.

## Result
QA PASS and security PASS on d3ad664 (after one round of low-severity fixes); only docs changed after that. Copilot review not available. Follow-ups: issue #40.
