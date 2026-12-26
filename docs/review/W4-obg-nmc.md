# W4 Obstetrics & Gynaecology (MS): NMC compliance review

**For:** Sriram. **Files:** `web/src/depts/obg-nmc.js` (data) and `web/test/obg-nmc.test.js` (43 checks, all passing).

**Source:** NMC, *Guidelines for Competency Based Training Programme for MS Obstetrics and Gynaecology*. Official copy: NMC PG curricula page (https://www.nmc.org.in/information-desk/for-colleges/pg-curricula-2/). The build machine could not open nmc.org.in (the permission request timed out) or the university PDF copies (kims.kiit.ac.in, gitam.edu, sdmuniversity.edu.in: blocked by the network proxy). I read the guideline as reproduced by Medical Dialogues (published 22 Aug 2022, updated 24 Apr 2023): https://medicaldialogues.in/medical-courses/curriculum/nmc-guidelines-for-competency-based-training-programme-for-ms-obstetrics-and-gynaecology-97875 .

**How faithful:** that copy has no page numbers. Its summative-assessment section refers to the PG Medical Education Regulations **2000**, not PGMER-2023. I read it through a fetch tool that summarises, so the item wording here is a close paraphrase, not a verbatim quote. I checked these with targeted questions: the item counts (20 cognitive, 3 affective; 8 obstetric and 7 gynaecology "must do" items plus two heading lines; 9 "observed and/or assisted"; 8 diagnostic), the five target numbers, and the short quotes in the "note" fields. The reproduction also has short psychomotor sub-sections (adolescent / post-menopausal health, RTI / HIV, medico-legal, environment). I did not capture those.

**Status:** I handled this the same way as MD DVL, MD Medicine and MS Surgery. Every item is **verify with curriculum** until you check it against the official PDF. The one exception is the DRP posting, which is "cited" from the core PGMER-2023 rule. "In guideline: yes" means I saw the item in the reproduction; "no" means it is an app addition.

Nothing here is marked Verified. Only you mark items Verified, in the tracker.

---

## 1. Competencies

### Cognitive (20)

| # | Competency |
|---|---|
| 1 | Health needs of women and adolescents |
| 2 | Competencies needed at community and all levels of the health system |
| 3 | Genetics as applied to obstetrics |
| 4 | Benign and malignant gynaecological disorders |
| 5 | Gynaecological endocrinology and infertility |
| 6 | Interpreting laboratory and diagnostic test results |
| 7 | Paediatric and adolescent gynaecology |
| 8 | Post-menopausal and geriatric gynaecological care |
| 9 | Diseases of the female breast |
| 10 | Vital statistics |
| 11 | Anaesthesia as applied to obstetrics and gynaecology |
| 12 | Reproductive and child health, family welfare, reproductive tract infections |
| 13 | STD and AIDS; government perspective on women's health |
| 14 | Medico-legal aspects |
| 15 | Asepsis, sterilisation, medical waste disposal |
| 16 | Communicating with the family and the community |
| 17 | Contemporary advances |
| 18 | Maintaining medical records |
| 19 | Difference between audit and research |
| 20 | Teaching medical and paramedical staff |

### Affective (3)

| # | Competency |
|---|---|
| 1 | Work in a team, cooperate with colleagues, and engage with patients and clinicians to reach the best diagnosis or opinion |
| 2 | Follow ethics and professional etiquette, respecting patient rights (information, second opinion) |
| 3 | Communicate well: reports, professional opinions, patients, peers and paramedical staff, teaching |

### Psychomotor (6)

| Group | Item | Level in guideline |
|---|---|---|
| Obstetrics | Operative procedures with log book: normal delivery, episiotomy, forceps and ventouse, caesarean section, manual removal of placenta, genital tract injuries, post-partum sterilisation, MTP | Must do; graded (assist, then operate with a senior, then operate under supervision) |
| Gynaecology | Operative procedures with log book: endometrial / cervical biopsy, D&C, culdocentesis, colpotomy, opening and closing the abdomen, prolapse, ovarian cyst, ectopic pregnancy, vaginal and abdominal hysterectomy | Must do; graded |
| Advanced operations | Observe and / or assist "when possible" | Observe / assist |
| Diagnostic | X-ray and ultrasound interpretation, amniocentesis, electronic fetal monitoring, post-coital test, Pap smear, colposcopy, laparoscopy and hysteroscopy | Not stated |
| Operative | "Adequate proficiency" in common minor and major operations | Adequate proficiency |
| Perioperative care | Post-operative management and management of complications | Not stated |

## 2. Logbook procedures (59)

**Targets:** the guideline gives numbers for only five items: caesarean section **10**, forceps and ventouse **10**, post-partum sterilisation / minilap **20**, MTP by various methods **20**, and opening and closing the abdomen **10**. Every other target is blank (null).

**Levels:** the guideline does not grade each procedure. It gives three lists, and I mapped them like this:

| NMC level (in the data) | Guideline wording | App role |
|---|---|---|
| DO | Operative lists headed "1. Obstetrics" and "2. Gynaecology", done with a log book (five items say "must be done" with a number) | P (Performed) |
| OA | "Operations must be OBSERVED and/or ASSISTED" (when possible; 9 bullets) | A (Assisted). Exception: Wertheim's is O, as you proposed |
| DX | "Diagnostic Procedures" (8 bullets), not graded | My proposal (P or A) |
| — | App addition | My proposal |

**Splits and merges:** endometrial / cervical biopsy became 2 rows. Vaginal and abdominal hysterectomy became 2 rows. "Radical operations for gynaecological malignancies" became Wertheim's and staging laparotomy. "Myomectomy, laparoscopic and hysteroscopic surgery" became 3 rows. "Endoscopy: laparoscopy and hysteroscopy" became 2 rows. Culdocentesis appears twice in the guideline (once spelt "Coldocentesis") and is one row here. I kept "Forceps and ventouse" as one row, because it has a single target of 10.

The groups are the short clinical groups (Obstetric, Operative obstetrics, Gynae minor, Gynae major, Family planning, Endoscopy, Imaging/monitoring). The guideline list for each row is in the "NMC level" column.

| Procedure | Group | Target | NMC level | App role | In guideline (note) |
|---|---|---|---|---|---|
| Venesection | Obstetric | none given | DO | P | yes (Guideline line under "1. Obstetrics": "Venesection, culdocentesis") |
| Normal vaginal delivery (conducted) | Obstetric | none given | DO | P | yes (Guideline: "Conduct normal deliveries"; no number given) |
| Episiotomy and repair | Obstetric | none given | DO | P | yes |
| Instrumental delivery: outlet forceps or vacuum (ventouse) | Operative obstetrics | 10 | DO | P | yes (Guideline item "Forceps and ventouse (10)": one number for both; the type of forceps (outlet / low) is not stated) |
| Caesarean section (LSCS), primary or repeat | Operative obstetrics | 10 | DO | P | yes (Guideline: "Caesarean section delivery (10 must be done)"; primary / repeat not distinguished) |
| Manual removal of placenta | Obstetric | none given | DO | P | yes |
| Repair of genital tract injuries (cervical, vaginal, perineal tears) | Obstetric | none given | DO | P | yes (Guideline: "Genital tract injuries"; naming the tear types is ours) |
| Post-partum sterilisation / minilap tubal ligation | Family planning | 20 | DO | P | yes (Guideline: "Post-partum sterilization / Minilap tubal ligation (20 must be done)") |
| MTP, various methods (MVA / suction evacuation / medical) | Family planning | 20 | DO | P | yes (Guideline: "MTP, various methods (20 must be done)"; the methods in brackets are ours) |
| Endometrial biopsy | Gynae minor | none given | DO | P | yes (Split from guideline item "Endometrial / cervical biopsy") |
| Cervical biopsy | Gynae minor | none given | DO | P | yes (Split from guideline item "Endometrial / cervical biopsy") |
| Dilatation and curettage (D&C) | Gynae minor | none given | DO | P | yes |
| Culdocentesis | Gynae minor | none given | DO | P | yes (Appears twice in the guideline: "Venesection, culdocentesis" (Obstetrics) and "Coldocentesis" [sic] (Gynaecology); one row) |
| Colpotomy | Gynae minor | none given | DO | P | yes |
| Opening and closing of the abdomen | Gynae major | 10 | DO | P | yes (Guideline: "(10 must be done)") |
| Pelvic organ prolapse surgery (incl. anterior / posterior repair) | Gynae major | none given | DO | P | yes (Guideline: "Pelvic organ prolapse operations"; operation types not named) |
| Ovarian cyst surgery (ovarian cystectomy / oophorectomy) | Gynae major | none given | DO | P | yes (Guideline: "Ovarian cyst operation") |
| Surgery for ectopic pregnancy (laparotomy) | Gynae major | none given | DO | P | yes (Guideline: "Ectopic pregnancy operation"; approach not stated) |
| Vaginal hysterectomy | Gynae major | none given | DO | P | yes (Split from guideline item "Vaginal and abdominal hysterectomy"; major operation, done "under supervision" in terms 4-6) |
| Abdominal hysterectomy | Gynae major | none given | DO | P | yes (Split from guideline item "Vaginal and abdominal hysterectomy"; major operation, done "under supervision" in terms 4-6) |
| Internal podalic version | Operative obstetrics | none given | OA | A | yes |
| Caesarean (obstetric) hysterectomy | Operative obstetrics | none given | OA | A | yes |
| Internal iliac artery ligation | Operative obstetrics | none given | OA | A | yes |
| Destructive obstetric operations | Operative obstetrics | none given | OA | A | yes |
| Tubal microsurgery (recanalisation) | Gynae major | none given | OA | A | yes |
| Radical hysterectomy (Wertheim's) | Gynae major | none given | OA | O | yes (Split from guideline item "Radical operations for gynaecological malignancies"; expected role O (not A) is the Lead's proposal) |
| Staging laparotomy for ovarian cancer | Gynae major | none given | OA | A | yes (Split from guideline item "Radical operations for gynaecological malignancies") |
| Repair of genital fistula (VVF / RVF) | Gynae major | none given | OA | A | yes (Guideline: "Repair of genital fistulae"; types in brackets are ours) |
| Surgery for urinary incontinence | Gynae major | none given | OA | A | yes (Guideline: "Operations for incontinence") |
| Myomectomy | Gynae major | none given | OA | A | yes (Split from guideline item "Myomectomy, laparoscopic and hysteroscopic surgery") |
| Operative laparoscopy | Endoscopy | none given | OA | A | yes (Split from guideline item "Myomectomy, laparoscopic and hysteroscopic surgery") |
| Operative hysteroscopy | Endoscopy | none given | OA | A | yes (Split from guideline item "Myomectomy, laparoscopic and hysteroscopic surgery") |
| X-ray interpretation (twins, malformation / malpresentation, pelvimetry, HSG) | Imaging/monitoring | none given | DX | P | yes |
| Obstetric and gynaecological ultrasound (incl. biophysical profile) | Imaging/monitoring | none given | DX | P | yes (Guideline: sonography in normal and abnormal pregnancy incl. biophysical profile, and common gynaecological pathology; role P is ours) |
| Amniocentesis | Imaging/monitoring | none given | DX | A | yes (Level not graded; role A is ours) |
| Electronic fetal monitoring (CTG) and interpretation | Imaging/monitoring | none given | DX | P | yes (Guideline: "Fetal surveillance": electronic fetal monitoring and its interpretation) |
| Post-coital test | Gynae minor | none given | DX | P | yes |
| Pap smear | Gynae minor | none given | DX | P | yes (Guideline: "Vaginal Pap smear") |
| Colposcopy | Gynae minor | none given | DX | P | yes (Level not graded; role P is ours) |
| Diagnostic laparoscopy | Endoscopy | none given | DX | A | yes (Split from guideline item "Endoscopy: laparoscopy and hysteroscopy"; role A is ours) |
| Diagnostic hysteroscopy | Endoscopy | none given | DX | A | yes (Split from guideline item "Endoscopy: laparoscopy and hysteroscopy"; role A is ours) |
| Partograph: plot and interpret | Obstetric | — | — | P | no |
| Induction of labour | Obstetric | — | — | P | no |
| Amniotomy (ARM) | Obstetric | — | — | P | no |
| Assisted breech delivery | Obstetric | — | — | P | no |
| Twin delivery | Obstetric | — | — | P | no |
| PPH management: medical, uterine massage, balloon tamponade | Obstetric | — | — | P | no |
| Repair of 3rd / 4th degree perineal tear | Operative obstetrics | — | — | A | no (Could also count under the guideline item "Genital tract injuries"; kept separate so the expected role can be A) |
| B-Lynch compression suture | Operative obstetrics | — | — | A | no |
| Uterine artery ligation | Operative obstetrics | — | — | A | no (Guideline lists internal iliac artery ligation (observe / assist) only) |
| External cephalic version | Operative obstetrics | — | — | A | no |
| Cervical cerclage | Operative obstetrics | — | — | A | no |
| Dilatation and evacuation (second trimester) | Family planning | — | — | A | no (A method of MTP; whether it counts towards the MTP target of 20 is an open question) |
| IUCD insertion / removal | Family planning | — | — | P | no (Syllabus covers temporary contraceptive methods; not in a procedure list) |
| Laparoscopic tubal ligation | Family planning | — | — | A | no (Guideline names post-partum / minilap sterilisation only) |
| Suction evacuation of molar pregnancy | Gynae minor | — | — | P | no |
| Fractional curettage | Gynae minor | — | — | P | no (Variant of D&C; kept separate) |
| LEEP / cryotherapy of cervix | Gynae minor | — | — | A | no |
| Marsupialisation of Bartholin's cyst / abscess | Gynae minor | — | — | P | no |

Roles: 36 P, 22 A, 1 O. A resident can still log any procedure as Performed, Assisted or Observed. The "App role" column is only the level we expect by the end of training.

## 3. Postings

| Posting | Duration | Note |
|---|---|---|
| Obstetrics & Gynaecology (OPD, wards, labour room, OT, family planning clinic) | rest of the 3 years (six 6-month terms) | Labour room and family planning clinic are named as training locations, with no durations |
| Neonatology | 2 weeks | allied posting |
| Anaesthesia | 2 weeks | allied posting |
| Radiology / Radiotherapy | 2 weeks | allied posting |
| Surgery | 2 weeks | allied posting |
| Oncology | 2 weeks | allied posting; the text says "Oncology", not gynae oncology |
| District Residency Programme | 3 months, in the 3rd, 4th or 5th semester | not in this guideline, which predates PGMER-2023; uses the core DRP rule |

The guideline says allied posts are "for 8 weeks", but its five 2-week blocks add up to 10 weeks. It mentions no IVF / reproductive medicine posting and no district posting.

## 4. Rules that add to the core NMC items

| Rule | Core item | What the guideline says |
|---|---|---|
| Logbook | e-logbook | Operative procedures are done with a log book, "checked and assessed periodically by the faculty". No sign-off frequency is given, so the PGMER-2023 weekly e-logbook applies. |
| Procedure role | P/A/O role | Every delivery and every operation is logged with a role (PGMER-2023 cl. 5.2(vii): "assisted or done independently") |
| Minimum numbers | Competency-based training | Caesarean section 10; forceps and ventouse 10; post-partum sterilisation / minilap 20; MTP 20; opening and closing the abdomen 10 |
| Graded training | Competency-based training | Assist, then operate with a senior assisting, then operate under supervision. Term 1: under senior residents and faculty. Terms 2-3: minor operations under supervision, assist in major ones. Terms 4-6: major operations "under supervision of teaching faculty" |
| Skills lab | (new) | Surgical skills labs are mandatory. Skills are learned on models, then under supervision, then independently. |
| Teaching | Academic log | Teach undergraduates and interns. Seminars and journal clubs are recorded, but no counts are given. |
| Formative assessment | Formative | Quarterly, in 5 areas, using the appraisal form in Annexure I (the annexure is not in the text read) |
| Research methodology | RM course | PGMER-2023 online RM course. The guideline names no separate "Basic Course in Biomedical Research" for MS OBG. |
| Presentations / paper | Exam eligibility | 1 poster, 1 paper read at a conference, and 1 paper published, accepted **or submitted**. PGMER-2023 cl. 5.2(x) asks for only one of these. |
| Thesis | Thesis | Submit at least 6 months before the exam. Three examiners: one internal, two external. |
| Life-support courses | BCLS + ACLS | The guideline mentions no BLS, ACLS or neonatal resuscitation course. The core PGMER-2023 BCLS + ACLS rule applies. |
| DRP | DRP | Core rule. Deliveries and operations done during DRP are logged like any others. |
| Summative exam | (new) | Four theory papers; at least 50% separately in theory and in practical. This cites PGMER 2000. |

## Open questions for Sriram

1. **Official PDF:** please check this list against the NMC PDF and add page numbers. I read a secondary reproduction through a summarising tool, so the wording is paraphrased.
2. **Targets:** the guideline gives only five numbers. Does your department or university set others, such as normal deliveries, episiotomies, D&Cs or hysterectomies? Until it does, those rows show a count with no target.
3. **Forceps and ventouse:** the guideline gives one combined number (10). Keep one row, or split it into outlet forceps and vacuum? If it is split, how should the 10 be divided?
4. **Caesarean section:** should primary and repeat LSCS be logged as separate rows? The target of 10 is for all caesareans.
5. **Major operations as P:** vaginal and abdominal hysterectomy, prolapse surgery, ovarian cyst surgery and ectopic surgery are in the "must do" list, so the expected role is P. Terms 4-6 do major operations "under supervision". Keep P, or make any of them A?
6. **Observe / assist list:** I set the expected role to A, but Wertheim's is O, as you proposed. Should staging laparotomy, fistula repair, incontinence surgery and destructive operations also be O?
7. **Diagnostic list roles:** I proposed P for X-ray and ultrasound interpretation, CTG, post-coital test, Pap smear and colposcopy. I proposed A for amniocentesis and diagnostic laparoscopy and hysteroscopy. Agree?
8. **MTP methods:** do D&E (second trimester) and suction evacuation of a molar pregnancy count towards the MTP target of 20? Should MTP be split into MVA, suction evacuation and medical?
9. **3rd / 4th degree tears:** I logged these separately (expected role A), outside "genital tract injuries" (P). OK?
10. **App additions:** partograph, induction of labour, ARM, assisted breech, twin delivery, PPH management, B-Lynch, uterine artery ligation, ECV, cerclage, D&E, IUCD, laparoscopic tubal ligation, molar evacuation, fractional curettage, LEEP / cryotherapy and Bartholin marsupialisation are not in any guideline list. Keep, drop, or change the expected roles?
11. **Venesection:** it is listed under "1. Obstetrics" with culdocentesis. Keep it as a logbook row?
12. **Allied postings:** the guideline says 8 weeks but lists 10 weeks (5 x 2). Which does your department follow? Do you also post residents to IVF / reproductive medicine or gynae oncology?
13. **Courses:** the guideline names no life-support course. Should the app list a neonatal resuscitation course (NALS / NRP) as "as per your university"? Does your university require a Basic Course in Biomedical Research for MS OBG, in addition to the PGMER-2023 RM course?
14. **Presentations conflict:** as for Medicine and Surgery, I treat PGMER-2023 cl. 5.2(x) (any one of these) as the exam condition and show the guideline's poster + paper + publication as a target. Agree?
15. **PCPNDT / MTP Act:** the guideline syllabus covers MTP Act services. Should the app remind residents about statutory registers (PCPNDT Form F for USG, MTP register)? I added no rule because the guideline text I read states no logbook requirement for this.
16. **Regulation year:** the reproduction refers to PGMER 2000 for exams. Does the official PDF have a newer version that cites PGMER-2023?
