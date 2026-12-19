const { SURG_NMC } = require('../src/depts/surgery-nmc.js');
let fails = 0;
const eq = (n, e, g) => { const ok = JSON.stringify(e) === JSON.stringify(g); console.log((ok ? 'PASS ' : 'FAIL ') + n, ok ? '' : ('expected ' + JSON.stringify(e) + ' got ' + JSON.stringify(g))); if (!ok) { fails++; process.exitCode = 1; } };

const ST = ['cited', 'verify with curriculum'];
const ROLE = ['P', 'A', 'O'];
const NMCL = ['PI', 'OA', 'PD', null];

eq('source and url present', true, !!(SURG_NMC.source && /^https:\/\//.test(SURG_NMC.url) && /^https:\/\//.test(SURG_NMC.readFrom)));
eq('top-level keys', ['competencies', 'postings', 'procedureMeta', 'procedures', 'readFrom', 'rules', 'source', 'url'], Object.keys(SURG_NMC).sort());

/* competencies */
const C = SURG_NMC.competencies;
eq('competencies non-empty', true, C.length > 0);
eq('every competency has id, text, domain, source, allowed status', true,
  C.every(c => c.id && typeof c.text === 'string' && c.text.trim() && c.domain && c.source && ST.includes(c.status)));
eq('competency domains', ['affective', 'cognitive', 'psychomotor'], [...new Set(C.map(c => c.domain))].sort());
eq('ids use surg- prefix per domain', [], C.filter(c => !new RegExp('^surg-' + c.domain[0] + '\\d+$').test(c.id)).map(c => c.id));
eq('unique competency ids', C.length, new Set(C.map(c => c.id)).size);
eq('no duplicate competency text', C.length, new Set(C.map(c => c.text.toLowerCase())).size);
eq('psychomotor all have level and group', true, C.filter(c => c.domain === 'psychomotor').every(c => c.level && c.group));
eq('cognitive count 7', 7, C.filter(c => c.domain === 'cognitive').length);
eq('affective count 5', 5, C.filter(c => c.domain === 'affective').length);
eq('psychomotor count 11', 11, C.filter(c => c.domain === 'psychomotor').length);

/* procedures */
const P = SURG_NMC.procedures, M = SURG_NMC.procedureMeta;
eq('procedures non-empty', true, P.length > 0);
eq('procedure shape [name, group, target]', true, P.every(p => Array.isArray(p) && p.length === 3 &&
  typeof p[0] === 'string' && p[0].trim() && typeof p[1] === 'string' && p[1].trim() &&
  (p[2] === null || (Number.isInteger(p[2]) && p[2] > 0))));
eq('no duplicate procedure names', P.length, new Set(P.map(p => p[0].toLowerCase())).size);
eq('every procedure has meta', [], P.filter(p => !M[p[0]]).map(p => p[0]));
eq('no orphan meta', [], Object.keys(M).filter(k => !P.some(p => p[0] === k)));
eq('every role in P/A/O', [], P.filter(p => !ROLE.includes(M[p[0]].role)).map(p => p[0]));
eq('nmcLevel PI/OA/PD/null', [], P.filter(p => !NMCL.includes(M[p[0]].nmcLevel)).map(p => p[0]));
eq('meta status allowed + source', true, Object.values(M).every(m => ST.includes(m.status) && m.source));
eq('meta has desirable + inGuideline booleans', true, Object.values(M).every(m => typeof m.desirable === 'boolean' && typeof m.inGuideline === 'boolean'));
eq('null target => verify with curriculum', [], P.filter(p => p[2] === null && M[p[0]].status !== 'verify with curriculum').map(p => p[0]));
eq('guideline items carry an NMC level', [], P.filter(p => M[p[0]].inGuideline && !M[p[0]].nmcLevel).map(p => p[0]));
eq('app additions carry no NMC level', [], P.filter(p => !M[p[0]].inGuideline && M[p[0]].nmcLevel).map(p => p[0]));
eq('app additions sit in an "(app addition)" group', [], P.filter(p => !M[p[0]].inGuideline !== /\(app addition\)$/.test(p[1])).map(p => p[0]));
eq('PI => P, OA => A', [], P.filter(p => (M[p[0]].nmcLevel === 'PI' && M[p[0]].role !== 'P') || (M[p[0]].nmcLevel === 'OA' && M[p[0]].role !== 'A')).map(p => p[0]));
eq('guideline lists: 41 PI rows (38 items, 3 split, 1 merged), 12 OA rows', [41, 12],
  [P.filter(p => M[p[0]].nmcLevel === 'PI').length, P.filter(p => M[p[0]].nmcLevel === 'OA').length]);
const need = ['Surgery for hernia (hernia repair)', 'Appendicectomy', 'Laparoscopic cholecystectomy', 'Open cholecystectomy',
  'Incision and drainage of superficial abscess', 'Excision of skin and subcutaneous swellings', 'Circumcision', 'Surgery for hydrocele',
  'Haemorrhoidectomy (surgery for piles)', 'Surgery for fistula-in-ano', 'Lateral internal sphincterotomy (fissure-in-ano)',
  'Hemithyroidectomy', 'Total thyroidectomy', 'Modified radical mastectomy', 'Emergency laparotomy', 'Small bowel resection and anastomosis',
  'Colostomy', 'Ileostomy / stoma formation', 'Amputation', 'Varicose vein surgery', 'Wound debridement', 'Split-thickness skin graft',
  'Pneumothorax / pleural collection management (intercostal drain)', 'Tracheostomy', 'Upper GI endoscopy'];
eq('required procedures present', [], need.filter(n => !P.some(p => p[0] === n)));

/* postings and rules */
const PO = SURG_NMC.postings, R = SURG_NMC.rules;
eq('postings shape', true, PO.length > 0 && PO.every(p => p.id && p.name && 'durationWeeks' in p && p.source && ST.includes(p.status)));
eq('unique posting ids', PO.length, new Set(PO.map(p => p.id)).size);
eq('DRP posting present, 13 weeks', 13, (PO.find(p => /District Residency/.test(p.name)) || {}).durationWeeks);
eq('rules shape', true, R.length > 0 && R.every(r => r.id && r.rule && r.source && ST.includes(r.status) && 'core' in r));
eq('unique rule ids', R.length, new Set(R.map(r => r.id)).size);

/* rules reference real core items */
try {
  const { REGULATORS } = require('../src/depts/compliance.js');
  const coreIds = new Set(REGULATORS.NMC.items.map(i => i.id));
  eq('rule.core points at an NMC core item', [], R.filter(r => r.core && !coreIds.has(r.core)).map(r => r.id));
  eq('core links cover elog, role, academic, formative, rm, present, thesis', [],
    ['nmc-elog', 'nmc-role', 'nmc-academic', 'nmc-formative', 'nmc-rm', 'nmc-present', 'nmc-thesis'].filter(id => !R.some(r => r.core === id)));
} catch (e) { eq('compliance.js loads', true, false); }

/* ids do not collide with Medicine */
try {
  const { MED_NMC } = require('../src/depts/medicine-nmc.js');
  const med = new Set([].concat(MED_NMC.competencies.map(c => c.id), MED_NMC.postings.map(p => p.id), MED_NMC.rules.map(r => r.id)));
  const ours = [].concat(C.map(c => c.id), PO.map(p => p.id), R.map(r => r.id));
  eq('no id shared with Medicine', [], ours.filter(id => med.has(id)));
} catch (e) { eq('medicine-nmc.js loads', true, false); }

eq('no "Verified" anywhere', false, /Verified/i.test(JSON.stringify(SURG_NMC)));

console.log(fails ? fails + ' FAILED' : 'ALL PASS');
