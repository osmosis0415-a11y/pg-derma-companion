const { OBG_NMC, OBG_NMC_GROUPS } = require('../src/depts/obg-nmc.js');
let fails = 0;
const eq = (n, e, g) => { const ok = JSON.stringify(e) === JSON.stringify(g); console.log((ok ? 'PASS ' : 'FAIL ') + n, ok ? '' : ('expected ' + JSON.stringify(e) + ' got ' + JSON.stringify(g))); if (!ok) { fails++; process.exitCode = 1; } };

const ST = ['cited', 'verify with curriculum'];
const ROLE = ['P', 'A', 'O'];
const NMCL = ['DO', 'OA', 'DX', null];

eq('source and url present', true, !!(OBG_NMC.source && /^https:\/\//.test(OBG_NMC.url) && /^https:\/\//.test(OBG_NMC.readFrom)));
eq('top-level keys', ['competencies', 'postings', 'procedureMeta', 'procedures', 'readFrom', 'rules', 'source', 'url'], Object.keys(OBG_NMC).sort());

/* competencies */
const C = OBG_NMC.competencies;
eq('competencies non-empty', true, C.length > 0);
eq('every competency has id, text, domain, source, allowed status', true,
  C.every(c => c.id && typeof c.text === 'string' && c.text.trim() && c.domain && c.source && ST.includes(c.status)));
eq('competency domains', ['affective', 'cognitive', 'psychomotor'], [...new Set(C.map(c => c.domain))].sort());
eq('ids use obg- prefix per domain', [], C.filter(c => !new RegExp('^obg-' + c.domain[0] + '\\d+$').test(c.id)).map(c => c.id));
eq('unique competency ids', C.length, new Set(C.map(c => c.id)).size);
eq('no duplicate competency text', C.length, new Set(C.map(c => c.text.toLowerCase())).size);
eq('psychomotor all have level and group', true, C.filter(c => c.domain === 'psychomotor').every(c => c.level && c.group));
eq('cognitive count 20', 20, C.filter(c => c.domain === 'cognitive').length);
eq('affective count 3', 3, C.filter(c => c.domain === 'affective').length);
eq('psychomotor count 6', 6, C.filter(c => c.domain === 'psychomotor').length);

/* procedures */
const P = OBG_NMC.procedures, M = OBG_NMC.procedureMeta;
eq('procedures non-empty', true, P.length > 0);
eq('procedure shape [name, group, target]', true, P.every(p => Array.isArray(p) && p.length === 3 &&
  typeof p[0] === 'string' && p[0].trim() && typeof p[1] === 'string' && p[1].trim() &&
  (p[2] === null || (Number.isInteger(p[2]) && p[2] > 0))));
eq('groups from the fixed short list', [], P.filter(p => !OBG_NMC_GROUPS.includes(p[1])).map(p => p[0]));
eq('no duplicate procedure names', P.length, new Set(P.map(p => p[0].toLowerCase())).size);
eq('every procedure has meta', [], P.filter(p => !M[p[0]]).map(p => p[0]));
eq('no orphan meta', [], Object.keys(M).filter(k => !P.some(p => p[0] === k)));
eq('every role in P/A/O', [], P.filter(p => !ROLE.includes(M[p[0]].role)).map(p => p[0]));
eq('nmcLevel DO/OA/DX/null', [], P.filter(p => !NMCL.includes(M[p[0]].nmcLevel)).map(p => p[0]));
eq('meta status allowed + source', true, Object.values(M).every(m => ST.includes(m.status) && m.source));
eq('meta has desirable + inGuideline booleans', true, Object.values(M).every(m => typeof m.desirable === 'boolean' && typeof m.inGuideline === 'boolean'));
eq('all meta verify with curriculum', [], P.filter(p => M[p[0]].status !== 'verify with curriculum').map(p => p[0]));
eq('guideline items carry an NMC level', [], P.filter(p => M[p[0]].inGuideline && !M[p[0]].nmcLevel).map(p => p[0]));
eq('app additions carry no NMC level', [], P.filter(p => !M[p[0]].inGuideline && M[p[0]].nmcLevel).map(p => p[0]));
eq('DO => P, OA => A or O', [], P.filter(p => (M[p[0]].nmcLevel === 'DO' && M[p[0]].role !== 'P') || (M[p[0]].nmcLevel === 'OA' && M[p[0]].role === 'P')).map(p => p[0]));
eq('row counts: 20 DO, 12 OA, 9 DX, 18 app', [20, 12, 9, 18],
  [P.filter(p => M[p[0]].nmcLevel === 'DO').length, P.filter(p => M[p[0]].nmcLevel === 'OA').length,
    P.filter(p => M[p[0]].nmcLevel === 'DX').length, P.filter(p => !M[p[0]].inGuideline).length]);
const tg = Object.fromEntries(P.filter(p => p[2] !== null).map(p => [p[0], p[2]]));
eq('targets only where the guideline gives numbers', {
  'Instrumental delivery: outlet forceps or vacuum (ventouse)': 10,
  'Caesarean section (LSCS), primary or repeat': 10,
  'Post-partum sterilisation / minilap tubal ligation': 20,
  'MTP, various methods (MVA / suction evacuation / medical)': 20,
  'Opening and closing of the abdomen': 10
}, tg);
eq('targets only on guideline DO rows', [], Object.keys(tg).filter(n => M[n].nmcLevel !== 'DO'));
const need = ['Normal vaginal delivery (conducted)', 'Episiotomy and repair', 'Repair of 3rd / 4th degree perineal tear',
  'Instrumental delivery: outlet forceps or vacuum (ventouse)', 'Assisted breech delivery', 'Twin delivery',
  'Caesarean section (LSCS), primary or repeat', 'Manual removal of placenta', 'B-Lynch compression suture',
  'Uterine artery ligation', 'Caesarean (obstetric) hysterectomy', 'Cervical cerclage',
  'MTP, various methods (MVA / suction evacuation / medical)', 'Dilatation and evacuation (second trimester)',
  'Suction evacuation of molar pregnancy', 'External cephalic version', 'Amniotomy (ARM)', 'Induction of labour',
  'Electronic fetal monitoring (CTG) and interpretation', 'Obstetric and gynaecological ultrasound (incl. biophysical profile)',
  'Partograph: plot and interpret', 'Dilatation and curettage (D&C)', 'Fractional curettage', 'Cervical biopsy', 'Pap smear',
  'Colposcopy', 'LEEP / cryotherapy of cervix', 'IUCD insertion / removal', 'Post-partum sterilisation / minilap tubal ligation',
  'Laparoscopic tubal ligation', 'Abdominal hysterectomy', 'Vaginal hysterectomy', 'Myomectomy',
  'Ovarian cyst surgery (ovarian cystectomy / oophorectomy)', 'Surgery for ectopic pregnancy (laparotomy)',
  'Diagnostic laparoscopy', 'Diagnostic hysteroscopy', 'Operative hysteroscopy',
  'Pelvic organ prolapse surgery (incl. anterior / posterior repair)', "Marsupialisation of Bartholin's cyst / abscess",
  'Staging laparotomy for ovarian cancer', "Radical hysterectomy (Wertheim's)"];
eq('required procedures present', [], need.filter(n => !P.some(p => p[0] === n)));
eq("Wertheim's expected role O", 'O', (M["Radical hysterectomy (Wertheim's)"] || {}).role);

/* postings and rules */
const PO = OBG_NMC.postings, R = OBG_NMC.rules;
eq('postings shape', true, PO.length > 0 && PO.every(p => p.id && p.name && 'durationWeeks' in p && p.source && ST.includes(p.status)));
eq('posting durations null or positive', true, PO.every(p => p.durationWeeks === null || (Number.isInteger(p.durationWeeks) && p.durationWeeks > 0)));
eq('unique posting ids', PO.length, new Set(PO.map(p => p.id)).size);
eq('DRP posting present, 13 weeks', 13, (PO.find(p => /District Residency/.test(p.name)) || {}).durationWeeks);
eq('allied postings: 5 x 2 weeks', 10, PO.filter(p => p.durationWeeks === 2).reduce((s, p) => s + p.durationWeeks, 0));
eq('rules shape', true, R.length > 0 && R.every(r => r.id && r.rule && r.source && ST.includes(r.status) && 'core' in r));
eq('unique rule ids', R.length, new Set(R.map(r => r.id)).size);
eq('rule ids use obg- prefix', [], [].concat(PO.map(p => p.id), R.map(r => r.id)).filter(id => !/^obg-/.test(id)));

/* rules reference real core items */
try {
  const { REGULATORS } = require('../src/depts/compliance.js');
  const coreIds = new Set(REGULATORS.NMC.items.map(i => i.id));
  eq('rule.core points at an NMC core item', [], R.filter(r => r.core && !coreIds.has(r.core)).map(r => r.id));
  eq('core links cover elog, role, cbme, drp, academic, formative, rm, bcls, present, thesis', [],
    ['nmc-elog', 'nmc-role', 'nmc-cbme', 'nmc-drp', 'nmc-academic', 'nmc-formative', 'nmc-rm', 'nmc-bcls', 'nmc-present', 'nmc-thesis'].filter(id => !R.some(r => r.core === id)));
} catch (e) { eq('compliance.js loads', true, false); }

/* ids and procedure names do not collide with Medicine / Surgery */
try {
  const { MED_NMC } = require('../src/depts/medicine-nmc.js');
  const { SURG_NMC } = require('../src/depts/surgery-nmc.js');
  const other = new Set([].concat(...[MED_NMC, SURG_NMC].map(x => [].concat(x.competencies.map(c => c.id), x.postings.map(p => p.id), x.rules.map(r => r.id)))));
  const ours = [].concat(C.map(c => c.id), PO.map(p => p.id), R.map(r => r.id));
  eq('no id shared with Medicine / Surgery', [], ours.filter(id => other.has(id)));
} catch (e) { eq('medicine-nmc.js / surgery-nmc.js load', true, false); }

eq('no "Verified" anywhere', false, /Verified/i.test(JSON.stringify(OBG_NMC)));

console.log(fails ? fails + ' FAILED' : 'ALL PASS');
