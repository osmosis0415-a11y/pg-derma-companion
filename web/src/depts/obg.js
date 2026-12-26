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
  /* Session B screens (web/src/obg.js, route #/obg): descriptors only, no clinical values. Clinical content of the
     screens: depts/obg-flow.js (OBG_FLOW: ANC schedules, Labour Care Guide alerts, PPH steps, delivery record). */
  workflows: [
    { id: 'anc', name: 'Pregnancy & ANC visits', route: '#/obg?s=anc' },
    { id: 'lcg', name: 'Labour Care Guide', route: '#/obg?s=lcg' },
    { id: 'del', name: 'Deliveries (labour room log)', route: '#/obg?s=del' },
    { id: 'pph', name: 'PPH tracker', route: '#/obg?s=pph' },
    { id: 'calc', name: 'Calculators', route: '#/obg?s=calc' },
    { id: 'form', name: 'Formulary', route: '#/obg?s=form' }
  ]
});

if (typeof module !== 'undefined') module.exports = { OBG: getDept('obg') };
