/* PG Companion — MS Obstetrics & Gynaecology: NMC competencies, logbook procedures, postings (compliance data).
 * Plain JS, no DOM, no network. Concatenated into the bundle by build.py (one shared scope: every top-level
 * name here starts with OBG_ / obg).
 *
 * What was read: the NMC "Guidelines for Competency Based Training Programme for MS Obstetrics and Gynaecology" as
 * reproduced by Medical Dialogues (published 22 Aug 2022, updated 24 Apr 2023). The reproduction gives no version
 * number or page numbers, and its summative-assessment section refers to the Postgraduate Medical Education
 * Regulations, 2000 (not PGMER-2023). The official NMC PDF (nmc.org.in PG curricula page: permission request timed
 * out) and university copies (kims.kiit.ac.in, gitam.edu, sdmuniversity.edu.in: proxy 403) could not be reached
 * from the build machine. The reproduction was read through a summarising fetch tool, so item wording below is a
 * close paraphrase, not a verbatim quote; counts, numbers and short quotes were checked with targeted questions.
 * As with MD DVL, MD Medicine and MS Surgery, every item is 'verify with curriculum' until Sriram checks the
 * official PDF. `inGuideline` separates items seen in the reproduction (true) from app additions (false).
 *
 * Procedure levels. The guideline does not grade each procedure; it gives three lists in the psychomotor domain:
 *   nmcLevel 'DO' = in the operative lists (headed "1. Obstetrics" and "2. Gynaecology") that PG students must do,
 *                   with a log book; five items carry a number "(... must be done)"            -> role 'P'
 *                   The guideline teaches these in a graded way: assist, then operate with a senior assisting,
 *                   then operate under supervision; terms 4-6 do "major operations under supervision".
 *            'OA' = in the list "Operations must be OBSERVED and/or ASSISTED" ("when possible") (9 bullets)
 *                                                                                    -> role 'A' (one row 'O')
 *                   PGMER-2023 cl. 5.2(vii) asks MS students to record procedures "assisted or done
 *                   independently", so 'A' is the default expected role; Wertheim's is set to 'O' at the Lead's
 *                   request and raised as an open question.
 *            'DX' = in the "Diagnostic Procedures" list (8 bullets), level not graded     -> role proposed by us
 *            null = app addition, not in the guideline text read; role is our proposal.
 *   Where one guideline item names several procedures it is split into separate logbook rows (noted in `note`);
 *   "Venesection, culdocentesis" (Obstetrics) and "Coldocentesis" [sic] (Gynaecology) give one culdocentesis row.
 * Targets: numbers only where the guideline gives them (caesarean section 10, forceps and ventouse 10, post-partum
 * sterilisation / minilap 20, MTP 20, opening and closing of abdomen 10); every other target is null.
 * Nothing here is "Verified" — only Sriram marks that, in the tracker.
 */

const OBG_NMC_SRC = 'NMC Guidelines for Competency Based Training Programme for MS Obstetrics and Gynaecology (as reproduced by Medical Dialogues, 22 Aug 2022 / updated 24 Apr 2023; official PDF page to verify)';
const OBG_NMC_URL = 'https://www.nmc.org.in/information-desk/for-colleges/pg-curricula-2/';
const OBG_NMC_REPRO_URL = 'https://medicaldialogues.in/medical-courses/curriculum/nmc-guidelines-for-competency-based-training-programme-for-ms-obstetrics-and-gynaecology-97875';
const OBG_NMC_PGMER = 'NMC Post-Graduate Medical Education Regulations, 2023 (PGMER-2023)';
const OBG_NMC_APP = 'App addition: not found in the guideline text read; common MS OBG procedure / skill';
const OBG_NMC_V = 'verify with curriculum';

const obgNmcComp = (pfx, domain, list, level) => list.map((t, i) => {
  const [text, lv, sub] = Array.isArray(t) ? t : [t, level];
  const o = { id: pfx + (i + 1), text, domain, source: OBG_NMC_SRC, status: OBG_NMC_V };
  if (lv) o.level = lv;
  if (sub) o.group = sub;
  return o;
});

const OBG_NMC_COMPETENCIES = [].concat(
  obgNmcComp('obg-c', 'cognitive', [
    'Health needs of women and adolescents',
    'Competencies needed at community and all levels of the health system',
    'Genetics as applied to obstetrics',
    'Benign and malignant gynaecological disorders',
    'Gynaecological endocrinology and infertility',
    'Interpretation of laboratory and diagnostic test results',
    'Paediatric and adolescent gynaecology',
    'Post-menopausal and geriatric gynaecological care',
    'Diseases of the female breast',
    'Vital statistics',
    'Anaesthesia as applied to obstetrics and gynaecology',
    'Reproductive and child health, family welfare and reproductive tract infections',
    'STD and AIDS; government perspective on women\'s health',
    'Medico-legal aspects of obstetrics and gynaecology',
    'Asepsis, sterilisation and medical waste disposal',
    'Communication with the family and the community',
    'Contemporary advances in obstetrics and gynaecology',
    'Maintaining medical records',
    'Difference between audit and research',
    'Teaching medical and paramedical staff'
  ]),
  obgNmcComp('obg-a', 'affective', [
    'Work as a team member; cooperate with colleagues; engage with patients and clinicians to reach the best diagnosis or opinion',
    'Ethical principles and professional etiquette; respect patient rights incl. information and second opinion',
    'Communication: reports, professional opinion, interaction with patients, peers and paramedical staff, teaching'
  ]),
  obgNmcComp('obg-p', 'psychomotor', [
    ['Obstetric operative procedures with log book: normal delivery, episiotomy and repair, forceps and ventouse, caesarean section, manual removal of placenta, genital tract injuries, post-partum sterilisation, MTP', 'must do (graded: assist, operate with senior, operate under supervision)', 'Obstetrics (see procedures)'],
    ['Gynaecological operative procedures with log book: endometrial / cervical biopsy, D&C, culdocentesis, colpotomy, opening and closing the abdomen, prolapse, ovarian cyst, ectopic pregnancy, vaginal and abdominal hysterectomy', 'must do (graded: assist, operate with senior, operate under supervision)', 'Gynaecology (see procedures)'],
    ['Observe and / or assist, when possible, advanced operations (e.g. caesarean hysterectomy, internal iliac ligation, radical cancer surgery, fistula repair, endoscopic surgery)', 'observe / assist', 'Advanced operations (see procedures)'],
    ['Diagnostic procedures: X-ray and ultrasound interpretation, amniocentesis, electronic fetal monitoring, post-coital test, Pap smear, colposcopy, laparoscopy and hysteroscopy', 'not stated', 'Diagnostic (see procedures)'],
    ['Adequate proficiency in common minor and major operations', 'adequate proficiency', 'Operative'],
    ['Post-operative management and management of complications', 'not stated', 'Perioperative care']
  ])
);

/* [name, group, target] — same shape as PROCEDURES in data.js. Target null = guideline gives no number. */
const OBG_NMC_G_OB = 'Obstetric';
const OBG_NMC_G_OPOB = 'Operative obstetrics';
const OBG_NMC_G_MIN = 'Gynae minor';
const OBG_NMC_G_MAJ = 'Gynae major';
const OBG_NMC_G_FP = 'Family planning';
const OBG_NMC_G_ENDO = 'Endoscopy';
const OBG_NMC_G_IMG = 'Imaging/monitoring';
const OBG_NMC_GROUPS = [OBG_NMC_G_OB, OBG_NMC_G_OPOB, OBG_NMC_G_MIN, OBG_NMC_G_MAJ, OBG_NMC_G_FP, OBG_NMC_G_ENDO, OBG_NMC_G_IMG];
const OBG_NMC_PROCEDURES = [
  /* guideline "1. Obstetrics" (must do) */
  ['Venesection', OBG_NMC_G_OB, null],
  ['Normal vaginal delivery (conducted)', OBG_NMC_G_OB, null],
  ['Episiotomy and repair', OBG_NMC_G_OB, null],
  ['Instrumental delivery: outlet forceps or vacuum (ventouse)', OBG_NMC_G_OPOB, 10],
  ['Caesarean section (LSCS), primary or repeat', OBG_NMC_G_OPOB, 10],
  ['Manual removal of placenta', OBG_NMC_G_OB, null],
  ['Repair of genital tract injuries (cervical, vaginal, perineal tears)', OBG_NMC_G_OB, null],
  ['Post-partum sterilisation / minilap tubal ligation', OBG_NMC_G_FP, 20],
  ['MTP, various methods (MVA / suction evacuation / medical)', OBG_NMC_G_FP, 20],
  /* guideline "2. Gynaecology" (must do) */
  ['Endometrial biopsy', OBG_NMC_G_MIN, null],
  ['Cervical biopsy', OBG_NMC_G_MIN, null],
  ['Dilatation and curettage (D&C)', OBG_NMC_G_MIN, null],
  ['Culdocentesis', OBG_NMC_G_MIN, null],
  ['Colpotomy', OBG_NMC_G_MIN, null],
  ['Opening and closing of the abdomen', OBG_NMC_G_MAJ, 10],
  ['Pelvic organ prolapse surgery (incl. anterior / posterior repair)', OBG_NMC_G_MAJ, null],
  ['Ovarian cyst surgery (ovarian cystectomy / oophorectomy)', OBG_NMC_G_MAJ, null],
  ['Surgery for ectopic pregnancy (laparotomy)', OBG_NMC_G_MAJ, null],
  ['Vaginal hysterectomy', OBG_NMC_G_MAJ, null],
  ['Abdominal hysterectomy', OBG_NMC_G_MAJ, null],
  /* guideline "Operations must be OBSERVED and/or ASSISTED" */
  ['Internal podalic version', OBG_NMC_G_OPOB, null],
  ['Caesarean (obstetric) hysterectomy', OBG_NMC_G_OPOB, null],
  ['Internal iliac artery ligation', OBG_NMC_G_OPOB, null],
  ['Destructive obstetric operations', OBG_NMC_G_OPOB, null],
  ['Tubal microsurgery (recanalisation)', OBG_NMC_G_MAJ, null],
  ["Radical hysterectomy (Wertheim's)", OBG_NMC_G_MAJ, null],
  ['Staging laparotomy for ovarian cancer', OBG_NMC_G_MAJ, null],
  ['Repair of genital fistula (VVF / RVF)', OBG_NMC_G_MAJ, null],
  ['Surgery for urinary incontinence', OBG_NMC_G_MAJ, null],
  ['Myomectomy', OBG_NMC_G_MAJ, null],
  ['Operative laparoscopy', OBG_NMC_G_ENDO, null],
  ['Operative hysteroscopy', OBG_NMC_G_ENDO, null],
  /* guideline "Diagnostic Procedures" */
  ['X-ray interpretation (twins, malformation / malpresentation, pelvimetry, HSG)', OBG_NMC_G_IMG, null],
  ['Obstetric and gynaecological ultrasound (incl. biophysical profile)', OBG_NMC_G_IMG, null],
  ['Amniocentesis', OBG_NMC_G_IMG, null],
  ['Electronic fetal monitoring (CTG) and interpretation', OBG_NMC_G_IMG, null],
  ['Post-coital test', OBG_NMC_G_MIN, null],
  ['Pap smear', OBG_NMC_G_MIN, null],
  ['Colposcopy', OBG_NMC_G_MIN, null],
  ['Diagnostic laparoscopy', OBG_NMC_G_ENDO, null],
  ['Diagnostic hysteroscopy', OBG_NMC_G_ENDO, null],
  /* app additions */
  ['Partograph: plot and interpret', OBG_NMC_G_OB, null],
  ['Induction of labour', OBG_NMC_G_OB, null],
  ['Amniotomy (ARM)', OBG_NMC_G_OB, null],
  ['Assisted breech delivery', OBG_NMC_G_OB, null],
  ['Twin delivery', OBG_NMC_G_OB, null],
  ['PPH management: medical, uterine massage, balloon tamponade', OBG_NMC_G_OB, null],
  ['Repair of 3rd / 4th degree perineal tear', OBG_NMC_G_OPOB, null],
  ['B-Lynch compression suture', OBG_NMC_G_OPOB, null],
  ['Uterine artery ligation', OBG_NMC_G_OPOB, null],
  ['External cephalic version', OBG_NMC_G_OPOB, null],
  ['Cervical cerclage', OBG_NMC_G_OPOB, null],
  ['Dilatation and evacuation (second trimester)', OBG_NMC_G_FP, null],
  ['IUCD insertion / removal', OBG_NMC_G_FP, null],
  ['Laparoscopic tubal ligation', OBG_NMC_G_FP, null],
  ['Suction evacuation of molar pregnancy', OBG_NMC_G_MIN, null],
  ['Fractional curettage', OBG_NMC_G_MIN, null],
  ['LEEP / cryotherapy of cervix', OBG_NMC_G_MIN, null],
  ["Marsupialisation of Bartholin's cyst / abscess", OBG_NMC_G_MIN, null]
];

/* Per-procedure metadata keyed by name: role (P/A/O), NMC level, desirable flag, source, status (+ optional note). */
const obgNmcMeta = (role, nmcLevel, inGuideline, note) => {
  const m = {
    role, nmcLevel, desirable: false, inGuideline,
    source: inGuideline ? OBG_NMC_SRC : OBG_NMC_APP,
    status: OBG_NMC_V
  };
  if (note) m.note = note;
  return m;
};
const OBG_NMC_PROCEDURE_META = {
  'Venesection': obgNmcMeta('P', 'DO', true, 'Guideline line under "1. Obstetrics": "Venesection, culdocentesis"'),
  'Normal vaginal delivery (conducted)': obgNmcMeta('P', 'DO', true, 'Guideline: "Conduct normal deliveries"; no number given'),
  'Episiotomy and repair': obgNmcMeta('P', 'DO', true),
  'Instrumental delivery: outlet forceps or vacuum (ventouse)': obgNmcMeta('P', 'DO', true,
    'Guideline item "Forceps and ventouse (10)": one number for both; the type of forceps (outlet / low) is not stated'),
  'Caesarean section (LSCS), primary or repeat': obgNmcMeta('P', 'DO', true,
    'Guideline: "Caesarean section delivery (10 must be done)"; primary / repeat not distinguished'),
  'Manual removal of placenta': obgNmcMeta('P', 'DO', true),
  'Repair of genital tract injuries (cervical, vaginal, perineal tears)': obgNmcMeta('P', 'DO', true,
    'Guideline: "Genital tract injuries"; naming the tear types is ours'),
  'Post-partum sterilisation / minilap tubal ligation': obgNmcMeta('P', 'DO', true,
    'Guideline: "Post-partum sterilization / Minilap tubal ligation (20 must be done)"'),
  'MTP, various methods (MVA / suction evacuation / medical)': obgNmcMeta('P', 'DO', true,
    'Guideline: "MTP, various methods (20 must be done)"; the methods in brackets are ours'),
  'Endometrial biopsy': obgNmcMeta('P', 'DO', true, 'Split from guideline item "Endometrial / cervical biopsy"'),
  'Cervical biopsy': obgNmcMeta('P', 'DO', true, 'Split from guideline item "Endometrial / cervical biopsy"'),
  'Dilatation and curettage (D&C)': obgNmcMeta('P', 'DO', true),
  'Culdocentesis': obgNmcMeta('P', 'DO', true,
    'Appears twice in the guideline: "Venesection, culdocentesis" (Obstetrics) and "Coldocentesis" [sic] (Gynaecology); one row'),
  'Colpotomy': obgNmcMeta('P', 'DO', true),
  'Opening and closing of the abdomen': obgNmcMeta('P', 'DO', true, 'Guideline: "(10 must be done)"'),
  'Pelvic organ prolapse surgery (incl. anterior / posterior repair)': obgNmcMeta('P', 'DO', true,
    'Guideline: "Pelvic organ prolapse operations"; operation types not named'),
  'Ovarian cyst surgery (ovarian cystectomy / oophorectomy)': obgNmcMeta('P', 'DO', true, 'Guideline: "Ovarian cyst operation"'),
  'Surgery for ectopic pregnancy (laparotomy)': obgNmcMeta('P', 'DO', true, 'Guideline: "Ectopic pregnancy operation"; approach not stated'),
  'Vaginal hysterectomy': obgNmcMeta('P', 'DO', true,
    'Split from guideline item "Vaginal and abdominal hysterectomy"; major operation, done "under supervision" in terms 4-6'),
  'Abdominal hysterectomy': obgNmcMeta('P', 'DO', true,
    'Split from guideline item "Vaginal and abdominal hysterectomy"; major operation, done "under supervision" in terms 4-6'),
  'Internal podalic version': obgNmcMeta('A', 'OA', true),
  'Caesarean (obstetric) hysterectomy': obgNmcMeta('A', 'OA', true),
  'Internal iliac artery ligation': obgNmcMeta('A', 'OA', true),
  'Destructive obstetric operations': obgNmcMeta('A', 'OA', true),
  'Tubal microsurgery (recanalisation)': obgNmcMeta('A', 'OA', true),
  "Radical hysterectomy (Wertheim's)": obgNmcMeta('O', 'OA', true,
    'Split from guideline item "Radical operations for gynaecological malignancies"; expected role O (not A) is the Lead\'s proposal'),
  'Staging laparotomy for ovarian cancer': obgNmcMeta('A', 'OA', true,
    'Split from guideline item "Radical operations for gynaecological malignancies"'),
  'Repair of genital fistula (VVF / RVF)': obgNmcMeta('A', 'OA', true, 'Guideline: "Repair of genital fistulae"; types in brackets are ours'),
  'Surgery for urinary incontinence': obgNmcMeta('A', 'OA', true, 'Guideline: "Operations for incontinence"'),
  'Myomectomy': obgNmcMeta('A', 'OA', true, 'Split from guideline item "Myomectomy, laparoscopic and hysteroscopic surgery"'),
  'Operative laparoscopy': obgNmcMeta('A', 'OA', true, 'Split from guideline item "Myomectomy, laparoscopic and hysteroscopic surgery"'),
  'Operative hysteroscopy': obgNmcMeta('A', 'OA', true, 'Split from guideline item "Myomectomy, laparoscopic and hysteroscopic surgery"'),
  'X-ray interpretation (twins, malformation / malpresentation, pelvimetry, HSG)': obgNmcMeta('P', 'DX', true),
  'Obstetric and gynaecological ultrasound (incl. biophysical profile)': obgNmcMeta('P', 'DX', true,
    'Guideline: sonography in normal and abnormal pregnancy incl. biophysical profile, and common gynaecological pathology; role P is ours'),
  'Amniocentesis': obgNmcMeta('A', 'DX', true, 'Level not graded; role A is ours'),
  'Electronic fetal monitoring (CTG) and interpretation': obgNmcMeta('P', 'DX', true, 'Guideline: "Fetal surveillance": electronic fetal monitoring and its interpretation'),
  'Post-coital test': obgNmcMeta('P', 'DX', true),
  'Pap smear': obgNmcMeta('P', 'DX', true, 'Guideline: "Vaginal Pap smear"'),
  'Colposcopy': obgNmcMeta('P', 'DX', true, 'Level not graded; role P is ours'),
  'Diagnostic laparoscopy': obgNmcMeta('A', 'DX', true, 'Split from guideline item "Endoscopy: laparoscopy and hysteroscopy"; role A is ours'),
  'Diagnostic hysteroscopy': obgNmcMeta('A', 'DX', true, 'Split from guideline item "Endoscopy: laparoscopy and hysteroscopy"; role A is ours'),
  'Partograph: plot and interpret': obgNmcMeta('P', null, false),
  'Induction of labour': obgNmcMeta('P', null, false),
  'Amniotomy (ARM)': obgNmcMeta('P', null, false),
  'Assisted breech delivery': obgNmcMeta('P', null, false),
  'Twin delivery': obgNmcMeta('P', null, false),
  'PPH management: medical, uterine massage, balloon tamponade': obgNmcMeta('P', null, false),
  'Repair of 3rd / 4th degree perineal tear': obgNmcMeta('A', null, false,
    'Could also count under the guideline item "Genital tract injuries"; kept separate so the expected role can be A'),
  'B-Lynch compression suture': obgNmcMeta('A', null, false),
  'Uterine artery ligation': obgNmcMeta('A', null, false, 'Guideline lists internal iliac artery ligation (observe / assist) only'),
  'External cephalic version': obgNmcMeta('A', null, false),
  'Cervical cerclage': obgNmcMeta('A', null, false),
  'Dilatation and evacuation (second trimester)': obgNmcMeta('A', null, false,
    'A method of MTP; whether it counts towards the MTP target of 20 is an open question'),
  'IUCD insertion / removal': obgNmcMeta('P', null, false, 'Syllabus covers temporary contraceptive methods; not in a procedure list'),
  'Laparoscopic tubal ligation': obgNmcMeta('A', null, false, 'Guideline names post-partum / minilap sterilisation only'),
  'Suction evacuation of molar pregnancy': obgNmcMeta('P', null, false),
  'Fractional curettage': obgNmcMeta('P', null, false, 'Variant of D&C; kept separate'),
  'LEEP / cryotherapy of cervix': obgNmcMeta('A', null, false),
  "Marsupialisation of Bartholin's cyst / abscess": obgNmcMeta('P', null, false)
};

/* Postings. The guideline gives allied postings of 2 weeks each but states a total of "8 weeks" (the five add to 10). */
const OBG_NMC_ALLIED_NOTE = 'Allied posting, 2 weeks. Guideline: allied posts "should be done during the course - for 8 weeks", but lists five 2-week blocks (10 weeks); as per your institution';
const OBG_NMC_POSTINGS = [
  { id: 'obg-post-main', name: 'Obstetrics & Gynaecology (OPD, wards, labour room, operation theatre, family planning clinic)', durationWeeks: null, note: 'Rest of the 3 years (six 6-month terms). Labour room and family planning clinic are named as training locations; no durations given', source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-post-neo', name: 'Neonatology', durationWeeks: 2, note: OBG_NMC_ALLIED_NOTE, source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-post-anaes', name: 'Anaesthesia', durationWeeks: 2, note: OBG_NMC_ALLIED_NOTE, source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-post-radio', name: 'Radiology / Radiotherapy', durationWeeks: 2, note: OBG_NMC_ALLIED_NOTE, source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-post-surg', name: 'Surgery', durationWeeks: 2, note: OBG_NMC_ALLIED_NOTE, source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-post-onco', name: 'Oncology', durationWeeks: 2, note: OBG_NMC_ALLIED_NOTE + '. The text says "Oncology", not "gynae oncology"', source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-post-drp', name: 'District Residency Programme', durationWeeks: 13, note: 'Three months in the 3rd, 4th or 5th semester (core rule nmc-drp; app counts 90 days). Not mentioned in the guideline text read, which predates PGMER-2023', source: OBG_NMC_PGMER + ', DRP clause (number to verify)', status: 'cited' }
];

/* MS-OBG-specific rules that add to or differ from the generic NMC items in compliance.js. */
const OBG_NMC_RULES = [
  { id: 'obg-log', core: 'nmc-elog', rule: 'Operative procedures are done with a log book; the log book is "checked and assessed periodically by the faculty members imparting the training" (no sign-off frequency in the guideline; PGMER-2023 weekly e-logbook applies).', source: OBG_NMC_SRC + '; ' + OBG_NMC_PGMER + ', cl. 5.2(vii)', status: OBG_NMC_V },
  { id: 'obg-role', core: 'nmc-role', rule: 'Every delivery and every operation is logged with a role. PGMER-2023 asks MS students to record procedures assisted or done independently; the app tags Performed / Assisted / Observed and shows the guideline list (must do, observe / assist, diagnostic) as the expected role.', source: OBG_NMC_PGMER + ', cl. 5.2(vii); ' + OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-min', core: 'nmc-cbme', rule: 'Minimum numbers "must be done": caesarean section 10; forceps and ventouse 10; post-partum sterilisation / minilap tubal ligation 20; MTP by various methods 20; opening and closing of the abdomen 10. No number for any other procedure.', source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-graded', core: 'nmc-cbme', rule: 'Operative skills are learned in a graded way: assist, then operate with a senior assisting, then operate under supervision. Term 1 under senior residents and faculty; terms 2-3 minor operations under supervision and assist in major ones; terms 4-6 independent duties incl. major operations under supervision of teaching faculty.', source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-skills-lab', core: null, rule: 'Surgical skills laboratories in medical colleges are mandatory; skills are learned first on models, then performed under supervision, then independently. Patient safety comes first.', source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-teach', core: 'nmc-academic', rule: 'PG students teach undergraduates and interns. Seminars and journal clubs are recorded by the department; the guideline text read gives no weekly or yearly counts (as per your university).', source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-formative', core: 'nmc-formative', rule: 'Continual formative assessment, quarterly, in five areas: journal-based / recent advances learning; patient-based / laboratory or skill-based learning; self-directed learning and teaching; departmental and interdepartmental learning activity; external and outreach activities / CMEs. Recorded on the postgraduate student appraisal form (Annexure I, not in the text read).', source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-rm', core: 'nmc-rm', rule: 'PGMER-2023 mandated online Research Methodology course (preferably first year), certificate needed for the final exam. The guideline text read names no separate "Basic Course in Biomedical Research" for MS OBG; whether your university asks for one is as per your university.', source: OBG_NMC_PGMER + ', cl. 5.2(xi)', status: OBG_NMC_V },
  { id: 'obg-present', core: 'nmc-present', rule: 'Guideline: one poster presentation, one paper read at a national / state conference and one research paper published, accepted or submitted during the PG period. PGMER-2023 cl. 5.2(x) needs only one of poster / podium / paper; the later regulation is taken as the exam condition and the guideline figure is shown as a target.', source: OBG_NMC_SRC + '; ' + OBG_NMC_PGMER + ', cl. 5.2(x)', status: OBG_NMC_V },
  { id: 'obg-thesis', core: 'nmc-thesis', rule: 'Thesis submitted at least six months before the theory and clinical examination; examined by three examiners (one internal, two external).', source: OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-bcls', core: 'nmc-bcls', rule: 'The guideline text read does not mention BLS, ACLS or neonatal resuscitation (NALS / NRP) courses. Core PGMER-2023 BCLS + ACLS in the first year still applies; any neonatal resuscitation certificate is as per your university.', source: OBG_NMC_PGMER + ', cl. 5.2(xiii); ' + OBG_NMC_SRC, status: OBG_NMC_V },
  { id: 'obg-drp', core: 'nmc-drp', rule: 'District Residency Programme: 3 months in the 3rd, 4th or 5th semester, needed before the final exam (core rule). Not in the guideline text read; deliveries and operations done during DRP are logged like any other posting.', source: OBG_NMC_PGMER + ', DRP clause (number to verify)', status: OBG_NMC_V },
  { id: 'obg-exam', core: null, rule: 'Summative exam: four theory papers; at least 50% separately in theory and in clinical / practical. The text read cites the PG Medical Education Regulations, 2000 for this; the current rule is as per PGMER-2023 and your university.', source: OBG_NMC_SRC, status: OBG_NMC_V }
];

const OBG_NMC = {
  source: OBG_NMC_SRC,
  url: OBG_NMC_URL,
  readFrom: OBG_NMC_REPRO_URL,
  competencies: OBG_NMC_COMPETENCIES,
  procedures: OBG_NMC_PROCEDURES,
  procedureMeta: OBG_NMC_PROCEDURE_META,
  postings: OBG_NMC_POSTINGS,
  rules: OBG_NMC_RULES
};

if (typeof module !== 'undefined') module.exports = { OBG_NMC, OBG_NMC_GROUPS };
