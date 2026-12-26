/* OBG workflow data (W4): schema shape + sources + thresholds. Node only.
   Loads obg-flow.js with obg-data.js in one vm scope (like build.py concatenation) to check
   formularyId cross-references and top-level name clashes.
   Run: node web/test/obg-flow.test.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src', 'depts');
const OWN = ['obg-data.js', 'obg-calc.js', 'obg-flow.js'];
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\).*$/m, '');
const ctx = vm.createContext({ console });
vm.runInContext(OWN.map(f => strip(fs.readFileSync(path.join(SRC, f), 'utf8'))).join('\n;\n') + '\n;globalThis.__F = { F: OBG_FLOW, D: OBG_DATA };', ctx, { filename: 'obg-flow-bundle.js' });
const { F, D } = ctx.__F;

let fails = 0;
const ok = (n, c, x) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const eq = (n, got, exp) => { const c = got === exp; if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' | expected ' + JSON.stringify(exp) + ' | got ' + JSON.stringify(got))); };
const hasSrc = o => typeof o.src === 'string' && o.src.length > 3;
const uniq = a => new Set(a.map(x => x.id)).size === a.length;
const isNum = v => typeof v === 'number' && isFinite(v);

/* ---------- Scope hygiene ---------- */
const own = fs.readFileSync(path.join(SRC, 'obg-flow.js'), 'utf8');
const names = [...own.matchAll(/^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
ok('only top-level name is OBG_FLOW', names.length === 1 && names[0] === 'OBG_FLOW', names);
ok('no DOM / network', !/\b(document|window)\.\w|\bfetch\s*\(|XMLHttpRequest|localStorage/.test(own));
ok('module.exports line present', /module\.exports = \{ OBG_FLOW \}/.test(own));

/* ---------- Top-level shape ---------- */
['anc', 'lcg', 'pph', 'delivery'].forEach(k => ok(k + ' present with src', F[k] && hasSrc(F[k])));

/* ---------- ANC ---------- */
const A = F.anc;
ok('defaultSchedule exists', !!A.schedules[A.defaultSchedule]);
['india', 'who2016'].forEach(k => {
  const s = A.schedules[k];
  ok(k + ' has name, src, contacts', s && s.name && hasSrc(s) && Array.isArray(s.contacts) && s.contacts.length > 0);
  ok(k + ' contacts: id, label, src, numeric weeks', s.contacts.every(c => c.id && c.label && hasSrc(c) && isNum(c.fromWk) && isNum(c.toWk) && c.fromWk <= c.toWk));
  ok(k + ' contact ids unique', uniq(s.contacts));
  ok(k + ' contacts ordered and non-overlapping', s.contacts.every((c, i) => i === 0 || c.fromWk > s.contacts[i - 1].toWk));
  ok(k + ' within 0–42 wk', s.contacts.every(c => c.fromWk >= 0 && c.toWk <= 42));
});
eq('India 4 visits', A.schedules.india.contacts.length, 4);
eq('India 1st ≤ 12 wk', A.schedules.india.contacts[0].toWk, 12);
eq('India 3rd 28–34', A.schedules.india.contacts[2].fromWk + '-' + A.schedules.india.contacts[2].toWk, '28-34');
eq('WHO 8 contacts', A.schedules.who2016.contacts.length, 8);
eq('WHO target weeks', A.schedules.who2016.contacts.map(c => c.targetWk).join(','), '12,20,26,30,34,36,38,40');
ok('WHO targetWk = toWk', A.schedules.who2016.contacts.every(c => c.targetWk === c.toWk));
const WHEN = ['every', 'first', 'once'];
ok('checks: id, label, when, src', A.checks.every(c => c.id && c.label && WHEN.includes(c.when) && hasSrc(c)), A.checks.filter(c => !WHEN.includes(c.when) || !hasSrc(c)).map(c => c.id));
ok('check ids unique', uniq(A.checks));
ok('check week windows numeric and ordered', A.checks.every(c => (c.fromWk === undefined || isNum(c.fromWk)) && (c.toWk === undefined || isNum(c.toWk)) && (c.fromWk === undefined || c.toWk === undefined || c.fromWk <= c.toWk)));
['bp', 'wt', 'uprot', 'hb', 'bgrh', 'hiv', 'syph', 'hbsag', 'ogtt1', 'ogtt2', 'usg1', 'usg2', 'td1', 'td2', 'ifa', 'ca', 'deworm', 'sfh', 'fhr', 'bpcr'].forEach(id => ok('check present: ' + id, A.checks.some(c => c.id === id)));
const ogtt2 = A.checks.find(c => c.id === 'ogtt2');
ok('repeat OGTT 24–28 wk', ogtt2.fromWk === 24 && ogtt2.toWk === 28);
ok('OGTT 140 mg/dL cut-off', /140 mg\/dL/.test(A.checks.find(c => c.id === 'ogtt1').label));
ok('danger signs: id, label, src, unique, ≥ 8', A.dangerSigns.length >= 8 && A.dangerSigns.every(d => d.id && d.label && hasSrc(d)) && uniq(A.dangerSigns));

/* ---------- LCG ---------- */
const L = F.lcg;
eq('active from 5 cm', L.activeFromCm, 5);
const SECT = ['support', 'baby', 'woman', 'labour', 'meds'], TYPES = ['num', 'select', 'text'];
ok('fields: id, label, section, type, src', L.fields.every(f => f.id && f.label && SECT.includes(f.section) && TYPES.includes(f.type) && hasSrc(f)), L.fields.filter(f => !hasSrc(f)).map(f => f.id));
ok('field ids unique', uniq(L.fields));
ok('every section used', SECT.every(s => L.fields.some(f => f.section === s)));
ok('select fields have [value,label] options', L.fields.filter(f => f.type === 'select').every(f => Array.isArray(f.options) && f.options.length > 1 && f.options.every(o => Array.isArray(o) && o.length === 2 && typeof o[0] === 'string')));
ok('num alerts numeric', L.fields.filter(f => f.alert && f.type === 'num').every(f => ['lt', 'lte', 'gt', 'gte'].some(k => k in f.alert) && Object.entries(f.alert).every(([k, v]) => ['lt', 'lte', 'gt', 'gte'].includes(k) && isNum(v))));
ok('select alerts use known option values', L.fields.filter(f => f.alert && f.type === 'select').every(f => Array.isArray(f.alert.in) && f.alert.in.every(v => f.options.some(o => o[0] === v))));
ok('alerted fields have alertText', L.fields.filter(f => f.alert).every(f => f.alertText));
const fld = id => L.fields.find(f => f.id === id) || {};
const al = id => JSON.stringify(fld(id).alert);
eq('FHR <110 / ≥160', al('fhr'), JSON.stringify({ lt: 110, gte: 160 }));
eq('Pulse <60 / ≥120', al('pulse'), JSON.stringify({ lt: 60, gte: 120 }));
eq('SBP <80 / ≥140', al('sbp'), JSON.stringify({ lt: 80, gte: 140 }));
eq('DBP ≥90', al('dbp'), JSON.stringify({ gte: 90 }));
eq('Temp <35 / ≥37.5', al('temp'), JSON.stringify({ lt: 35, gte: 37.5 }));
eq('Contractions ≤2 / >5', al('contractions'), JSON.stringify({ lte: 2, gt: 5 }));
eq('Duration <20 / >60', al('contractionSec'), JSON.stringify({ lt: 20, gt: 60 }));
eq('Decel L', al('fhrDecel'), JSON.stringify({ in: ['L'] }));
eq('Liquor M+++ / B', al('liquor'), JSON.stringify({ in: ['M+++', 'B'] }));
eq('Position P / T', al('position'), JSON.stringify({ in: ['P', 'T'] }));
eq('Posture SP', al('posture'), JSON.stringify({ in: ['SP'] }));
['companion', 'painRelief', 'oralFluid'].forEach(id => eq(id + ' alert N', al(id), JSON.stringify({ in: ['N'] })));
['caput', 'moulding'].forEach(id => eq(id + ' alert +++', al(id), JSON.stringify({ in: ['+++'] })));
eq('cervixAlertHours keys 5–9', Object.keys(L.cervixAlertHours).join(','), '5,6,7,8,9');
ok('cervixAlertHours numeric, non-increasing', Object.values(L.cervixAlertHours).every(isNum) && Object.values(L.cervixAlertHours).every((v, i, a) => i === 0 || v <= a[i - 1]));
eq('cervix hours', JSON.stringify(L.cervixAlertHours), JSON.stringify({ 5: 6, 6: 5, 7: 3, 8: 2.5, 9: 2 }));
eq('second stage 3 h / 2 h', L.secondStageAlertHours.nullip + '/' + L.secondStageAlertHours.multip, '3/2');

/* ---------- PPH ---------- */
const P = F.pph;
eq('trigger 500 mL', P.triggerMl, 500);
eq('early trigger 300 mL', P.earlyTriggerMl, 300);
ok('E-MOTIVE PMID cited', /37158447/.test(P.src) && /28456509/.test(P.src));
ok('vitalsAlert numeric with src', Object.values(P.vitalsAlert).length >= 3 && Object.values(P.vitalsAlert).every(isNum) && hasSrc({ src: P.vitalsAlertSrc }));
eq('WHO 2025 vitals', JSON.stringify(P.vitalsAlert), JSON.stringify({ pulse_gt: 100, sbp_lt: 100, dbp_lt: 60, shockIndex_gt: 1 }));
const GRP = ['detect', 'first', 'bundle', 'escalate', 'refractory'];
ok('steps: id, label, group, timed bool, src', P.steps.every(s => s.id && s.label && GRP.includes(s.group) && typeof s.timed === 'boolean' && hasSrc(s)), P.steps.filter(s => !hasSrc(s)).map(s => s.id));
ok('step ids unique', uniq(P.steps));
ok('every group used, in order', GRP.every(g => P.steps.some(s => s.group === g)) && P.steps.every((s, i) => i === 0 || GRP.indexOf(s.group) >= GRP.indexOf(P.steps[i - 1].group)));
['massage', 'oxytocic', 'txa', 'fluids', 'exam', 'escalate'].forEach(id => ok('MOTIVE step: ' + id, P.steps.some(s => s.id === id && s.group === 'bundle')));
const fIds = new Set(D.formulary.map(d => d.id));
const xrefs = [].concat(P.steps, F.delivery.amtsl, F.anc.checks).filter(s => s.formularyId);
ok('every formularyId exists in OBG_DATA.formulary', xrefs.length > 0 && xrefs.every(s => fIds.has(s.formularyId)), xrefs.filter(s => !fIds.has(s.formularyId)).map(s => s.formularyId));
ok('TXA 1 g over 10 min within 3 h', /1 g IV over 10 min/.test(P.steps.find(s => s.id === 'txa').label) && /3 h/.test(P.steps.find(s => s.id === 'txa').label));
ok('carboprost max 8 doses matches formulary', /8 doses/.test(P.steps.find(s => s.id === 'carboprost').label));

/* ---------- Delivery ---------- */
const Dv = F.delivery;
const pick = a => Array.isArray(a) && a.length >= 2 && a.every(o => Array.isArray(o) && o.length === 2 && o[0] && o[1]) && new Set(a.map(o => o[0])).size === a.length;
['outcome', 'sex', 'placenta', 'episiotomy', 'perineum'].forEach(k => ok('delivery.' + k + ' pick-list', pick(Dv[k])));
eq('outcomes', Dv.outcome.map(o => o[0]).join(','), 'live,sbFresh,sbMacerated');
ok('AMTSL items: id, label, src, unique', Dv.amtsl.length >= 3 && Dv.amtsl.every(a => a.id && a.label && hasSrc(a)) && uniq(Dv.amtsl));
ok('AMTSL oxytocin 10 IU within 1 min', /10 IU/.test(Dv.amtsl.find(a => a.id === 'uterotonic').label) && /1 min/.test(Dv.amtsl.find(a => a.id === 'uterotonic').label));
eq('LBW 2500 g', Dv.lowBirthWeightG, 2500);
const B = Dv.birthWeightBands;
ok('bands: id, label, src, unique', B.every(b => b.id && b.label && hasSrc(b)) && uniq(B));
ok('bands contiguous', B.every((b, i) => i === 0 || b.minG === B[i - 1].maxG + 1));
ok('LBW band boundary = lowBirthWeightG', B.find(b => b.id === 'normal').minG === Dv.lowBirthWeightG);

console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASS');
process.exit(fails ? 1 : 0);
