/* ===== Dermatology pack (MD DVL) =====
   References the existing constants in data.js / scores.js — it does not copy or change them,
   so every current screen keeps working exactly as before. */
registerDept({
  id: 'derma',
  name: 'Dermatology, Venereology & Leprosy',
  short: 'Derma',
  kind: 'clinical',
  regulator: 'NMC',
  degree: 'MD',
  diagnoses: Object.keys(DX).flatMap(cat => DX[cat].map(name => ({ name, cat, icd10: (typeof DERMA_ICD10 !== 'undefined' && DERMA_ICD10[name]) || undefined }))),
  dxCategories: DX_CAT,
  investigations: INV_TYPES.map(name => ({ name, days: INV_DAYS[name] })),
  formulary: FORMULARY_SEED,
  compounds: COMPOUNDS,
  scores: Object.keys(SCORES),
  procedures: PROCEDURES,
  roles: ROLES,
  photoCats: PHOTO_CATS,
  reminderTypes: REMINDER_TYPES,
  competencies: [], /* TODO: NMC MD DVL competencies — supplied by the compliance agent */
  thesisScales: [], /* TODO: thesis outcome scales — supplied by the compliance agent */
  thesisPresets: THESIS_PRESETS,
  templates: WA_TEMPLATES,
  workflows: CHECKLISTS
});

if (typeof module !== 'undefined') module.exports = { DERMA: getDept('derma') };
