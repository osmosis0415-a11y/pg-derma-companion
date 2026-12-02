# W0 Core: compliance rules review

**For:** Sriram. **Files:** `web/src/depts/compliance.js` (rules as data and helpers) and `web/test/compliance.test.js` (44 checks, all passing).

**Status meanings**
- **cited**: I read the rule text in the source named. Some clause numbers come from a university's scanned copy of the gazette, so check those against the gazette itself.
- **verify with curriculum**: I could not confirm this against the official document. Please check it.

Nothing here is marked Verified. Only you mark items Verified, in the tracker.

---

## 1. NMC: PGMER-2023 (MD/MS)

Source: NMC Post-Graduate Medical Education Regulations, 2023. Gazette notification F. No. CDN-19012/5/2023-Coord-NMC, dated 29 Dec 2023. I read it through a university's reproduction of the gazette, because nmc.org.in could not be reached from the build machine.

| Rule | How the app will handle it | Source | Status |
|---|---|---|---|
| Dynamic e-logbook, updated weekly. The guide assesses and authenticates it (the copy I read says "monthly"). | Weekly logbook. Each week shows empty, pending sign-off, or signed (locked). Locking a signed entry is an app rule, not a regulation. | PGMER-2023 cl. 5.2(vii) | cited (check clause no.) |
| Procedure role: Performed / Assisted / Observed | Every procedure carries one role tag. MS packs log every surgical procedure. The regulation only says "assisted or done independently", so the three-way tag is our convention. | PGMER-2023 cl. 5.2(vii) | verify |
| Competency-based training per specialty curriculum | Competency tracker per department | NMC PG curricula page | cited |
| District Residency Programme: 3 months, in the 3rd, 4th or 5th semester, at a District Hospital (public, at least 50 beds) or in the District Health System. A PG institution or super-speciality hospital does not count. Satisfactory completion is essential before the final exam. | DRP card with posting dates, an overlap-safe day count against 90, and a flag if incomplete | PGMER-2023, DRP clause | cited (clause no. to verify) |
| 80% attendance to appear in the exam. Leave: 20 days paid leave a year, plus 5 days academic leave, plus a weekly holiday subject to exigencies. Excess leave extends the course. | Attendance meter, leave counter, and a weekly-off reminder | PGMER-2023 cl. 5.5 | cited |
| Thesis is compulsory. Submit it at least 6 months before the exam. | Thesis timeline: submission date = exam date minus 6 months | PGMER-2023 cl. 5.2(iv); MD DVL guideline | cited |
| Protocol and ethics committee deadline | The user enters the date their university sets ("as per your university") | Not in the PGMER text I read | verify |
| Online Research Methodology course, 1st year. Required to appear in the exam. | Required-courses checklist | PGMER-2023 cl. 5.2(xi) | cited, **mandated** |
| Ethics course incl. GCP/GLP, 1st year. Required to appear in the exam. | Required-courses checklist | PGMER-2023 cl. 5.2(xii) | cited, **mandated** |
| BCLS + ACLS, 1st year. Required to appear in the exam. | Required-courses checklist | PGMER-2023 cl. 5.2(xiii) | cited, **mandated** |
| At least one of: a poster at a national/zonal/state conference, a podium presentation, or a first-author paper published or accepted | Academic log ticks "exam eligibility" once one is recorded | PGMER-2023 cl. 5.2(x) | cited |
| Academic activity log. The MD DVL guideline asks for at least 5 case presentations and at least 4 journal presentations a year. | Academic log with counts per year | MD DVL guideline | verify |
| Formative assessment is run by the college; the summative exam by the university | Formative assessment log (format as per your university) | PGMER-2023 cl. 8.1 | cited |
| Certified logbook as an exam-eligibility condition | Eligibility checklist | Not confirmed in the text I read | verify |

Other courses such as BLS-only, infection control or NABH training are **college-dependent**. The app lists them as optional.

## 2. NDC: MDS

The National Dental Commission replaced the DCI when the NDC Act, 2023 came into force on **19 Mar 2026**. That date comes from press reports; I still need the gazette reference. For MDS, the DCI's MDS Course Regulations, 2017 still apply.

| Rule | How the app will handle it | Source | Status |
|---|---|---|---|
| 80% attendance in each academic year. NDC circulars (2026) say a student with biometric attendance below 80% cannot appear in the exam. | Attendance meter per year, with the same bands as NMC | MDS Regs 2017, Reg 18(a)(i); NDC circulars, Jul and Sep 2026 | cited |
| Work diary and log book (Annexure-I), certified by the HoD | Logbook with HoD sign-off, then lock | MDS Regs 2017, Reg 18(a)(iii) | cited |
| Case quota per specialty | Quota counters per specialty pack | Specialty syllabus (not read) | verify |
| Basic Course in Biomedical Research (BCBR): for students admitted from 2026-27. Register within 3 months of admission and finish before synopsis submission. The certificate is needed for the 1st-year MDS university exam. | Required-courses checklist | NDC UG-PG Dental Education Board circular, Jul/Aug 2026 (number to verify) | cited |
| Dissertation: 4 copies, at least 6 months before the exam. Acceptance is needed before the written exam. | Dissertation timeline | MDS Regs 2017, Reg 18(c) | cited |
| Synopsis deadline and library dissertation | Dates as per your university | Not found | verify |
| **No DRP for MDS** | DRP card hidden for NDC packs | Nothing found in the MDS 2017 regulations or the NDC circulars I read | verify |

## 3. MD DVL competencies

Source: *NMC Guidelines for Competency Based Training Programme for MD Dermatology, Venereology and Leprosy*. I read the text through a secondary reproduction because the official PDF was unreachable, so I have no page numbers. **Every item is marked verify.**

The guideline uses only one level, "perform independently", for lab and dermatosurgery skills. It does not have Performed / Assisted / Observed levels.

| ID | Domain | Competency | Level |
|---|---|---|---|
| dvl-c1–c22 | Cognitive | Skin structure and ultrastructure; pathologic patterns; dermatopathology stains, IF and IP; microbiology; papulosquamous and VB disorders; appendages; dermal inflammatory and neoplastic disorders; nutritional, metabolic and heritable disorders; topical and systemic therapy; drug reactions; systemic disease in skin; STD/HIV; leprosy; emergencies; fluids and transfusion; cutaneous malignancy; ECG, CXR and lab reports; lasers; research methodology; self-directed learning and EBM; uncommon diseases | — |
| dvl-p1 | Psychomotor | BLS | independent |
| dvl-p2 | Psychomotor | History, examination and management in DVL | independent |
| dvl-p3 | Psychomotor | Emergencies: angioedema, SJS/TEN, pemphigus, drug reaction, necrotic ENL | independent |
| dvl-p4 | Psychomotor | KOH, Gram, Giemsa, AFB, Wood's lamp | independent |
| dvl-p5 | Psychomotor | Dermatopathology of common diseases | independent |
| dvl-p6 | Psychomotor | Incisions, sutures | independent |
| dvl-p7 | Psychomotor | Skin and nail biopsy | independent |
| dvl-p8 | Psychomotor | Chemical peels, manual dermabrasion, punch grafting, dressing | independent |
| dvl-p9 | Psychomotor | Cryosurgery, nail surgery, acne surgery | independent |
| dvl-p10 | Psychomotor | Chemical cautery, cryotherapy, patch/photopatch test, slit-skin and tissue smears | independent |
| dvl-p11 | Psychomotor | DGI, Gram stain, bubo aspiration | not stated |
| dvl-p12 | Psychomotor | Syndromic STD management | not stated |
| dvl-p13 | Psychomotor | AFB smear; lepra reactions | not stated |
| dvl-p14 | Psychomotor | Medicine posting, 2–4 weeks | posting |
| dvl-a1–a11 | Affective | Self-awareness; discipline; initiative; integrity; interpersonal skills and leadership; confidentiality; determinants of health; empathy; communication and counselling; teamwork; ethics and patients' rights | — |

The full wording of every item is in `COMPETENCIES.derma`.

## 4. Helper thresholds, with worked examples

| Helper | Rule | Example → result |
|---|---|---|
| `attendancePct(p, w)` | p ÷ w × 100, to 1 decimal. Days present are capped at working days. Returns null when there are 0 working days or the input is blank or not a number. | 2 of 3 → 66.7. 80 of 100 → 80. 0 of 0 → null |
| `attendanceStatus(pct)` | ok ≥ 85; warn from 80 up to 84.9; below < 80 | 80 → **warn** (eligible, but no margin). 79.9 → below. 85 → ok. null → warn |
| `drpProgress(postings)` | Inclusive days. Overlapping ranges are merged; reversed or invalid ranges are ignored. 3 months counts as **90 days** (calendar months give 89–92; the DRP Coordinator's certificate decides). | 1 Jan–31 Mar 2026 → 90, complete. 1 Jan–31 Jan plus 20 Jan–14 Feb → 45, not 57. 1 Jan–30 Mar → 89, incomplete |
| `logbookWeekStatus(entries, weekStart)` | A week runs from its start day through the next 6 days | No entries → empty. All signed → signed (locked). Any unsigned → pending sign-off |
| `isLocked(entry)` | Locked when it has both signedBy and signedAt, or has locked set to true | signedBy without signedAt → not locked |

## 5. Open questions for Sriram

1. **Logbook format.** Does your college or university use its own logbook or the NMC e-logbook portal? Weekly entries with monthly guide sign-off, or weekly sign-off?
2. **Performed / Assisted / Observed.** Do you want these three tags for DVL procedures, or "independent / under supervision" to match the curriculum wording?
3. **DRP.** Your DRP posting dates and hospital, and which semester. Should the DRP card show 90 days, or the dates on your DRP Coordinator's certificate?
4. **Courses.** Has your university accepted a particular RM course (e.g. the NMC/ICMR online course), and a particular BCLS/ACLS provider? Does it require any other courses?
5. **Thesis.** What are your university's deadlines for protocol submission and ethics committee approval?
6. **Clause numbers.** Could you check 5.2(vii), the DRP clause, 5.5 and 8.1 against the official PGMER-2023 gazette?
7. **MD DVL curriculum.** Please confirm the competency list and page numbers against the official NMC PDF. Is anything specific to your university missing, such as lasers, phototherapy, or minimum procedure counts?
8. **Attendance bands.** Is a warn band from 80 to below 85% useful, or would you prefer a different margin?
