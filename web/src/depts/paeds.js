/* ===== Paediatrics pack (MD) — W5, behind Beta =====
   Data only. Clinical data: depts/paeds-data.js (PAEDS_DATA: diagnoses with ICD-10, investigations, weight-based
   formulary with a neonatal note per drug where dosing differs, thesis scales with licence flags, patient messages,
   pneumonia / SAM / Sarnat / Bell's NEC / dehydration / ROP / IVH pick-lists); calculators: depts/paeds-calc.js
   (PAEDS_CALC, kept out of the Derma SCORES list); NMC competencies / procedures / postings: depts/paeds-nmc.js
   (PAEDS_NMC). Session A (30 Dec) is content for review only: no new screens. Session B (2 Jan) adds the screens
   (NICU/PICU flowsheet, growth chart, IAP immunisation schedule, milestones, calculators, formulary) and their
   workflow descriptors. */
registerDept({
  id: 'paeds',
  name: 'Paediatrics',
  short: 'Paeds',
  kind: 'clinical',
  regulator: 'NMC',
  degree: 'MD',
  diagnoses: PAEDS_DATA.diagnoses,
  dxCategories: PAEDS_DATA.dxCategories,
  investigations: PAEDS_DATA.investigations,
  formulary: PAEDS_DATA.formulary,
  classifications: PAEDS_DATA.classifications,
  scores: [], /* shared SCORES engine ids (Derma visit scores) — none for Paediatrics */
  calculators: PAEDS_CALC,
  procedures: PAEDS_NMC.procedures,
  procedureMeta: PAEDS_NMC.procedureMeta,
  postings: PAEDS_NMC.postings,
  deptRules: PAEDS_NMC.rules,
  competencies: PAEDS_NMC.competencies,
  thesisScales: PAEDS_DATA.thesisScales,
  templates: PAEDS_DATA.templates,
  workflows: [
    { id: 'kid', name: 'Child profile', route: '#/paeds?s=kid' },
    { id: 'flow', name: 'NICU / PICU flowsheet', route: '#/paeds?s=flow' },
    { id: 'growth', name: 'Growth charts (WHO)', route: '#/paeds?s=growth' },
    { id: 'imm', name: 'Immunisation schedule', route: '#/paeds?s=imm' },
    { id: 'mile', name: 'Developmental milestones', route: '#/paeds?s=mile' },
    { id: 'resus', name: 'Neonatal resuscitation record', route: '#/paeds?s=resus' },
    { id: 'calc', name: 'Calculators', route: '#/paeds?s=calc' },
    { id: 'form', name: 'Formulary', route: '#/paeds?s=form' }
  ]
});

if (typeof module !== 'undefined') module.exports = { PAEDS: getDept('paeds') };
