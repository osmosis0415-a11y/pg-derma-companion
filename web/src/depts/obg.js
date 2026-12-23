/* ===== Obstetrics & Gynaecology pack (MS) — W4, behind Beta =====
   Data only. Clinical data: depts/obg-data.js (OBG_DATA, incl. Robson / perineal tear / PPH severity /
   caesarean urgency / PALM-COEIN / delivery mode pick-lists); calculators: depts/obg-calc.js (OBG_CALC, kept out
   of the Derma SCORES list); NMC competencies/procedures: depts/obg-nmc.js (OBG_NMC). Under PGMER-2023 every
   delivery and operation is logged with the resident's role. Session A (23 Dec) is content for review only. */
registerDept({
  id: 'obg',
  name: 'Obstetrics & Gynaecology',
  short: 'OBG',
  kind: 'clinical',
  regulator: 'NMC',
  degree: 'MS',
  diagnoses: OBG_DATA.diagnoses,
  dxCategories: OBG_DATA.dxCategories,
  investigations: OBG_DATA.investigations,
  formulary: OBG_DATA.formulary,
  classifications: OBG_DATA.classifications,
  scores: [], /* shared SCORES engine ids (Derma visit scores) — none for OBG */
  calculators: OBG_CALC,
  procedures: OBG_NMC.procedures,
  procedureMeta: OBG_NMC.procedureMeta,
  postings: OBG_NMC.postings,
  deptRules: OBG_NMC.rules,
  competencies: OBG_NMC.competencies,
  thesisScales: OBG_DATA.thesisScales,
  templates: OBG_DATA.templates,
  /* Screens arrive in Session B (26 Dec): ANC visit schedule, labour care guide / partograph, labour room log,
     PPH tracker, calculators, formulary. Until then the shared NMC hub and logbook use this pack's procedures
     (with the expected P/A/O role) when OBG is the active department. */
  workflows: []
});

if (typeof module !== 'undefined') module.exports = { OBG: getDept('obg') };
