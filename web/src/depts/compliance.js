/* PG Companion — compliance rules as data (shared core).
 * Plain JS, no DOM, no network. Concatenated into the bundle by build.py.
 * status: 'cited'                 = rule text read from the source named (clause numbers noted where uncertain)
 *         'verify with curriculum' = not confirmed against the official document; Sriram to check
 * Nothing here is "Verified" — only Sriram marks that, in the tracker.
 */

const PGMER = 'NMC Post-Graduate Medical Education Regulations, 2023 (PGMER-2023), Gazette notification F. No. CDN-19012/5/2023-Coord-NMC, 29 Dec 2023';
const PGMER_URL = 'https://www.nmc.org.in/rules-regulations-nmc/';
const MDS17 = 'MDS Course Regulations, 2017 (Dental Council of India), as applied by the National Dental Commission';
const NDC_NOTE = 'National Dental Commission (NDC Act, 2023) came into force and replaced the DCI on 19 Mar 2026 (press reports; gazette reference to verify)';

const REGULATORS = {
  NMC: {
    name: 'National Medical Commission',
    courses: 'MD / MS (broad speciality)',
    attendanceMin: 80,
    drpRequired: true,
    items: [
      { id: 'nmc-elog', title: 'Dynamic e-logbook, updated weekly',
        rule: 'Every PG student keeps a dynamic e-log book updated weekly. The guide assesses and authenticates the e-log book (monthly, as reproduced). Surgical (MS) students record procedures assisted or done independently.',
        app: 'Weekly logbook page; each week shows empty / pending sign-off / signed. A signed entry is locked (app rule, so the record cannot change after the guide signs).',
        source: PGMER + ', cl. 5.2(vii) (clause number from a university reproduction — verify against gazette)', url: PGMER_URL, status: 'cited' },
      { id: 'nmc-role', title: 'Procedure role: Performed / Assisted / Observed',
        rule: 'PGMER-2023 asks MS students to record procedures "assisted or done independently". The three-way Performed / Assisted / Observed tag is an app convention, not a regulation wording.',
        app: 'Every procedure entry must carry one role tag. For MS packs, every surgical procedure is logged.',
        source: PGMER + ', cl. 5.2(vii)', url: PGMER_URL, status: 'verify with curriculum' },
      { id: 'nmc-cbme', title: 'Competency-based training per specialty curriculum',
        rule: 'Training follows the NMC competency-based PG curriculum (Guidelines for Competency Based Postgraduate Training Programme) for the specialty.',
        app: 'Competency tracker per department, items from the NMC specialty guideline.',
        source: 'NMC PG Curricula page (specialty guidelines)', url: 'https://www.nmc.org.in/information-desk/for-colleges/pg-curricula-2/', status: 'cited' },
      { id: 'nmc-drp', title: 'District Residency Programme (DRP) — 3 months',
        rule: 'Compulsory 3-month rotation in the 3rd, 4th or 5th semester at a District Hospital (public, not less than 50 beds) / District Health System; not at a PG institution or super-speciality hospital. Satisfactory completion is an essential condition before the final examination. One weekly holiday by rotation; leave sanctioned by the DRP Coordinator.',
        app: 'DRP card: add posting date ranges; overlap-safe day count against 90 days; flags "not complete" before exam.',
        source: PGMER + ', District Residency Programme clause (number to verify)', url: PGMER_URL, status: 'cited' },
      { id: 'nmc-attend', title: 'Attendance 80% and leave',
        rule: 'A student can appear in the examination only with 80% attendance. Minimum 20 days paid (casual) leave per year; 5 days academic leave per year; one weekly holiday subject to exigencies of work. Excess leave extends the course by the same number of days.',
        app: 'Attendance meter (ok >= 85%, warn 80-84.9%, below < 80%); leave counter (20 CL + 5 academic per year); weekly-off reminder.',
        source: PGMER + ', cl. 5.5', url: PGMER_URL, status: 'cited' },
      { id: 'nmc-thesis', title: 'Thesis milestones',
        rule: 'Every broad-speciality student does thesis research and writes a thesis. Thesis submitted at least six months before the final examination (MD DVL curriculum guideline). Protocol submission deadline and ethics committee timing are set by the university.',
        app: 'Thesis timeline: protocol, ethics approval, data collection, submission (exam date minus 6 months). Protocol/ethics dates "as per your university".',
        source: PGMER + ', cl. 5.2(iv); NMC Guidelines for Competency Based Training Programme for MD DVL (thesis section)', url: PGMER_URL, status: 'cited' },
      { id: 'nmc-thesis-protocol', title: 'Protocol / ethics committee deadline',
        rule: 'Not found in the PGMER-2023 text read. Usually fixed by the university (commonly within the first 6 months).',
        app: 'User enters the date their university sets.',
        source: 'As per your university', url: '', status: 'verify with curriculum' },
      { id: 'nmc-rm', title: 'Online course in Research Methodology (mandated)',
        rule: 'All PG students complete an online course in Research Methodology, preferably in the first year; certification is mandatory to appear in the final examination.',
        app: 'Required-courses checklist with certificate date.',
        source: PGMER + ', cl. 5.2(xi)', url: PGMER_URL, status: 'cited' },
      { id: 'nmc-ethics', title: 'Course in Ethics incl. GCP / GLP (mandated)',
        rule: 'Course in ethics including Good Clinical Practice and Good Laboratory Practice (whichever relevant), in the first year; no student may appear in the examination without it.',
        app: 'Required-courses checklist.',
        source: PGMER + ', cl. 5.2(xii)', url: PGMER_URL, status: 'cited' },
      { id: 'nmc-bcls', title: 'BCLS + ACLS (mandated)',
        rule: 'Course in Basic Cardiac Life Support and Advanced Cardiac Life Support skills, in the first year; no student may appear in the examination without it.',
        app: 'Required-courses checklist.',
        source: PGMER + ', cl. 5.2(xiii)', url: PGMER_URL, status: 'cited' },
      { id: 'nmc-present', title: 'Poster / podium / paper before final exam',
        rule: 'To be eligible for the final examination a degree student must do at least one of: (a) poster presentation at a national/zonal/state speciality conference; (b) podium presentation at such a conference; (c) one research paper published or accepted as first author in a speciality journal.',
        app: 'Academic log with an "exam eligibility" tick when any one is recorded.',
        source: PGMER + ', cl. 5.2(x)', url: PGMER_URL, status: 'cited' },
      { id: 'nmc-academic', title: 'Academic activity log',
        rule: 'Seminars, journal clubs, case presentations etc. recorded in the log book and checked by faculty. MD DVL guideline: at least 5 clinical case presentations and at least 4 journal-based presentations per year.',
        app: 'Academic activity log with yearly counts.',
        source: 'NMC Guidelines for Competency Based Training Programme for MD DVL (teaching-learning section)', url: 'https://www.nmc.org.in/information-desk/for-colleges/pg-curricula-2/', status: 'verify with curriculum' },
      { id: 'nmc-formative', title: 'Formative assessment record',
        rule: 'The medical college/institution conducts formative assessment; the university conducts summative assessment.',
        app: 'Formative assessment log (date, type, marks/feedback). Format as per your university.',
        source: PGMER + ', cl. 8.1', url: PGMER_URL, status: 'cited' },
      { id: 'nmc-eligibility', title: 'Logbook as exam eligibility',
        rule: 'Exam eligibility needs: 80% attendance, DRP completion, RM/ethics/BCLS-ACLS certificates, one presentation/paper, thesis accepted. Whether a certified logbook is itself a stated eligibility condition was not confirmed in the text read.',
        app: 'Eligibility checklist pulls from all the items above.',
        source: PGMER + ' (several clauses)', url: PGMER_URL, status: 'verify with curriculum' }
    ]
  },
  NDC: {
    name: 'National Dental Commission',
    courses: 'MDS',
    note: NDC_NOTE,
    attendanceMin: 80,
    drpRequired: false,
    items: [
      { id: 'ndc-attend', title: '80% biometric attendance',
        rule: 'Every candidate shall secure 80% attendance during each academic year (Reg 18(a)(i)). NDC circulars (2026) direct that a PG student with biometric attendance below 80% is not allowed to appear in the examination.',
        app: 'Attendance meter per academic year; same bands as NMC.',
        source: MDS17 + ', Reg 18(a)(i); NDC UG-PG Dental Education Board circulars, 2026', url: '', status: 'cited' },
      { id: 'ndc-logbook', title: 'Work diary and log book',
        rule: 'Every candidate shall maintain a work diary and log book as per Annexure-I; verified and certified by the Head of Department.',
        app: 'Logbook with HoD sign-off then lock; case quota per specialty.',
        source: MDS17 + ', Reg 18(a)(iii)', url: '', status: 'cited' },
      { id: 'ndc-quota', title: 'Specialty case quota',
        rule: 'Minimum case numbers per MDS specialty (Annexure / specialty syllabus).',
        app: 'Quota counters per specialty pack.',
        source: MDS17 + ', specialty syllabus — not read', url: '', status: 'verify with curriculum' },
      { id: 'ndc-bcbr', title: 'Basic Course in Biomedical Research (BCBR)',
        rule: 'MDS students admitted from 2026-27 must complete BCBR (register within 3 months of admission; complete before synopsis submission); certificate is a prerequisite for the first-year MDS university examination.',
        app: 'Required-courses checklist with registration and completion dates.',
        source: 'NDC UG-PG Dental Education Board circular, Jul/Aug 2026 (as reported; circular number to verify)', url: '', status: 'cited' },
      { id: 'ndc-diss', title: 'Dissertation submission',
        rule: 'Dissertation (four copies) submitted at least six months before the examination; acceptance is a precondition for the written examination.',
        app: 'Dissertation timeline: submission = exam date minus 6 months.',
        source: MDS17 + ', Reg 18(c)', url: '', status: 'cited' },
      { id: 'ndc-synopsis', title: 'Synopsis / library dissertation timelines',
        rule: 'Synopsis deadline and library dissertation were not found in the text read.',
        app: 'User enters dates as per university.',
        source: MDS17 + ' — as per your university', url: '', status: 'verify with curriculum' },
      { id: 'ndc-drp', title: 'No District Residency for MDS',
        rule: 'DRP is a PGMER-2023 (NMC) requirement. No DRP requirement was found for MDS in the 2017 regulations or the NDC circulars read.',
        app: 'DRP card hidden for NDC packs.',
        source: MDS17, url: '', status: 'verify with curriculum' }
    ]
  }
};

/* MD DVL competencies. Text from the NMC "Guidelines for Competency Based Training Programme for MD
 * Dermatology, Venereology and Leprosy" as reproduced by a secondary site; the official PDF and page numbers
 * were not reached, so every item is 'verify with curriculum'. */
const DVL_SRC = 'NMC Guidelines for Competency Based Training Programme for MD Dermatology, Venereology and Leprosy (page to verify)';
const comp = (pfx, domain, list, level) => list.map((t, i) => {
  const [text, lv] = Array.isArray(t) ? t : [t, level];
  const o = { id: pfx + (i + 1), text, domain, source: DVL_SRC, status: 'verify with curriculum' };
  if (lv) o.level = lv;
  return o;
});
const COMPETENCIES = {
  derma: [].concat(
    comp('dvl-c', 'cognitive', [
      'Structure, functions and development of human skin',
      'Ultrastructure of epidermis, appendages, dermo-epidermal junction, dermis and subcutis',
      'Basic pathologic patterns and reactions of skin',
      'Laboratory stains and procedures in dermatopathology incl. immunofluorescence, immunoperoxidase',
      'Cutaneous bacteriology, mycology, virology, parasitology and host resistance',
      'Papulosquamous and vesiculobullous disorders',
      'Disorders of epidermal appendages',
      'Inflammatory and neoplastic disorders of dermis',
      'Skin in nutritional, metabolic and heritable disorders',
      'Pharmacokinetics; principles of topical and systemic therapy',
      'Drug reactions: diagnosis and management',
      'Cutaneous manifestations of systemic disorders',
      'Genital anatomy; epidemiology, clinical aspects and management of STDs and HIV',
      'Leprosy: clinical features, reactions, treatment and rehabilitation',
      'Common dermatological problems and emergencies in adults and children',
      'Fluid, electrolyte and blood transfusion therapy in dermatological conditions',
      'Common cutaneous malignancies in India: management and prevention',
      'Interpretation of ECG, chest X-ray, biochemistry, haematology, immunology reports',
      'Basics of laser operation and safety precautions',
      'Research methodology and interpretation of medical literature',
      'Self-directed learning; evidence-based dermatology',
      'Approach to an uncommon dermatological disease'
    ]),
    comp('dvl-p', 'psychomotor', [
      ['Basic life support (BLS)', 'independent'],
      ['History, examination, diagnosis and management in dermatology, venereology and leprosy', 'independent'],
      ['Manage dermatological emergencies (angioedema, SJS/TEN, pemphigus, drug reaction, necrotic ENL)', 'independent'],
      ['KOH mount, Gram stain, Giemsa, AFB stain, Wood\'s lamp examination', 'independent'],
      ['Interpret histopathology of common skin diseases', 'independent'],
      ['Incisions, stitches and sutures', 'independent'],
      ['Skin biopsy and nail biopsy', 'independent'],
      ['Chemical peels, manual dermabrasion, punch grafting, wound dressing', 'independent'],
      ['Cryosurgery, nail surgery, acne surgery', 'independent'],
      ['Chemical cauterization, cryotherapy, patch and photopatch test, slit-skin and tissue smears', 'independent'],
      ['Dark-ground illumination, Gram stain, bubo aspiration (venereology)', 'not stated'],
      ['Syndromic management of STDs', 'not stated'],
      ['AFB smear; manage lepra reactions', 'not stated'],
      ['Short posting in Medicine (2-4 weeks) for emergency and resuscitation', 'posting']
    ]),
    comp('dvl-a', 'affective', [
      'Self-awareness and personal development',
      'Dependable, disciplined, stable in emergencies',
      'Motivation and initiative',
      'Honesty and integrity; ethical conduct',
      'Interpersonal skills, compassion and leadership',
      'Patient confidentiality',
      'Social, economic, environmental and emotional determinants of health',
      'Empathy towards patients and families',
      'Communication and counselling of high order',
      'Teamwork and cooperation with colleagues',
      'Ethical principles and respect for patients\' rights (information, second opinion)'
    ])
  )
};

/* ---------- pure helpers ---------- */
const DAY_MS = 86400000;
const isoDay = s => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
  const y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
  const t = Date.UTC(y, m - 1, d);
  if (isNaN(t)) return null;
  const dt = new Date(t); /* reject rollover dates like 2026-02-30 or 2026-13-01 */
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return Math.round(t / DAY_MS);
};

/* % of working days present, 1 decimal. null when there are no working days or input is blank/non-numeric. */
const attendancePct = (daysPresent, workingDays) => {
  const blank = v => v == null || (typeof v === 'string' && v.trim() === '') || typeof v === 'boolean';
  if (blank(daysPresent) || blank(workingDays)) return null;
  const p = Number(daysPresent), w = Number(workingDays);
  if (!(w > 0) || !(p >= 0)) return null;
  return Math.round(Math.min(p, w) / w * 1000) / 10;
};

/* 'ok' >= 85; 'warn' 80 to <85 (incl. exactly 80) or no data; 'below' < 80. Both regulators require 80%. */
const ATTENDANCE_WARN = 85;
const attendanceStatus = (pct, regulator) => {
  const min = (REGULATORS[regulator] || REGULATORS.NMC).attendanceMin;
  if (pct == null || isNaN(pct)) return 'warn';
  if (pct < min) return 'below';
  if (pct < ATTENDANCE_WARN) return 'warn';
  return 'ok';
};

/* DRP: 3 months counted as 90 days (PGMER-2023: "three months"; calendar months give 89-92 days — the DRPC
 * certificate decides). Inclusive ranges, overlaps merged, invalid/reversed ranges ignored. */
const DRP_REQUIRED_DAYS = 90;
const drpProgress = postings => {
  const r = (postings || []).map(p => [isoDay(p && p.from), isoDay(p && p.to)])
    .filter(([a, b]) => a != null && b != null && b >= a).sort((x, y) => x[0] - y[0]);
  let days = 0, cs = null, ce = null;
  for (const [a, b] of r) {
    if (cs == null) { cs = a; ce = b; }
    else if (a <= ce + 1) ce = Math.max(ce, b);
    else { days += ce - cs + 1; cs = a; ce = b; }
  }
  if (cs != null) days += ce - cs + 1;
  return { days, required: DRP_REQUIRED_DAYS, complete: days >= DRP_REQUIRED_DAYS };
};

/* Signed by the supervisor => locked (app rule). */
const isLocked = e => !!(e && (e.locked === true || (e.signedBy && e.signedAt)));

/* Week = weekStart .. weekStart+6 (inclusive), by entry.date (YYYY-MM-DD). */
const logbookWeekStatus = (entries, weekStartISO) => {
  const s = isoDay(weekStartISO);
  if (s == null) return 'empty';
  const wk = (entries || []).filter(e => { const d = isoDay(e && e.date); return d != null && d >= s && d < s + 7; });
  if (!wk.length) return 'empty';
  return wk.every(isLocked) ? 'signed (locked)' : 'pending sign-off';
};

if (typeof module !== 'undefined') module.exports = { REGULATORS, COMPETENCIES, attendancePct, attendanceStatus, drpProgress, logbookWeekStatus, isLocked, DRP_REQUIRED_DAYS, ATTENDANCE_WARN };
