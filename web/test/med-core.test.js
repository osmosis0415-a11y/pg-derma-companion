/* General Medicine workflows (W2 Session B): pure helpers in med-core.js, D.med sync merge, logbook procedure source. Node only. */
const fs = require('fs'), vm = require('vm');
const M = require('../src/med-core.js');
const { MED_DATA } = require('../src/depts/medicine-data.js');
const { MED_CALC } = require('../src/depts/medicine-calc.js');
let fails = 0, n = 0; const ok = (name, c, extra) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || extra === undefined ? '' : ' :: ' + JSON.stringify(extra))); if (!c) { fails++; process.exitCode = 1; } };

/* ---------- normaliser ---------- */
ok('medData without create returns empty, does not attach', (() => { const db = {}; const m = M.medData(db, false); return !('med' in db) && m.v === 1 && M.MED_LISTS.every(k => Array.isArray(m[k]) && !m[k].length); })());
ok('medData with create attaches', (() => { const db = {}; const m = M.medData(db, true); return db.med === m && Array.isArray(m.rounds); })());
ok('medData(null) is safe', M.medData(null, true).rounds.length === 0);
ok('malformed D.med (array) replaced on create', (() => { const db = { med: [1, 2] }; M.medData(db, true); return !Array.isArray(db.med) && Array.isArray(db.med.flows); })());
ok('malformed lists repaired, bad items dropped, good kept', (() => {
  const db = { med: { rounds: 'x', flows: [null, 3, 'a', [], { id: 'f1' }, { id: 'f2', pid: 'p1', hr: 80 }], charts: { 0: 1 }, discharges: [{ id: 'd1', pid: 'p1' }] } };
  const m = M.medData(db, false);
  return m.rounds.length === 0 && m.flows.length === 1 && m.flows[0].id === 'f2' && Array.isArray(m.charts) && m.charts.length === 0 && m.discharges.length === 1 && Array.isArray(m.weights) && m.v === 1;
})());

/* ---------- dates, numbers ---------- */
ok('malformed weights (non-string date / non-numeric kg) dropped', (() => { const db = { med: { weights: [{ id: 'w1', pid: 'p1', date: ['2026-01-01'], kg: 70 }, { id: 'w2', pid: 'p1', date: '2026-01-02', kg: '70' }, { id: 'w3', pid: 'p1', date: '2026-01-03', kg: 72 }] } }; const m = M.medData(db, false); return m.weights.length === 1 && m.weights[0].id === 'w3'; })());
ok('medDateOk strict', M.medDateOk('2026-12-12') && !M.medDateOk('2026-02-30') && !M.medDateOk('12-12-2026') && !M.medDateOk(null));
ok('medTimeOk', M.medTimeOk('08:30') && M.medTimeOk('23:59') && !M.medTimeOk('24:00') && !M.medTimeOk('8:30'));
ok('medNum blank → null', M.medNum('hr', '').v === null && M.medNum('hr', undefined).v === null);
ok('medNum rejects negative', /negative/.test(M.medNum('uo', '-5').err));
ok('medNum rejects absurd', /looks wrong/.test(M.medNum('hr', '900').err) && /looks wrong/.test(M.medNum('temp', '98.6').err) && /looks wrong/.test(M.medNum('spo2', '120').err));
ok('medNum rejects text', /number/.test(M.medNum('rr', 'abc').err));
ok('medNum GCS whole number 3–15', /whole/.test(M.medNum('gcs', '10.5').err) && /looks wrong/.test(M.medNum('gcs', '2').err) && M.medNum('gcs', '15').v === 15);
ok('medVitals DBP must be below SBP', /lower/.test(M.medVitals({ sbp: '80', dbp: '90' }, ['sbp', 'dbp']).err));
ok('medVitals needs both BP values', /both/.test(M.medVitals({ sbp: '120', dbp: '' }, ['sbp', 'dbp']).err));
ok('medVitals ok', (() => { const r = M.medVitals({ hr: '88', sbp: '120', dbp: '80', rr: '' }, ['hr', 'sbp', 'dbp', 'rr']); return !r.err && r.vals.hr === 88 && r.vals.rr === null; })());

/* ---------- MAP, flowsheet ---------- */
ok('MAP (120/80) = 93', M.medMAP(120, 80) === 93);
ok('MAP (90/60) = 70', M.medMAP(90, 60) === 70);
ok('MAP rounds (100/65) = 77', M.medMAP(100, 65) === 77);
ok('MAP missing → null', M.medMAP(120, null) === null && M.medMAP('', 80) === null && M.medMAP(undefined, undefined) === null);
const rows = [
  { id: 'a', pid: 'p', date: '2026-12-10', time: '08:00', hr: 110, sbp: 90, dbp: 60, spo2: 92, intake: 500, uo: 100 },
  { id: 'b', pid: 'p', date: '2026-12-10', time: '12:00', hr: 96, sbp: 110, dbp: 70, spo2: 96, intake: 1000, uo: 400, gcs: 14 },
  { id: 'c', pid: 'p', date: '2026-12-10', time: '20:00', hr: 88, sbp: 120, dbp: 80, intake: 300, uo: 700 }
];
const S = M.medFlowSummary(rows, 60, 24);
ok('fluid totals', S.intake === 1800 && S.output === 1200, S);
ok('fluid balance = intake − output (+600)', S.balance === 600);
ok('urine ml/kg/h = 1200/60/24 = 0.83', S.uoKgH === 0.83, S.uoKgH);
ok('min/max HR', S.range.hr.min === 88 && S.range.hr.max === 110);
ok('min/max MAP derived', S.range.map.min === 70 && S.range.map.max === 93);
ok('single-value vital', S.range.gcs.min === 14 && S.range.gcs.max === 14);
ok('no weight → uoKgH null', M.medFlowSummary(rows, null, 24).uoKgH === null && M.medFlowSummary(rows, 0, 24).uoKgH === null);
ok('negative balance', M.medFlowSummary([{ intake: 200, uo: 900 }], 70, 24).balance === -700);
ok('summary ignores junk rows/values', (() => { const s = M.medFlowSummary([null, 'x', { intake: 'abc', uo: -50, hr: 'n' }], 50, 24); return s.n === 1 && s.intake === 0 && s.output === 0 && !s.range.hr; })());
ok('medFlowRows filters by patient+day and sorts by time', M.medFlowRows({ flows: [rows[2], rows[0], { id: 'x', pid: 'q', date: '2026-12-10', time: '01:00' }, rows[1]] }, 'p', '2026-12-10').map(r => r.id).join('') === 'abc');
ok('hours: past day = 24', M.medFlowHours('2026-12-10', rows, '2026-12-12') === 24);
ok('hours: today up to last charted hour', M.medFlowHours('2026-12-12', [{ time: '07:30' }, { time: '05:00' }], '2026-12-12') === 8 && M.medFlowHours('2026-12-12', [{ time: '06:00' }], '2026-12-12') === 6);

/* ---------- dose formatting ---------- */
const drug = id => MED_DATA.formulary.find(d => d.id === id);
ok('equal mg/kg shows one number (artesunate 2.4)', M.medDoseText(drug('m_artiv')) === '2.4 mg/kg/dose' && !/2\.4–2\.4/.test(M.medDoseText(drug('m_artiv'))));
ok('range kept (vancomycin 15–20)', M.medDoseText(drug('m_vanc')).startsWith('15–20 '));
ok('medKgRange', M.medKgRange([1, 1]) === '1' && M.medKgRange([0.1, 0.2]) === '0.1–0.2' && M.medKgRange(null) === '');
ok('alteplase max labelled total', M.medMaxText(drug('m_alte')) === 'max 90 mg total');
ok('lorazepam max per dose', M.medMaxText(drug('m_lzp')) === 'max 4 mg per dose');
ok('levetiracetam max single dose', M.medMaxText(drug('m_lev')) === 'max 4500 mg (single dose)');
ok('no max → empty', M.medMaxText(drug('m_ctx')) === '' && M.medMaxText(null) === '');
ok('weight dose single value (artesunate 50 kg = 120 mg)', M.medWtDose(drug('m_artiv'), 50).text === '120 mg');
ok('weight dose capped at total (alteplase 120 kg → 90 mg)', (() => { const r = M.medWtDose(drug('m_alte'), 120); return r.text === '90 mg' && r.capped; })());
ok('weight dose no weight → null', M.medWtDose(drug('m_vanc'), 0) === null && M.medWtDose(drug('m_ctx'), 70) === null);

/* ---------- calculators ---------- */
ok('GCS full', (() => { const g = M.medGcs({ e: '4', v: '5', m: '6' }); return g.total === 15 && g.text === 'E4 V5 M6 = 15' && /Mild/.test(g.band); })());
ok('GCS intubated: no total, no numeric band, VT shown', (() => { const g = M.medGcs({ e: '2', v: '5', m: '4' }, true); return g.total === null && g.text === 'E2 VT M4' && !/\d+\s*\/\s*15|Severe|Moderate|Mild|= /.test(g.text + g.band); })());
ok('GCS intubated incomplete without motor', /Incomplete/.test(M.medGcs({ e: '2' }, true).text));
ok('GCS missing verbal → incomplete, no total', (() => { const g = M.medGcs({ e: '4', m: '6' }); return g.total === null && /Incomplete/.test(g.text); })());
ok('CURB-65 via medCalcRun (3 → high)', (() => { const r = M.medCalcRun(MED_CALC.CURB65, { c: true, u: true, a: true }); return r.score === 3 && /High/.test(r.band) && /12728155/.test(r.src); })());
ok('CHA2DS2-VASc band gets v (female only → low)', /Low/.test(M.medCalcRun(MED_CALC.CHA2DS2VASc, { female: true }).band));
ok('medCalcRun(null) safe', M.medCalcRun(null, {}) === null);

/* ---------- drug chart ---------- */
ok('order needs drug/dose/start', /drug/.test(M.medOrderErr({ dose: '1 g', start: '2026-12-01' })) && /dose/.test(M.medOrderErr({ drug: 'X', start: '2026-12-01' })) && /start/.test(M.medOrderErr({ drug: 'X', dose: '1', start: 'bad' })));
ok('order stop before start refused', /before/.test(M.medOrderErr({ drug: 'X', dose: '1', start: '2026-12-05', stop: '2026-12-01' })));
ok('order active/stopped', M.medOrderActive({ status: 'active' }, '2026-12-12') && !M.medOrderActive({ status: 'stopped' }, '2026-12-12') && !M.medOrderActive({ status: 'active', stop: '2026-12-01' }, '2026-12-12'));
ok('order line', M.medOrderLine({ drug: 'Ceftriaxone', dose: '1 g', route: 'IV', freq: 'OD' }) === 'Ceftriaxone 1 g IV OD');

/* ---------- discharge ---------- */
const pt = { id: 'p1', uhid: 'UH-77881', name: 'Lakshmi Secretname', age: 54, sex: 'F' };
const ds = { id: 'abc123def', pid: 'p1', adm: '2026-12-01', dis: '2026-12-08', dx: [{ name: 'Community-acquired pneumonia', icd10: 'J18.9' }], course: 'Treated with IV antibiotics.', inv: 'CXR: RLL consolidation', meds: 'Amoxicillin-clavulanate 625 mg PO TDS\n\nParacetamol 650 mg PO SOS', advice: 'Complete the course.', followup: 'Medicine OPD in 1 week' };
const deid = M.medDischargeText(M.medDischarge(ds, pt));
ok('de-identified: no name, no UHID', !/Lakshmi|Secretname|UH-77881/.test(deid), deid);
ok('de-identified: age/sex + internal ref', /Age \/ sex: 54 y \/ F/.test(deid) && /Reference: DS-ABC123/.test(deid));
ok('diagnosis carries ICD-10', /Community-acquired pneumonia \(ICD-10 J18\.9\)/.test(deid));
ok('medications one per line, blanks dropped', /- Amoxicillin-clavulanate 625 mg PO TDS\n- Paracetamol 650 mg PO SOS/.test(deid));
ok('prose kept verbatim (no generated text)', deid.includes('Treated with IV antibiotics.') && deid.includes('CXR: RLL consolidation'));
const idd = M.medDischargeText(M.medDischarge(ds, pt, { ident: true }));
ok('identified: name and UHID present, no internal ref', /Name: Lakshmi Secretname/.test(idd) && /UHID: UH-77881/.test(idd) && !/Reference:/.test(idd));
ok('unsaved draft has no DS- reference', M.medRef({}) === 'Draft (reference given when saved)' && M.medRef({ id: 'ab-12x' }) === 'DS-AB12X');
ok('empty fields say "not recorded"', /COURSE IN HOSPITAL\nnot recorded/.test(M.medDischargeText(M.medDischarge({ id: 'x', adm: '2026-12-01', dis: '2026-12-02' }, {}))));
ok('discharge date validation', M.medDischargeErr(ds, '2026-12-12') === '' && /future/.test(M.medDischargeErr({ adm: '2026-12-20', dis: '2026-12-21' }, '2026-12-12')) && /before admission/.test(M.medDischargeErr({ adm: '2026-12-05', dis: '2026-12-01' }, '2026-12-12')) && /admission/.test(M.medDischargeErr({ adm: '', dis: '2026-12-01' }, '2026-12-12')));
ok('ident leak check finds name/UHID in prose', JSON.stringify(M.medIdentLeaks(Object.assign({}, ds, { course: 'Mrs lakshmi secretname improved', advice: 'ref UH-77881' }), pt)) === '["Course","Advice"]' && M.medIdentLeaks(ds, pt).length === 0);

/* ---------- sync: D.med merges per record (mergeNmc wired in mergeDB) ---------- */
const syncSrc = fs.readFileSync(__dirname + '/../src/sync.js', 'utf8');
const grab = (from, to) => { const i = syncSrc.indexOf(from), j = syncSrc.indexOf(to, i); if (i < 0 || j < 0) throw new Error('cannot find ' + from); return syncSrc.slice(i, j); };
const { mergeDB } = vm.runInNewContext(grab('const SYNC_COLLS', 'const syncPayload') + '\n;({ mergeDB });', { isLocked: e => !!(e && e.signedBy && e.signedAt) });
const empty = { settings: {}, templates: {}, checks: {} };
const base = Object.assign({}, empty, { med: { v: 1, rounds: [{ id: 'r1', pid: 'p1', a: 'old' }], flows: [{ id: 'f1', pid: 'p1', hr: 90 }], weights: [], charts: [{ id: 'o1', pid: 'p1', status: 'active' }], discharges: [] } });
const devA = JSON.parse(JSON.stringify(base)); devA.med.flows.push({ id: 'fA', pid: 'p1', hr: 100 }); devA.med.rounds[0].a = 'edited on A'; devA.med.charts = [];
const devB = JSON.parse(JSON.stringify(base)); devB.med.flows.push({ id: 'fB', pid: 'p1', hr: 70 }); devB.med.discharges.push({ id: 'dB', pid: 'p1' });
const mm = mergeDB(base, devA, devB).med;
ok('sync: rows added on both devices both survive', mm.flows.map(f => f.id).sort().join() === 'f1,fA,fB');
ok('sync: edit on one device kept', mm.rounds.length === 1 && mm.rounds[0].a === 'edited on A');
ok('sync: delete on one device kept', mm.charts.length === 0);
ok('sync: discharge from other device arrives', mm.discharges.length === 1 && mm.discharges[0].id === 'dB');
ok('sync: malformed remote med does not abort, local kept', (() => { const r = mergeDB(base, devA, Object.assign({}, empty, { med: 'garbage' })).med; return r.flows.length === 2 && r.rounds[0].a === 'edited on A'; })());
ok('sync: malformed list on one side merges per record', (() => { const bad = JSON.parse(JSON.stringify(devB)); bad.med.flows = { x: 1 }; const r = mergeDB(base, devA, bad).med; return Array.isArray(r.flows) && r.flows.some(f => f.id === 'fA'); })());
ok('sync: no med anywhere → no med key added', !('med' in mergeDB(empty, Object.assign({}, empty), Object.assign({}, empty))) || mergeDB(empty, Object.assign({}, empty), Object.assign({}, empty)).med === undefined);
ok('sync: one device without med keeps the other', mergeDB(null, Object.assign({}, empty), devB).med.discharges.length === 1);

/* ---------- logbook: Medicine pack procedures with P/A/O, Derma unchanged ---------- */
const { MED_NMC } = require('../src/depts/medicine-nmc.js');
ok('pack procedures are [name, category] rows', MED_NMC.procedures.length > 10 && MED_NMC.procedures.every(p => Array.isArray(p) && typeof p[0] === 'string' && typeof p[1] === 'string'));
ok('every procedureMeta role is P/A/O', Object.values(MED_NMC.procedureMeta).every(m => ['P', 'A', 'O'].includes(m.role)));
const v2 = fs.readFileSync(__dirname + '/../src/views2.js', 'utf8');
const lg = v2.slice(v2.indexOf('const logPack'), v2.indexOf('const procTarget'));
const runLog = (dept, packs) => vm.runInNewContext(lg + ';({ procs: logProcs(), hint: logRoleHint("Pleural tap") })', { activeDept: () => dept, DEFAULT_DEPT: 'derma', getDept: id => packs[id] || null, PROCEDURES: [['Derma biopsy', 'Derma', 5]] });
const packs = { medicine: { procedures: MED_NMC.procedures, procedureMeta: MED_NMC.procedureMeta } };
const dm = runLog('derma', packs), md = runLog('medicine', packs);
ok('logbook (Derma): unchanged PROCEDURES, no role hint', dm.procs.length === 1 && dm.procs[0][0] === 'Derma biopsy' && dm.hint === '');
ok('logbook (Medicine): pack procedures + expected role', md.procs === MED_NMC.procedures && /Expected role for this procedure: Performed/.test(md.hint));


/* ---------- Fix round 1 ---------- */
ok('S4: nested fields normalised (dx nulls, scores, o, given)', (() => {
  const db = JSON.parse('{"med":{"rounds":[{"id":"r","pid":"p","dx":[null,"x",{"name":"CAP","icd10":"J18.9"},{"icd10":"I10"}],"scores":"s","o":[1]}],"discharges":[{"id":"d","pid":"p","dx":"bad"}],"charts":[{"id":"c","pid":"p","given":{"__proto__":{"x":1},"2026-12-01":["08:00","bad",3,"08:00"],"nodate":["09:00"],"2026-12-02":"x"}},{"id":"c2","pid":"p","given":[1]}]}}');
  const m = M.medData(db, false), r = m.rounds[0], g = m.charts[0].given;
  return r.dx.length === 1 && r.dx[0].name === 'CAP' && Array.isArray(r.scores) && !r.scores.length && !Array.isArray(r.o) && m.discharges[0].dx.length === 0
    && JSON.stringify(g) === '{"2026-12-01":["08:00"]}' && Object.getPrototypeOf(g) === Object.prototype && ({}).x === undefined && JSON.stringify(m.charts[1].given) === '{}';
})());
ok('S1: medDropPatient removes the patient\'s records from every list', (() => {
  const db = { med: { rounds: [{ id: 1, pid: 'a' }, { id: 2, pid: 'b' }], flows: [{ id: 3, pid: 'a' }], weights: [{ id: 4, pid: 'a' }], charts: [{ id: 5, pid: 'a' }, { id: 6, pid: 'b' }], discharges: [{ id: 7, pid: 'a' }] } };
  const n = M.medDropPatient(db, 'a');
  return n === 5 && M.MED_LISTS.every(k => db.med[k].every(r => r.pid !== 'a')) && db.med.rounds.length === 1 && db.med.charts.length === 1;
})());
ok('S1: medDropPatient safe without D.med', M.medDropPatient({}, 'a') === 0 && M.medDropPatient(null, 'a') === 0);
ok('S1: ACT.delpt calls medDropPatient', /D\.patients = D\.patients\.filter\(p => p\.id !== id\); if \(typeof medDropPatient === 'function'\) medDropPatient\(D, id\);/.test(fs.readFileSync(__dirname + '/../src/views1.js', 'utf8')));
ok('Q4: discharge date cannot be in the future', /future/.test(M.medDischargeErr({ adm: '2026-12-01', dis: '2026-12-13' }, '2026-12-12')) && M.medDischargeErr({ adm: '2026-12-01', dis: '2026-12-12' }, '2026-12-12') === '');
ok('Q6: order states', M.medOrderState({ start: '2026-12-13' }, '2026-12-12') === 'scheduled' && !M.medOrderActive({ start: '2026-12-13' }, '2026-12-12') && M.medOrderState({ start: '2026-12-12' }, '2026-12-12') === 'active' && M.medOrderState({ start: '2026-12-13', status: 'stopped' }, '2026-12-12') === 'stopped');
ok('Q8: lab checks reject negatives, warn on unit mix-ups', !!M.medLabCheck('bili', '-1').err && /g\/dL/.test(M.medLabCheck('alb', '35').warn) && /µmol\/L/.test(M.medLabCheck('bili', '85').warn) && /µmol\/L/.test(M.medLabCheck('cr', '150').warn) && !M.medLabCheck('alb', '3.2').warn && !M.medLabCheck('bili', '2.5').warn && JSON.stringify(M.medLabCheck('inr', '')) === '{}');
ok('Q8: scoring unchanged (Child-Pugh points)', MED_CALC.ChildPugh.calc({ bili: 2.5, alb: 3.0, inr: 1.8, asc: '2', he: '1' }) === 9);

/* Q5: drug-chart orders merge per field, administration ticks are unioned */
{
  const o0 = { id: 'o1', pid: 'p1', drug: 'Ceftriaxone', status: 'active', given: { '2026-12-10': ['08:00'] } };
  const b = Object.assign({}, empty, { med: { v: 1, rounds: [], flows: [], weights: [], charts: [o0], discharges: [] } });
  const A = JSON.parse(JSON.stringify(b)), Bd = JSON.parse(JSON.stringify(b));
  A.med.charts[0].given['2026-12-10'].push('20:00'); A.med.charts[0].given['2026-12-11'] = ['08:00'];
  Bd.med.charts[0].given['2026-12-10'].push('14:00'); Bd.med.charts[0].status = 'stopped'; Bd.med.charts[0].stop = '2026-12-11';
  const c = mergeDB(b, A, Bd).med.charts[0];
  ok('Q5: given times from both devices unioned', JSON.stringify(c.given) === '{"2026-12-10":["08:00","14:00","20:00"],"2026-12-11":["08:00"]}', c);
  ok('Q5: stop on one device + given on the other keeps both', c.status === 'stopped' && c.stop === '2026-12-11' && c.given['2026-12-11'].length === 1);
  const c2 = mergeDB(b, Bd, A).med.charts[0];
  ok('Q5: symmetric', JSON.stringify(c2.given) === JSON.stringify(c.given) && c2.status === 'stopped');
  const evil = JSON.parse('{"settings":{},"templates":{},"checks":{},"med":{"charts":[{"id":"o1","pid":"p1","status":"active","given":{"__proto__":{"polluted":1},"2026-12-10":["09:00",5]}}]}}');
  const c3 = mergeDB(b, A, evil).med.charts.find(x => x.id === 'o1');
  ok('Q5: __proto__ in given ignored, no pollution', ({}).polluted === undefined && !Object.prototype.hasOwnProperty.call(c3.given, '__proto__') && c3.given['2026-12-10'].includes('09:00') && !c3.given['2026-12-10'].includes(5));
  const c4 = mergeDB(b, A, Object.assign({}, empty, { med: { charts: 'garbage' } })).med;
  ok('Q5: malformed remote charts do not abort sync', Array.isArray(c4.charts));
  const c5 = mergeDB(b, A, Object.assign({}, empty, { med: 7 })).med;
  ok('Q5: malformed remote med keeps local charts', c5.charts.length === 1 && c5.charts[0].given['2026-12-10'].includes('20:00'));
  const dl = JSON.parse(JSON.stringify(b)); dl.med.charts = [];
  ok('Q5: delete on one device (other unchanged) still deletes', mergeDB(b, dl, JSON.parse(JSON.stringify(b))).med.charts.length === 0);
}

/* Q9: shared Derma formulary card shows a single mg/kg value once */
{
  const kgSrc = v2.match(/const kgSpan = .*;/)[0];
  const kgSpan = vm.runInNewContext(kgSrc + ';kgSpan', { esc: x => String(x) });
  ok('Q9: kgSpan [2.4,2.4] → "2.4", range kept', kgSpan([2.4, 2.4]) === '2.4' && kgSpan([0.5, 1]) === '0.5–1');
  ok('Q9/S6: drugCard escapes max', /\(max ' \+ esc\(d\.max\) \+ '\)/.test(v2));
}
console.log(`${n - fails}/${n} passed`);
