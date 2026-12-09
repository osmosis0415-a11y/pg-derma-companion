/* PG Companion — MD General Medicine: NMC competencies, logbook procedures, postings (compliance data).
 * Plain JS, no DOM, no network. Concatenated into the bundle by build.py.
 *
 * What was read: the NMC "Guidelines for Competency Based Postgraduate Training Programme for MD in General
 * Medicine" as reproduced by Medical Dialogues (published 2 Aug 2022, updated 24 Apr 2023). The reproduction gives
 * no version number or page numbers and refers to the PG Medical Education (Amendment) Regulations 2020.
 * The official NMC PDF (nmc.org.in) and university copies could not be reached from the build machine.
 * As with MD DVL in compliance.js, every item is therefore 'verify with curriculum' until Sriram checks the
 * official PDF. `inGuideline` separates items seen in the reproduction (true) from app additions (false).
 *
 * Procedure role levels:
 *   nmcLevel  'PI' = performs independently, 'PS' = performs under supervision (guideline wording), null = not in guideline
 *   role      app logbook role expected for the item: 'P' Performed, 'A' Assisted, 'O' Observed.
 *             PI and PS both map to 'P' (the resident does it; PS means a supervisor is present).
 *             For app additions the role is our proposal, not the guideline's.
 * Targets: the reproduction gives NO minimum numbers for any procedure, so every target is null.
 * Nothing here is "Verified" — only Sriram marks that, in the tracker.
 */

const MED_NMC_SRC = 'NMC Guidelines for Competency Based Postgraduate Training Programme for MD in General Medicine (as reproduced by Medical Dialogues, 2 Aug 2022 / updated 24 Apr 2023; official PDF page to verify)';
const MED_NMC_URL = 'https://www.nmc.org.in/information-desk/for-colleges/pg-curricula-2/';
const MED_REPRO_URL = 'https://medicaldialogues.in/medical-courses/curriculum/nmc-guidelines-for-competency-based-postgraduate-training-programme-for-md-in-general-medicine-96916';
const MED_APP = 'App addition: not found in the guideline text read; common MD Medicine ward skill';
const MED_V = 'verify with curriculum';

const medComp = (pfx, domain, list, level) => list.map((t, i) => {
  const [text, lv, sub] = Array.isArray(t) ? t : [t, level];
  const o = { id: pfx + (i + 1), text, domain, source: MED_NMC_SRC, status: MED_V };
  if (lv) o.level = lv;
  if (sub) o.group = sub;
  return o;
});

const MED_COMPETENCIES = [].concat(
  medComp('med-c', 'cognitive', [
    'Clinical features of diseases of all organ systems in adult and elderly patients',
    'Apply basic sciences to understanding and managing common diseases',
    'Choose investigations appropriate to the care setting and the clinical / epidemiological context',
    'Pharmacotherapy of diseases and their complications',
    'Health issues linked to environment and ecology',
    'Rehabilitation after illness',
    'Palliative and terminal care',
    'Apply national and international guidelines in practice and teaching',
    'Social and economic effects of illness, outbreaks and epidemics',
    'Analyse disease patterns to improve management and prevention',
    'National Health Programmes',
    'Critically appraise publications; apply evidence-based medicine',
    'Levels of prevention for communicable and non-communicable diseases',
    'Laws on organ transplantation, brain death, informed consent and human rights',
    'Keep up to date with advances in internal medicine'
  ]),
  medComp('med-a', 'affective', [
    'Work as a team member; cooperate with colleagues and other health staff',
    'Ethical principles and professional etiquette; respect patient rights incl. information and second opinion',
    'Effective communication, incl. breaking bad news with empathy',
    'Equity towards special groups, incl. differently abled and LGBTQIA+ persons'
  ]),
  medComp('med-p', 'psychomotor', [
    ['Elicit a detailed clinical history', 'independent', 'Clinical assessment'],
    ['Thorough physical examination of all systems', 'independent', 'Clinical assessment'],
    ['Interpret treadmill test', 'independent', 'Interpretation'],
    ['Interpret arterial blood gas', 'independent', 'Interpretation'],
    ['Interpret ultrasonography', 'independent', 'Interpretation'],
    ['Interpret CT chest and abdomen', 'independent', 'Interpretation'],
    ['Interpret CT head and spine', 'independent', 'Interpretation'],
    ['Interpret MRI brain and spine', 'independent', 'Interpretation'],
    ['Interpret barium studies (desirable)', 'independent', 'Interpretation'],
    ['Interpret pulmonary function tests', 'independent', 'Interpretation'],
    ['Interpret immunological investigations', 'independent', 'Interpretation'],
    ['Interpret nerve conduction studies / EMG', 'independent', 'Interpretation'],
    ['Interpret EEG', 'independent', 'Interpretation'],
    ['Interpret evoked potentials', 'independent', 'Interpretation'],
    ['Communicate about health and disease', 'independent', 'Communication'],
    ['Pre-test and post-test HIV counselling', 'independent', 'Communication'],
    ['Teach students and health staff', 'independent', 'Communication'],
    ['Health education: prevention, lifestyle, immunisation, screening, risk-factor counselling', 'independent', 'Communication'],
    ['Dietary counselling', 'independent', 'Communication'],
    ['Link patients with community resources', 'independent', 'Communication'],
    ['Make referrals', 'independent', 'Communication'],
    ['Genetic counselling', 'independent', 'Communication'],
    ['Communicate bad news', 'independent', 'Communication'],
    ['Professionalism and ethical behaviour', 'independent', 'Others'],
    ['Use of IT: Medline search, internet, computers', 'not stated', 'Others'],
    ['Research methodology: study design, presenting data', 'not stated', 'Others'],
    ['Self-directed learning: sources, literature search, information management', 'not stated', 'Others'],
    ['Therapeutic decision-making: multiple problems, risk/benefit, drug selection, rational drug use', 'not stated', 'Others'],
    ['Procedural skills: see the logbook procedure list', 'see procedures', 'Procedural']
  ])
);

/* [name, group, target] — same shape as PROCEDURES in data.js. Target null = guideline gives no number. */
const MED_PROCEDURES = [
  ['Pleural tap', 'Procedural skills', null],
  ['Lumbar puncture', 'Procedural skills', null],
  ['Arterial puncture for ABG', 'Procedural skills', null],
  ['Bone marrow aspiration and biopsy', 'Procedural skills', null],
  ['Abdominal paracentesis (diagnostic)', 'Procedural skills', null],
  ['Aspiration of liver abscess', 'Procedural skills', null],
  ['Point-of-care ultrasound abdomen', 'Desirable', null],
  ['FNAC from palpable lumps', 'Desirable', null],
  ['Pericardiocentesis', 'Desirable', null],
  ['Joint fluid aspiration', 'Desirable', null],
  ['Liver biopsy', 'Desirable', null],
  ['Kidney biopsy', 'Desirable', null],
  ['Cardiac treadmill test (TMT)', 'Desirable', null],
  ['Holter monitoring', 'Desirable', null],
  ['Point-of-care echocardiography', 'Desirable', null],
  ['Doppler studies', 'Desirable', null],
  ['Non-invasive and mechanical ventilation', 'Respiratory management', null],
  ['Monitoring a critically ill patient', 'Critical care', null],
  ['Endotracheal intubation', 'Critical care', null],
  ['Cardiopulmonary resuscitation', 'Critical care', null],
  ['Central venous cannulation and CVP monitoring', 'Critical care', null],
  ['Defibrillation', 'Critical care', null],
  ['Haemodialysis', 'Critical care', null],
  ['Certification of brain death', 'Critical care', null],
  ['Intercostal drain insertion', 'Ward skills (app addition)', null],
  ['ECG recording and interpretation', 'Ward skills (app addition)', null],
  ['Synchronised cardioversion', 'Ward skills (app addition)', null],
  ['Temporary pacing', 'Ward skills (app addition)', null],
  ["Nasogastric (Ryle's) tube insertion", 'Ward skills (app addition)', null],
  ['Urinary catheterisation', 'Ward skills (app addition)', null],
  ['Therapeutic paracentesis', 'Ward skills (app addition)', null],
  ['Therapeutic thoracentesis', 'Ward skills (app addition)', null]
];

/* Per-procedure metadata keyed by name: role (P/A/O), NMC level, desirable flag, source, status. */
const medMeta = (role, nmcLevel, desirable, inGuideline) => ({
  role, nmcLevel, desirable, inGuideline,
  source: inGuideline ? MED_NMC_SRC : MED_APP,
  status: MED_V
});
const MED_PROCEDURE_META = {
  'Pleural tap': medMeta('P', 'PI', false, true),
  'Lumbar puncture': medMeta('P', 'PI', false, true),
  'Arterial puncture for ABG': medMeta('P', 'PI', false, true),
  'Bone marrow aspiration and biopsy': medMeta('P', 'PI', false, true),
  'Abdominal paracentesis (diagnostic)': medMeta('P', 'PI', false, true),
  'Aspiration of liver abscess': medMeta('P', 'PI', false, true),
  'Point-of-care ultrasound abdomen': medMeta('P', 'PI', true, true),
  'FNAC from palpable lumps': medMeta('P', 'PI', true, true),
  'Pericardiocentesis': medMeta('P', 'PS', true, true),
  'Joint fluid aspiration': medMeta('P', 'PI', true, true),
  'Liver biopsy': medMeta('P', 'PI', true, true),
  'Kidney biopsy': medMeta('P', 'PS', true, true),
  'Cardiac treadmill test (TMT)': medMeta('P', 'PS', true, true),
  'Holter monitoring': medMeta('P', 'PS', true, true),
  'Point-of-care echocardiography': medMeta('P', 'PS', true, true),
  'Doppler studies': medMeta('P', 'PS', true, true),
  'Non-invasive and mechanical ventilation': medMeta('P', 'PI', false, true),
  'Monitoring a critically ill patient': medMeta('P', 'PI', false, true),
  'Endotracheal intubation': medMeta('P', 'PI', false, true),
  'Cardiopulmonary resuscitation': medMeta('P', 'PI', false, true),
  'Central venous cannulation and CVP monitoring': medMeta('P', 'PI', false, true),
  'Defibrillation': medMeta('P', 'PI', false, true),
  'Haemodialysis': medMeta('P', 'PS', false, true),
  'Certification of brain death': medMeta('P', 'PI', false, true),
  'Intercostal drain insertion': medMeta('A', null, false, false),
  'ECG recording and interpretation': medMeta('P', null, false, false),
  'Synchronised cardioversion': medMeta('A', null, false, false),
  'Temporary pacing': medMeta('O', null, false, false),
  "Nasogastric (Ryle's) tube insertion": medMeta('P', null, false, false),
  'Urinary catheterisation': medMeta('P', null, false, false),
  'Therapeutic paracentesis': medMeta('P', null, false, false),
  'Therapeutic thoracentesis': medMeta('P', null, false, false)
};

/* Postings. The guideline names categories only; durations are left to the institution (null = not stated). */
const MED_POSTINGS = [
  { id: 'med-post-broad', name: 'Broad-speciality departments', durationWeeks: null, note: 'Rotational posting; duration as per your institution', source: MED_NMC_SRC, status: MED_V },
  { id: 'med-post-emerg', name: 'Emergency / casualty', durationWeeks: null, note: 'Rotational posting; duration as per your institution', source: MED_NMC_SRC, status: MED_V },
  { id: 'med-post-super', name: 'Super-speciality departments (e.g. cardiology, endocrinology, nephrology, medical oncology)', durationWeeks: null, note: 'Rotational posting; examples only; duration as per your institution', source: MED_NMC_SRC, status: MED_V },
  { id: 'med-post-lab', name: 'Laboratory units (e.g. biochemistry, microbiology, infection control, laboratory medicine)', durationWeeks: null, note: 'Rotational posting; duration as per your institution', source: MED_NMC_SRC, status: MED_V },
  { id: 'med-post-drp', name: 'District Residency Programme', durationWeeks: 13, note: 'Three months in the 3rd, 4th or 5th semester (core rule nmc-drp; app counts 90 days)', source: MED_NMC_SRC + '; PGMER-2023 DRP clause', status: 'cited' }
];

/* MD-Medicine-specific rules that add to or differ from the generic NMC items in compliance.js. */
const MED_RULES = [
  { id: 'med-teach', core: 'nmc-academic', rule: 'Minimum teaching activities: at least 10 lectures a year; journal club and student seminar every 1-2 weeks; student symposium every 3 months; bedside / lab clinics every 1-2 weeks; interdepartmental colloquium monthly.', source: MED_NMC_SRC, status: MED_V },
  { id: 'med-log', core: 'nmc-elog', rule: 'Log book entries made in real time; shows procedures assisted and performed and teaching sessions attended; checked and assessed periodically by faculty.', source: MED_NMC_SRC, status: MED_V },
  { id: 'med-formative', core: 'nmc-formative', rule: 'Quarterly formative assessment based on case presentations, journal clubs, seminars and interdepartmental sessions.', source: MED_NMC_SRC, status: MED_V },
  { id: 'med-rm', core: 'nmc-rm', rule: 'Online Research Methodology course within six months of the batch starting (guideline). PGMER-2023 says "preferably in the first year"; the stricter date is shown as a reminder.', source: MED_NMC_SRC, status: MED_V },
  { id: 'med-present', core: 'nmc-present', rule: 'Guideline: at least two presentations at national-level conferences and one research paper published or accepted in an indexed journal before the final exam. PGMER-2023 cl. 5.2(x) needs only one of poster / podium / paper; the later regulation is taken as the exam condition and the guideline figure is shown as a target.', source: MED_NMC_SRC + '; PGMER-2023 cl. 5.2(x)', status: MED_V },
  { id: 'med-meeting', core: null, rule: 'Attend at least one scientific meeting a year.', source: MED_NMC_SRC, status: MED_V },
  { id: 'med-thesis', core: 'nmc-thesis', rule: 'Thesis submitted at least six months before the theory and clinical / practical examination (same as core).', source: MED_NMC_SRC, status: MED_V }
];

const MED_NMC = {
  source: MED_NMC_SRC,
  url: MED_NMC_URL,
  readFrom: MED_REPRO_URL,
  competencies: MED_COMPETENCIES,
  procedures: MED_PROCEDURES,
  procedureMeta: MED_PROCEDURE_META,
  postings: MED_POSTINGS,
  rules: MED_RULES
};

if (typeof module !== 'undefined') module.exports = { MED_NMC };
