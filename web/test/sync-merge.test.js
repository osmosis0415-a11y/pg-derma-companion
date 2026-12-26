/* Drive sync 3-way merge (mergeDB): signed logbook entries survive sync; D.nmc merge is defensive.
   node web/test/sync-merge.test.js — loads the pure merge block of sync.js into a sandbox. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const sync = src('sync.js'), block = sync.slice(sync.indexOf('const SYNC_COLLS'), sync.indexOf('const syncPayload'));
const ctx = vm.createContext({});
vm.runInContext(src('depts/compliance.js').replace(/^if \(typeof module[^\n]*$/m, '') + '\n' + block + '\nthis.mergeDB = mergeDB; this.mergeNmc = mergeNmc;', ctx);
const { mergeDB, mergeNmc } = ctx;
let fails = 0;
const eq = (n, e, g) => { const ok = JSON.stringify(e) === JSON.stringify(g); console.log((ok ? 'PASS ' : 'FAIL ') + n, ok ? '' : ('expected ' + JSON.stringify(e) + ' got ' + JSON.stringify(g))); if (!ok) { fails++; process.exitCode = 1; } };
const J = x => JSON.parse(JSON.stringify(x));
const db = (logbook, extra) => Object.assign({ settings: {}, templates: {}, checks: {}, patients: [], visits: [], scores: [], pins: [], photos: [], logbook, inv: [], reminders: [], formulary: [] }, extra || {});
const e1 = { id: 'e1', proc: 'Skin biopsy', date: '2026-11-30', role: 'Performed' };
const e1s = Object.assign({}, e1, { signedBy: 'Dr K', signedAt: '2026-12-05', signoff: 's1' });
const e1edit = Object.assign({}, e1, { role: 'Observed' });

/* locked wins */
eq('local signed vs remote unchanged -> signed', 'Dr K', mergeDB(db([e1]), db([e1s]), db([e1])).logbook[0].signedBy);
eq('local signed vs remote edited -> signed version wins', ['Performed', 'Dr K'], (x => [x.role, x.signedBy])(mergeDB(db([e1]), db([e1s]), db([e1edit])).logbook[0]));
eq('remote signed vs local edited -> signed version wins', ['Performed', 'Dr K'], (x => [x.role, x.signedBy])(mergeDB(db([e1]), db([e1edit]), db([e1s])).logbook[0]));
eq('remote delete of a locked entry is not applied', ['e1'], mergeDB(db([e1s]), db([e1s]), db([])).logbook.map(x => x.id));
eq('local delete of a locked entry is not applied either', ['e1'], mergeDB(db([e1s]), db([]), db([e1s])).logbook.map(x => x.id));
eq('unlocked entries keep normal merge: remote edit wins over unchanged local', 'Observed', mergeDB(db([e1]), db([e1]), db([e1edit])).logbook[0].role);
eq('unlocked entries keep normal merge: remote delete applies', [], mergeDB(db([e1]), db([e1]), db([])).logbook);
eq('other collections unchanged: remote delete of a patient applies', [], mergeDB(db([], { patients: [{ id: 'p', signedBy: 'x', signedAt: 'y' }] }), db([], { patients: [{ id: 'p', signedBy: 'x', signedAt: 'y' }] }), db([])).patients);
eq('no duplicates', 1, mergeDB(db([e1]), db([e1s]), db([e1s])).logbook.length);

/* mergeNmc hardening */
const good = { v: 1, drp: [{ id: 'd1', place: 'DH' }], competencies: { c1: { level: 'Independent' } }, signoffs: [] };
eq('malformed remote (string) keeps local', J(good), J(mergeNmc(null, good, 'oops')));
eq('malformed remote (array) keeps local', J(good), J(mergeNmc(null, good, [1, 2])));
eq('non-array remote field coerced, local records kept', [{ id: 'd1', place: 'DH' }], J(mergeNmc(null, good, Object.assign({}, good, { drp: 'x' })).drp));
eq('null / id-less records dropped instead of throwing', ['d1', 'd2'], J(mergeNmc(null, { drp: [null, { id: 'd1' }, 5, { x: 1 }] }, { drp: [{ id: 'd2' }] }).drp).map(x => x.id));
const evil = JSON.parse('{"__proto__":{"polluted":1},"constructor":{"x":1},"prototype":[{"id":"z"}],"competencies":{"__proto__":{"p":1},"c2":{"level":"Observed"}}}');
const m = mergeNmc(null, good, evil);
eq('prototype keys skipped at top level', [false, false, false], ['__proto__', 'constructor', 'prototype'].map(k => Object.prototype.hasOwnProperty.call(m, k)));
eq('prototype keys skipped inside objects', ['c1', 'c2'], Object.keys(m.competencies).sort());
eq('no prototype pollution', undefined, ({}).polluted);
eq('both sides edit different records -> both kept', ['d1', 'd2'], mergeNmc({ drp: [] }, { drp: [{ id: 'd1' }] }, { drp: [{ id: 'd2' }] }).drp.map(x => x.id).sort());
eq('mergeDB survives malformed remote nmc', 'DH', mergeDB(db([]), db([], { nmc: good }), db([], { nmc: 42 })).nmc.drp[0].place);

/* D.obg (OBG, beta): records merge per item; rows inside a record (labour observations) per row; ticks per key */
const ob0 = { v: 1, pregs: [{ id: 'g1', pid: 'p' }], ancs: [], lcg: [{ id: 'l1', pid: 'p', pregId: 'g1', obs: [] }], dels: [], pphs: [{ id: 'h1', pid: 'p', steps: {}, losses: [] }] };
const obA = J(ob0), obB = J(ob0);
obA.ancs.push({ id: 'v1', pid: 'p', pregId: 'g1' }); obB.ancs.push({ id: 'v2', pid: 'p', pregId: 'g1' });
obA.lcg[0].obs.push({ id: 'r1', t: '2026-12-26T01:00' }); obB.lcg[0].obs.push({ id: 'r2', t: '2026-12-26T01:30' });
obA.pphs[0].steps.txa = '2026-12-26T01:10'; obB.pphs[0].steps.massage = '2026-12-26T01:05'; obB.pphs[0].losses.push({ id: 'x', ml: 300 });
const om = mergeDB(db([], { obg: ob0 }), db([], { obg: obA }), db([], { obg: obB })).obg;
eq('obg: ANC visits added on both phones both kept', ['v1', 'v2'], om.ancs.map(x => x.id).sort());
eq('obg: labour observation rows merge per row', ['r1', 'r2'], om.lcg[0].obs.map(x => x.id).sort());
eq('obg: PPH steps merge per key, losses per row', [['massage', 'txa'], 1], [Object.keys(om.pphs[0].steps).sort(), om.pphs[0].losses.length]);
eq('obg: malformed remote keeps local', 1, mergeDB(db([], { obg: ob0 }), db([], { obg: obA }), db([], { obg: 'x' })).obg.ancs.length);

console.log(fails ? fails + ' FAILED' : 'all passed');
