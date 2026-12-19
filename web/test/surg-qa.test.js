/* Surgery QA (added by qa-tester, PR #39): random two-phone histories through mergeDB, checked against link and signed-entry
   invariants in both merge orders; and the allergy contradiction warning. Node only: node web/test/surg-qa.test.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/^if \(typeof module[^\n]*$/gm, '');
const sync = src('sync.js'), block = sync.slice(sync.indexOf('const SYNC_COLLS'), sync.indexOf('const syncPayload'));
const box = vm.createContext({});
vm.runInContext([src('depts/compliance.js'), src('med-core.js'), src('depts/surgery-who.js'), src('depts/surgery-data.js'), src('surg-core.js'), block,
  'Object.assign(this, { mergeDB, isLocked, SURG_WHO, SURG_DATA, SURG_LISTS, SURG_ROLES, SURG_SIDES, surgData, surgSaveOt, surgDeleteOt, surgLinkLog, surgPullLog, surgLogOf, surgWhoTap, surgDropPatient, surgAllergyClash });'].join('\n'), box);
let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c || x === undefined ? '' : ' :: ' + String(x).slice(0, 400))); if (!c) { fails++; process.exitCode = 1; } };
const J = x => JSON.parse(JSON.stringify(x));
let s = 7, clock = 0, seq = 0, merges = 0, signedSeen = 0;
const rnd = n => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return Math.floor(s / 65536) % n; }, pick = a => a[rnd(a.length)];
const ctx = () => ({ now: new Date(Date.UTC(2026, 11, 1) + clock++ * 60000).toISOString(), today: '2026-12-19', cls: box.SURG_DATA.classifications, cat: p => 'Cat ' + p, year: d => (d < '2026-12-02' ? 'JR1' : 'JR2') });
const blank = () => ({ settings: {}, templates: {}, checks: {}, patients: ['a', 'b', 'c'].map(id => ({ id })), visits: [], scores: [], pins: [], photos: [], logbook: [], inv: [], reminders: [], formulary: [] });
const data = () => ({ pid: pick(['', 'a', 'b', 'c']), proc: pick(['P1', 'P2', 'P3']), role: pick(box.SURG_ROLES), date: pick(['2026-12-01', '2026-12-02', '2026-12-03']), supervisor: pick(['X', 'Y']), side: pick([''].concat(box.SURG_SIDES)), dx: pick([[], [{ name: 'D1', icd10: 'K35' }]]), asa: pick(['', 'II']), notes: pick(['', 'n1']) });
function act(db) {
  const m = box.surgData(db, false), o = m.ots.length ? pick(m.ots) : null, k = rnd(10), e = o && box.surgLogOf(db, o.id);
  if (k < 2 || !o) return box.surgSaveOt(db, 'o' + seq++, data(), ctx());
  if (k === 2) return box.surgSaveOt(db, o.id, Object.assign({}, o, data()), ctx());
  if (k === 3) return box.surgDeleteOt(db, o.id);
  if (k === 4) { box.surgData(db, true).comps.push({ id: 'c' + seq++, pid: o.pid, otId: o.id, date: '2026-12-05', grade: pick(['I', 'IIIa']), d: false, text: 't' }); return box.surgLinkLog(db, o, ctx()); }
  if (k < 7) { const i = pick(box.SURG_WHO.phases.flatMap(p => p.items)); return box.surgWhoTap(box.SURG_WHO, db, o, i.key, pick(i.options)[0], ctx().now); }
  if (k === 7) { if (e && rnd(2)) Object.assign(e, { signedBy: 'S', signedAt: '2026-12-06' }); return; }
  if (k === 8) { if (e && !box.isLocked(e)) { e.role = pick(box.SURG_ROLES); box.surgPullLog(db, e); } return; }
  if (!rnd(3) && db.patients.length) { const id = pick(db.patients).id; db.patients = db.patients.filter(p => p.id !== id); box.surgDropPatient(db, id); for (const l of db.logbook) if (l.pid === id) l.pid = null; }
}
const bad = {}, b = (k, x) => { (bad[k] = bad[k] || []).push(x); };
for (let t = 0; t < 1500; t++) {
  const base = blank(); for (let i = 0; i < 6; i++) act(base);
  const L = J(base), R = J(base); for (let i = rnd(6); i--;) act(L); for (let i = rnd(6); i--;) act(R);
  const before = JSON.stringify([L, R]), B = rnd(6) ? base : null;
  for (const [x, y] of [[L, R], [R, L]]) {
    let out; try { out = J(box.mergeDB(B, x, y)); } catch (err) { b('throws', err.stack); continue; }
    if (!out.surg) continue; merges++;
    const m = out.surg, ops = new Map(m.ots.map(o => [o.id, o])), live = new Set(out.patients.map(p => p.id)), seen = new Set();
    for (const k of box.SURG_LISTS) if (new Set(m[k].map(r => r.id)).size !== m[k].length) b('duplicate record', t);
    for (const k of ['comps', 'checks', 'notes']) for (const r of m[k]) { const o = ops.get(r.otId); if (!o) b('orphan record', t); else if (o.pid !== r.pid) b('record on another patient than its operation', t); if (r.pid && !live.has(r.pid)) b('record of a deleted patient', t); }
    for (const e of out.logbook) { if (seen.has(e.otId)) b('two entries for one operation', t); seen.add(e.otId); const o = ops.get(e.otId); if (!o) { b('entry without operation', t); continue; }
      if (['proc', 'role', 'date', 'supervisor'].some(k => o[k] !== e[k])) b('operation and entry differ', JSON.stringify([o, e])); }
    for (const side of [x, y]) for (const e of side.logbook.filter(box.isLocked)) { signedSeen++; const g = out.logbook.find(z => z.id === e.id), other = (side === x ? y : x).logbook.find(z => z.id === e.id);
      if (!g) b('signed entry lost', t); else if (!(other && box.isLocked(other)) && JSON.stringify(Object.assign({}, g, { pid: 0 })) !== JSON.stringify(Object.assign({}, e, { pid: 0 }))) b('signed entry changed', t); }
  }
  if (JSON.stringify([L, R]) !== before) b('input edited in place', t);
}
ok(`random two-phone merges keep every invariant (${merges} merges, ${signedSeen} signed entries)`, !Object.keys(bad).length && merges > 2000 && signedSeen > 500, JSON.stringify(bad));

const no = { items: { si_allergy: 'no' } };
ok('allergy "No" with a recorded allergy warns', box.surgAllergyClash(no, { flags: ['Diabetic'], allergies: ['Penicillin'] }).some(x => /Penicillin/.test(x)));
ok('allergy "No" with only a safety flag (Diabetic, HIV+, Pregnant) does not warn', box.surgAllergyClash(no, { flags: ['Diabetic', 'HIV+', 'Pregnant'], allergies: ['None known'] }).length === 0, box.surgAllergyClash(no, { flags: ['Diabetic', 'HIV+', 'Pregnant'], allergies: ['None known'] }).join(', '));

/* security L4: patient deleted on one phone, operation unlinked on the other: the old note must not survive */
const b4 = blank(); box.surgSaveOt(b4, 'x1', Object.assign(data(), { pid: 'a', notes: '' }), ctx()); box.surgData(b4, true).notes.push({ id: 'nx', pid: 'a', otId: 'x1', findings: 'SECRET' });
const del = J(b4), unl = J(b4); del.patients = del.patients.filter(p => p.id !== 'a'); box.surgDropPatient(del, 'a'); for (const l of del.logbook) if (l.pid === 'a') l.pid = null;
unl.surg.ots[0].pid = ''; unl.surg.notes[0].pid = ''; for (const l of unl.logbook) l.pid = null;
for (const [x, y] of [[del, unl], [unl, del]]) ok('unlinked note of a deleted patient is dropped', !/SECRET/.test(JSON.stringify(box.mergeDB(b4, x, y))));
ok('note of a live patient unlinked on one phone is kept', /SECRET/.test(JSON.stringify(box.mergeDB(b4, J(b4), unl))));

/* security L1: typed procedure names never reach the shared batch counts */
const line = fs.readFileSync(path.join(__dirname, '../src/batch.js'), 'utf8').split('\n').find(l => l.startsWith('const myCounts'));
const counts = new Function('D', 'PROCEDURES', 'listDepts', line + '; return myCounts();')({ logbook: [{ proc: 'Punch', year: 'JR1', role: 'Performed' }, { proc: 'Hernia repair', year: 'JR1', role: 'Assisted' }, { proc: 'Excision Lakshmi UH-1', year: 'JR1', role: 'Performed' }] }, [['Punch']], () => [{ procedures: [['Hernia repair']] }, {}]);
ok('batch counts keep listed names and hide typed ones', counts.Punch.JR1.P === 1 && counts['Hernia repair'].JR1.A === 1 && counts.Other.JR1.P === 1 && !/Lakshmi/.test(JSON.stringify(counts)));
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
