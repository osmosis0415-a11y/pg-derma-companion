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
| MD General Medicine (`medicine`) | Cognitive 15, affective 4, psychomotor 29; 32 logbook procedures (24 from the guideline with PI/PS level, 8 app additions); 5 postings; 7 medicine-specific rules | All "verify with curriculum" (read from the Medical Dialogues reproduction, not the NMC PDF). The guideline gives no procedure targets, so every target is null. Data: `web/src/depts/medicine-nmc.js`; review: `docs/review/W2-medicine-nmc.md`. **Wired in the app (12 Dec, Beta):** when Medicine is active, the logbook, targets, export and Home progress use these procedures; the entry form shows the expected role (Performed / Assisted / Observed, with the PI/PS level) as a hint; the printed logbook is titled "MD General Medicine" with Unit Head / PG Guide / Head of Department signature columns, and supervisor sign-off works as it does for Derma (signed means locked). Still "verify with curriculum" |
| MS General Surgery (`surgery`) | Cognitive 7, affective 5, psychomotor 11; 66 logbook procedures (41 'perform independently' → Performed, 12 'observed or assisted' → Assisted, FAST, 12 app additions); 4 postings incl. DRP; 11 surgery-specific rules (every operation logged with role, skills lab, laparoscopy training, trauma/cardiac life-support course, surgical audit) | All "verify with curriculum" (read from the Medical Dialogues reproduction, not the NMC PDF). No procedure targets in the guideline, so every target is null. Data: `web/src/depts/surgery-nmc.js`; review: `docs/review/W3-surgery-nmc.md`. Built 19 Dec, behind Beta (PR #39): every operation in the OT log writes a logbook entry with its role, which locks on supervisor sign-off |
| MS Obstetrics & Gynaecology (`obg`) | Cognitive 20, affective 3, psychomotor 6; 59 logbook procedures (36 Performed, 22 Assisted, 1 Observed: from the guideline's 'must do', 'observed and/or assisted' and 'diagnostic' lists, plus 18 app additions); 7 postings incl. DRP; 13 OBG rules (every delivery and operation logged with role, skills lab, courses, summative exam) | All "verify with curriculum" (read from the Medical Dialogues reproduction, not the NMC PDF). The guideline gives 5 minimum numbers (LSCS 10, forceps/ventouse 10, post-partum sterilisation/minilap 20, MTP 20, opening and closing the abdomen 10); every other target is null. Data: `web/src/depts/obg-nmc.js`; review: `docs/review/W4-obg-nmc.md`. **Merged 26 Dec behind Beta:** labour room log writes one logbook entry per delivery with role, locked on supervisor sign-off; ANC, Labour Care Guide and PPH tracker. Logbook exports withhold UHID, indication and notes for MTP / family-planning entries (MTP Act s.5A) |
| MD Paediatrics (`paeds`) | 39 competencies; 56 logbook procedures with the expected role (Performed / Assisted / Observed); 9 postings incl. DRP | All "verify with curriculum" (read from the Medical Dialogues reproduction, not the NMC PDF). Data: `web/src/depts/paeds-nmc.js`; review: `docs/review/W5-paeds-nmc.md`. **Built 2 Jan behind Beta (PR #47):** each neonatal resuscitation record writes one PGMER e-logbook entry with the resident's role, locked on supervisor sign-off (as Surgery and OBG). When a patient is deleted, the resuscitation record stays as a training record without the patient link, time of birth or birth weight. Prints are de-identified by default (month of birth only) |

## What is kept when a patient is deleted

Visits, scores, photos, Medicine records, WHO checklists, operation notes and complications are deleted. Logbook and OT log entries stay as the resident's training record (date, procedure, role, diagnosis, supervisor, ASA, wound class) with the patient link and operation notes removed. Delivery and neonatal resuscitation records also stay, with the patient link, notes, time of birth and birth weight removed. Paediatrics records (child profile, flowsheet, growth, vaccines, milestones) are deleted. The delete dialog says this and asks the resident to check for names typed as free text. The WHO checklist in the app is a personal training record, not the hospital's legal record.

## Open items

See "Open questions" in `docs/review/W0-core.md`. Items still to verify: the PGMER clause numbers from the gazette, the NDC gazette date and circular numbers, the MDS synopsis and library dissertation timelines, MDS case quotas, the DVL page numbers, and the university-specific protocol and ethics deadlines.
