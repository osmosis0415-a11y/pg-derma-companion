const { MED_NMC } = require('../src/depts/medicine-nmc.js');
let fails = 0;
const eq = (n, e, g) => { const ok = JSON.stringify(e) === JSON.stringify(g); console.log((ok ? 'PASS ' : 'FAIL ') + n, ok ? '' : ('expected ' + JSON.stringify(e) + ' got ' + JSON.stringify(g))); if (!ok) { fails++; process.exitCode = 1; } };

const ST = ['cited', 'verify with curriculum'];
const ROLE = ['P', 'A', 'O'];
const NMCL = ['PI', 'PS', null];

eq('source and url present', true, !!(MED_NMC.source && /^https:\/\//.test(MED_NMC.url)));

/* competencies */
const C = MED_NMC.competencies;
eq('competencies non-empty', true, C.length > 0);
eq('every competency has id, text, domain, source, allowed status', true,
  C.every(c => c.id && typeof c.text === 'string' && c.text.trim() && c.domain && c.source && ST.includes(c.status)));
eq('competency domains', ['affective', 'cognitive', 'psychomotor'], [...new Set(C.map(c => c.domain))].sort());
eq('unique competency ids', C.length, new Set(C.map(c => c.id)).size);
eq('no duplicate competency text', C.length, new Set(C.map(c => c.text.toLowerCase())).size);
eq('psychomotor all have level', true, C.filter(c => c.domain === 'psychomotor').every(c => c.level));
eq('cognitive count 15', 15, C.filter(c => c.domain === 'cognitive').length);
eq('affective count 4', 4, C.filter(c => c.domain === 'affective').length);

/* procedures */
const P = MED_NMC.procedures, M = MED_NMC.procedureMeta;
eq('procedures non-empty', true, P.length > 0);
eq('procedure shape [name, group, target]', true, P.every(p => Array.isArray(p) && p.length === 3 &&
  typeof p[0] === 'string' && p[0].trim() && typeof p[1] === 'string' && p[1].trim() &&
  (p[2] === null || (Number.isInteger(p[2]) && p[2] > 0))));
eq('no duplicate procedure names', P.length, new Set(P.map(p => p[0].toLowerCase())).size);
eq('every procedure has meta', [], P.filter(p => !M[p[0]]).map(p => p[0]));
eq('no orphan meta', [], Object.keys(M).filter(k => !P.some(p => p[0] === k)));
eq('every role in P/A/O', [], P.filter(p => !ROLE.includes(M[p[0]].role)).map(p => p[0]));
eq('nmcLevel PI/PS/null', [], P.filter(p => !NMCL.includes(M[p[0]].nmcLevel)).map(p => p[0]));
eq('meta status allowed + source', true, Object.values(M).every(m => ST.includes(m.status) && m.source));
eq('null target => verify with curriculum', [], P.filter(p => p[2] === null && M[p[0]].status !== 'verify with curriculum').map(p => p[0]));
eq('guideline items carry an NMC level', [], P.filter(p => M[p[0]].inGuideline && !M[p[0]].nmcLevel).map(p => p[0]));
eq('app additions carry no NMC level', [], P.filter(p => !M[p[0]].inGuideline && M[p[0]].nmcLevel).map(p => p[0]));
const need = ['Lumbar puncture', 'Central venous cannulation and CVP monitoring', 'Pleural tap', 'Intercostal drain insertion',
  'Abdominal paracentesis (diagnostic)', 'Bone marrow aspiration and biopsy', 'Arterial puncture for ABG', 'Endotracheal intubation',
  'Cardiopulmonary resuscitation', "Nasogastric (Ryle's) tube insertion", 'Urinary catheterisation', 'ECG recording and interpretation',
  'Defibrillation', 'Synchronised cardioversion', 'Temporary pacing', 'Joint fluid aspiration', 'Liver biopsy'];
eq('required procedures present', [], need.filter(n => !P.some(p => p[0] === n)));

/* postings and rules */
const PO = MED_NMC.postings, R = MED_NMC.rules;
eq('postings shape', true, PO.length > 0 && PO.every(p => p.id && p.name && 'durationWeeks' in p && p.source && ST.includes(p.status)));
eq('unique posting ids', PO.length, new Set(PO.map(p => p.id)).size);
eq('rules shape', true, R.every(r => r.id && r.rule && r.source && ST.includes(r.status) && 'core' in r));
eq('unique rule ids', R.length, new Set(R.map(r => r.id)).size);

/* rules reference real core items */
try {
  const { REGULATORS } = require('../src/depts/compliance.js');
  const coreIds = new Set(REGULATORS.NMC.items.map(i => i.id));
  eq('rule.core points at an NMC core item', [], R.filter(r => r.core && !coreIds.has(r.core)).map(r => r.id));
} catch (e) { eq('compliance.js loads', true, false); }

eq('no "Verified" anywhere', false, /Verified/.test(JSON.stringify(MED_NMC)));

console.log(fails ? fails + ' FAILED' : 'ALL PASS');
