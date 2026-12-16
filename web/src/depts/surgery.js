/* ===== General Surgery pack (MS) — W3, behind Beta =====
   Data only. Clinical data: depts/surgery-data.js (SURG_DATA, incl. ASA / wound class / Clavien-Dindo / NCEPOD
   classifications for the OT log); calculators: depts/surgery-calc.js (SURG_CALC, kept out of the Derma SCORES list);
   NMC competencies/procedures: depts/surgery-nmc.js (SURG_NMC). Under PGMER-2023 every operation is logged for MS,
   with the resident's role. Session B (19 Dec) adds the screens: OT log, WHO surgical safety checklist, op notes. */
registerDept({
  id: 'surgery',
  name: 'General Surgery',
  short: 'Surgery',
  kind: 'clinical',
  regulator: 'NMC',
  degree: 'MS',
  diagnoses: SURG_DATA.diagnoses,
  dxCategories: SURG_DATA.dxCategories,
  investigations: SURG_DATA.investigations,
  formulary: SURG_DATA.formulary,
  classifications: SURG_DATA.classifications,
  scores: [], /* shared SCORES engine ids (Derma visit scores) — none for Surgery */
  calculators: SURG_CALC,
  procedures: SURG_NMC.procedures,
  procedureMeta: SURG_NMC.procedureMeta,
  postings: SURG_NMC.postings,
  deptRules: SURG_NMC.rules,
  competencies: SURG_NMC.competencies,
  thesisScales: SURG_DATA.thesisScales,
  templates: SURG_DATA.templates,
  /* Screens arrive in Session B (19 Dec): OT log, WHO checklist, op notes. Until then the shared NMC hub and
     logbook use this pack's procedures (with the expected P/A/O role) when Surgery is the active department. */
  workflows: []
});

if (typeof module !== 'undefined') module.exports = { SURGERY: getDept('surgery') };
