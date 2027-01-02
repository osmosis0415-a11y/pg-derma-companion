/* Paediatrics workflows (W5 Session B): pure helpers in paeds-core.js and the D.paeds sync merge. Node only.
   Uses a small PAEDS_FLOW-shaped fixture (so the rules are tested on their own) with real WHO LMS rows where a known value
   is checked; the pack's procedure list comes from PAEDS_NMC. If depts/paeds-flow.js is present, a few checks also run on it. */
const fs = require('fs'), path = require('path'), vm = require('vm');
Object.assign(global, require('../src/depts/compliance.js'), require('../src/med-core.js'));
const { PAEDS_NMC } = require('../src/depts/paeds-nmc.js');
const C = require('../src/paeds-core.js');
let fails = 0, n = 0;
const ok = (name, c, extra) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || extra === undefined ? '' : ' :: ' + JSON.stringify(extra))); if (!c) { fails++; process.exitCode = 1; } };
const J = x => JSON.parse(JSON.stringify(x));
const near = (a, b, e) => a != null && Math.abs(a - b) <= (e || 1e-3);
const T = '2027-01-02', NOW = '2027-01-02T10:00:00.000Z';

/* Fixture in the PAEDS_FLOW shape. WHO 2006 rows: boys weight-for-age day 0 and day 30 (anthro wfawho2007 / wfa tables). */
const FLOW = {
  growth: { src: 'WHO 2006', tables: {
    wfa: { name: 'Weight-for-age', x: 'ageDays', unit: 'kg', xUnit: 'days', min: 0, max: 1826, src: 'WHO 2006 wfa', rows: { 1: [[0, 0.3487, 3.3464, 0.14602], [30, 0.2297, 4.4709, 0.13395], [1826, -0.1506, 18.3352, 0.13517]], 2: [[0, 0.3809, 3.2322, 0.14171], [1826, -0.2126, 18.2193, 0.14660]] } },
    lhfa: { name: 'Length/height-for-age', x: 'ageDays', unit: 'cm', xUnit: 'days', min: 0, max: 1826, src: 'WHO 2006 lhfa', rows: { 1: [[0, 1, 49.8842, 0.03795], [730, 1, 87.8161, 0.03507], [731, 1, 87.1161, 0.03507], [1826, 1, 109.9593, 0.04214]], 2: [[0, 1, 49.1477, 0.0379], [1826, 1, 109.4233, 0.04317]] } },
    wfl: { name: 'Weight-for-length', x: 'lengthCm', unit: 'kg', xUnit: 'cm', min: 45, max: 110, src: 'WHO 2006 wfl', rows: { 1: [[45, -0.3521, 2.441, 0.09182], [110, -0.3521, 18.2689, 0.08755]], 2: [[45, -0.3833, 2.4607, 0.09029], [110, -0.3833, 18.3]] } },
    hcfa: { name: 'Head circumference-for-age', x: 'ageDays', unit: 'cm', xUnit: 'days', min: 0, max: 1826, src: 'WHO 2006 hcfa', rows: { 1: [[0, 1, 34.4618, 0.03686], [1826, 1, 50.7372, 0.02945]], 2: [[0, 1, 33.8787, 0.03496], [1826, 1, 49.9, 0.03]] } },
    wfa07: { name: 'Weight-for-age 2007', x: 'ageDays', unit: 'kg', xUnit: 'days', min: 1826.25, max: 3682.94, src: 'WHO 2007', rows: { 1: [[1826.25, -0.1922, 18.3328, 0.12947], [3682.94, -0.6764, 31.1586, 0.16305]], 2: [[1826.25, -0.2, 18.2, 0.13], [3682.94, -0.7, 31, 0.16]] } }
  } },
  imm: { src: 'IAP', schedule: [
    { id: 'bcg', vaccine: 'BCG', dose: '', ageDays: 0, label: 'Birth', upToDays: 365 },
    { id: 'hepb1', vaccine: 'HepB', dose: '1', ageDays: 0, label: 'Birth', upToDays: 1 },
    { id: 'dtp1', vaccine: 'DTP', dose: '1', ageDays: 42, label: '6 weeks' },
    { id: 'dtp2', vaccine: 'DTP', dose: '2', ageDays: 70, label: '10 weeks', minIntervalDays: 28, verify: true },
    { id: 'mmr1', vaccine: 'MMR', dose: '1', ageDays: 270, label: '9 months' }
  ], groups: [{ label: 'Birth', ageDays: 0, ids: ['bcg', 'hepb1'] }, { label: '6 weeks', ageDays: 42 }], nis: [{ id: 'nis_bcg', vaccine: 'BCG', ageDays: 0, label: 'Birth' }] },
  milestones: { src: 'Ghai', domains: [{ id: 'gm', name: 'Gross motor' }], items: [
    { id: 'head', domain: 'gm', text: 'Neck holding', typicalMonths: 3, redFlagMonths: 4 },
    { id: 'sit', domain: 'gm', text: 'Sits without support', typicalMonths: 8, redFlagMonths: 9 },
    { id: 'walk', domain: 'gm', text: 'Walks alone', typicalMonths: 12, redFlagMonths: 18 }], regression: 'Any loss of skills is a red flag.' },
  vitals: { src: 'PALS', bands: [{ id: 'neo', label: 'Newborn', fromDays: 0, toDays: 29, hr: [100, 205], rr: [30, 60], sbp: [60, 84] }, { id: 'inf', label: 'Infant', fromDays: 29, toDays: 365, hr: [100, 190], rr: [30, 53], sbp: [72, 104], spo2Min: 94 }], temp: { feverC: 38, hypoC: 35, neonatalNormal: [36.5, 37.5] } },
  flowsheet: { src: 'unit', fields: [
    { id: 'hr', label: 'Heart rate', unit: '/min', min: 20, max: 300, group: 'vitals' }, { id: 'rr', label: 'RR', unit: '/min', min: 0, max: 150, group: 'vitals' },
    { id: 'spo2', label: 'SpO2', unit: '%', min: 30, max: 100, group: 'vitals' }, { id: 'temp', label: 'Temp', unit: '°C', min: 25, max: 44, group: 'vitals' },
    { id: 'sbp', label: 'SBP', unit: 'mmHg', min: 20, max: 250, group: 'vitals' }, { id: 'dbp', label: 'DBP', unit: 'mmHg', min: 10, max: 200, group: 'vitals' },
    { id: 'map', label: 'MAP', unit: 'mmHg', min: 15, max: 220, group: 'vitals', computed: true },
    { id: 'mode', label: 'Support', type: 'select', options: ['Room air', 'CPAP'], group: 'resp' },
    { id: 'intake', label: 'Intake', unit: 'mL', min: 0, max: 2000, group: 'fluids' }, { id: 'urine', label: 'Urine', unit: 'mL', min: 0, max: 2000, group: 'fluids' },
    { id: 'otherOut', label: 'Other output', unit: 'mL', min: 0, max: 2000, group: 'fluids' }, { id: 'weight', label: 'Weight', unit: 'g', min: 300, max: 7000, group: 'neonatal', neonatalOnly: true }] },
  resus: { src: 'NRP', steps: [{ id: 'dry', label: 'Dried', group: 'initial', kind: 'check' }, { id: 'ppv', label: 'PPV', group: 'ppv', kind: 'time' },
    { id: 'apgar1', label: 'APGAR 1', group: 'apgar', kind: 'number', min: 0, max: 10 }, { id: 'temp_adm', label: 'Temp on admission', group: 'timing', kind: 'number', min: 25, max: 44 }],
    outcomes: [{ id: 'routine', label: 'Routine care' }, { id: 'nicu', label: 'NICU admission' }] }
};
const ctx = { now: NOW, today: T, flow: FLOW, procedures: PAEDS_NMC.procedures, groups: PAEDS_NMC.groups, cat: p => (PAEDS_NMC.procedures.find(x => x[0] === p) || [, 'Other'])[1], year: d => (d < '2026-07-01' ? 'JR1' : 'JR2') };
const NRP = C.paedsResusDefault(PAEDS_NMC.procedures, PAEDS_NMC.groups);
const db0 = () => ({ patients: [{ id: 'p1', uhid: 'U1', name: 'Baby Testname', sex: 'M' }, { id: 'p2', uhid: 'U2', sex: 'F' }], logbook: [{ id: 'direct', proc: 'X', role: 'Performed', date: '2026-12-01' }] });
const kidDb = (o) => { const db = db0(); const r = C.paedsSaveKid(db, 'k1', Object.assign({ pid: 'p1', dob: '2026-10-01', sex: '1', gaBirthWk: '', birthWtG: '3200', scheme: 'iap' }, o || {}), ctx); if (r.err) throw new Error(r.err); return db; };
const sign = e => Object.assign(e, { signedBy: 'Dr K', signedAt: '2027-01-02' });

/* ---------- normaliser ---------- */
ok('read without create returns empty and does not attach', (() => { const db = {}; const m = C.paedsData(db, false); return !('paeds' in db) && C.PAEDS_LISTS.every(k => Array.isArray(m[k]) && !m[k].length); })());
ok('malformed records dropped, values repaired, no prototype pollution', (() => {
  const db = JSON.parse('{"paeds":{"__proto__":{"z":1},"kids":[null,{"id":"a"},{"id":"k1","pid":"p1","dob":"2026-02-30","sex":3},{"id":"k1","pid":"dup"}],"flows":[{"id":"f1","pid":"p1","date":"2027-01-01","time":"25:00","vals":{"__proto__":{"q":1},"hr":140,"bad":"x","o":{}}}],"resus":[{"id":"r1","pid":"","steps":{"dry":true,"x":1},"stimes":{"ppv":"09:01","y":"bad"}}]}}');
  const m = C.paedsData(db, false);
  return m.kids.length === 1 && m.kids[0].dob === '' && m.kids[0].sex === null && m.flows[0].time === '' && JSON.stringify(m.flows[0].vals) === '{"hr":140,"bad":"x"}' && JSON.stringify(m.resus[0].steps) === '{"dry":true}' && JSON.stringify(m.resus[0].stimes) === '{"ppv":"09:01"}' && ({}).z === undefined && ({}).q === undefined;
})());
ok('normalising a good record twice changes nothing', (() => { const db = kidDb(); const a = JSON.stringify(db.paeds); C.paedsData(db, false); return JSON.stringify(db.paeds) === a; })());

/* ---------- child profile ---------- */
ok('profile: DOB required, not in the future, at most 19 years', (() => { const db = db0(), f = o => C.paedsSaveKid(db, 'k1', Object.assign({ pid: 'p1', sex: '1' }, o), ctx).err || '';
  return /date of birth/i.test(f({ dob: '' })) && /future/.test(f({ dob: '2027-01-03' })) && /19 years/.test(f({ dob: '2006-01-01' })) && !('paeds' in db); })());
ok('profile: sex needed, gestation 22–44, one profile per patient', (() => { const db = kidDb(), f = (id, o) => C.paedsSaveKid(db, id, Object.assign({ pid: 'p1', dob: '2026-10-01', sex: '1' }, o), ctx).err || '';
  return /sex/i.test(f('k1', { sex: '' })) && /looks wrong/.test(f('k1', { gaBirthWk: '20' })) && /already has/.test(f('k2', {})) && f('k1', { gaBirthWk: '30' }) === '' && db.paeds.kids[0].gaBirthWk === 30; })());
ok('sex from the patient record', C.paedsSexOf({ sex: 'M' }) === '1' && C.paedsSexOf({ sex: 'F' }) === '2' && C.paedsSexOf({}) === '');

/* ---------- age ---------- */
ok('corrected age for a 30-week baby (chronological − 10 weeks), under 24 months only', (() => {
  const k = { dob: '2026-10-01', gaBirthWk: 30 }, a = C.paedsAge(k, '2027-01-02'), b = C.paedsAge(k, '2028-11-01'), t = C.paedsAge({ dob: '2026-10-01', gaBirthWk: 39 }, '2027-01-02');
  return a.chrono === 93 && a.corrected && a.corr === 23 && !b.corrected && b.corr === b.chrono && !t.corrected && t.corr === 93;
})());
ok('age text', C.paedsAgeText(5) === '5 days' && C.paedsAgeText(50) === '7 wk 1 d' && C.paedsAgeText(400) === '13 mo' && C.paedsAgeText(1000) === '2 y 8 mo');

/* ---------- growth ---------- */
const wfa = FLOW.growth.tables.wfa;
ok('WHO: boy, day 0, 3.3464 kg → z 0, 50th centile', (() => { const r = C.paedsZOf(FLOW, 'wfa', 1, 0, 3.3464); return near(r.z, 0, 1e-6) && near(r.centile, 50, 1e-4); })());
ok('WHO: boy, day 0, 2.5 kg → z about −1.90 (plain formula inside ±3)', (() => { const l = C.paedsLms(wfa, 1, 0), z = (Math.pow(2.5 / 3.3464, 0.3487) - 1) / (0.3487 * 0.14602); return near(C.paedsZOf(FLOW, 'wfa', 1, 0, 2.5).z, z, 1e-9) && near(z, -1.90, 0.01) && l.M === 3.3464; })());
ok('restricted z beyond +3 (weight-based): 3 + (x − SD3pos) / SD23pos', (() => {
  const L = 0.3487, M = 3.3464, S = 0.14602, at = z => M * Math.pow(1 + L * S * z, 1 / L), sd3 = at(3), sd23 = sd3 - at(2), x = 6.5, want = 3 + (x - sd3) / sd23;
  const raw = (Math.pow(x / M, L) - 1) / (L * S), got = C.paedsZOf(FLOW, 'wfa', 1, 0, x).z;
  return near(got, want, 1e-9) && raw > 3 && Math.abs(raw - want) > 0.01;
})());
ok('restricted z below −3: −3 + (x − SD3neg) / SD23neg', (() => { const L = 0.3487, M = 3.3464, S = 0.14602, at = z => M * Math.pow(1 + L * S * z, 1 / L), sd3 = at(-3), sd23 = at(-2) - sd3, x = 1.6; return near(C.paedsZOf(FLOW, 'wfa', 1, 0, x).z, -3 + (x - sd3) / sd23, 1e-9); })());
ok('length-for-age is not restricted (plain formula beyond +3)', (() => { const x = 49.8842 * (1 + 0.03795 * 4); return near(C.paedsZOf(FLOW, 'lhfa', 1, 0, x).z, 4, 1e-9); })());
ok('LMS interpolated linearly between rows; null outside the table', (() => { const l = C.paedsLms(wfa, 1, 15); return near(l.M, (3.3464 + 4.4709) / 2, 1e-9) && near(l.L, (0.3487 + 0.2297) / 2, 1e-9) && C.paedsLms(wfa, 1, -1) === null && C.paedsLms(wfa, 1, 1827) === null && C.paedsZOf(FLOW, 'wfl', 1, 44, 3) === null; })());
ok('centile from the normal CDF', near(C.paedsCentile(-2), 2.275, 0.001) && near(C.paedsCentile(1.96), 97.5, 0.01) && C.paedsCentileText(-4) === '< 0.1');
ok('length vs height: +0.7 cm standing under 2 y, −0.7 cm lying from 2 y', (() => { const a = C.paedsLenAdj(80, 'height', 700), b = C.paedsLenAdj(90, 'length', 800), c = C.paedsLenAdj(80, 'length', 700); return near(a.cm, 80.7, 1e-9) && near(b.cm, 89.3, 1e-9) && c.cm === 80 && /\+ 0\.7/.test(a.note); })());
ok('growth row: wfa, lhfa, wfl (under 2 y), hcfa; BMI computed; 2007 table after 5 years', (() => {
  const kid = { pid: 'p1', dob: '2026-10-01', sex: 1 }, r = C.paedsGrowthRow(FLOW, kid, { date: '2026-10-01', weightKg: 3.3464, lengthCm: 49.8842, method: 'length', hcCm: 34.4618 }, C.paedsAge(kid, '2026-10-01'));
  const old = { pid: 'p1', dob: '2018-01-01', sex: 1 }, r2 = C.paedsGrowthRow(FLOW, old, { date: '2024-01-01', weightKg: 20 }, C.paedsAge(old, '2024-01-01'));
  return near(r.ind.wfa.z, 0, 1e-6) && near(r.ind.lhfa.z, 0, 1e-6) && near(r.ind.hcfa.z, 0, 1e-6) && r.ind.wflh.key === 'wfl' && near(r.bmi, 3.3464 / Math.pow(0.498842, 2), 1e-9) && r.ind.bmi === null && r2.ind.wfa.key === 'wfa07';
})());
ok('growth row: preterm before term-corrected age gives no z-score', (() => { const kid = { pid: 'p1', dob: '2026-12-20', sex: 1, gaBirthWk: 30 }; const r = C.paedsGrowthRow(FLOW, kid, { date: '2026-12-25', weightKg: 1.2 }, C.paedsAge(kid, '2026-12-25')); return r.ageDays < 0 && r.ind.wfa === null; })());
ok('z flags are words only', C.paedsZFlag(-2.5) === 'below −2 SD' && C.paedsZFlag(-3.2) === 'below −3 SD' && C.paedsZFlag(2.1) === 'above +2 SD' && C.paedsZFlag(0) === '');
ok('growth save: needs a measurement, method with a length, typo guard', (() => { const db = kidDb(), f = o => C.paedsSaveGrowth(db, 'g1', 'p1', Object.assign({ date: '2026-12-01' }, o), ctx).err || '';
  return /at least one/.test(f({})) && /lying or standing/.test(f({ lengthCm: '60' })) && /looks wrong/.test(f({ weightKg: '400' })) && /before the date of birth/.test(f({ date: '2026-09-01', weightKg: '3' })) && f({ weightKg: '5.1', lengthCm: '60', method: 'length' }) === '' && db.paeds.growth[0].weightKg === 5.1; })());
ok('SD curves from LMS: 0 SD line is M', (() => { const c = C.paedsCurves(FLOW, 'wfa', 1, [0, 2], 4, 0, 30); return c.length === 2 && near(c[0].pts[0][1], 3.3464, 1e-9) && c[1].pts[0][1] > 3.3464 && c[0].pts.length === 5; })());

/* ---------- immunisation ---------- */
const kidI = { pid: 'p1', dob: '2026-10-01', scheme: 'iap' };
const st = (list, id) => list.find(x => x.item.id === id);
ok('vaccines: given / due / overdue / upcoming', (() => {
  const L = C.paedsImmStatus(FLOW.imm.schedule, kidI, '2026-11-15', [{ id: 'i1', doseId: 'bcg', date: '2026-10-02' }]);
  return st(L, 'bcg').status === 'given' && st(L, 'hepb1').status === 'overdue' && st(L, 'hepb1').late === 'upTo' && st(L, 'dtp1').status === 'due' && st(L, 'dtp1').dueDate === '2026-11-12' && st(L, 'mmr1').status === 'upcoming' && st(L, 'dtp2').status === 'upcoming';
})());
ok('vaccines: overdue 4 weeks after the due date when the pack gives no upper age', (() => { const a = st(C.paedsImmStatus(FLOW.imm.schedule, kidI, '2026-12-10', []), 'dtp1'), b = st(C.paedsImmStatus(FLOW.imm.schedule, kidI, '2026-12-11', []), 'dtp1'); return a.status === 'due' && b.status === 'overdue' && b.late === '4wk' && b.lateDate === '2026-12-10'; })());
ok('vaccines: minimum interval after the previous dose moves the due date', (() => { const L = C.paedsImmStatus(FLOW.imm.schedule, kidI, '2026-12-11', [{ doseId: 'dtp1', date: '2026-11-30' }]); return st(L, 'dtp2').dueDate === '2026-12-28' && st(L, 'dtp2').status === 'upcoming'; })());
ok('next visit: today when something is due, else the earliest due date', (() => { const a = C.paedsNextVisit(C.paedsImmStatus(FLOW.imm.schedule, kidI, '2026-11-15', []), '2026-11-15'), b = C.paedsNextVisit(C.paedsImmStatus(FLOW.imm.schedule, kidI, '2026-10-05', [{ doseId: 'bcg', date: '2026-10-01' }, { doseId: 'hepb1', date: '2026-10-01' }]), '2026-10-05'); return a.date === '2026-11-15' && b.date === '2026-11-12' && b.doses.length === 1; })());
ok('record a dose: one record per dose, updated not duplicated, early dose warns', (() => { const db = kidDb(); C.paedsSaveImm(db, 'p1', 'dtp1', { date: '2026-11-12' }, ctx); const r = C.paedsSaveImm(db, 'p1', 'dtp1', { date: '2026-11-01', note: 'left thigh' }, ctx);
  return db.paeds.imms.length === 1 && db.paeds.imms[0].date === '2026-11-01' && /before the scheduled age/.test(r.warn) && /future/.test(C.paedsSaveImm(db, 'p1', 'dtp1', { date: '2027-02-01' }, ctx).err) && /not in the schedule/.test(C.paedsSaveImm(db, 'p1', 'zzz', { date: '2026-11-01' }, ctx).err); })());
ok('vaccine groups by ids, then by age', (() => { const g = C.paedsImmGroups(FLOW, C.paedsImmStatus(FLOW.imm.schedule, kidI, T, []), 'iap'); return g[0].label === 'Birth' && g[0].rows.length === 2 && g[1].rows.length === 1 && g.length === 4; })());

/* ---------- milestones ---------- */
ok('milestones: red flag at or past redFlagMonths when not achieved; achieved clears it', (() => {
  const a = C.paedsMiles(FLOW.milestones, 9.5, []), b = C.paedsMiles(FLOW.milestones, 9.5, [{ itemId: 'sit', date: '2026-12-01' }, { itemId: 'head', date: '2026-05-01' }]);
  const r = (g, id) => g[0].rows.find(x => x.item.id === id);
  return r(a, 'head').redFlag && r(a, 'sit').redFlag && !r(a, 'walk').redFlag && !r(a, 'walk').expected && C.paedsRedFlags(a) === 2 && C.paedsRedFlags(b) === 0;
})());
ok('milestones: a lost skill counts as regression, not achieved', (() => { const g = C.paedsMiles(FLOW.milestones, 5, [{ itemId: 'head', date: '2026-05-01', lost: true }]); return g[0].rows[0].lost && !g[0].rows[0].achieved && g[0].rows[0].redFlag && C.paedsLost(g) === 1; })());
ok('milestone save and clear', (() => { const db = kidDb(); C.paedsSaveMile(db, 'p1', 'head', { date: '2026-12-20' }, ctx); const a = db.paeds.miles.length === 1; C.paedsSaveMile(db, 'p1', 'head', { date: '' }, ctx); return a && db.paeds.miles.length === 0 && /not in the list/.test(C.paedsSaveMile(db, 'p1', 'x', { date: T }, ctx).err); })());

/* ---------- flowsheet ---------- */
const row = (id, time, vals) => ({ id, pid: 'p1', date: '2027-01-01', time, vals, note: '', at: NOW });
ok('flowsheet: values outside the plausibility limits are refused as typos; select checked', (() => { const db = kidDb(), f = v => C.paedsSaveFlow(db, 'f1', 'p1', { date: '2027-01-01', time: '08:00', vals: v }, ctx).err || '';
  return /looks wrong/.test(f({ hr: '400' })) && /choose from the list/.test(f({ mode: 'BiPAP' })) && /Diastolic/.test(f({ sbp: '60', dbp: '70' })) && f({ hr: '150', mode: 'CPAP', map: '999' }) === '' && db.paeds.flows[0].vals.mode === 'CPAP' && !('map' in db.paeds.flows[0].vals); })());
ok('flowsheet: MAP = DBP + (SBP − DBP) / 3', C.paedsMap(FLOW, { sbp: 90, dbp: 60 }) === 70 && C.paedsMap(FLOW, { sbp: 90 }) === null);
ok('flowsheet: values outside the age band are flagged with text; temperature by the pack', (() => {
  const b = C.paedsBand(FLOW, 10), f = C.paedsRowFlags(FLOW, b, { hr: 220, rr: 45, sbp: 50, temp: 36.2 }, 10), g = C.paedsRowFlags(FLOW, C.paedsBand(FLOW, 100), { spo2: 90, temp: 38.2 }, 100);
  return b.id === 'neo' && /above 100–205/.test(f.hr) && !f.rr && /below/.test(f.sbp) && /newborn range/.test(f.temp) && /below 94/.test(g.spo2) && /fever/.test(g.temp) && C.paedsBand(FLOW, 29).id === 'inf';
})());
ok('flowsheet totals: intake, output (urine + other), balance, urine mL/kg/h', (() => {
  const rows = [row('a', '08:00', { intake: 20, urine: 10, otherOut: 2 }), row('b', '09:00', { intake: 20, urine: 14 })], t = C.paedsFlowTotals(FLOW, rows, 3, 24);
  return t.intake === 40 && t.output === 26 && t.balance === 14 && t.urine === 24 && t.uoKgH === 0.33 && C.paedsFlowTotals(FLOW, rows, null, 24).uoKgH === null;
})());
ok('flowsheet hours: from the first charted row to one hour after the last; 24 with no rows', C.paedsFlowHours('2027-01-01', [row('a', '08:00', {})], T) === 1 && C.paedsFlowHours(T, [{ time: '05:00' }, { time: '07:30' }], T) === 3.5 && C.paedsFlowHours(T, [{ time: '00:00' }, { time: '23:00' }], T) === 24 && C.paedsFlowHours(T, [], T) === 24 && C.paedsFlowTotals(FLOW, [row('a', '08:00', { urine: 6 }), row('b', '09:00', { urine: 6 })], 3, C.paedsFlowHours(T, [{ time: '08:00' }, { time: '09:00' }], T)).uoKgH === 2);
ok('latest weight: flowsheet weight (g) or growth; birth weight only in the newborn band', (() => { const db = kidDb(), m = db.paeds; const a = C.paedsLatestKg(m, 'p1', T, FLOW), nb = C.paedsLatestKg(m, 'p1', '2026-10-20', FLOW), late = C.paedsLatestKg(m, 'p1', '2026-10-30', FLOW);
  C.paedsSaveGrowth(db, 'g1', 'p1', { date: '2026-12-01', weightKg: '4.2' }, ctx); const b = C.paedsLatestKg(db.paeds, 'p1', T, FLOW);
  db.paeds.flows.push(row('w', '06:00', { weight: 4350 })); const c = C.paedsLatestKg(db.paeds, 'p1', T, FLOW);
  return a === null && nb.kg === 3.2 && nb.from === 'birth' && late === null && b.kg === 4.2 && c.kg === 4.35 && c.from === 'flow'; })());

/* ---------- resuscitation + linked logbook ---------- */
const rs = o => Object.assign({ bwG: '2900', gaWk: '38', pid: 'p1', date: '2027-01-01', time: '09:00', proc: NRP, role: 'Performed', supervisor: 'Dr Rao', outcome: 'nicu', apgar1: '4', apgar5: '7', steps: { dry: true, bogus: true }, stimes: { ppv: '09:01' }, nums: { temp_adm: '36.4', apgar1: '4' }, notes: 'private' }, o || {});
const mkR = o => { const db = db0(); const r = C.paedsSaveResus(db, 'r1', rs(o), ctx); if (r.err) throw new Error(r.err); return db; };
ok('the NRP group entry is the default logbook procedure', /resuscitation at birth/i.test(NRP) && C.paedsResusProcs(PAEDS_NMC.procedures, PAEDS_NMC.groups).every(p => p[1] === PAEDS_NMC.groups[0]));
ok('resuscitation saved: exactly one linked logbook entry with role and summary; private notes stay out', (() => { const db = mkR(), e = C.paedsLogOf(db, 'r1'), r = db.paeds.resus[0];
  return db.logbook.length === 2 && e.id === 'resus-r1' && e.resusId === 'r1' && e.role === 'Performed' && e.proc === NRP && e.pid === 'p1' && e.year === 'JR2' && /\[NICU: NICU admission, APGAR 4\/7\/–\]/.test(e.notes) && !/private/.test(e.notes)
    && r.steps.ppv === true && !r.steps.bogus && r.nums.temp_adm === 36.4 && !('apgar1' in r.nums); })());
ok('resuscitation checks: role, APGAR 0–10 whole number, number steps in range, NRP procedure only', (() => { const db = db0(), f = o => C.paedsSaveResus(db, 'r1', rs(o), ctx).err || '';
  return /role/.test(f({ role: '' })) && /APGAR/.test(f({ apgar5: '11' })) && /APGAR/.test(f({ apgar1: '3.5' })) && /looks wrong/.test(f({ nums: { temp_adm: '50' } })) && /neonatal resuscitation procedure/.test(f({ proc: 'Lumbar puncture' })) && /future/.test(f({ date: '2027-01-03' })) && !('paeds' in db); })());
ok('saving again rewrites the same entry (no duplicate), keeps the resident\'s own note', (() => { const db = mkR(); C.paedsLogOf(db, 'r1').notes = 'my note ' + C.paedsLogOf(db, 'r1').notes; C.paedsSaveResus(db, 'r1', rs({ outcome: 'routine' }), ctx); const e = C.paedsLogOf(db, 'r1'); return db.logbook.length === 2 && /^my note \[NICU: Routine care/.test(e.notes) && (e.notes.match(/\[NICU/g) || []).length === 1; })());
ok('signed entry: shared fields locked, other fields still save, delete refused', (() => { const db = mkR(); sign(C.paedsLogOf(db, 'r1'));
  const a = C.paedsSaveResus(db, 'r1', rs({ role: 'Assisted' }), ctx), b = C.paedsSaveResus(db, 'r1', rs({ apgar5: '8' }), ctx), c = C.paedsDeleteResus(db, 'r1');
  return /signed/.test(a.err) && !b.err && db.paeds.resus[0].apgar5 === 8 && /APGAR 4\/7/.test(C.paedsLogOf(db, 'r1').notes) && /signed/.test(c.err); })());
ok('logbook edit pulls back into the resuscitation', (() => { const db = mkR(), e = C.paedsLogOf(db, 'r1'); Object.assign(e, { role: 'Assisted', supervisor: 'Dr New', date: '2026-12-31' }); C.paedsPullLog(db, e); const r = db.paeds.resus[0]; return r.role === 'Assisted' && r.supervisor === 'Dr New' && r.date === '2026-12-31' && C.paedsLogEditErr(db, e, { role: 'X', date: T }, T) === 'Choose your role'; })());
ok('delete resuscitation takes its unsigned entry', (() => { const db = mkR(); C.paedsDeleteResus(db, 'r1'); return !db.paeds.resus.length && db.logbook.map(l => l.id).join() === 'direct'; })());
ok('de-identified resuscitation print: date only, steps as minutes after birth; identified shows clock times', (() => { const db = mkR(), r = db.paeds.resus[0], a = JSON.stringify(C.paedsResusDoc(r, db.patients[0], { flow: FLOW })), b = JSON.stringify(C.paedsResusDoc(r, db.patients[0], { ident: true, flow: FLOW }));
  return !/Testname|U1|09:0|2027-01-01/.test(a) && /Month of birth","2027-01/.test(a) && /NRS-R1/.test(a) && /2027-01-01 09:00/.test(b) && /at 1 min/.test(a) && /Testname/.test(b) && /09:01/.test(b); })());
ok('child summary print: age, not date of birth, unless identifiable', (() => { const db = kidDb(), k = db.paeds.kids[0], a = JSON.stringify(C.paedsKidDoc(k, db.patients[0], { flow: FLOW, today: T, m: db.paeds })), b = JSON.stringify(C.paedsKidDoc(k, db.patients[0], { ident: true, flow: FLOW, today: T, m: db.paeds }));
  return !/2026-10-01|Testname|U1/.test(a) && /3 mo/.test(a) && /2026-10-01/.test(b) && /Testname/.test(b); })());

ok('weight-for-length / height: wfh from 731 days, none after 1826 days (BMI-for-age instead)', (() => {
  const F2 = J(FLOW); F2.growth.tables.wfh = { name: 'Weight-for-height', x: 'heightCm', unit: 'kg', xUnit: 'cm', min: 65, max: 120, rows: { 1: [[65, -0.3521, 7.4327, 0.08217], [120, -0.3521, 22.353, 0.09424]], 2: [[65, -0.3521, 7.4, 0.08], [120, -0.3521, 22.3, 0.09]] } };
  const kid = { pid: 'p1', dob: '2020-01-01', sex: 1 }, at = d => C.paedsGrowthRow(F2, kid, { date: d, weightKg: 18, lengthCm: 108, method: 'height' }, C.paedsAge(kid, d));
  const a = at('2023-01-01'), b = at('2026-01-01');
  return a.ind.wflh && a.ind.wflh.key === 'wfh' && b.ind.wflh === null && /not used after 5 years; use BMI-for-age/.test(b.wflhNote) && a.wflhNote === '';
})());
ok('log link: only the entry with id resus-<id> links; a signed entry is the only one that writes back', (() => {
  const db = mkR(), fake = { id: 'other', resusId: 'r1', role: 'Observed', date: '2026-12-01', proc: NRP, supervisor: 'X', pid: '' };
  db.logbook.push(fake); const a = C.paedsResusOfLog(db, fake) === null && C.paedsPullLog(db, fake) === null && db.paeds.resus[0].role === 'Performed';
  const e = C.paedsLogOf(db, 'r1'); sign(e); const copy = Object.assign({}, e, { role: 'Observed', signedBy: '', signedAt: '' });
  return a && C.paedsPullLog(db, copy) === null && db.paeds.resus[0].role === 'Performed' && !!C.paedsPullLog(db, e);
})());
ok('synced free text capped; unknown keys in D.paeds dropped', (() => {
  const L = 'x'.repeat(5000), db = { paeds: { v: 1, junk: { a: 1 }, kids: [{ id: 'k', pid: 'p1', notes: L }], flows: [{ id: 'f', pid: 'p1', note: L, vals: { mode: L, hr: 1 } }], imms: [{ id: 'i', pid: 'p1', note: L, doseId: L }], miles: [{ id: 'm', pid: 'p1', note: L, itemId: 'a' }],
    resus: [{ id: 'r', pid: '', notes: L, supervisor: L, outcome: L }] } };
  const m = C.paedsData(db, false);
  return !('junk' in m) && m.kids[0].notes.length === 2000 && m.flows[0].note.length === 500 && !('mode' in m.flows[0].vals) && m.flows[0].vals.hr === 1 && m.imms[0].note.length === 300 && m.imms[0].doseId.length === 60 && m.miles[0].note.length === 300
    && m.resus[0].notes.length === 2000 && m.resus[0].supervisor.length === 80 && m.resus[0].outcome.length === 60;
})());
ok('log tag removal is linear on long whitespace and keeps own words', (() => { const t0 = Date.now(), s = C.paedsLogNotes('a' + ' '.repeat(100000) + 'b [NICU: old] c', 'new'); return Date.now() - t0 < 200 && s === 'a b c [NICU: new]'; })());

/* ---------- drop patient ---------- */
ok('patient delete: profile and child records go; resuscitation stays unlinked without notes', (() => { const db = mkR(); C.paedsSaveKid(db, 'k1', { pid: 'p1', dob: '2026-10-01', sex: '1' }, ctx); C.paedsSaveGrowth(db, 'g1', 'p1', { date: '2026-12-01', weightKg: '4' }, ctx); C.paedsSaveImm(db, 'p1', 'bcg', { date: '2026-10-01' }, ctx); C.paedsSaveMile(db, 'p1', 'head', { date: T }, ctx); C.paedsSaveFlow(db, 'f1', 'p1', { date: T, time: '08:00', vals: { hr: '140' } }, ctx);
  const n = C.paedsDropPatient(db, 'p1'), m = db.paeds; return n === 5 && !m.kids.length && !m.flows.length && !m.growth.length && !m.imms.length && !m.miles.length && m.resus[0].pid === '' && m.resus[0].notes === '' && m.resus[0].time === '' && !Object.keys(m.resus[0].stimes).length && m.resus[0].bwG === null && m.resus[0].date === '2027-01-01' && m.resus[0].steps.ppv === true && C.paedsLogOf(db, 'r1').role === 'Performed'; })());
ok('patient delete with no D.paeds adds none', (() => { const db = db0(); return C.paedsDropPatient(db, 'p1') === 0 && !('paeds' in db); })());

/* ---------- calculators ---------- */
ok('calculators: result, unit, incomplete', (() => { const { PAEDS_CALC: K } = require('../src/depts/paeds-calc.js'); const a = C.paedsCalcRun('HollidaySegar', K.HollidaySegar, { wt: '12' }), b = C.paedsCalcRun('PEWS', K.PEWS, {}), c = C.paedsCalcRun('BSA', K.BSA, { ht: '-3', wt: '10' });
  return a.main === '1100 mL/day' && !!b.incomplete && /0 or more/.test(c.err); })());

/* ---------- sync ---------- */
const src = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const sy = src('sync.js'), block = sy.slice(sy.indexOf('const SYNC_COLLS'), sy.indexOf('const syncPayload'));
const box = vm.createContext({});
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*$/mg, '');
vm.runInContext([src('depts/compliance.js'), src('med-core.js'), src('obg-core.js'), src('paeds-core.js'), block, 'this.mergeDB = mergeDB;'].map(strip).join('\n'), box);
const full = d => Object.assign({ settings: {}, templates: {}, checks: {}, visits: [], scores: [], pins: [], photos: [], inv: [], reminders: [], formulary: [] }, d);
const merge = (b, l, r) => box.mergeDB(J(b), J(l), J(r));
const base = full(mkR()); C.paedsSaveKid(base, 'k1', { pid: 'p1', dob: '2026-10-01', sex: '1' }, ctx);
const two = f => { const a = J(base), b = J(base); f(a, b); return [a, b]; };
const both = (b0, a, b, test) => test(merge(b0, a, b)) && test(merge(b0, b, a));
ok('sync: flowsheet rows added on two phones merge per row', both(base, ...two((a, b) => { C.paedsSaveFlow(a, 'f1', 'p1', { date: T, time: '08:00', vals: { hr: '140' } }, ctx); C.paedsSaveFlow(b, 'f2', 'p1', { date: T, time: '09:00', vals: { hr: '150' } }, ctx); }), m => m.paeds.flows.map(r => r.id).sort().join() === 'f1,f2'));
ok('sync: the same row edited on both phones merges per value', (() => { const b0 = J(base); C.paedsSaveFlow(b0, 'f1', 'p1', { date: T, time: '08:00', vals: { hr: '140' } }, ctx);
  const a = J(b0), b = J(b0); a.paeds.flows[0].vals.rr = 40; b.paeds.flows[0].vals.spo2 = 97; return both(b0, a, b, m => JSON.stringify(m.paeds.flows[0].vals) === JSON.stringify({ hr: 140, rr: 40, spo2: 97 }) || (m.paeds.flows[0].vals.rr === 40 && m.paeds.flows[0].vals.spo2 === 97 && m.paeds.flows[0].vals.hr === 140)); })());
ok('sync: two profiles for the same patient made on two phones: the older stays, one dose record per dose', (() => {
  const b0 = full(mkR()), a = J(b0), b = J(b0);
  C.paedsSaveKid(a, 'ka', { pid: 'p1', dob: '2026-10-01', sex: '1' }, Object.assign({}, ctx, { now: '2027-01-01T01:00:00.000Z' })); C.paedsSaveKid(b, 'kb', { pid: 'p1', dob: '2026-10-02', sex: '1' }, ctx);
  C.paedsSaveImm(a, 'p1', 'bcg', { date: '2026-10-01' }, Object.assign({}, ctx, { id: 'ia', now: '2027-01-01T01:00:00.000Z' })); C.paedsSaveImm(b, 'p1', 'bcg', { date: '2026-10-03' }, Object.assign({}, ctx, { id: 'ib' }));
  return both(b0, a, b, m => m.paeds.kids.length === 1 && m.paeds.kids[0].id === 'ka' && m.paeds.imms.length === 1 && m.paeds.imms[0].id === 'ia');
})());
ok('sync: resuscitation edited on both merges per field, entry follows', both(base, ...two((a, b) => { C.paedsSaveResus(a, 'r1', rs({ role: 'Assisted' }), ctx); C.paedsSaveResus(b, 'r1', rs({ apgar5: '9' }), ctx); }), m => { const r = m.paeds.resus[0], e = m.logbook.find(l => l.resusId); return r.role === 'Assisted' && r.apgar5 === 9 && e.role === 'Assisted' && m.logbook.length === 2; }));
ok('sync: resuscitation deleted on one phone takes its unsigned entry', both(base, ...two(a => { C.paedsDeleteResus(a, 'r1'); }), m => !m.paeds.resus.length && m.logbook.map(l => l.id).join() === 'direct'));
ok('sync: deleted on one phone but signed on the other stays', both(base, ...two((a, b) => { C.paedsDeleteResus(a, 'r1'); sign(C.paedsLogOf(b, 'r1')); }), m => m.paeds.resus.length === 1 && m.logbook.find(l => l.resusId).signedBy === 'Dr K'));
ok('sync: signed entry wins over the record edited on the other phone', both(base, ...two((a, b) => { C.paedsSaveResus(a, 'r1', rs({ role: 'Observed' }), ctx); sign(C.paedsLogOf(b, 'r1')); }), m => m.paeds.resus[0].role === 'Performed' && m.logbook.find(l => l.resusId).role === 'Performed'));
ok('sync: patient deleted on one phone: profile and child records dropped, resuscitation unlinked', (() => {
  const a = J(base), b = J(base); a.patients = a.patients.filter(p => p.id !== 'p1'); C.paedsDropPatient(a, 'p1'); a.logbook.forEach(l => { if (l.pid === 'p1') l.pid = null; });
  C.paedsSaveGrowth(b, 'g9', 'p1', { date: '2026-12-01', weightKg: '4' }, ctx);
  return both(base, a, b, m => !m.paeds.kids.length && !m.paeds.growth.length && m.paeds.resus[0].pid === '' && m.paeds.resus[0].time === '' && m.paeds.resus[0].bwG === null && !m.logbook.find(l => l.resusId).pid);
})());
ok('sync: malformed remote paeds keeps the local side', (() => { const a = J(base), b = J(base); b.paeds = 'junk'; const m = merge(base, a, b); return m.paeds.resus.length === 1 && m.paeds.kids.length === 1; })());
ok('sync: no D.paeds on either side adds none', (() => { const x = full(db0()); return !('paeds' in merge(x, x, x)); })());

/* ---------- real data (when depts/paeds-flow.js is present) ---------- */
const FP = path.join(__dirname, '../src/depts/paeds-flow.js');
if (fs.existsSync(FP)) {
  const { PAEDS_FLOW: R } = require(FP);
  ok('real data: boy, day 0, 3.3464 kg → z 0', near((C.paedsZOf(R, 'wfa', 1, 0, 3.3464) || {}).z, 0, 1e-4));
  ok('real data: every table has sorted rows for both sexes', Object.values(R.growth.tables).every(t => [1, 2].every(s => Array.isArray(t.rows[s]) && t.rows[s].every((r, i, a) => r.length === 4 && (!i || r[0] >= a[i - 1][0])))));
  ok('real data: schedules give a status for every dose', C.paedsImmStatus(C.paedsScheme(R, 'iap'), kidI, T, []).length === R.imm.schedule.length && C.paedsImmStatus(C.paedsScheme(R, 'nis'), kidI, T, []).length === R.imm.nis.length);
  ok('real data: flowsheet totals find intake and urine', (() => { const t = C.paedsFlowTotals(R, [row('a', '08:00', { intake: 10, urine: 5 })], 2, 24); return t.intake === 10 && t.urine === 5 && t.uoKgH != null; })());
}

console.log(fails ? fails + ' of ' + n + ' FAILED' : 'ALL ' + n + ' PASS');
