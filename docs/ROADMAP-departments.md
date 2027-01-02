# Departments roadmap (v2.0)

PG Companion started as a Dermatology app. From v2.0 it supports more departments. Each department is a **pack**: a bundle of seed data (diagnoses, procedures, drugs, scores and so on) that plugs into the same app. Dermatology is the first pack, and existing users see no change.

Code: `web/src/depts/registry.js` (the registry) and `web/src/depts/<id>.js` (one file per pack).

## Pack shape

| Field | Meaning | Example (Dermatology) |
|---|---|---|
| `id` | Short lowercase key, never changes | `derma` |
| `name` | Full department name | Dermatology, Venereology & Leprosy |
| `kind` | `clinical`, `lab` or `dental` | `clinical` |
| `regulator` | `NMC` (medical) or `NDC` (dental) | `NMC` |
| `degree` | PG degree | `MD` |
| `diagnoses` | List of `{name, cat?, icd10?}` | `{name:'Psoriasis', cat:'D'}` |
| `investigations` | Tests the department orders, with usual turnaround days | `{name:'KOH mount', days:0}` |
| `formulary` | Drug seed list | Methotrexate, Isotretinoin |
| `scores` | IDs from the shared scores engine | `PASI`, `EASI`, `SCORAD` |
| `procedures` | Logbook procedures `[name, group, target]` | `['Punch biopsy','Biopsy',15]` |
| `competencies` | Regulator competency list (coming from compliance) | empty for now |
| `thesisScales` | Outcome scales for thesis tracking | empty for now |
| `templates` | Patient message templates | WhatsApp aftercare texts |
| `workflows` | Step checklists, or screens the department adds (name and route only, no clinical values) | Punch biopsy checklist; Medicine: Calculators, Formulary, Ward round, ICU flowsheet, Drug chart, Discharge |
| `classifications` | Optional. Pick-lists for logs, each `{name, src, items:[{id,label,desc}], suffix?}` | Surgery: ASA, wound class, Clavien-Dindo, NCEPOD; OBG: Robson ten groups, perineal tear, PPH severity, caesarean urgency, PALM-COEIN, delivery mode; Paeds: 7 pick-lists |
| `calculators` | Optional. Department calculators as `{id: {inputs, calc()}}`, kept apart from the shared scores engine | Medicine: qSOFA, CURB-65, GCS, MELD-Na… |

The registry rejects a pack with a missing id, a wrong kind or regulator, a duplicate id, a list that is not a list, a calculator without `inputs` and `calc()`, or a score id that the engine does not know.

Medicine records (ward round notes, ICU flowsheet rows, weights, drug-chart orders, discharge summaries) live in `D.med`, created on first use. Every record has an `id` and the patient's `pid`; deleting a patient deletes them too. Code: `web/src/med.js` (screens) and `web/src/med-core.js` (pure helpers).

Surgery records live in `D.surg`, also created on first use: operations (`ots`), complications (`comps`), WHO checklists (`checks`, one per operation) and operation notes (`notes`). Each operation writes one linked logbook entry (`otId`); once a supervisor signs it, the shared fields are frozen. Code: `web/src/surg.js`, `web/src/surg-core.js` and `web/src/depts/surgery-who.js`.

OBG records live in `D.obg`, created on first use: pregnancies (`pregs`), ANC visits (`ancs`), Labour Care Guide labours (`lcg`, with timed `obs`), deliveries (`dels`) and PPH events (`pphs`). Each delivery writes one linked logbook entry (`delId`), frozen once signed. Workflow values (ANC schedules and checks, LCG alert thresholds, PPH bundle, delivery pick-lists) are data in `web/src/depts/obg-flow.js`. Code: `web/src/obg.js`, `web/src/obg-core.js`.

Paediatrics records live in `D.paeds`, created on first use: child profiles (`kids`: date of birth, sex, gestation at birth, birth weight), NICU/PICU flowsheet rows (`flows`), growth measurements (`growth`), vaccine doses (`imms`), milestones (`miles`) and neonatal resuscitation records (`resus`). Each resuscitation writes one linked logbook entry with the resident's role, frozen once signed. Workflow values (WHO growth LMS tables, IAP 2023 and UIP schedules, milestones with red flags, age-banded vital-sign ranges, flowsheet limits, resuscitation steps) are data in `web/src/depts/paeds-flow.js`. Code: `web/src/paeds.js`, `web/src/paeds-core.js`.

## Planned packs

| Week | Dates | Pack id | Department | Kind | Regulator | Degree |
|---|---|---|---|---|---|---|
| W0 | now | `derma` | Dermatology, Venereology & Leprosy | clinical | NMC | MD |
| W2 | 9/12 Dec | `medicine` | General Medicine (**built 12 Dec, behind Beta**, PR #30) | clinical | NMC | MD |
| W3 | 16/19 Dec | `surgery` | General Surgery (**built 19 Dec, behind Beta**, PR #39) | clinical | NMC | MS |
| W4 | 23/26 Dec | `obg` | Obstetrics & Gynaecology (**built 26 Dec, behind Beta**, PR #41) | clinical | NMC | MS |
| W5 | 30 Dec/2 Jan | `paeds` | Paediatrics (**built 2 Jan, behind Beta**, PR #47) | clinical | NMC | MD |
| W6 | 6/9 Jan | `ortho` | Orthopaedics (**next**: review Wed 6 Jan, build Sat 9 Jan) | clinical | NMC | MS |
| W7 | 13/16 Jan | `patho` | Pathology | lab | NMC | MD |
| W8 | 20/23 Jan | `micro` | Microbiology | lab | NMC | MD |
| W9 | 27/30 Jan | `biochem` | Biochemistry | lab | NMC | MD |
| W10 | 3/6 Feb | `dentistry` | Dentistry | dental | NDC | MDS |
| W11 | 10/13 Feb | — | Integration: lab orders to lab worklists, referrals, shared patient timeline, batch hub | — | — | — |
| W12 | 17/20 Feb | — | Release v2.0 | — | — | — |

Only the W2 and W10 dates are fixed. The other dates assume one week per step, so they may move.

## Rules

- **New departments sit behind More → Settings → Beta departments until W12.** Dermatology is always on. Any other pack works only when the user turns on Beta departments.
- Settings: `dept` (default `derma`) and `betaDepts` (default `false`). Old backups and vaults without these keys get the defaults when they load, so no data is lost.
- Packs reference shared data. They never rename or remove existing Dermatology data or features.
