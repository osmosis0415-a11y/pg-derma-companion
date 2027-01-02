const { PAEDS_NMC } = require('../src/depts/paeds-nmc.js');
let fails = 0;
const eq = (n, e, g) => { const ok = JSON.stringify(e) === JSON.stringify(g); console.log((ok ? 'PASS ' : 'FAIL ') + n, ok ? '' : ('expected ' + JSON.stringify(e) + ' got ' + JSON.stringify(g))); if (!ok) { fails++; process.exitCode = 1; } };

const ST = ['cited', 'verify with curriculum'];
const ROLE = ['P', 'A', 'O'];
const NMCL = ['I', 'II', 'III', 'IV', 'VI', 'VII', 'VIII', 'SYL', null];
const GROUPS = ['Neonatal resuscitation', 'Neonatal procedures', 'Vascular access', 'Investigative procedures',
  'Therapeutic procedures', 'Resuscitation & critical care', 'Assessment & prevention'];

eq('source and url present', true, !!(PAEDS_NMC.source && /^https:\/\//.test(PAEDS_NMC.url) && /^https:\/\//.test(PAEDS_NMC.readFrom)));
eq('top-level keys', ['competencies', 'groups', 'postings', 'procedureMeta', 'procedures', 'readFrom', 'rules', 'source', 'url'], Object.keys(PAEDS_NMC).sort());

/* competencies */
const C = PAEDS_NMC.competencies;
eq('competencies non-empty', true, C.length > 0);
eq('every competency has id, text, domain, source, allowed status', true,
  C.every(c => c.id && typeof c.text === 'string' && c.text.trim() && c.domain && c.source && ST.includes(c.status)));
eq('competency domains', ['affective', 'cognitive', 'psychomotor'], [...new Set(C.map(c => c.domain))].sort());
eq('ids use paeds- prefix per domain', [], C.filter(c => !new RegExp('^paeds-' + c.domain[0] + '\\d+$').test(c.id)).map(c => c.id));
eq('unique competency ids', C.length, new Set(C.map(c => c.id)).size);
eq('no duplicate competency text', C.length, new Set(C.map(c => c.text.toLowerCase())).size);
eq('psychomotor all have level and group', true, C.filter(c => c.domain === 'psychomotor').every(c => c.level && c.group));
eq('cognitive count 24', 24, C.filter(c => c.domain === 'cognitive').length);
eq('affective count 3', 3, C.filter(c => c.domain === 'affective').length);
eq('psychomotor count 12', 12, C.filter(c => c.domain === 'psychomotor').length);
eq('life support is the first psychomotor item', true, /life support/i.test(C.find(c => c.domain === 'psychomotor').text));
eq('all nine skill headings (I-IX) covered', ['I', 'II', 'III', 'IV', 'IX', 'V', 'VI', 'VII', 'VIII'],
  [...new Set(C.filter(c => c.domain === 'psychomotor').map(c => c.group.match(/^([IVX]+)[.]/)[1]))].sort());

/* procedures */
const P = PAEDS_NMC.procedures, M = PAEDS_NMC.procedureMeta;
eq('procedures non-empty', true, P.length > 0);
eq('procedure shape [name, group, target]', true, P.every(p => Array.isArray(p) && p.length === 3 &&
  typeof p[0] === 'string' && p[0].trim() && typeof p[1] === 'string' && p[1].trim() &&
  (p[2] === null || (Number.isInteger(p[2]) && p[2] > 0))));
eq('groups from the fixed short list', [], P.filter(p => !GROUPS.includes(p[1])).map(p => p[0]));
eq('every group used', [], GROUPS.filter(g => !P.some(p => p[1] === g)));
eq('exported groups match the fixed list', GROUPS, PAEDS_NMC.groups);
eq('no duplicate procedure names', P.length, new Set(P.map(p => p[0].toLowerCase())).size);
eq('every procedure has meta', [], P.filter(p => !M[p[0]]).map(p => p[0]));
eq('no orphan meta', [], Object.keys(M).filter(k => !P.some(p => p[0] === k)));
eq('every role in P/A/O', [], P.filter(p => !ROLE.includes(M[p[0]].role)).map(p => p[0]));
eq('nmcLevel is a skills heading, SYL or null', [], P.filter(p => !NMCL.includes(M[p[0]].nmcLevel)).map(p => p[0]));
eq('meta status allowed + source', true, Object.values(M).every(m => ST.includes(m.status) && m.source));
eq('meta has desirable + inGuideline booleans', true, Object.values(M).every(m => typeof m.desirable === 'boolean' && typeof m.inGuideline === 'boolean'));
eq('all meta verify with curriculum', [], P.filter(p => M[p[0]].status !== 'verify with curriculum').map(p => p[0]));
eq('guideline items carry an NMC level', [], P.filter(p => M[p[0]].inGuideline && !M[p[0]].nmcLevel).map(p => p[0]));
eq('app additions carry no NMC level', [], P.filter(p => !M[p[0]].inGuideline && M[p[0]].nmcLevel).map(p => p[0]));
eq('guideline items carry a note with the section or quote', [], P.filter(p => M[p[0]].inGuideline && !M[p[0]].note).map(p => p[0]));
eq('row counts: 45 guideline, 11 app', [45, 11],
  [P.filter(p => M[p[0]].inGuideline).length, P.filter(p => !M[p[0]].inGuideline).length]);
eq('role counts: 45 P, 10 A, 1 O', [45, 10, 1], ROLE.map(r => P.filter(p => M[p[0]].role === r).length));
eq('no targets (guideline gives no numbers)', [], P.filter(p => p[2] !== null).map(p => p[0]));

/* neonatal resuscitation is prominent */
const NR = 'Neonatal resuscitation at birth (NRP / IAP NRP FGM algorithm)';
eq('neonatal resuscitation is the first procedure', NR, P[0][0]);
eq('neonatal resuscitation: guideline IV, role P', ['IV', 'P', true], [M[NR].nmcLevel, M[NR].role, M[NR].inGuideline]);
eq('neonatal resuscitation group has 5 rows', 5, P.filter(p => p[1] === 'Neonatal resuscitation').length);

const need = [NR, 'Bag and mask ventilation (newborn)', 'Endotracheal intubation (newborn)',
  'Umbilical venous catheterisation (UVC)', 'Umbilical arterial catheterisation (UAC)', 'Exchange transfusion (double volume)',
  'Partial exchange transfusion', 'Surfactant administration (INSURE / LISA)', 'CPAP setup and management', 'Lumbar puncture',
  'Bone marrow aspiration and biopsy', 'Intraosseous access and fluid administration', 'Peripheral IV cannulation (neonate / child)',
  'Arterial blood sampling incl. neonates (ABG)', 'Pleural tap (aspiration)', 'Ascitic (peritoneal) tap', 'Intercostal drain (ICD) insertion',
  'Central venous line insertion and CVP monitoring', 'Gastric lavage (poisoning)', 'Nasogastric / orogastric tube insertion and feeding',
  'Phototherapy: start, monitor, stop', 'Kangaroo mother care counselling', 'Newborn examination incl. gestational age assessment',
  'Anthropometry and growth chart plotting', 'Developmental assessment (incl. autism recognition)', 'Immunisation: administer and counsel',
  'Paediatric basic life support (BLS / CPR)', 'Paediatric advanced life support (PALS)', 'Mechanical ventilation: initiate and manage',
  'ROP screening (assist ophthalmologist)', 'Echocardiography (observe)'];
eq('required procedures present', [], need.filter(n => !P.some(p => p[0] === n)));
eq('echo expected role O, ROP A', ['O', 'A'], [(M['Echocardiography (observe)'] || {}).role, (M['ROP screening (assist ophthalmologist)'] || {}).role]);
eq('items not in the text read are app additions', [], ['Bag and mask ventilation (newborn)', 'Endotracheal intubation (newborn)',
  'Surfactant administration (INSURE / LISA)', 'Partial exchange transfusion', 'Kangaroo mother care counselling',
  'ROP screening (assist ophthalmologist)', 'Echocardiography (observe)', 'Gastric lavage (poisoning)', 'Bone marrow aspiration and biopsy']
  .filter(n => M[n].inGuideline));

/* postings and rules */
const PO = PAEDS_NMC.postings, R = PAEDS_NMC.rules;
eq('postings shape', true, PO.length > 0 && PO.every(p => p.id && p.name && 'durationWeeks' in p && p.source && ST.includes(p.status)));
eq('posting durations null or positive', true, PO.every(p => p.durationWeeks === null || (Number.isInteger(p.durationWeeks) && p.durationWeeks > 0)));
eq('unique posting ids', PO.length, new Set(PO.map(p => p.id)).size);
eq('DRP posting present, 13 weeks', 13, (PO.find(p => /District Residency/.test(p.name)) || {}).durationWeeks);
eq('only DRP has a duration (guideline gives none)', ['paeds-post-drp'], PO.filter(p => p.durationWeeks !== null).map(p => p.id));
eq('mandatory neonatology and ICU / emergency postings present', 2, PO.filter(p => /Mandatory/.test(p.note || '')).length);
eq('rules shape', true, R.length > 0 && R.every(r => r.id && r.rule && r.source && ST.includes(r.status) && 'core' in r));
eq('unique rule ids', R.length, new Set(R.map(r => r.id)).size);
eq('ids use paeds- prefix', [], [].concat(PO.map(p => p.id), R.map(r => r.id)).filter(id => !/^paeds-/.test(id)));
eq('neonatal resuscitation rule links to BCLS core item', 'nmc-bcls', (R.find(r => r.id === 'paeds-nrp') || {}).core);

/* rules reference real core items */
try {
  const { REGULATORS } = require('../src/depts/compliance.js');
  const coreIds = new Set(REGULATORS.NMC.items.map(i => i.id));
  eq('rule.core points at an NMC core item', [], R.filter(r => r.core && !coreIds.has(r.core)).map(r => r.id));
  eq('core links cover elog, role, cbme, drp, academic, formative, rm, ethics, bcls, present, thesis, protocol', [],
    ['nmc-elog', 'nmc-role', 'nmc-cbme', 'nmc-drp', 'nmc-academic', 'nmc-formative', 'nmc-rm', 'nmc-ethics', 'nmc-bcls',
      'nmc-present', 'nmc-thesis', 'nmc-thesis-protocol'].filter(id => !R.some(r => r.core === id)));
} catch (e) { eq('compliance.js loads', true, false); }

/* ids do not collide with Medicine / Surgery / OBG */
try {
  const { MED_NMC } = require('../src/depts/medicine-nmc.js');
  const { SURG_NMC } = require('../src/depts/surgery-nmc.js');
  const { OBG_NMC } = require('../src/depts/obg-nmc.js');
  const other = new Set([].concat(...[MED_NMC, SURG_NMC, OBG_NMC].map(x => [].concat(x.competencies.map(c => c.id), x.postings.map(p => p.id), x.rules.map(r => r.id)))));
  const ours = [].concat(C.map(c => c.id), PO.map(p => p.id), R.map(r => r.id));
  eq('no id shared with Medicine / Surgery / OBG', [], ours.filter(id => other.has(id)));
} catch (e) { eq('medicine / surgery / obg nmc files load', true, false); }

eq('no "Verified" anywhere', false, /Verified/i.test(JSON.stringify(PAEDS_NMC)));

console.log(fails ? fails + ' FAILED' : 'ALL PASS');
