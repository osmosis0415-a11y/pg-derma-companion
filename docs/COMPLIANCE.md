# Compliance: living summary

This file is owned by the compliance agent. Rules are cited; nothing here is "Verified". Sriram marks items Verified, in the tracker.

## Where things live

| What | File |
|---|---|
| Rules as data (`REGULATORS.NMC`, `REGULATORS.NDC`), competency lists (`COMPETENCIES.<dept>`) and pure helpers | `web/src/depts/compliance.js` |
| Unit tests | `web/test/compliance.test.js` (`node web/test/compliance.test.js`) |
| Review checklists for Sriram | `docs/review/W0-core.md` |

## Regulators

| Regulator | Courses | Main sources | DRP |
|---|---|---|---|
| NMC | MD/MS | PGMER-2023 (F. No. CDN-19012/5/2023-Coord-NMC, 29 Dec 2023); NMC competency-based PG curricula | Yes, 3 months |
| NDC (replaced DCI, 19 Mar 2026, per press reports) | MDS | DCI MDS Course Regulations 2017 (Reg 18), as applied by NDC; NDC circulars from 2026 (80% biometric attendance; BCBR from 2026-27) | Not found for MDS (to verify) |

## Helpers

`attendancePct`, `attendanceStatus` (ok ≥ 85, warn 80–84.9, below < 80), `drpProgress` (inclusive, overlap-merged, 90 days), `logbookWeekStatus`, `isLocked` (signed means locked).

## Department coverage

| Dept | Competencies | Status |
|---|---|---|
| MD DVL (`derma`) | Cognitive 22, psychomotor 14, affective 11 | All "verify with curriculum": the official PDF and page numbers have not been checked yet |

## Open items

See "Open questions" in `docs/review/W0-core.md`. Items still to verify: the PGMER clause numbers from the gazette, the NDC gazette date and circular numbers, the MDS synopsis and library dissertation timelines, MDS case quotas, the DVL page numbers, and the university-specific protocol and ethics deadlines.
