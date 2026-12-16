/* PG Companion — MS General Surgery: NMC competencies, logbook procedures, postings (compliance data).
 * Plain JS, no DOM, no network. Concatenated into the bundle by build.py (one shared scope: every top-level
 * name here starts with SURG_ / surg).
 *
 * What was read: the NMC "Guidelines for Competency Based Training Programme for MS General Surgery" as
 * reproduced by Medical Dialogues (published 9 Sep 2022, updated 21 Apr 2023). The reproduction gives no version
 * number or page numbers, and its summative-assessment section refers to the Postgraduate Medical Education
 * Regulations, 2000 (not PGMER-2023). The official NMC PDF (nmc.org.in PG curricula page) and university copies
 * could not be reached from the build machine (nmc.org.in: permission request timed out; university hosts: proxy
 * 403). The reproduction was read through a summarising fetch tool, so item wording below is a close paraphrase,
 * not a verbatim quote. As with MD DVL and MD Medicine, every item is therefore 'verify with curriculum' until
 * Sriram checks the official PDF. `inGuideline` separates items seen in the reproduction (true) from app
 * additions (false).
 *
 * Procedure levels. The guideline does not grade each procedure; it gives two lists:
 *   nmcLevel 'PI' = in the list "At the end of the course, post graduate students should be able to perform
 *                   independently" (38 items)                                        -> role 'P' (Performed)
 *            'OA' = in the list "The student must have observed or assisted (the list is illustrative)" (12 items)
 *                                                                                    -> role 'A' (Assisted)
 *                   PGMER-2023 cl. 5.2(vii) asks MS students to record procedures "assisted or done
 *                   independently", so 'A' (not 'O') is the expected role; observing still counts in the log.
 *            'PD' = named in the Psychomotor-domain statements but not in either list, level not graded
 *                   (only FAST)                                                       -> role proposed by us
 *            null = app addition, not in the guideline text read; role is our proposal.
 *   The psychomotor domain also says "minor operative procedures and common general surgical operations
 *   independently and the major procedures under guidance"; the PI list still includes major operations
 *   (e.g. modified radical mastectomy, bowel resection). We keep them at 'P' / 'PI' and raise it as an open question.
 *   Where one guideline item names several operations, it is split into separate logbook rows (noted in `note`);
 *   the two hernia items ("Surgery for hernia", "Management of hernias") are merged into one row.
 * Targets: the reproduction gives NO minimum numbers for any procedure, so every target is null.
 * Nothing here is "Verified" — only Sriram marks that, in the tracker.
 */

const SURG_NMC_SRC = 'NMC Guidelines for Competency Based Training Programme for MS General Surgery (as reproduced by Medical Dialogues, 9 Sep 2022 / updated 21 Apr 2023; official PDF page to verify)';
const SURG_NMC_URL = 'https://www.nmc.org.in/information-desk/for-colleges/pg-curricula-2/';
const SURG_REPRO_URL = 'https://medicaldialogues.in/medical-courses/curriculum/nmc-guidelines-for-competency-based-training-programme-for-ms-general-surgery-98792';
const SURG_PGMER = 'NMC Post-Graduate Medical Education Regulations, 2023 (PGMER-2023)';
const SURG_APP = 'App addition: not found in the guideline text read; common MS General Surgery operation / skill';
const SURG_V = 'verify with curriculum';

const surgComp = (pfx, domain, list, level) => list.map((t, i) => {
  const [text, lv, sub] = Array.isArray(t) ? t : [t, level];
  const o = { id: pfx + (i + 1), text, domain, source: SURG_NMC_SRC, status: SURG_V };
  if (lv) o.level = lv;
  if (sub) o.group = sub;
  return o;
});

const SURG_COMPETENCIES = [].concat(
  surgComp('surg-c', 'cognitive', [
    'Applied basic sciences in surgery: anatomy, physiology, biochemistry, pathology, microbiology, pharmacology',
    'Bedside procedures and the latest diagnostic and therapeutic options',
    'Aetiology, pathophysiology, diagnosis and management of common surgical problems incl. emergencies, in adults and children',
    'General surgical principles',
    'Systemic surgery, incl. disaster management and recent advances',
    'Choosing and interpreting imaging: ultrasound, mammography, CT and MRI',
    'Ethics, medico-legal issues, communication and leadership; humane, empathetic care'
  ]),
  surgComp('surg-a', 'affective', [
    'Work as a team member; engage with patients and clinicians to reach the best diagnosis or opinion',
    'Ethical principles and professional conduct; respect patient rights incl. information and second opinion',
    'Communication: reports, relevant history, professional opinion, interaction with patients, peers and paramedical staff, teaching',
    'Informed consent before any examination or procedure; explain condition and prognosis with compassion',
    'Ethical, compassionate, responsive, cost-effective care that complies with statutory rules'
  ]),
  surgComp('surg-p', 'psychomotor', [
    ['Humane, thorough clinical examination incl. internal examinations and all organ systems, adults and children', 'not stated', 'Clinical assessment'],
    ['Write a complete case record', 'not stated', 'Clinical assessment'],
    ['Reach a logical working / differential diagnosis after examination', 'not stated', 'Clinical assessment'],
    ['Order only relevant investigations', 'not stated', 'Clinical assessment'],
    ['Choose, perform and interpret trauma imaging: ultrasound FAST (Focused Abdominal Sonography in Trauma)', 'not stated', 'Trauma'],
    ['Minor operative procedures and common general surgical operations independently; major procedures under guidance', 'independent / under guidance', 'Operative (see procedures)'],
    ['Basic and advanced life-saving support in emergencies', 'not stated', 'Emergency care'],
    ['Immediate and comprehensive treatment, consulting a specialist where needed', 'not stated', 'Emergency care'],
    ['Minimally invasive surgery in appropriate settings, after basic training in operative laparoscopy for general and GI surgery', 'not stated', 'Operative (see procedures)'],
    ['Complete patient monitoring incl. pre- and post-operative care', 'not stated', 'Perioperative care'],
    ['Write a proper discharge summary', 'not stated', 'Perioperative care']
  ])
);

/* [name, group, target] — same shape as PROCEDURES in data.js. Target null = guideline gives no number. */
const SURG_G_PI = 'Perform independently (guideline list)';
const SURG_G_OA = 'Observed or assisted (guideline list, illustrative)';
const SURG_G_PD = 'Trauma imaging (psychomotor domain)';
const SURG_G_APP = 'Common operations (app addition)';
const SURG_PROCEDURES = [
  ['IV line insertion and infusion monitoring', SURG_G_PI, null],
  ['Blood transfusion: start and monitor', SURG_G_PI, null],
  ['Venous cut-down', SURG_G_PI, null],
  ['Central venous (CVP) line: insertion and management', SURG_G_PI, null],
  ['Cardiopulmonary resuscitation', SURG_G_PI, null],
  ['Basic / advanced life support', SURG_G_PI, null],
  ['Endotracheal intubation', SURG_G_PI, null],
  ['Nasogastric tube insertion', SURG_G_PI, null],
  ['Proctoscopy', SURG_G_PI, null],
  ['Urethral catheterisation', SURG_G_PI, null],
  ['Surgical wound management', SURG_G_PI, null],
  ['Biopsy, incl. image-guided', SURG_G_PI, null],
  ['Pneumothorax / pleural collection management (intercostal drain)', SURG_G_PI, null],
  ['Infiltration, surface and digital nerve blocks', SURG_G_PI, null],
  ['Incision and drainage of superficial abscess', SURG_G_PI, null],
  ['Control of external haemorrhage', SURG_G_PI, null],
  ['Vasectomy (preferably non-scalpel)', SURG_G_PI, null],
  ['Circumcision', SURG_G_PI, null],
  ['Surgery for hydrocele', SURG_G_PI, null],
  ['Surgery for hernia (hernia repair)', SURG_G_PI, null],
  ['Haemorrhoidectomy (surgery for piles)', SURG_G_PI, null],
  ['Injection sclerotherapy / banding of piles', SURG_G_PI, null],
  ['Management of shock (all types)', SURG_G_PI, null],
  ['Burns: assessment and management', SURG_G_PI, null],
  ['Hemithyroidectomy', SURG_G_PI, null],
  ['Excision of thyroglossal cyst', SURG_G_PI, null],
  ['Excision biopsy of cervical lymph node', SURG_G_PI, null],
  ['Excision of benign breast lump', SURG_G_PI, null],
  ['Modified radical mastectomy', SURG_G_PI, null],
  ['Axillary lymph node biopsy', SURG_G_PI, null],
  ['Excision of gynaecomastia', SURG_G_PI, null],
  ['Excision of skin and subcutaneous swellings', SURG_G_PI, null],
  ['Split-thickness skin graft', SURG_G_PI, null],
  ['Laparoscopic cholecystectomy', SURG_G_PI, null],
  ['Open cholecystectomy', SURG_G_PI, null],
  ['Management of liver abscess', SURG_G_PI, null],
  ['Appendicectomy', SURG_G_PI, null],
  ['Surgery for intestinal obstruction', SURG_G_PI, null],
  ['Small bowel resection and anastomosis', SURG_G_PI, null],
  ['Surgery for bowel perforation', SURG_G_PI, null],
  ['Colostomy', SURG_G_PI, null],
  ["Hartmann's procedure for carcinoma rectum", SURG_G_OA, null],
  ['Splenectomy (emergency)', SURG_G_OA, null],
  ['Repair of gastric perforation', SURG_G_OA, null],
  ['Varicose vein surgery', SURG_G_OA, null],
  ['Craniotomy for head injury', SURG_G_OA, null],
  ['Superficial parotidectomy', SURG_G_OA, null],
  ['Excision of submandibular gland', SURG_G_OA, null],
  ['Soft-tissue tumour surgery incl. sarcoma', SURG_G_OA, null],
  ['Pancreaticoduodenal resection', SURG_G_OA, null],
  ['Surgery for hydatid cyst of liver', SURG_G_OA, null],
  ['Pancreatic surgery', SURG_G_OA, null],
  ['Retroperitoneal operations', SURG_G_OA, null],
  ['FAST ultrasound in trauma', SURG_G_PD, null],
  ['Emergency laparotomy', SURG_G_APP, null],
  ['Diagnostic laparoscopy', SURG_G_APP, null],
  ['Total thyroidectomy', SURG_G_APP, null],
  ['Surgery for fistula-in-ano', SURG_G_APP, null],
  ['Lateral internal sphincterotomy (fissure-in-ano)', SURG_G_APP, null],
  ['Wound debridement', SURG_G_APP, null],
  ['Amputation', SURG_G_APP, null],
  ['Tracheostomy', SURG_G_APP, null],
  ['Ileostomy / stoma formation', SURG_G_APP, null],
  ['Stoma closure', SURG_G_APP, null],
  ['Upper GI endoscopy', SURG_G_APP, null],
  ['Lower GI endoscopy (sigmoidoscopy / colonoscopy)', SURG_G_APP, null]
];

/* Per-procedure metadata keyed by name: role (P/A/O), NMC level, desirable flag, source, status (+ optional note). */
const surgMeta = (role, nmcLevel, inGuideline, note) => {
  const m = {
    role, nmcLevel, desirable: false, inGuideline,
    source: inGuideline ? SURG_NMC_SRC : SURG_APP,
    status: SURG_V
  };
  if (note) m.note = note;
  return m;
};
const SURG_PROCEDURE_META = {
  'IV line insertion and infusion monitoring': surgMeta('P', 'PI', true),
  'Blood transfusion: start and monitor': surgMeta('P', 'PI', true),
  'Venous cut-down': surgMeta('P', 'PI', true),
  'Central venous (CVP) line: insertion and management': surgMeta('P', 'PI', true),
  'Cardiopulmonary resuscitation': surgMeta('P', 'PI', true),
  'Basic / advanced life support': surgMeta('P', 'PI', true),
  'Endotracheal intubation': surgMeta('P', 'PI', true),
  'Nasogastric tube insertion': surgMeta('P', 'PI', true),
  'Proctoscopy': surgMeta('P', 'PI', true),
  'Urethral catheterisation': surgMeta('P', 'PI', true),
  'Surgical wound management': surgMeta('P', 'PI', true),
  'Biopsy, incl. image-guided': surgMeta('P', 'PI', true),
  'Pneumothorax / pleural collection management (intercostal drain)': surgMeta('P', 'PI', true,
    'Guideline: "Manage pneumothorax / pleural space collections"; reading it as intercostal drain insertion is ours'),
  'Infiltration, surface and digital nerve blocks': surgMeta('P', 'PI', true),
  'Incision and drainage of superficial abscess': surgMeta('P', 'PI', true),
  'Control of external haemorrhage': surgMeta('P', 'PI', true),
  'Vasectomy (preferably non-scalpel)': surgMeta('P', 'PI', true),
  'Circumcision': surgMeta('P', 'PI', true),
  'Surgery for hydrocele': surgMeta('P', 'PI', true),
  'Surgery for hernia (hernia repair)': surgMeta('P', 'PI', true,
    'Merges two guideline items, "Surgery for hernia" and "Management of hernias"; no hernia types named'),
  'Haemorrhoidectomy (surgery for piles)': surgMeta('P', 'PI', true,
    'Split from guideline item "Surgery and Injection/banding of piles"'),
  'Injection sclerotherapy / banding of piles': surgMeta('P', 'PI', true,
    'Split from guideline item "Surgery and Injection/banding of piles"'),
  'Management of shock (all types)': surgMeta('P', 'PI', true),
  'Burns: assessment and management': surgMeta('P', 'PI', true),
  'Hemithyroidectomy': surgMeta('P', 'PI', true),
  'Excision of thyroglossal cyst': surgMeta('P', 'PI', true),
  'Excision biopsy of cervical lymph node': surgMeta('P', 'PI', true),
  'Excision of benign breast lump': surgMeta('P', 'PI', true),
  'Modified radical mastectomy': surgMeta('P', 'PI', true,
    'Major operation in the "perform independently" list; psychomotor domain says major procedures "under guidance"'),
  'Axillary lymph node biopsy': surgMeta('P', 'PI', true),
  'Excision of gynaecomastia': surgMeta('P', 'PI', true),
  'Excision of skin and subcutaneous swellings': surgMeta('P', 'PI', true),
  'Split-thickness skin graft': surgMeta('P', 'PI', true),
  'Laparoscopic cholecystectomy': surgMeta('P', 'PI', true,
    'Split from guideline item "Laparoscopic and open cholecystectomy"'),
  'Open cholecystectomy': surgMeta('P', 'PI', true,
    'Split from guideline item "Laparoscopic and open cholecystectomy"'),
  'Management of liver abscess': surgMeta('P', 'PI', true),
  'Appendicectomy': surgMeta('P', 'PI', true),
  'Surgery for intestinal obstruction': surgMeta('P', 'PI', true,
    'Split from guideline item "Management of intestinal obstruction, small bowel resection, perforation and anastomosis"'),
  'Small bowel resection and anastomosis': surgMeta('P', 'PI', true,
    'Split from guideline item "Management of intestinal obstruction, small bowel resection, perforation and anastomosis"'),
  'Surgery for bowel perforation': surgMeta('P', 'PI', true,
    'Split from guideline item "Management of intestinal obstruction, small bowel resection, perforation and anastomosis"; organ not named'),
  'Colostomy': surgMeta('P', 'PI', true),
  "Hartmann's procedure for carcinoma rectum": surgMeta('A', 'OA', true),
  'Splenectomy (emergency)': surgMeta('A', 'OA', true),
  'Repair of gastric perforation': surgMeta('A', 'OA', true, 'Guideline wording: "Stomach perforation repair"'),
  'Varicose vein surgery': surgMeta('A', 'OA', true),
  'Craniotomy for head injury': surgMeta('A', 'OA', true),
  'Superficial parotidectomy': surgMeta('A', 'OA', true),
  'Excision of submandibular gland': surgMeta('A', 'OA', true),
  'Soft-tissue tumour surgery incl. sarcoma': surgMeta('A', 'OA', true),
  'Pancreaticoduodenal resection': surgMeta('A', 'OA', true),
  'Surgery for hydatid cyst of liver': surgMeta('A', 'OA', true),
  'Pancreatic surgery': surgMeta('A', 'OA', true),
  'Retroperitoneal operations': surgMeta('A', 'OA', true),
  'FAST ultrasound in trauma': surgMeta('P', 'PD', true,
    'Psychomotor domain: "choose, perform and interpret" trauma imaging (FAST); not in either procedure list; role P is ours'),
  'Emergency laparotomy': surgMeta('A', null, false),
  'Diagnostic laparoscopy': surgMeta('A', null, false),
  'Total thyroidectomy': surgMeta('A', null, false, 'Guideline lists hemithyroidectomy only'),
  'Surgery for fistula-in-ano': surgMeta('A', null, false, 'Syllabus (rectum and anal canal) covers management of fistula-in-ano; not in a procedure list'),
  'Lateral internal sphincterotomy (fissure-in-ano)': surgMeta('P', null, false, 'Syllabus covers management of fissures; not in a procedure list'),
  'Wound debridement': surgMeta('P', null, false),
  'Amputation': surgMeta('A', null, false, 'Syllabus mentions amputation (systemic surgery); not in a procedure list'),
  'Tracheostomy': surgMeta('A', null, false),
  'Ileostomy / stoma formation': surgMeta('A', null, false),
  'Stoma closure': surgMeta('A', null, false),
  'Upper GI endoscopy': surgMeta('O', null, false),
  'Lower GI endoscopy (sigmoidoscopy / colonoscopy)': surgMeta('O', null, false)
};

/* Postings. The guideline gives limits, not fixed durations (null = not stated; maxWeeks = stated upper limit). */
const SURG_POSTINGS = [
  { id: 'surg-post-gs', name: 'General Surgery (in-patients, out-patients, ICU, trauma, emergency room, speciality clinics)', durationWeeks: null, note: '"A major portion of posting" should be in General Surgery; exact split as per your institution', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-post-unit', name: 'Inter-unit rotation within the department', durationWeeks: null, maxWeeks: 52, note: 'Up to one year', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-post-subspec', name: 'Related surgical subspecialties', durationWeeks: null, maxWeeks: 26, note: 'Total not exceeding 6 months; subspecialties not named in the guideline text read; as per your institution', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-post-drp', name: 'District Residency Programme', durationWeeks: 13, note: 'Three months in the 3rd, 4th or 5th semester (core rule nmc-drp; app counts 90 days). Not mentioned in the guideline text read, which predates PGMER-2023', source: SURG_PGMER + ', DRP clause (number to verify)', status: 'cited' }
];

/* MS-Surgery-specific rules that add to or differ from the generic NMC items in compliance.js. */
const SURG_RULES = [
  { id: 'surg-log', core: 'nmc-elog', rule: 'Log book records cases, procedures, tests, operations, seminars and journal reviews; checked and assessed periodically by faculty. The student presents "a specified number of cases" (number not given; as per your university).', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-role', core: 'nmc-role', rule: 'Every surgical procedure is logged with a role. PGMER-2023 asks MS students to record procedures assisted or done independently; the app tags Performed / Assisted / Observed and shows the guideline list (perform independently, or observed / assisted) as the expected role.', source: SURG_PGMER + ', cl. 5.2(vii); ' + SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-teach', core: 'nmc-academic', rule: 'Seminar, case discussion, journal club and topic discussion presented on a weekly basis; intra- and inter-departmental meetings on uncommon / interesting cases (frequency not stated). Didactic lectures are "of least importance".', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-formative', core: 'nmc-formative', rule: 'Quarterly formative assessment in five areas: journal-based / recent advances learning; patient-based / laboratory or skill-based learning; self-directed learning and teaching; departmental and interdepartmental learning activity; external and outreach activities / CMEs. Recorded on the postgraduate student appraisal form (Annexure I).', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-rm', core: 'nmc-rm', rule: 'Guideline: learn basic research methodology, project planning, library use and basic statistics. PGMER-2023 adds the mandated online Research Methodology course (preferably first year), certificate needed for the final exam.', source: SURG_NMC_SRC + '; ' + SURG_PGMER + ', cl. 5.2(xi)', status: SURG_V },
  { id: 'surg-present', core: 'nmc-present', rule: 'Guideline: one poster presentation, one paper read at a national / state conference and one research paper published, accepted or submitted during training. PGMER-2023 cl. 5.2(x) needs only one of poster / podium / paper; the later regulation is taken as the exam condition and the guideline figure is shown as a target.', source: SURG_NMC_SRC + '; ' + SURG_PGMER + ', cl. 5.2(x)', status: SURG_V },
  { id: 'surg-thesis', core: 'nmc-thesis', rule: 'Thesis compulsory; submitted at least six months before the theory and clinical / practical examination (same as core). Theory and practical exams only after the thesis is accepted.', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-trauma', core: 'nmc-bcls', rule: 'Undergo an "advanced trauma and cardiac support course (certified)" before appearing in the final examination. The guideline names no course (e.g. ATLS / ACLS); which certificate counts is as per your university. Core PGMER-2023 BCLS + ACLS in the first year still applies.', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-skills-lab', core: null, rule: 'Surgical skills laboratories in medical colleges are mandatory; skills are learned first on models, then performed under supervision, then independently.', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-lap', core: 'nmc-cbme', rule: 'Must have undergone basic training in operative laparoscopy related to general and GI surgery (before performing minimally invasive surgery).', source: SURG_NMC_SRC, status: SURG_V },
  { id: 'surg-audit', core: null, rule: 'Carry out regular surgical audit and keep records (clinical objective).', source: SURG_NMC_SRC, status: SURG_V }
];

const SURG_NMC = {
  source: SURG_NMC_SRC,
  url: SURG_NMC_URL,
  readFrom: SURG_REPRO_URL,
  competencies: SURG_COMPETENCIES,
  procedures: SURG_PROCEDURES,
  procedureMeta: SURG_PROCEDURE_META,
  postings: SURG_POSTINGS,
  rules: SURG_RULES
};

if (typeof module !== 'undefined') module.exports = { SURG_NMC };
