/* OBG workflows (W4 Session B): pure helpers in obg-core.js and the D.obg sync merge. Node only.
   Uses the real pack data (OBG_CALC, OBG_DATA, OBG_FLOW) plus small fixtures where a rule is tested on its own. */
const fs = require('fs'), path = require('path'), vm = require('vm');
Object.assign(global, require('../src/depts/compliance.js'), require('../src/med-core.js'), require('../src/depts/obg-calc.js'));
const { OBG_DATA } = require('../src/depts/obg-data.js');
const { OBG_FLOW } = require('../src/depts/obg-flow.js');
const { OBG_NMC } = require('../src/depts/obg-nmc.js');
const O = require('../src/obg-core.js');
let fails = 0, n = 0;
const ok = (name, c, extra) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || extra === undefined ? '' : ' :: ' + JSON.stringify(extra))); if (!c) { fails++; process.exitCode = 1; } };
const J = x => JSON.parse(JSON.stringify(x));
const cls = OBG_DATA.classifications, CALC = global.OBG_CALC, T = '2026-12-26', NOW = '2026-12-26T10:00:00.000Z';
const ctx = { now: NOW, today: T, cls, calc: CALC, flow: OBG_FLOW.delivery, anc: OBG_FLOW.anc, cat: p => (OBG_NMC.procedures.find(x => x[0] === p) || [, 'Other'])[1], year: d => (d < '2026-06-01' ? 'JR1' : 'JR2') };
const NVD = OBG_NMC.procedures.find(p => p[0].startsWith('Normal vaginal delivery'))[0], LSCS = OBG_NMC.procedures.find(p => p[0].startsWith('Caesarean section'))[0];
const db0 = () => ({ patients: [{ id: 'p1', uhid: 'U1', name: 'Asha Testname', age: 26 }, { id: 'p2', uhid: 'U2' }], logbook: [{ id: 'direct', proc: 'X', role: 'Performed', date: '2026-12-01' }] });
const del = o => Object.assign({ pid: 'p1', date: '2026-12-20', time: '03:10', mode: 'svd', proc: NVD, role: 'Performed', supervisor: 'Dr Rao', outcome: 'live', sex: 'F', bw: '2400', apgar1: '7', apgar5: '9', amtsl: { uterotonic: true, cct: true, bogus: true }, placenta: 'complete', episiotomy: 'none', tear: '2', bloodMl: '350', rob: { fet: '1', pres: 'ceph', ga: 'term', par: '0', onset: 'ind' }, notes: 'typed private note' }, o || {});
const mkDel = (id, o) => { const db = db0(); const r = O.obgSaveDel(db, id || 'd1', del(o), ctx); if (r.err) throw new Error(r.err); return db; };
const sign = e => Object.assign(e, { signedBy: 'Dr K', signedAt: '2026-12-22' });

/* ---------- normaliser ---------- */
ok('read without create returns empty and does not attach', (() => { const db = {}; const m = O.obgData(db, false); return !('obg' in db) && m.v === 1 && O.OBG_LISTS.every(k => Array.isArray(m[k]) && !m[k].length); })());
ok('null / array / string D.obg are safe', O.obgData(null, true).pregs.length === 0 && [[1], 'x', 7].every(v => { const db = { obg: v }; O.obgData(db, true); return Array.isArray(db.obg.dels); }));
ok('malformed records dropped, nested rows repaired, no prototype pollution', (() => {
  const db = JSON.parse('{"obg":{"__proto__":{"z":1},"pregs":[null,{"id":"a"},{"id":"g1","pid":"p1","edd":"2027-02-30","g":"3","risks":["x",5,"x"]},{"id":"g1","pid":"dup"}],"lcg":[{"id":"l1","pid":"p1","pregId":"g1","activeAt":"bad","obs":[{"id":"r1","t":"2026-12-26T08:00","vals":{"__proto__":{"q":1},"fhr":140,"x":{}}},{"id":"r1"},5,{"t":"x"}]}],"pphs":[{"id":"h","pid":"","losses":[{"id":"x","ml":"300"}],"steps":{"txa":"2026-12-26T09:00","bad":"soon"}}],"dels":[{"id":"d","pid":"","amtsl":{"a":true,"b":"yes"},"bw":"9"}]}}');
  const m = O.obgData(db, false), pr = m.pregs[0], L = m.lcg[0], h = m.pphs[0];
  return m.pregs.length === 1 && pr.edd === '' && pr.g === null && JSON.stringify(pr.risks) === '["x"]' && L.activeAt === '' && L.obs.length === 1 && JSON.stringify(L.obs[0].vals) === '{"fhr":140}'
    && h.losses[0].ml === null && JSON.stringify(Object.keys(h.steps)) === '["txa"]' && JSON.stringify(m.dels[0].amtsl) === '{"a":true}' && m.dels[0].bw === null && ({}).z === undefined && ({}).q === undefined;
})());
ok('normalising a good record twice changes nothing (no false sync edits)', (() => { const db = mkDel(); const a = JSON.stringify(db.obg); O.obgData(db, false); return JSON.stringify(db.obg) === a; })());

/* ---------- pregnancy dating and ANC schedule ---------- */
ok('term days come from the pack EDD calculator', O.obgTermDays(CALC) === 280);
const preg = o => Object.assign({ pid: 'p1', dating: 'lmp', lmp: '2026-07-01', g: '2', p: '1', l: '1', a: '0', risks: ['Anaemia in pregnancy'] }, o || {});
ok('LMP dating: EDD and GA from OBG_CALC.EDD', (() => { const db = db0(); const r = O.obgSavePreg(db, 'g1', preg(), ctx); return !r.err && r.preg.edd === CALC.EDD.info({ lmp: '2026-07-01', today: T }).edd && O.obgGaDays(r.preg, T, CALC) === CALC.EDD.info({ lmp: '2026-07-01', today: T }).gaDays && r.preg.schedule === 'india'; })());
ok('USG dating: EDD taken as entered; GA = term − days to EDD', (() => { const db = db0(); const r = O.obgSavePreg(db, 'g1', preg({ dating: 'usg', usgEdd: '2027-03-01' }), ctx); return !r.err && r.preg.edd === '2027-03-01' && O.obgGaDays(r.preg, '2027-03-01', CALC) === 280 && O.obgGaDays(r.preg, '2027-02-22', CALC) === 273; })());
ok('pregnancy validation: patient, LMP, future, G/P/A arithmetic, cycle', (() => {
  const e = o => { const db = db0(); return O.obgSavePreg(db, 'g1', preg(o), ctx).err || ''; };
  return /patient/.test(e({ pid: '' })) && /LMP/.test(e({ lmp: '' })) && /future/.test(e({ lmp: '2027-01-01' })) && /gravida/.test(e({ g: '2', p: '1', a: '1' })) && /at least 1/.test(e({ g: '0', p: '0' })) && /whole number/.test(e({ p: '1.5' })) && /Cycle/.test(e({ cycle: '5' })) && /no longer/.test(e({ pid: 'zz' })) && e() === '';
})());
const sch = { contacts: [{ id: 'c1', label: 'C1', fromWk: 0, toWk: 12 }, { id: 'c2', label: 'C2', fromWk: 14, toWk: 26 }, { id: 'c3', label: 'C3', fromWk: 28, toWk: 34 }] };
ok('contacts: done / due / overdue / upcoming by GA', (() => {
  const s = O.obgContacts(sch, 20 * 7, [{ id: 'v1', ga: 10 * 7 }]).map(c => c.status).join();
  const s2 = O.obgContacts(sch, 27 * 7, [{ id: 'v1', ga: 10 * 7 }]).map(c => c.status).join();
  const s3 = O.obgContacts(sch, 30 * 7, []).map(c => c.status).join();
  return s === 'done,due,upcoming' && s2 === 'done,overdue,upcoming' && s3 === 'overdue,overdue,due';
})());
ok('contact window ends at toWk + 6 days; an explicit contactId wins', O.obgContacts(sch, 12 * 7 + 6, [])[0].status === 'due' && O.obgContacts(sch, 12 * 7 + 7, [])[0].status === 'overdue' && O.obgContacts(sch, 30 * 7, [{ id: 'v', ga: 30 * 7, contactId: 'c2' }])[1].status === 'done');
ok('contacts with the real India schedule', O.obgContacts(O.obgSchedule(OBG_FLOW.anc, 'india'), 15 * 7, []).map(c => c.status).join() === 'overdue,due,upcoming,upcoming');
ok('checks due: first visit only, every (with window), once until done', (() => {
  const C = OBG_FLOW.anc.checks, at = (ga, prev) => O.obgChecksDue(C, ga, prev).map(c => c.id);
  const first = at(8 * 7, []), later = at(25 * 7, [{ checks: {} }]), done = at(25 * 7, [{ checks: { ogtt2: true } }]);
  return first.includes('bgrh') && first.includes('fa') && !first.includes('ifa') && !later.includes('bgrh') && later.includes('ogtt2') && later.includes('ifa') && !later.includes('fa') && !done.includes('ogtt2') && at(30 * 7, [{}]).includes('fm');
})());
ok('ANC alerts only from pack rules (pack flags BP ≥140/90 and Hb <11; none = record only)', O.obgAncAlerts(OBG_FLOW.anc, { sbp: 170, dbp: 115 }).length === 2 && O.obgAncAlerts(OBG_FLOW.anc, { sbp: 120, dbp: 80, hb: 11.5 }).length === 0 && O.obgAncAlerts(OBG_FLOW.anc, { hb: 9 }).length === 1 && O.obgAncAlerts({}, { sbp: 170 }).length === 0 && O.obgAncAlerts({ alerts: [{ field: 'sbp', alert: { gte: 140 }, text: 'BP high' }] }, { sbp: 150 })[0] === 'BP high');
ok('ANC visit: GA stored, BP pair, typo guards, future date', (() => {
  const db = db0(); O.obgSavePreg(db, 'g1', preg(), ctx);
  const s = d => O.obgSaveAnc(db, 'v' + Math.random(), 'g1', Object.assign({ date: '2026-09-01' }, d), ctx);
  const r = s({ sbp: '120', dbp: '80', checks: { bp: true }, danger: { fever: true }, dangerAsked: true });
  return !r.err && r.anc.ga === O.obgGaDays(db.obg.pregs[0], '2026-09-01', CALC) && r.anc.pregId === 'g1' && r.anc.pid === 'p1' && r.anc.danger.fever && r.anc.dangerAsked
    && /both/.test(s({ sbp: '120' }).err) && /lower/.test(s({ sbp: '80', dbp: '90' }).err) && /looks wrong/.test(s({ hb: '110' }).err) && /future/.test(s({ date: '2027-01-01' }).err) && /before the LMP/.test(s({ date: '2026-06-01' }).err);
})());

/* ---------- Labour Care Guide ---------- */
const F = OBG_FLOW.lcg;
ok('rule check: lt / gte / in, blank never alerts', O.obgRuleHit({ lt: 110, gte: 160 }, 100) && O.obgRuleHit({ lt: 110, gte: 160 }, 160) && !O.obgRuleHit({ lt: 110, gte: 160 }, 140) && O.obgRuleHit({ in: ['N'] }, 'N') && !O.obgRuleHit({ in: ['N'] }, '') && !O.obgRuleHit({ gt: 5 }, null));
ok('row alerts from pack fields (FHR 165, posture supine, contractions 2)', JSON.stringify(O.obgRowAlerts(F, { vals: { fhr: 165, posture: 'SP', contractions: 2, sbp: 120 } }).sort()) === JSON.stringify(['contractions', 'fhr', 'posture']));
ok('cervix field found by id', O.obgCervixId(F) === 'cervix');
const ob = (id, t, cx, x) => ({ id, t: '2026-12-26T' + t, vals: Object.assign({ cervix: cx }, x || {}) });
ok('cervix alert: 5 cm for the pack hours alerts; progress resets', (() => {
  const a = O.obgCervixAlerts(F, [ob('a', '01:00', 5), ob('b', '05:00', 5), ob('c', '07:00', 5), ob('d', '08:00', 6)], '2026-12-26T09:00');
  return !a.rows.a && !a.rows.b && /5 cm for 6 h/.test(a.rows.c) && !a.rows.d && a.current.cm === 6 && a.current.limit === F.cervixAlertHours[6] && a.current.alert === false;
})());
ok('cervix alert: current alert from "now" at the same dilatation', (() => { const a = O.obgCervixAlerts(F, [ob('a', '01:00', 8)], '2026-12-26T03:30'); return a.current.alert === true && a.current.hours === 2.5; })());
ok('cervix alert hours come from data (fixture)', !!O.obgCervixAlerts({ fields: [{ id: 'cervix' }], cervixAlertHours: { 5: 1 } }, [ob('a', '01:00', 5), ob('b', '02:00', 5)], '').rows.b);
ok('second stage: alert at the parity limit from data', (() => {
  const L = { parity: 'nullip', fullAt: '2026-12-26T06:00' };
  const a = O.obgSecondStage(F, L, [], '2026-12-26T08:59'), b = O.obgSecondStage(F, L, [], '2026-12-26T09:00'), c = O.obgSecondStage(F, Object.assign({}, L, { parity: 'multip' }), [], '2026-12-26T08:00');
  return a.alert === false && b.alert === true && b.limit === 3 && c.alert === true && c.limit === 2 && O.obgSecondStage(F, { parity: 'nullip' }, [], '2026-12-26T09:00') === null;
})());
ok('plot points: hours since start and alert flag', (() => { const p = O.obgPlotPoints(F, { activeAt: '2026-12-26T01:00' }, [ob('b', '07:00', 5), ob('a', '01:00', 5)]); return p.length === 2 && p[0].x === 0 && p[1].x === 6 && p[1].alert && !p[0].alert; })());
ok('labour start + observation: validation and save', (() => {
  const db = db0(); O.obgSavePreg(db, 'g1', preg(), ctx);
  const e1 = O.obgSaveLcg(db, 'l1', { pregId: 'g1', activeAt: '2026-12-26T01:00', parity: '' }, ctx).err;
  const r = O.obgSaveLcg(db, 'l1', { pregId: 'g1', activeAt: '2026-12-26T01:00', parity: 'nullip' }, ctx);
  const bad = O.obgSaveObs(db, 'l1', 'r1', '2026-12-26T00:30', { fhr: '140' }, '', F, ctx).err, sel = O.obgSaveObs(db, 'l1', 'r1', '2026-12-26T02:00', { posture: 'XX' }, '', F, ctx).err, none = O.obgSaveObs(db, 'l1', 'r1', '2026-12-26T02:00', {}, '', F, ctx).err;
  const g = O.obgSaveObs(db, 'l1', 'r1', '2026-12-26T02:00', { fhr: '165', posture: 'SP', cervix: '5', unknown: '1' }, 'call senior', F, ctx);
  return /parous/.test(e1) && !r.err && r.lcg.pid === 'p1' && /before the active/.test(bad) && /list/.test(sel) && /at least one/.test(none) && !g.err && JSON.stringify(Object.entries(g.row.vals).sort()) === '[["cervix",5],["fhr",165],["posture","SP"]]' && g.row.plan === 'call senior';
})());

/* ---------- delivery and the linked logbook entry ---------- */
ok('mode → logbook procedure by name prefix; role from expected role', O.obgModeProc('svd', OBG_NMC.procedures) === NVD && O.obgModeProc('lscs_em', OBG_NMC.procedures) === LSCS && O.obgModeProc('breech', OBG_NMC.procedures) === '' && O.obgRoleFor(NVD, OBG_NMC.procedureMeta) === 'Performed');
ok('Robson via the pack calculator group(), with subgroup', O.obgRobson(CALC, { fet: '1', pres: 'ceph', ga: 'term', par: '0', onset: 'ind' }) === '2a' && O.obgRobson(CALC, { fet: '2' }) === '8' && O.obgRobson(CALC, {}) === '');
ok('birth weight: LBW and band from data', (() => { const a = O.obgBwInfo(OBG_FLOW.delivery, 2400), b = O.obgBwInfo(OBG_FLOW.delivery, 2500), c = O.obgBwInfo(OBG_FLOW.delivery, 999), d = O.obgBwInfo(OBG_FLOW.delivery, 1000); return a.lbw && a.band === 'Low birth weight' && !b.lbw && b.band === 'Normal birth weight' && c.band === 'Extremely low birth weight' && d.band === 'Very low birth weight'; })());
ok('delivery saved with exactly one linked logbook entry', (() => {
  const db = mkDel(), d = db.obg.dels[0], e = db.logbook.find(l => l.delId === 'd1');
  return db.logbook.length === 2 && e.id === 'del-d1' && e.proc === NVD && e.role === 'Performed' && e.pid === 'p1' && e.indication === 'Spontaneous vaginal delivery' && e.year === 'JR2' && e.cat === 'Obstetric'
    && /^\[Labour room: Spontaneous vaginal delivery, Robson 2a\]$/.test(e.notes) && !/private|350/.test(e.notes) && d.robson === '2a' && d.logId === 'del-d1' && !d.amtsl.bogus && d.bw === 2400;
})());
ok('delivery validation', (() => {
  const e = o => { const db = db0(); return O.obgSaveDel(db, 'd1', del(o), ctx).err || ''; };
  return /mode/.test(e({ mode: 'x' })) && /procedure/.test(e({ proc: '' })) && /role/.test(e({ role: '' })) && /future/.test(e({ date: '2027-01-01' })) && /outcome/.test(e({ outcome: 'zz' })) && /tear/.test(e({ tear: '9' })) && /Birth weight/.test(e({ bw: '2.5' })) && /APGAR/.test(e({ apgar1: '11' })) && /Blood loss/.test(e({ bloodMl: '-1' })) && /no longer/.test(e({ pid: 'zz' }));
})());
ok('edit keeps one entry; user text outside the block kept', (() => { const db = mkDel(), e = db.logbook[1]; e.notes = 'mine ' + e.notes; O.obgSaveDel(db, 'd1', del({ mode: 'lscs_em', proc: LSCS }), ctx); return db.logbook.length === 2 && e.proc === LSCS && /^mine \[Labour room: LSCS – emergency/.test(e.notes); })());
ok('logbook edit pulls back to the delivery; edit checks', (() => { const db = mkDel(), e = db.logbook[1]; Object.assign(e, { role: 'Assisted', supervisor: 'Dr X', date: '2026-12-19' }); O.obgPullLog(db, e); const d = db.obg.dels[0]; return d.role === 'Assisted' && d.supervisor === 'Dr X' && d.date === '2026-12-19' && /future/.test(O.obgLogEditErr(db, e, { role: 'Assisted', date: '2027-01-01' }, T)) && O.obgLogEditErr(db, db.logbook[0], {}, T) === ''; })());
ok('signed entry freezes the shared fields (lock freeze)', (() => {
  const db = mkDel(); sign(db.logbook[1]);
  const frozen = ['role', 'date', 'supervisor', 'pid', 'mode'].map(k => O.obgSaveDel(db, 'd1', del({ [k]: { role: 'Assisted', date: '2026-12-19', supervisor: 'Dr Y', pid: 'p2', mode: 'vbac' }[k] }), ctx).err);
  const okEdit = O.obgSaveDel(db, 'd1', del({ bw: '3000', apgar5: '10' }), ctx);
  return frozen.every(x => /signed/.test(x)) && !okEdit.err && db.obg.dels[0].bw === 3000 && db.logbook[1].signedBy === 'Dr K' && O.obgDeleteDel(db, 'd1').err && O.obgLocked(db, 'd1');
})());
ok('signed entry is never modified by a save', (() => { const db = mkDel(); sign(db.logbook[1]); const before = JSON.stringify(db.logbook[1]); O.obgSaveDel(db, 'd1', del({ bw: '3100' }), ctx); return JSON.stringify(db.logbook[1]) === before; })());
ok('delete removes the unsigned entry and unlinks PPH', (() => { const db = mkDel(); db.obg.pphs.push({ id: 'h1', pid: 'p1', delId: 'd1', birthAt: '', losses: [], vitals: [], steps: {} }); const r = O.obgDeleteDel(db, 'd1'); return r.ok && db.logbook.length === 1 && !db.obg.dels.length && db.obg.pphs[0].delId === ''; })());
ok('saving a delivery for a pregnancy closes the pregnancy', (() => { const db = db0(); O.obgSavePreg(db, 'g1', preg(), ctx); O.obgSaveDel(db, 'd1', del({ pregId: 'g1' }), ctx); return db.obg.pregs[0].status === 'closed' && db.obg.dels[0].pregId === 'g1'; })());

/* ---------- patient delete ---------- */
ok('patient delete: OBG records go, delivery stays unlinked without notes, time of birth or birth weight', (() => {
  const db = db0(); O.obgSavePreg(db, 'g1', preg(), ctx); O.obgSaveAnc(db, 'v1', 'g1', { date: '2026-09-01' }, ctx); O.obgSaveLcg(db, 'l1', { pregId: 'g1', activeAt: '2026-12-20T01:00', parity: 'nullip' }, ctx); O.obgSaveDel(db, 'd1', del({ pregId: 'g1' }), ctx);
  db.obg.pphs.push({ id: 'h1', pid: 'p1', delId: 'd1', birthAt: '', losses: [], vitals: [], steps: {} });
  const n1 = O.obgDropPatient(db, 'p1'), d = db.obg.dels[0];
  return n1 === 4 && !db.obg.pregs.length && !db.obg.ancs.length && !db.obg.lcg.length && !db.obg.pphs.length && d.pid === '' && d.pregId === '' && d.notes === '' && d.time === '' && d.bw === null && d.date === '2026-12-20' && d.mode === 'svd' && d.logId === 'del-d1' && db.logbook.find(l => l.delId).role === 'Performed';
})());

/* ---------- PPH ---------- */
ok('PPH cumulative loss and timer', (() => { const p = { birthAt: '2026-12-26T01:00', losses: [{ ml: 300 }, { ml: 250 }, { ml: null }] }; return O.obgPphLoss(p) === 550 && O.obgPphMinutes(p, '2026-12-26T02:25') === 85 && O.obgPphMinutes({ birthAt: '' }, '2026-12-26T02:25') === null; })());
ok('PPH severity from the pack band and classification', (() => { const a = O.obgPphSeverity(600, cls, CALC), b = O.obgPphSeverity(2500, cls, CALC), c = O.obgPphSeverity(0, cls, CALC); return a.item && a.item.id === 'minor' && b.item.id === 'severe' && !c.item && c.band === ''; })());
ok('PPH trigger and abnormal vitals from pack rules', (() => {
  const P = OBG_FLOW.pph, abn = O.obgVitalsAbn(P, { hr: 120, sbp: 90, dbp: 50 }, CALC), none = O.obgVitalsAbn(P, { hr: 80, sbp: 120, dbp: 80 }, CALC);
  return abn.length === 4 && abn.some(x => /Shock index 1\.33/.test(x)) && !none.length && O.obgPphTrigger(P, 500, false) !== '' && O.obgPphTrigger(P, 350, true) !== '' && O.obgPphTrigger(P, 350, false) === '';
})());
ok('shock index reuses OBG_CALC, 2 decimals', O.obgSi2(O.obgShock(CALC, 110, 100).si) === '1.10' && O.obgShock(CALC, 0, 100) === null);
ok('PPH step tick / untick with time; unknown steps ignored; minutes after birth', (() => { const p = { birthAt: '2026-12-26T01:00', steps: {} }; O.obgPphTick(OBG_FLOW.pph, p, 'txa', '2026-12-26T01:40'); const a = O.obgStepAfter(p, 'txa'); O.obgPphTick(OBG_FLOW.pph, p, 'nope', NOW); const keys = Object.keys(p.steps).join(); O.obgPphTick(OBG_FLOW.pph, p, 'txa', NOW); return a === 40 && keys === 'txa' && !p.steps.txa; })());
ok('timed-step hint only when the pack gives a window', O.obgStepHint({ id: 'txa' }, { birthAt: '2026-12-26T01:00', steps: {} }, '2026-12-26T02:00') === '' && /120 min left of the 180/.test(O.obgStepHint({ id: 'txa', withinMin: 180 }, { birthAt: '2026-12-26T01:00', steps: {} }, '2026-12-26T02:00')));

/* ---------- prints ---------- */
ok('delivery summary de-identified by default', (() => { const db = mkDel(), s = O.obgDelDoc(db.obg.dels[0], db.patients[0], { cls, flow: OBG_FLOW.delivery }), t = JSON.stringify(s); return !/Asha|U1/.test(t) && /DEL-/.test(t) && /low birth weight/.test(t) && /Robson/.test(t) && !/typed private/.test(t); })());
ok('delivery summary with identifiers when asked', (() => { const db = mkDel(), t = JSON.stringify(O.obgDelDoc(db.obg.dels[0], db.patients[0], { ident: true, cls, flow: OBG_FLOW.delivery })); return /Asha Testname/.test(t) && /U1/.test(t); })());
ok('PPH summary: loss, shock index, steps', (() => { const x = { id: 'h1', birthAt: '2026-12-26T01:00', losses: [{ id: 'a', t: '2026-12-26T01:10', ml: 600 }], vitals: [{ id: 'v', t: '2026-12-26T01:15', hr: 110, sbp: 100, dbp: 60 }], steps: { txa: '2026-12-26T01:30' }, notes: '' }, t = JSON.stringify(O.obgPphDoc(x, { name: 'Asha', uhid: 'U1' }, { cls, calc: CALC, flow: OBG_FLOW.pph })); return /600 mL/.test(t) && /shock index 1\.10/.test(t) && /30 min after birth/.test(t) && /Minor PPH/.test(t) && !/Asha/.test(t); })());

/* ---------- calculators (#44) ---------- */
ok('EDD by date input with its own result lines', (() => { const r = O.obgCalcRun('EDD', CALC.EDD, { lmp: '2026-07-01', cycle: '' }, T); return /^EDD /.test(r.main) && /^GA today/.test(r.sub) && /EDD/.test(r.band) && O.obgCalcRun('EDD', CALC.EDD, { lmp: '' }, T).incomplete; })());
ok('CRL, shock index (2 decimals), Ganzoni, methotrexate have their own result', /^GA \d+w\dd/.test(O.obgCalcRun('CRL', CALC.CRL, { crl: '60' }, T).main) && O.obgCalcRun('ShockIndex', CALC.ShockIndex, { hr: '90', sbp: '90' }, T).main === 'Shock index 1.00' && /^Iron deficit \d+ mg$/.test(O.obgCalcRun('Ganzoni', CALC.Ganzoni, { wt: '60', hb: '8', target: '11' }, T).main) && /^Methotrexate \d+ mg$/.test(O.obgCalcRun('MTXdose', CALC.MTXdose, { ht: '160', wt: '60' }, T).main));
ok('Robson shows the subgroup via group()', O.obgCalcRun('Robson', CALC.Robson, { fet: '1', pres: 'ceph', ga: 'term', par: '1', scar: '0', onset: 'cs' }, T).main === 'Group 4b');
ok('modified Bishop hidden (Q15)', O.OBG_CALC_HIDDEN.includes('ModBishop'));

/* ---------- fix round (Lead): limits, guards, procedure groups, patient move, print ---------- */
const A = OBG_FLOW.anc;
ok('GA limits come from OBG_FLOW.anc.gaLimitsWk', A.gaLimitsWk.postTerm === 42 && A.gaLimitsWk.max === 45);
ok('active pregnancy: GA below 0 or above the max refused; post-term warns', (() => {
  const e = o => { const db = db0(); const r = O.obgSavePreg(db, 'g1', preg(o), ctx); return r; };
  const far = e({ dating: 'usg', usgEdd: '2028-06-01' }), past = e({ lmp: O.obgAddDays(T, -800) }), pt = e({ lmp: O.obgAddDays(T, -43 * 7) }), okk = e({ lmp: O.obgAddDays(T, -41 * 7) }), back = e({ dating: 'usg', usgEdd: '2026-01-01' });
  return /below 0 weeks/.test(far.err) && /more than 45 weeks/.test(past.err) && /more than 45 weeks/.test(back.err) && !pt.err && /post-term/.test(pt.warn) && !okk.err && okk.warn === '';
})());
ok('closed pregnancy: GA limits not applied on edit', (() => { const db = db0(); O.obgSavePreg(db, 'g1', preg(), ctx); db.obg.pregs[0].status = 'closed'; const r = O.obgSavePreg(db, 'g1', preg({ lmp: O.obgAddDays(T, -800) }), ctx); return !r.err; })());
ok('cycle range from data matches OBG_CALC.EDD clamp: 20 and 60 accepted, 19 / 61 / 28.5 refused', (() => {
  const e = c => { const db = db0(); return O.obgSavePreg(db, 'g1', preg({ cycle: c }), ctx).err || ''; };
  const clampLo = CALC.EDD.info({ lmp: '2026-07-01', cycle: 19, today: T }).cycle, clampHi = CALC.EDD.info({ lmp: '2026-07-01', cycle: 61, today: T }).cycle;
  return e('20') === '' && e('60') === '' && /outside 20–60/.test(e('19')) && /outside 20–60/.test(e('61')) && /whole days/.test(e('28.5')) && clampLo === A.cycleDays.min && clampHi === A.cycleDays.max;
})());
ok('LCG typo guards refuse impossible values', (() => {
  const g = (k, v) => O.obgObsClean(F, { [k]: v }).err || '';
  return /looks wrong/.test(g('fhr', '300')) && /looks wrong/.test(g('pulse', '15')) && /looks wrong/.test(g('sbp', '400')) && /looks wrong/.test(g('dbp', '10')) && /looks wrong/.test(g('temp', '98.6')) && /looks wrong/.test(g('cervix', '11')) && /looks wrong/.test(g('contractions', '12')) && /looks wrong/.test(g('contractionSec', '250')) && g('fhr', '140') === '' && g('cervix', '0') === '' && g('temp', '37.2') === '';
})());
ok('LCG: observation times in the future refused (5 min skew allowed); start and full dilatation too', (() => {
  const db = db0(); O.obgSavePreg(db, 'g1', preg(), ctx); const c2 = Object.assign({}, ctx, { local: '2026-12-26T10:00' });
  const st = O.obgSaveLcg(db, 'l1', { pregId: 'g1', activeAt: '2026-12-26T10:30', parity: 'nullip' }, c2).err; O.obgSaveLcg(db, 'l1', { pregId: 'g1', activeAt: '2026-12-26T04:00', parity: 'nullip' }, c2);
  const fu = O.obgSaveLcg(db, 'l1', { pregId: 'g1', activeAt: '2026-12-26T04:00', parity: 'nullip', fullAt: '2026-12-26T11:00' }, c2).err;
  const a = O.obgSaveObs(db, 'l1', 'r1', '2026-12-26T10:06', { fhr: '140' }, '', F, c2).err, b = O.obgSaveObs(db, 'l1', 'r2', '2026-12-26T10:05', { fhr: '140' }, '', F, c2).err;
  return /future/.test(st) && /future/.test(fu) && /future/.test(a) && !b;
})());
ok('after full dilatation the first-stage cervix alert is hidden', (() => {
  const obs = [ob('a', '01:00', 5), ob('b', '07:00', 5)], open = O.obgCervixAlerts(F, obs, '2026-12-26T08:00'), full = O.obgCervixAlerts(F, obs, '2026-12-26T08:00', '2026-12-26T06:30');
  return open.current.alert && !!open.rows.b && full.current === null && !full.rows.b;
})());
ok('second stage starts automatically at the pack full-dilatation value', (() => { const s2 = O.obgSecondStage(F, { parity: 'nullip' }, [ob('a', '01:00', 8), ob('b', '04:00', F.fullDilatationCm)], '2026-12-26T07:00'); return s2 && s2.start === '2026-12-26T04:00' && s2.alert; })());
ok('PPH: 0 mL, blank, negative, absurd and future entries refused', /more than 0/.test(O.obgLossErr('0', '2026-12-26T09:00', '2026-12-26T10:00')) && /mL/.test(O.obgLossErr('', '2026-12-26T09:00')) && /more than 0/.test(O.obgLossErr('-5', '2026-12-26T09:00')) && /30000/.test(O.obgLossErr('40000', '2026-12-26T09:00')) && /future/.test(O.obgLossErr('100', '2026-12-26T11:00', '2026-12-26T10:00')) && O.obgLossErr('100', '2026-12-26T09:00', '2026-12-26T10:00') === '');
ok('TXA window hint now from data (withinMin on the txa step)', /min left of the 180 min window/.test(O.obgStepHint(OBG_FLOW.pph.steps.find(x => x.id === 'txa'), { birthAt: '2026-12-26T01:00', steps: {} }, '2026-12-26T02:00')));
ok('ANC alerts from the pack: SBP, DBP and Hb flags; 139/89 + Hb 11 none', O.obgAncAlerts(A, { sbp: 150, dbp: 100, hb: 10.2 }).length === 3 && O.obgAncAlerts(A, { sbp: 139, dbp: 89, hb: 11 }).length === 0);
ok('delivery procedures limited to the obstetric groups', (() => { const L = O.obgDelProcs(OBG_NMC.procedures); return L.length > 3 && L.every(p => ['Obstetric', 'Operative obstetrics'].includes(p[1])) && !L.some(p => /steril|MTP|hysterectomy \(|D&C/i.test(p[0]) && p[1] !== 'Operative obstetrics'); })());
ok('delivery with a non-obstetric procedure refused (when the pack list is given); a saved one stays allowed', (() => {
  const c2 = Object.assign({}, ctx, { procedures: OBG_NMC.procedures }), db = db0(), MTP = OBG_NMC.procedures.find(p => p[1] === 'Family planning')[0];
  const bad = O.obgSaveDel(db, 'd1', del({ proc: MTP }), c2).err, db2 = db0(); O.obgSaveDel(db2, 'd1', del({ proc: MTP }), ctx); const kept = O.obgSaveDel(db2, 'd1', del({ proc: MTP, bw: '3000' }), c2).err;
  return /obstetric procedure/.test(bad) && !kept;
})());
ok('moving a pregnancy to another patient moves its delivery and relinks the unsigned logbook entry', (() => {
  const db = db0(); O.obgSavePreg(db, 'g1', preg(), ctx); O.obgSaveDel(db, 'd1', del({ pregId: 'g1' }), ctx); db.obg.pphs.push({ id: 'h1', pid: 'p1', delId: 'd1', birthAt: '', losses: [], vitals: [], steps: {} });
  const r = O.obgSavePreg(db, 'g1', preg({ pid: 'p2' }), ctx); const d = db.obg.dels[0], e = O.obgLogOf(db, 'd1');
  return !r.err && d.pid === 'p2' && e.pid === 'p2' && db.obg.pphs[0].pid === 'p2';
})());
ok('patient change refused when a delivery of the pregnancy is signed', (() => {
  const db = db0(); O.obgSavePreg(db, 'g1', preg(), ctx); O.obgSaveDel(db, 'd1', del({ pregId: 'g1' }), ctx); sign(O.obgLogOf(db, 'd1'));
  const r = O.obgSavePreg(db, 'g1', preg({ pid: 'p2' }), ctx); return /signed/.test(r.err) && db.obg.dels[0].pid === 'p1' && O.obgLogOf(db, 'd1').pid === 'p1';
})());
ok('de-identified delivery print: month only, no date or time; identified print keeps the time', (() => { const db = mkDel(), d = db.obg.dels[0], a = JSON.stringify(O.obgDelDoc(d, db.patients[0], { cls, flow: OBG_FLOW.delivery })), b = JSON.stringify(O.obgDelDoc(d, db.patients[0], { ident: true, cls, flow: OBG_FLOW.delivery })); return !/03:10|2026-12-20/.test(a) && /Month of birth","2026-12"/.test(a) && /2026-12-20 03:10/.test(b); })());

/* ---------- sync ---------- */
const src = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const sy = src('sync.js'), block = sy.slice(sy.indexOf('const SYNC_COLLS'), sy.indexOf('const syncPayload'));
const box = vm.createContext({});
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*$/mg, '');
vm.runInContext([src('depts/compliance.js'), src('med-core.js'), src('depts/obg-calc.js'), src('surg-core.js'), src('obg-core.js'), block, 'this.mergeDB = mergeDB;'].map(strip).join('\n'), box);
const full = d => Object.assign({ settings: {}, templates: {}, checks: {}, visits: [], scores: [], pins: [], photos: [], inv: [], reminders: [], formulary: [] }, d);
const merge = (b, l, r) => box.mergeDB(J(b), J(l), J(r));
const base = full(mkDel());
const two = f => { const a = J(base), b = J(base); f(a, b); return [a, b]; };
const both = (b0, a, b, test) => test(merge(b0, a, b)) && test(merge(b0, b, a));
const obsRow = (id, t) => ({ id, t, vals: { fhr: 140 }, plan: '', updatedAt: NOW });
ok('sync: labour observations added on both phones merge per row', (() => {
  const b0 = J(base); O.obgSavePreg(b0, 'g1', preg(), ctx); O.obgSaveLcg(b0, 'l1', { pregId: 'g1', activeAt: '2026-12-20T01:00', parity: 'nullip' }, ctx);
  const a = J(b0), b = J(b0); a.obg.lcg[0].obs.push(obsRow('r1', '2026-12-20T02:00')); b.obg.lcg[0].obs.push(obsRow('r2', '2026-12-20T02:30'));
  return both(b0, a, b, m => m.obg.lcg[0].obs.map(r => r.id).sort().join() === 'r1,r2');
})());
ok('sync: PPH losses and steps from both phones survive', (() => {
  const b0 = J(base); O.obgData(b0, true).pphs.push({ id: 'h1', pid: 'p1', delId: 'd1', birthAt: '2026-12-20T03:10', losses: [], vitals: [], steps: {}, notes: '' });
  const a = J(b0), b = J(b0); a.obg.pphs[0].losses.push({ id: 'x1', t: '2026-12-20T03:20', ml: 300 }); a.obg.pphs[0].steps.txa = '2026-12-20T03:30';
  b.obg.pphs[0].losses.push({ id: 'x2', t: '2026-12-20T03:25', ml: 200 }); b.obg.pphs[0].steps.massage = '2026-12-20T03:21';
  return both(b0, a, b, m => O.obgPphLoss(m.obg.pphs[0]) === 500 && Object.keys(m.obg.pphs[0].steps).sort().join() === 'massage,txa');
})());
ok('sync: same delivery edited on both merges per field, entry follows', both(base, ...two((a, b) => { O.obgSaveDel(a, 'd1', del({ role: 'Assisted' }), ctx); O.obgSaveDel(b, 'd1', del({ supervisor: 'Dr New', bw: '3000' }), ctx); }), m => { const d = m.obg.dels[0], e = m.logbook.find(l => l.delId); return d.role === 'Assisted' && d.supervisor === 'Dr New' && d.bw === 3000 && e.role === 'Assisted' && e.supervisor === 'Dr New' && m.logbook.length === 2; }));
ok('sync: delivery deleted on one phone takes its unsigned entry', both(base, ...two(a => { O.obgDeleteDel(a, 'd1'); }), m => !m.obg.dels.length && m.logbook.map(l => l.id).join() === 'direct'));
ok('sync: deleted on one phone but signed on the other stays', both(base, ...two((a, b) => { O.obgDeleteDel(a, 'd1'); sign(b.logbook[1]); }), m => m.obg.dels.length === 1 && m.logbook.find(l => l.delId).signedBy === 'Dr K'));
ok('sync: signed entry wins over a delivery edited on the other phone', both(base, ...two((a, b) => { O.obgSaveDel(a, 'd1', del({ role: 'Assisted', bw: '3200' }), ctx); sign(b.logbook[1]); }), m => { const d = m.obg.dels[0], e = m.logbook.find(l => l.delId); return e.role === 'Performed' && e.signedBy && d.role === 'Performed' && d.bw === 3200; }));
ok('sync: patient deleted on one phone: their OBG records dropped, delivery unlinked', (() => {
  const b0 = J(base); O.obgSavePreg(b0, 'g1', preg(), ctx);
  const a = J(b0), b = J(b0); a.patients = a.patients.filter(p => p.id !== 'p1'); O.obgDropPatient(a, 'p1'); a.logbook.forEach(l => { if (l.pid === 'p1') l.pid = null; });
  O.obgSaveAnc(b, 'v9', 'g1', { date: '2026-09-01' }, ctx);
  return both(b0, a, b, m => !m.obg.pregs.length && !m.obg.ancs.length && m.obg.dels[0].pid === '' && m.obg.dels[0].notes === '' && m.obg.dels[0].time === '' && m.obg.dels[0].bw === null && !m.logbook.find(l => l.delId).pid);
})());
ok('sync: malformed remote obg keeps the local side', (() => { const a = J(base), b = J(base); b.obg = 'junk'; const m = merge(base, a, b); return m.obg.dels.length === 1; })());
ok('sync: no D.obg on either side adds none', (() => { const x = full(db0()); return !('obg' in merge(x, x, x)); })());

console.log(fails ? fails + ' FAILED of ' + n : 'ALL ' + n + ' PASS');
