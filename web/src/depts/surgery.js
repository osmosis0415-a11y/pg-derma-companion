/* ===== General Surgery pack (MS) — W3, behind Beta =====
   Data only. Clinical data: depts/surgery-data.js (SURG_DATA, incl. ASA / wound class / Clavien-Dindo / NCEPOD
   classifications for the OT log); calculators: depts/surgery-calc.js (SURG_CALC, kept out of the Derma SCORES list);
   NMC competencies/procedures: depts/surgery-nmc.js (SURG_NMC). Under PGMER-2023 every operation is logged for MS,
   with the resident's role. Workflows (OT log, WHO surgical safety checklist, operation note, calculators, formulary):
   web/src/surg.js + surg-core.js (Session B); the checklist itself is data in depts/surgery-who.js (SURG_WHO). */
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
  /* Session B screens (web/src/surg.js, route #/surg): descriptors only, no clinical values */
  workflows: [
    { id: 'ot', name: 'OT log', route: '#/surg?s=ot' },
    { id: 'who', name: 'WHO surgical safety checklist', route: '#/surg?s=who' },
    { id: 'note', name: 'Operation note', route: '#/surg?s=note' },
    { id: 'calc', name: 'Calculators', route: '#/surg?s=calc' },
    { id: 'form', name: 'Formulary', route: '#/surg?s=form' }
  ]
});

if (typeof module !== 'undefined') module.exports = { SURGERY: getDept('surgery') };
