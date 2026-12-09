/* ===== General Medicine pack (MD) — W2, behind Beta =====
   Data only. Clinical data: depts/medicine-data.js (MED_DATA); calculators: depts/medicine-calc.js (MED_CALC,
   kept out of the Derma SCORES list on purpose); NMC competencies/procedures: depts/medicine-nmc.js (MED_NMC).
   Workflows (ward round SOAP, ICU flowsheet, drug chart, discharge summary) arrive in Session B. */
registerDept({
  id: 'medicine',
  name: 'General Medicine',
  short: 'Medicine',
  kind: 'clinical',
  regulator: 'NMC',
  degree: 'MD',
  diagnoses: MED_DATA.diagnoses,
  dxCategories: MED_DATA.dxCategories,
  investigations: MED_DATA.investigations,
  formulary: MED_DATA.formulary,
  scores: [], /* shared SCORES engine ids (Derma visit scores) — none for Medicine */
  calculators: MED_CALC,
  procedures: MED_NMC.procedures,
  procedureMeta: MED_NMC.procedureMeta,
  postings: MED_NMC.postings,
  deptRules: MED_NMC.rules,
  competencies: MED_NMC.competencies,
  thesisScales: MED_DATA.thesisScales,
  templates: MED_DATA.templates,
  workflows: [] /* Session B (Sat 12 Dec) */
});

if (typeof module !== 'undefined') module.exports = { MEDICINE: getDept('medicine') };
