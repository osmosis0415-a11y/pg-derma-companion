# W3 General Surgery (MS): NMC compliance review

**For:** Sriram. **Files:** `web/src/depts/surgery-nmc.js` (data) and `web/test/surgery-nmc.test.js` (37 checks, all passing).

**Source:** NMC, *Guidelines for Competency Based Training Programme for MS General Surgery*. Official copy: NMC PG curricula page (https://www.nmc.org.in/information-desk/for-colleges/pg-curricula-2/). The build machine could not open nmc.org.in (the permission request timed out) or the university PDF copies (blocked by the network proxy). I read the guideline as reproduced by Medical Dialogues (published 9 Sep 2022, updated 21 Apr 2023): https://medicaldialogues.in/medical-courses/curriculum/nmc-guidelines-for-competency-based-training-programme-for-ms-general-surgery-98792 .

**How faithful:** that copy has no page numbers. Its summative-assessment section refers to the PG Medical Education Regulations **2000**, not PGMER-2023. I read it through a fetch tool that summarises, so the item wording here is a close paraphrase, not a verbatim quote. The item counts (7 cognitive, 5 affective, 11 psychomotor, 38 "perform independently", 12 "observed or assisted") and the short quotes in the "note" fields were checked with targeted questions.

**Status:** I handled this the same way as MD DVL and MD Medicine. Every item is **verify with curriculum** until you check it against the official PDF. The one exception is the DRP posting, which is "cited" from the core PGMER-2023 rule. "In guideline: yes" means I saw the item in the reproduction; "no" means it is an app addition.

Nothing here is marked Verified. Only you mark items Verified, in the tracker.

---

## 1. Competencies

### Cognitive (7)

| # | Competency |
|---|---|
| 1 | Applied basic sciences in surgery: anatomy, physiology, biochemistry, pathology, microbiology, pharmacology |
| 2 | Bedside procedures and the latest diagnostic and treatment options |
| 3 | Causes, mechanisms, diagnosis and management of common surgical problems, including emergencies, in adults and children |
| 4 | General surgical principles |
| 5 | Systemic surgery, including disaster management and recent advances |
| 6 | Choosing and interpreting imaging: ultrasound, mammography, CT, MRI |
| 7 | Ethics, medico-legal issues, communication and leadership; humane, empathetic care |

### Affective (5)

| # | Competency |
|---|---|
| 1 | Work in a team; engage with patients and clinicians to reach the best diagnosis or opinion |
| 2 | Follow ethics and professional conduct, respecting patient rights (information, second opinion) |
| 3 | Communicate well: reports, histories, professional opinions, patients, peers and paramedical staff, teaching |
| 4 | Take informed consent before any examination or procedure, and explain condition and prognosis with compassion |
| 5 | Give care that is ethical, compassionate, responsive, cost-effective and compliant with statutory rules |

### Psychomotor (11)

| Group | Items | Level in guideline |
|---|---|---|
| Clinical assessment | Full clinical examination incl. internal examinations, adults and children; complete case record; working / differential diagnosis; only relevant investigations | Not stated |
| Trauma | Choose, perform and interpret FAST ultrasound | Not stated |
| Operative | Minor procedures and common general surgical operations independently; **major procedures under guidance** | Independent / under guidance |
| Operative | Minimally invasive surgery after basic training in operative laparoscopy (general and GI surgery) | Not stated |
| Emergency care | Basic and advanced life-saving support; immediate, comprehensive treatment with specialist referral | Not stated |
| Perioperative care | Full monitoring incl. pre- and post-operative care; discharge summary | Not stated |

The guideline also has "Subject specific learning objectives" (15 clinical, 2 research, 1 teaching, 3 professionalism). I did not add these as separate competencies because they overlap with the domains above. The one with its own rule is surgical audit (see section 4).

## 2. Logbook procedures (66)

**Targets:** the guideline copy I read gives **no minimum numbers**, so every target is blank (null).

**Levels:** the guideline does not grade each procedure. It gives two lists, and I mapped them like this:

| NMC level (in the data) | Guideline wording | App role |
|---|---|---|
| PI | "At the end of the course, post graduate students should be able to perform independently" (38 items) | P (Performed) |
| OA | "The student must have observed or assisted (the list is illustrative)" (12 items) | A (Assisted), because PGMER-2023 asks MS students to log procedures "assisted or done independently" |
| PD | Named in a psychomotor-domain statement only (FAST), level not graded | P (my proposal) |
| — | App addition | My proposal |

Where one guideline item names several operations, I split it into separate logbook rows: cholecystectomy into lap and open, piles into surgery and injection/banding, and the obstruction item into obstruction, resection and anastomosis, and perforation. The two hernia items ("Surgery for hernia" and "Management of hernias") became one row. So the 38 guideline items make 41 rows.

| Procedure | Group | Target | NMC level | App role | In guideline |
|---|---|---|---|---|---|
| IV line insertion and infusion monitoring | Perform independently | none given | PI | P | yes |
| Blood transfusion: start and monitor | Perform independently | none given | PI | P | yes |
| Venous cut-down | Perform independently | none given | PI | P | yes |
| Central venous (CVP) line | Perform independently | none given | PI | P | yes |
| Cardiopulmonary resuscitation | Perform independently | none given | PI | P | yes |
| Basic / advanced life support | Perform independently | none given | PI | P | yes |
| Endotracheal intubation | Perform independently | none given | PI | P | yes |
| Nasogastric tube insertion | Perform independently | none given | PI | P | yes |
| Proctoscopy | Perform independently | none given | PI | P | yes |
| Urethral catheterisation | Perform independently | none given | PI | P | yes |
| Surgical wound management | Perform independently | none given | PI | P | yes |
| Biopsy, incl. image-guided | Perform independently | none given | PI | P | yes |
| Pneumothorax / pleural collection management (intercostal drain) | Perform independently | none given | PI | P | yes |
| Infiltration, surface and digital nerve blocks | Perform independently | none given | PI | P | yes |
| Incision and drainage of superficial abscess | Perform independently | none given | PI | P | yes |
| Control of external haemorrhage | Perform independently | none given | PI | P | yes |
| Vasectomy (preferably non-scalpel) | Perform independently | none given | PI | P | yes |
| Circumcision | Perform independently | none given | PI | P | yes |
| Surgery for hydrocele | Perform independently | none given | PI | P | yes |
| Surgery for hernia (hernia repair) | Perform independently | none given | PI | P | yes (2 items merged) |
| Haemorrhoidectomy | Perform independently | none given | PI | P | yes (split) |
| Injection sclerotherapy / banding of piles | Perform independently | none given | PI | P | yes (split) |
| Management of shock (all types) | Perform independently | none given | PI | P | yes |
| Burns: assessment and management | Perform independently | none given | PI | P | yes |
| Hemithyroidectomy | Perform independently | none given | PI | P | yes |
| Excision of thyroglossal cyst | Perform independently | none given | PI | P | yes |
| Excision biopsy of cervical lymph node | Perform independently | none given | PI | P | yes |
| Excision of benign breast lump | Perform independently | none given | PI | P | yes |
| Modified radical mastectomy | Perform independently | none given | PI | P | yes |
| Axillary lymph node biopsy | Perform independently | none given | PI | P | yes |
| Excision of gynaecomastia | Perform independently | none given | PI | P | yes |
| Excision of skin and subcutaneous swellings | Perform independently | none given | PI | P | yes |
| Split-thickness skin graft | Perform independently | none given | PI | P | yes |
| Laparoscopic cholecystectomy | Perform independently | none given | PI | P | yes (split) |
| Open cholecystectomy | Perform independently | none given | PI | P | yes (split) |
| Management of liver abscess | Perform independently | none given | PI | P | yes |
| Appendicectomy | Perform independently | none given | PI | P | yes |
| Surgery for intestinal obstruction | Perform independently | none given | PI | P | yes (split) |
| Small bowel resection and anastomosis | Perform independently | none given | PI | P | yes (split) |
| Surgery for bowel perforation | Perform independently | none given | PI | P | yes (split) |
| Colostomy | Perform independently | none given | PI | P | yes |
| Hartmann's procedure for carcinoma rectum | Observed or assisted | none given | OA | A | yes |
| Splenectomy (emergency) | Observed or assisted | none given | OA | A | yes |
| Repair of gastric perforation | Observed or assisted | none given | OA | A | yes |
| Varicose vein surgery | Observed or assisted | none given | OA | A | yes |
| Craniotomy for head injury | Observed or assisted | none given | OA | A | yes |
| Superficial parotidectomy | Observed or assisted | none given | OA | A | yes |
| Excision of submandibular gland | Observed or assisted | none given | OA | A | yes |
| Soft-tissue tumour surgery incl. sarcoma | Observed or assisted | none given | OA | A | yes |
| Pancreaticoduodenal resection | Observed or assisted | none given | OA | A | yes |
| Surgery for hydatid cyst of liver | Observed or assisted | none given | OA | A | yes |
| Pancreatic surgery | Observed or assisted | none given | OA | A | yes |
| Retroperitoneal operations | Observed or assisted | none given | OA | A | yes |
| FAST ultrasound in trauma | Trauma imaging | none given | PD | P | yes (psychomotor domain) |
| Emergency laparotomy | Common operations | — | — | A | no |
| Diagnostic laparoscopy | Common operations | — | — | A | no |
| Total thyroidectomy | Common operations | — | — | A | no |
| Surgery for fistula-in-ano | Common operations | — | — | A | no (syllabus topic only) |
| Lateral internal sphincterotomy (fissure-in-ano) | Common operations | — | — | P | no (syllabus topic only) |
| Wound debridement | Common operations | — | — | P | no |
| Amputation | Common operations | — | — | A | no (syllabus topic only) |
| Tracheostomy | Common operations | — | — | A | no |
| Ileostomy / stoma formation | Common operations | — | — | A | no |
| Stoma closure | Common operations | — | — | A | no |
| Upper GI endoscopy | Common operations | — | — | O | no |
| Lower GI endoscopy (sigmoidoscopy / colonoscopy) | Common operations | — | — | O | no |

A resident can still log any procedure as Performed, Assisted or Observed. The "App role" column is only the level we expect by the end of training.

## 3. Postings

| Posting | Duration | Note |
|---|---|---|
| General Surgery (in-patients, out-patients, ICU, trauma, emergency room, speciality clinics) | not stated | "A major portion of posting" |
| Inter-unit rotation within the department | up to 1 year | as per your institution |
| Related surgical subspecialties | not more than 6 months in total | the subspecialties are not named in the copy I read |
| District Residency Programme | 3 months, in the 3rd, 4th or 5th semester | not in this guideline, which predates PGMER-2023; uses the core DRP rule |

## 4. Rules that add to the core NMC items

| Rule | Core item | What the guideline says |
|---|---|---|
| Logbook | e-logbook | Logs cases, procedures, tests, operations, seminars and journal reviews. Faculty check it "periodically". The student presents "a specified number of cases", but no number is given. |
| Procedure role | P/A/O role | Every surgical procedure is logged with a role (PGMER-2023 cl. 5.2(vii): "assisted or done independently") |
| Teaching activities | Academic log | Seminar, case discussion, journal club and topic discussion every week. Intra- and inter-departmental meetings on interesting cases (no frequency given). Lectures are "of least importance". |
| Formative assessment | Formative | Quarterly, in 5 areas: journal / recent advances; patient / lab / skill-based; self-directed learning and teaching; departmental and interdepartmental activity; outreach / CMEs. Uses the appraisal form in Annexure I. |
| Research methodology | RM course | Research methodology and basic statistics. The online course is required by PGMER-2023, not by this guideline. |
| Presentations / paper | Exam eligibility | 1 poster, 1 paper read at a national or state conference, and 1 research paper published, accepted **or submitted**. PGMER-2023 cl. 5.2(x) asks for only one of these. |
| Thesis | Thesis | Compulsory. Submit at least 6 months before the exam; theory and practical exams follow thesis acceptance. |
| Trauma and cardiac course | BCLS + ACLS | A certified "advanced trauma and cardiac support course" before the final exam. No course is named (ATLS is not mentioned). |
| Skills lab | (new) | Surgical skills labs are mandatory. Skills are learned on models, then under supervision, then independently. |
| Laparoscopy training | Competency-based training | Basic training in operative laparoscopy for general and GI surgery |
| Surgical audit | (new) | Regular surgical audit and record keeping (a clinical objective) |

## Open questions

1. **Official PDF:** please check this list against the NMC PDF and add page numbers. I read a secondary reproduction through a summarising tool, so the wording is paraphrased.
2. **Targets:** the guideline gives no minimum numbers. Does your department or university set operation counts (for example hernia repairs, appendicectomies, lap choles)? Until it does, the app shows a count with no target.
3. **Major operations listed as "independent":** the procedure list says "perform independently" for modified radical mastectomy, lap cholecystectomy, bowel resection and anastomosis, and hemithyroidectomy. The psychomotor domain says major procedures are done "under guidance". I kept these as expected role P. Should any be A?
4. **Observed or assisted list:** I set the expected role to A (not O), because PGMER-2023 asks MS students to log procedures "assisted or done independently". Agree? The guideline says this list is "illustrative", so it can grow.
5. **Splits and merges:** I split cholecystectomy (lap and open), piles (surgery and injection/banding) and the intestinal obstruction item (3 rows), and merged the two hernia items. Should hernia also be split by type (inguinal, ventral or incisional, laparoscopic)?
6. **Pleural item:** the guideline says "Manage pneumothorax / pleural space collections". I named the row with "(intercostal drain)". OK?
7. **App additions:** emergency laparotomy, diagnostic laparoscopy, total thyroidectomy, fistula and fissure surgery, debridement, amputation, tracheostomy, stoma formation and closure, and upper and lower GI endoscopy are not in either guideline list. Keep, drop, or change the expected roles?
8. **Trauma course:** the guideline asks for a certified "advanced trauma and cardiac support course" before the final exam, without naming one. Should the app list ATLS by name, or just "trauma course (as per your university)"?
9. **Presentations conflict:** the guideline asks for a poster, a paper read at a conference and a paper "submitted" or better. PGMER-2023 cl. 5.2(x) asks for any one. As for Medicine, I treat PGMER-2023 as the exam condition and show the guideline figure as a target. Agree?
10. **Postings:** which subspecialties and rotation lengths does your department use (for example urology, paediatric surgery, plastics, neurosurgery, CTVS, surgical oncology, anaesthesia)? The copy I read only says "not exceeding 6 months" in total.
11. **Regulation year:** the reproduction refers to PGMER 2000 for exams. Does the official PDF have a newer version that cites PGMER-2023?
