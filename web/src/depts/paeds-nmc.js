/* PG Companion — MD Paediatrics: NMC competencies, logbook procedures, postings (compliance data).
 * Plain JS, no DOM, no network. Concatenated into the bundle by build.py (one shared scope: every top-level
 * name here starts with PAEDS_NMC / paedsNmc).
 *
 * What was read: the NMC "Guidelines for Competency Based Training Programme for MD Paediatrics" as reproduced by
 * Medical Dialogues (published 28 Aug 2022, updated 21 Apr 2023), read on 30 Dec 2026. The reproduction gives no
 * version number or page numbers, and its summative-assessment section refers to the Postgraduate Medical Education
 * Regulations, 2000 (not PGMER-2023). The official NMC PDF (nmc.org.in PG curricula page: permission request timed
 * out) and university copies (kims.kiit.ac.in, gitam.edu, medical.dpu.edu.in: proxy 403) could not be reached
 * from the build machine. The reproduction was read through a summarising fetch tool, so item wording below is a
 * close paraphrase, not a verbatim quote; section numbers (e.g. "IV.v"), counts and short quotes were checked with
 * targeted questions. As with MD DVL, MD Medicine, MS Surgery and MS OBG, every item is 'verify with curriculum'
 * until Sriram checks the official PDF. `inGuideline` separates items seen in the reproduction (true) from app
 * additions (false).
 *
 * Procedure levels. The guideline does not grade any procedure (no "perform independently / under supervision /
 * observe" labels, no numbers). It gives one general rule: skills are learned on models, then performed under
 * supervision, then performed independently. Its psychomotor section has nine headings (I-IX). nmcLevel records
 * the heading where the procedure is named:
 *   'I'    History and examination          'II'   Monitoring skills
 *   'III'  Investigative procedures         'IV'   Therapeutic skills
 *   'VI'   Patient management skills        'VII'  Communication skills; attitudes; professionalism
 *   'VIII' Interpretation of investigations
 *   'SYL'  named only in the course contents (syllabus), not in the skills list
 *   null   app addition, not in the guideline text read.
 * The sub-item (e.g. IV.v) is in `note`. role (P/A/O) is always OUR proposal: P for skills the guideline lists
 * (it expects independent performance at the end), A for a few invasive or specialist items, O for observe-only.
 * Where one guideline item names several procedures it is split into separate logbook rows (noted in `note`).
 * Targets: the guideline gives NO minimum number for any procedure, so every target is null.
 * Neonatal resuscitation: the tracker's NMC deliverable for this week; it is the first group and has its own rule
 * (paeds-nrp). The guideline's wording is "Neonatal and Pediatric basic and advanced life support" (IV.v) and, in
 * the neonatology syllabus, "care in the labor room and resuscitation"; it names no NRP / IAP NRP FGM course.
 * Nothing here is "Verified" — only Sriram marks that, in the tracker.
 */

const PAEDS_NMC_SRC = 'NMC Guidelines for Competency Based Training Programme for MD Paediatrics (as reproduced by Medical Dialogues, 28 Aug 2022 / updated 21 Apr 2023; official PDF page to verify)';
const PAEDS_NMC_URL = 'https://www.nmc.org.in/information-desk/for-colleges/pg-curricula-2/';
const PAEDS_NMC_REPRO_URL = 'https://medicaldialogues.in/medical-courses/curriculum/nmc-guidelines-for-competency-based-training-programme-for-md-paediatrics-98109';
const PAEDS_NMC_PGMER = 'NMC Post-Graduate Medical Education Regulations, 2023 (PGMER-2023)';
const PAEDS_NMC_APP = 'App addition: not found in the guideline text read; common MD Paediatrics procedure / skill';
const PAEDS_NMC_V = 'verify with curriculum';

const paedsNmcComp = (pfx, domain, list, level) => list.map((t, i) => {
  const [text, lv, sub] = Array.isArray(t) ? t : [t, level];
  const o = { id: pfx + (i + 1), text, domain, source: PAEDS_NMC_SRC, status: PAEDS_NMC_V };
  if (lv) o.level = lv;
  if (sub) o.group = sub;
  return o;
});

const PAEDS_NMC_COMPETENCIES = [].concat(
  paedsNmcComp('paeds-c', 'cognitive', [
    'Central place of child health in national health priorities',
    'Practise paediatrics within professional ethics',
    'Social, economic, environmental, biological and emotional determinants of child health; holistic diagnostic, therapeutic, rehabilitative, preventive and promotive care',
    'Growth and development as the basis of paediatrics; help each child reach full potential',
    'Detailed history and full examination incl. neurodevelopmental, behavioural and anthropometric assessment; clinical diagnosis',
    'Perform relevant investigative and therapeutic procedures for the paediatric patient',
    'Interpret important imaging and laboratory results',
    'Diagnose illness from history, examination and investigations',
    'Plan and deliver comprehensive treatment with rational drug therapy',
    'Plan and advise on prevention of childhood disease and disability',
    'Plan rehabilitation for children with chronic illness, handicap or special needs',
    'Manage childhood emergencies efficiently',
    'Comprehensive care of normal, at-risk and sick neonates',
    'Document case details and morbidity and mortality data',
    'Keep the emotional and behavioural traits of children in focus during care',
    'Empathy and a humane approach towards patients and families',
    'Communicate management, prognosis, counselling and health education to a high standard',
    'Self-directed learner; evidence-based paediatrics; critical analysis of literature',
    'Basics of research methodology and epidemiology',
    'Teacher-trainer for medical students, nurses, practitioners and paramedical workers',
    'Implement National Health Programmes effectively and responsibly',
    'Organise and supervise managerial and leadership work',
    'Productive team member in patient care, research and education',
    'Recognise mental health conditions such as autism; work with psychiatrists / child psychologists on treatment'
  ]),
  paedsNmcComp('paeds-a', 'affective', [
    'Work as a team member; cooperate with colleagues; engage with patients and clinicians to reach the best diagnosis or opinion',
    'Ethical principles and professional etiquette; respect patient rights incl. information and second opinion',
    'Communication: reports, professional opinion, teaching, interaction with patients, relatives, peers and paramedical staff'
  ]),
  paedsNmcComp('paeds-p', 'psychomotor', [
    ['Neonatal and paediatric basic and advanced life support (incl. resuscitation at birth)', 'not graded (models, then supervised, then independent)', 'IV.v Life support (see procedures)'],
    ['History and examination: physical signs; height, weight, head and mid-arm circumference; pubertal growth; development incl. autism; systemic and neonatal examination with gestational age; fundus and ear drum; IMNCI and IYCF skills', 'not graded', 'I. History and examination'],
    ['Monitoring: non-invasive BP, pulse, respiration, oxygen saturation, ECG', 'not graded', 'II. Monitoring skills'],
    ['Investigative procedures: venous, capillary and arterial sampling; pleural, peritoneal, pericardial aspiration; subdural, ventricular and lumbar puncture; tuberculin test; liver and kidney biopsy; urethral catheterisation and suprapubic tap; gastric aspiration', 'not graded', 'III. Investigative procedures (see procedures)'],
    ['Therapeutic skills: breastfeeding counselling; central and peripheral vascular access, CVP; safe injections; IV fluids; oxygen, CPAP, nebulisation; blood components; intraosseous fluids; phototherapy, umbilical catheters, exchange transfusion; nasogastric feeding; dressings, abscess drainage, intercostal tube; rehabilitation; peritoneal dialysis; mechanical ventilation', 'not graded', 'IV. Therapeutic skills (see procedures)'],
    ['Bedside investigations: haemoglobin / CBC, ESR, peripheral smear; urine; stool microscopy; CSF and body fluids; blood sugar; gastric shake test; Gram and ZN stains', 'not graded', 'V. Bedside investigations'],
    ['Patient management: emergency care and triage; long-term management plans; daily records; neonatal care (hypothermia, sepsis, convulsions, jaundice, metabolic problems); timely referral and pre-transport stabilisation', 'not graded', 'VI. Patient management skills'],
    ['Communication and professionalism: illness and prognosis incl. breaking bad news; counselling on feeding, immunisation and prevention; genetic counselling; relations with colleagues and staff; dealings with industry; health economics; research and professional ethics', 'not graded', 'VII. Communication skills; attitudes; professionalism'],
    ['Interpret X-rays, contrast studies, ultrasound, histopathology, biochemistry, microbiology, CT and MRI, ECG and EEG, blood gases', 'not graded', 'VIII. Interpretation of investigations'],
    ['Interpret radio-isotope scans, audiogram, neurophysiology and lung function tests', 'desirable', 'VIII. Interpretation of investigations'],
    ['Academic skills: research methodology and IT basics; thesis protocol and execution; literature review; conduct clinical sessions for undergraduates', 'not graded', 'IX. Academic skills'],
    ['Paper writing and presentation', 'desirable', 'IX. Academic skills']
  ])
);

/* [name, group, target] — same shape as PROCEDURES in data.js. Target null = guideline gives no number (none does). */
const PAEDS_NMC_G_NRP = 'Neonatal resuscitation';
const PAEDS_NMC_G_NEO = 'Neonatal procedures';
const PAEDS_NMC_G_VASC = 'Vascular access';
const PAEDS_NMC_G_INV = 'Investigative procedures';
const PAEDS_NMC_G_THX = 'Therapeutic procedures';
const PAEDS_NMC_G_CC = 'Resuscitation & critical care';
const PAEDS_NMC_G_ASSESS = 'Assessment & prevention';
const PAEDS_NMC_GROUPS = [PAEDS_NMC_G_NRP, PAEDS_NMC_G_NEO, PAEDS_NMC_G_VASC, PAEDS_NMC_G_INV, PAEDS_NMC_G_THX, PAEDS_NMC_G_CC, PAEDS_NMC_G_ASSESS];
const PAEDS_NMC_PROCEDURES = [
  /* neonatal resuscitation (this week's NMC deliverable) */
  ['Neonatal resuscitation at birth (NRP / IAP NRP FGM algorithm)', PAEDS_NMC_G_NRP, null],
  ['Labour room / delivery attendance: care of the newborn at birth', PAEDS_NMC_G_NRP, null],
  ['Bag and mask ventilation (newborn)', PAEDS_NMC_G_NRP, null],
  ['Endotracheal intubation (newborn)', PAEDS_NMC_G_NRP, null],
  ['Chest compressions and resuscitation drugs (newborn)', PAEDS_NMC_G_NRP, null],
  /* neonatal procedures */
  ['Newborn examination incl. gestational age assessment', PAEDS_NMC_G_NEO, null],
  ['Umbilical venous catheterisation (UVC)', PAEDS_NMC_G_NEO, null],
  ['Umbilical arterial catheterisation (UAC)', PAEDS_NMC_G_NEO, null],
  ['Exchange transfusion (double volume)', PAEDS_NMC_G_NEO, null],
  ['Partial exchange transfusion', PAEDS_NMC_G_NEO, null],
  ['Surfactant administration (INSURE / LISA)', PAEDS_NMC_G_NEO, null],
  ['CPAP setup and management', PAEDS_NMC_G_NEO, null],
  ['Phototherapy: start, monitor, stop', PAEDS_NMC_G_NEO, null],
  ['Breastfeeding assessment and counselling', PAEDS_NMC_G_NEO, null],
  ['Kangaroo mother care counselling', PAEDS_NMC_G_NEO, null],
  ['ROP screening (assist ophthalmologist)', PAEDS_NMC_G_NEO, null],
  /* vascular access */
  ['Peripheral IV cannulation (neonate / child)', PAEDS_NMC_G_VASC, null],
  ['Venous and capillary blood sampling', PAEDS_NMC_G_VASC, null],
  ['Arterial blood sampling incl. neonates (ABG)', PAEDS_NMC_G_VASC, null],
  ['Central venous line insertion and CVP monitoring', PAEDS_NMC_G_VASC, null],
  ['Intraosseous access and fluid administration', PAEDS_NMC_G_VASC, null],
  /* investigative procedures (guideline III) */
  ['Lumbar puncture', PAEDS_NMC_G_INV, null],
  ['Subdural tap', PAEDS_NMC_G_INV, null],
  ['Ventricular tap', PAEDS_NMC_G_INV, null],
  ['Pleural tap (aspiration)', PAEDS_NMC_G_INV, null],
  ['Ascitic (peritoneal) tap', PAEDS_NMC_G_INV, null],
  ['Pericardial aspiration (pericardiocentesis)', PAEDS_NMC_G_INV, null],
  ['Tuberculin (Mantoux) test', PAEDS_NMC_G_INV, null],
  ['Liver biopsy', PAEDS_NMC_G_INV, null],
  ['Kidney biopsy', PAEDS_NMC_G_INV, null],
  ['Urethral catheterisation', PAEDS_NMC_G_INV, null],
  ['Suprapubic aspiration of urine', PAEDS_NMC_G_INV, null],
  ['Gastric aspiration (incl. gastric aspirate for AFB)', PAEDS_NMC_G_INV, null],
  ['Bone marrow aspiration and biopsy', PAEDS_NMC_G_INV, null],
  /* therapeutic procedures (guideline IV) */
  ['IV fluid calculation and administration', PAEDS_NMC_G_THX, null],
  ['Blood and blood component transfusion', PAEDS_NMC_G_THX, null],
  ['Oxygen therapy and nebulisation', PAEDS_NMC_G_THX, null],
  ['Nasogastric / orogastric tube insertion and feeding', PAEDS_NMC_G_THX, null],
  ['Intercostal drain (ICD) insertion', PAEDS_NMC_G_THX, null],
  ['Abscess drainage and common dressings', PAEDS_NMC_G_THX, null],
  ['Peritoneal dialysis', PAEDS_NMC_G_THX, null],
  ['Gastric lavage (poisoning)', PAEDS_NMC_G_THX, null],
  /* resuscitation & critical care */
  ['Paediatric basic life support (BLS / CPR)', PAEDS_NMC_G_CC, null],
  ['Paediatric advanced life support (PALS)', PAEDS_NMC_G_CC, null],
  ['Mechanical ventilation: initiate and manage', PAEDS_NMC_G_CC, null],
  ['Pre-transport stabilisation and referral', PAEDS_NMC_G_CC, null],
  ['Defibrillation / synchronised cardioversion (child)', PAEDS_NMC_G_CC, null],
  ['Echocardiography (observe)', PAEDS_NMC_G_CC, null],
  /* assessment & prevention */
  ['Anthropometry and growth chart plotting', PAEDS_NMC_G_ASSESS, null],
  ['Developmental assessment (incl. autism recognition)', PAEDS_NMC_G_ASSESS, null],
  ['Pubertal (sexual maturity) assessment', PAEDS_NMC_G_ASSESS, null],
  ['Fundus examination', PAEDS_NMC_G_ASSESS, null],
  ['Ear-drum examination (otoscopy)', PAEDS_NMC_G_ASSESS, null],
  ['IMNCI case assessment and classification', PAEDS_NMC_G_ASSESS, null],
  ['Immunisation: administer and counsel', PAEDS_NMC_G_ASSESS, null],
  ['ECG recording and interpretation', PAEDS_NMC_G_ASSESS, null]
];

/* Per-procedure metadata keyed by name: role (P/A/O), NMC level, desirable flag, source, status (+ optional note). */
const paedsNmcMeta = (role, nmcLevel, inGuideline, note) => {
  const m = {
    role, nmcLevel, desirable: false, inGuideline,
    source: inGuideline ? PAEDS_NMC_SRC : PAEDS_NMC_APP,
    status: PAEDS_NMC_V
  };
  if (note) m.note = note;
  return m;
};
const PAEDS_NMC_LS = 'Guideline IV.v: "Neonatal and Pediatric basic and advanced life support"';
const PAEDS_NMC_PROCEDURE_META = {
  'Neonatal resuscitation at birth (NRP / IAP NRP FGM algorithm)': paedsNmcMeta('P', 'IV', true,
    PAEDS_NMC_LS + '; neonatology syllabus: "care in the labor room and resuscitation". NRP / IAP NRP FGM is not named; the algorithm label is ours. Log every resuscitation with role'),
  'Labour room / delivery attendance: care of the newborn at birth': paedsNmcMeta('P', 'SYL', true,
    'Neonatology syllabus: "care in the labor room"; not in the skills list'),
  'Bag and mask ventilation (newborn)': paedsNmcMeta('P', null, false,
    'Not named in the text read; a step of neonatal resuscitation (' + PAEDS_NMC_LS + ')'),
  'Endotracheal intubation (newborn)': paedsNmcMeta('P', null, false,
    'Not named in the text read ("endotracheal intubation" does not appear); role P is ours'),
  'Chest compressions and resuscitation drugs (newborn)': paedsNmcMeta('P', null, false,
    'Not named in the text read; a step of advanced neonatal resuscitation'),
  'Newborn examination incl. gestational age assessment': paedsNmcMeta('P', 'I', true, 'Guideline I.vi: neonatal examination incl. gestational age assessment'),
  'Umbilical venous catheterisation (UVC)': paedsNmcMeta('P', 'IV', true,
    'Split from guideline IV.ix: "umbilical artery and venous catheterization"'),
  'Umbilical arterial catheterisation (UAC)': paedsNmcMeta('P', 'IV', true,
    'Split from guideline IV.ix: "umbilical artery and venous catheterization"; role P is ours (A also arguable)'),
  'Exchange transfusion (double volume)': paedsNmcMeta('P', 'IV', true, 'Guideline IV.ix: "exchange transfusion"; "double volume" is ours'),
  'Partial exchange transfusion': paedsNmcMeta('A', null, false, '"Partial exchange" does not appear in the text read'),
  'Surfactant administration (INSURE / LISA)': paedsNmcMeta('A', null, false, '"Surfactant" does not appear in the text read'),
  'CPAP setup and management': paedsNmcMeta('P', 'IV', true, 'Guideline IV.vi: "Oxygen administration, CPAP and nebulization therapy"'),
  'Phototherapy: start, monitor, stop': paedsNmcMeta('P', 'IV', true, 'Guideline IV.ix: phototherapy'),
  'Breastfeeding assessment and counselling': paedsNmcMeta('P', 'IV', true,
    'Guideline IV.i: "Breast feeding assessment and counseling; management of common problems"'),
  'Kangaroo mother care counselling': paedsNmcMeta('P', null, false, '"Kangaroo" does not appear in the text read'),
  'ROP screening (assist ophthalmologist)': paedsNmcMeta('A', null, false, 'ROP / retinopathy does not appear in the text read'),
  'Peripheral IV cannulation (neonate / child)': paedsNmcMeta('P', 'IV', true,
    'Split from guideline IV.ii: "Establishment of central and peripheral vascular access; CVP monitoring"'),
  'Venous and capillary blood sampling': paedsNmcMeta('P', 'III', true, 'Split from guideline III.i: "Venous, capillary and arterial blood sampling"'),
  'Arterial blood sampling incl. neonates (ABG)': paedsNmcMeta('P', 'III', true,
    'Split from guideline III.i: "Venous, capillary and arterial blood sampling"; "incl. neonates" is ours'),
  'Central venous line insertion and CVP monitoring': paedsNmcMeta('P', 'IV', true,
    'Split from guideline IV.ii: "Establishment of central and peripheral vascular access; CVP monitoring"'),
  'Intraosseous access and fluid administration': paedsNmcMeta('P', 'IV', true, 'Guideline IV.viii: "Intraosseous fluid administration"'),
  'Lumbar puncture': paedsNmcMeta('P', 'III', true, 'Split from guideline III.ii: "subdural, ventricular and lumbar puncture"'),
  'Subdural tap': paedsNmcMeta('A', 'III', true, 'Split from guideline III.ii; level not graded; role A is ours'),
  'Ventricular tap': paedsNmcMeta('A', 'III', true, 'Split from guideline III.ii; level not graded; role A is ours'),
  'Pleural tap (aspiration)': paedsNmcMeta('P', 'III', true, 'Split from guideline III.ii: "Pleural, peritoneal, pericardial aspiration"'),
  'Ascitic (peritoneal) tap': paedsNmcMeta('P', 'III', true, 'Split from guideline III.ii: "Pleural, peritoneal, pericardial aspiration"'),
  'Pericardial aspiration (pericardiocentesis)': paedsNmcMeta('A', 'III', true,
    'Split from guideline III.ii: "Pleural, peritoneal, pericardial aspiration"; role A is ours'),
  'Tuberculin (Mantoux) test': paedsNmcMeta('P', 'III', true, 'Guideline III.iii: tuberculin test'),
  'Liver biopsy': paedsNmcMeta('A', 'III', true, 'Split from guideline III.iv: "liver and kidney biopsy"; role A is ours'),
  'Kidney biopsy': paedsNmcMeta('A', 'III', true, 'Split from guideline III.iv: "liver and kidney biopsy"; role A is ours'),
  'Urethral catheterisation': paedsNmcMeta('P', 'III', true, 'Split from guideline III.v: urethral catheterisation and suprapubic tap'),
  'Suprapubic aspiration of urine': paedsNmcMeta('P', 'III', true, 'Split from guideline III.v: urethral catheterisation and suprapubic tap'),
  'Gastric aspiration (incl. gastric aspirate for AFB)': paedsNmcMeta('P', 'III', true,
    'Guideline III.vi: gastric aspiration; "for AFB" is ours. The gastric shake test (bedside, V) uses the same sample'),
  'Bone marrow aspiration and biopsy': paedsNmcMeta('P', null, false,
    'Not in the skills list read; "bone marrow" appears only as "bone marrow transplant / stem cell transplant" in the syllabus'),
  'IV fluid calculation and administration': paedsNmcMeta('P', 'IV', true, 'Guideline IV.iv: determining volume and composition of IV fluids'),
  'Blood and blood component transfusion': paedsNmcMeta('P', 'IV', true, 'Guideline IV.vii: "Blood and blood component therapy"'),
  'Oxygen therapy and nebulisation': paedsNmcMeta('P', 'IV', true, 'Guideline IV.vi: "Oxygen administration, CPAP and nebulization therapy"'),
  'Nasogastric / orogastric tube insertion and feeding': paedsNmcMeta('P', 'IV', true,
    'Guideline IV.x: "Nasogastric feeding"; orogastric is ours'),
  'Intercostal drain (ICD) insertion': paedsNmcMeta('P', 'IV', true,
    'Guideline IV.xi: "Common dressings and abscess drainage; intercostal tube insertion"; role P is ours'),
  'Abscess drainage and common dressings': paedsNmcMeta('P', 'IV', true, 'Guideline IV.xi'),
  'Peritoneal dialysis': paedsNmcMeta('A', 'IV', true, 'Guideline IV.xiii; role A is ours'),
  'Gastric lavage (poisoning)': paedsNmcMeta('P', null, false,
    '"Gastric lavage" does not appear in the text read; syllabus Cluster I covers accidents and poisoning'),
  'Paediatric basic life support (BLS / CPR)': paedsNmcMeta('P', 'IV', true, PAEDS_NMC_LS + ' (split: paediatric basic)'),
  'Paediatric advanced life support (PALS)': paedsNmcMeta('P', 'IV', true,
    PAEDS_NMC_LS + ' (split: paediatric advanced). "PALS" as a course name is not in the text read'),
  'Mechanical ventilation: initiate and manage': paedsNmcMeta('P', 'IV', true, 'Guideline IV.xiv: "Mechanical ventilation"'),
  'Pre-transport stabilisation and referral': paedsNmcMeta('P', 'VI', true, 'Guideline VI (patient management): timely referral and pre-transport stabilisation'),
  'Defibrillation / synchronised cardioversion (child)': paedsNmcMeta('A', null, false, '"Defibrillation" does not appear in the text read'),
  'Echocardiography (observe)': paedsNmcMeta('O', null, false, '"Echocardiography" does not appear in the text read'),
  'Anthropometry and growth chart plotting': paedsNmcMeta('P', 'I', true,
    'Guideline I.ii: "Recording of height, weight, head circumference and mid arm circumference"'),
  'Developmental assessment (incl. autism recognition)': paedsNmcMeta('P', 'I', true,
    'Guideline I.iv: "Complete development assessment by history and physical examination"; no named screening tool'),
  'Pubertal (sexual maturity) assessment': paedsNmcMeta('P', 'I', true, 'Guideline I.iii: "Assessment of pubertal growth"'),
  'Fundus examination': paedsNmcMeta('P', 'I', true, 'Split from guideline I.vii: fundus and ear-drum examination'),
  'Ear-drum examination (otoscopy)': paedsNmcMeta('P', 'I', true, 'Split from guideline I.vii: fundus and ear-drum examination'),
  'IMNCI case assessment and classification': paedsNmcMeta('P', 'I', true, 'Guideline I.viii: "Skills related to IMNCI and IYCF"'),
  'Immunisation: administer and counsel': paedsNmcMeta('P', 'VII', true,
    'Guideline VII: counselling on immunisation; IV.iii safe injections; syllabus covers vaccines. No immunisation count given'),
  'ECG recording and interpretation': paedsNmcMeta('P', 'VIII', true, 'Guideline II (ECG monitoring) and VIII (ECG interpretation)')
};

/* Postings. The guideline gives no durations or years: "rotate through all the clinical units in the department",
 * with "Mandatory" and "Desirable" lists. */
const PAEDS_NMC_DUR = 'No duration given in the guideline; as per your institution';
const PAEDS_NMC_POSTINGS = [
  { id: 'paeds-post-units', name: 'Paediatric clinical units: wards, OPD, casualty', durationWeeks: null, note: 'Guideline: "rotate through all the clinical units in the department"; the log book section names "Pediatric Wards, OPDs and Casualty". ' + PAEDS_NMC_DUR, source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-post-neo', name: 'Neonatology and perinatology (NICU, labour room)', durationWeeks: null, note: 'Listed under "Mandatory". "NICU" is our word; the labour room is named in the neonatology syllabus. ' + PAEDS_NMC_DUR, source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-post-icu', name: 'Intensive care and emergency (PICU, paediatric emergency)', durationWeeks: null, note: 'Listed under "Mandatory" as one item; "PICU" is our word. ' + PAEDS_NMC_DUR, source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-post-skin', name: 'Outpatient services incl. Skin', durationWeeks: null, note: 'Listed under "Desirable". ' + PAEDS_NMC_DUR, source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-post-psurg', name: 'Paediatric Surgery', durationWeeks: null, note: 'Listed under "Desirable". ' + PAEDS_NMC_DUR, source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-post-pmr', name: 'Physical Medicine and Rehabilitation', durationWeeks: null, note: 'Listed under "Desirable". ' + PAEDS_NMC_DUR, source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-post-comm', name: 'Community', durationWeeks: null, note: 'Listed under "Desirable". ' + PAEDS_NMC_DUR, source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-post-allied', name: 'Allied subspecialties (e.g. cardiology, neurology, nephrology)', durationWeeks: null, note: 'Guideline: may be included "depending on facilities available". ' + PAEDS_NMC_DUR, source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-post-drp', name: 'District Residency Programme', durationWeeks: 13, note: 'Three months in the 3rd, 4th or 5th semester at a District Hospital / District Health System (core rule nmc-drp; app counts 90 days). Not mentioned in the guideline text read, which predates PGMER-2023', source: PAEDS_NMC_PGMER + ', DRP clause (number to verify)', status: 'cited' }
];

/* MD-Paediatrics-specific rules that add to or differ from the generic NMC items in compliance.js. */
const PAEDS_NMC_RULES = [
  { id: 'paeds-nrp', core: 'nmc-bcls', rule: 'Neonatal resuscitation: the guideline lists "Neonatal and Pediatric basic and advanced life support" as a therapeutic skill (IV.v) and "care in the labor room and resuscitation" in the neonatology syllabus, and suggests additional sessions on resuscitation. It names no certificate course (NRP, IAP NRP FGM, NALS, PALS or BLS). The core PGMER-2023 BCLS + ACLS course in the first year still applies; an IAP NRP / PALS certificate is as per your university. Every resuscitation is logged with a role.', source: PAEDS_NMC_SRC + '; ' + PAEDS_NMC_PGMER + ', cl. 5.2(xiii)', status: PAEDS_NMC_V },
  { id: 'paeds-log', core: 'nmc-elog', rule: 'Log book shows the duration of postings / work done, procedures assisted and performed, and teaching sessions attended; "checked and assessed periodically by the faculty members imparting the training". No sign-off frequency in the guideline; the PGMER-2023 weekly e-logbook applies.', source: PAEDS_NMC_SRC + '; ' + PAEDS_NMC_PGMER + ', cl. 5.2(vii)', status: PAEDS_NMC_V },
  { id: 'paeds-role', core: 'nmc-role', rule: 'The guideline log book records procedures "assisted and performed". The app tags every procedure Performed / Assisted / Observed and shows our proposed expected role; the guideline itself grades no procedure.', source: PAEDS_NMC_SRC + '; ' + PAEDS_NMC_PGMER + ', cl. 5.2(vii)', status: PAEDS_NMC_V },
  { id: 'paeds-graded', core: 'nmc-cbme', rule: 'Skills are learned first on models, then performed under supervision, then performed independently. Skills laboratories in medical colleges are mandatory.', source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-min', core: 'nmc-cbme', rule: 'The guideline gives no minimum number for any procedure (incl. neonatal resuscitation). Targets are blank unless your department or university sets them.', source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-postings', core: null, rule: 'Rotate through all clinical units of the department. Mandatory: neonatology and perinatology; intensive care and emergency. Desirable: outpatient services incl. Skin, Paediatric Surgery, Physical Medicine and Rehabilitation, Community. Allied subspecialties depending on facilities. No durations given.', source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-teach', core: 'nmc-academic', rule: 'At least 5 hours of formal teaching a week: journal club weekly; seminar fortnightly; interdepartmental case or seminar (e.g. Cardiology, Paediatric Surgery) monthly; case discussions and bedside presentations regularly (no count). PG students conduct clinical sessions for undergraduates.', source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-orient', core: null, rule: 'Orientation sessions for PG students joining MD Paediatrics (Annexure I): hospital orientation, communication skills, literature search, and topics such as shock management and rational antibiotic use.', source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-formative', core: 'nmc-formative', rule: 'Continual formative assessment, quarterly, in five areas: journal-based / recent advances learning; patient-based / laboratory or skill-based learning; self-directed learning and teaching; departmental and interdepartmental learning activity; external and outreach activities / CMEs. The text refers to a "postgraduate student appraisal form (Annexure I)", but its Annexure I is the orientation list; form fields not in the text read.', source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-rm', core: 'nmc-rm', rule: 'The guideline only "suggests" additional sessions on biostatistics and research methodology. The PGMER-2023 online Research Methodology course (preferably first year) is mandatory for the final exam. No separate "Basic Course in Biomedical Research" for MD Paediatrics in the text read; as per your university.', source: PAEDS_NMC_SRC + '; ' + PAEDS_NMC_PGMER + ', cl. 5.2(xi)', status: PAEDS_NMC_V },
  { id: 'paeds-ethics', core: 'nmc-ethics', rule: 'The guideline suggests sessions on medical ethics and legal issues; the PGMER-2023 ethics course (incl. GCP / GLP) in the first year is mandatory for the final exam.', source: PAEDS_NMC_SRC + '; ' + PAEDS_NMC_PGMER + ', cl. 5.2(xii)', status: PAEDS_NMC_V },
  { id: 'paeds-present', core: 'nmc-present', rule: 'Guideline: one poster presentation, one paper read at a national / state conference, and one research paper published, accepted or sent for publication. PGMER-2023 cl. 5.2(x) needs only one of poster / podium / paper; the later regulation is taken as the exam condition and the guideline figure is shown as a target.', source: PAEDS_NMC_SRC + '; ' + PAEDS_NMC_PGMER + ', cl. 5.2(x)', status: PAEDS_NMC_V },
  { id: 'paeds-protocol', core: 'nmc-thesis-protocol', rule: 'Thesis protocol submitted by the end of 6 months (guideline timeline). Your university may set its own date.', source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-thesis', core: 'nmc-thesis', rule: 'Mid-term thesis presentation during the 2nd year; final presentation and submission 6 months before the examination. Examined by at least three examiners (one internal, two external) who do not examine the theory or clinical exam; acceptance needed before the theory and practical exams.', source: PAEDS_NMC_SRC, status: PAEDS_NMC_V },
  { id: 'paeds-drp', core: 'nmc-drp', rule: 'District Residency Programme: 3 months in the 3rd, 4th or 5th semester at a District Hospital / District Health System, needed before the final exam (core rule). Not in the guideline text read; resuscitations and procedures done during DRP are logged like any other posting.', source: PAEDS_NMC_PGMER + ', DRP clause (number to verify)', status: PAEDS_NMC_V },
  { id: 'paeds-exam', core: null, rule: 'Summative exam: four theory papers of 10 short essays (I basic sciences; II neonatology and community paediatrics; III general paediatrics incl. Cluster I advances; IV paediatric medicine incl. Cluster II advances). Clinical: Case I, Case II (newborn), Case III; OSCE may be used; viva by each examiner. At least 50% separately in theory and practical. The text cites the PG Medical Education Regulations, 2000; the current rule is as per PGMER-2023 and your university.', source: PAEDS_NMC_SRC, status: PAEDS_NMC_V }
];

const PAEDS_NMC = {
  source: PAEDS_NMC_SRC,
  url: PAEDS_NMC_URL,
  readFrom: PAEDS_NMC_REPRO_URL,
  groups: PAEDS_NMC_GROUPS,
  competencies: PAEDS_NMC_COMPETENCIES,
  procedures: PAEDS_NMC_PROCEDURES,
  procedureMeta: PAEDS_NMC_PROCEDURE_META,
  postings: PAEDS_NMC_POSTINGS,
  rules: PAEDS_NMC_RULES
};

if (typeof module !== 'undefined') module.exports = { PAEDS_NMC };
