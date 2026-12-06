/* NMC core (W0 Session B) pure helpers: node web/test/nmc.test.js */
Object.assign(global, require('../src/depts/compliance.js'));
const N = require('../src/nmc-core.js');
const { nmcData, nmcDay, weekStartOf, logbookWeeks, signWeek, reopenSignoff, signoffError, attendanceSummary, csvCell, nmcSections, nmcCSV } = N;
let fails = 0;
const eq = (n, e, g) => { const ok = JSON.stringify(e) === JSON.stringify(g); console.log((ok ? 'PASS ' : 'FAIL ') + n, ok ? '' : ('expected ' + JSON.stringify(e) + ' got ' + JSON.stringify(g))); if (!ok) { fails++; process.exitCode = 1; } };

/* nmcData: lazy, safe defaults */
const old = { logbook: [] };
eq('read does not attach D.nmc', false, 'nmc' in (nmcData(old, false), old));
eq('read returns defaults', [], nmcData(old, false).signoffs);
nmcData(old, true);
eq('create attaches D.nmc', true, Array.isArray(old.nmc.drp) && typeof old.nmc.courses === 'object');
const broken = { nmc: { drp: 'x', courses: [], signoffs: [{ id: 's' }] } };
nmcData(broken, true);
eq('repairs wrong-typed keys, keeps good ones', [[], {}, 1], [broken.nmc.drp, broken.nmc.courses, broken.nmc.signoffs.length]);
eq('array D.nmc ignored', [], nmcData({ nmc: [] }, false).academics);

/* dates and weeks */
eq('nmcDay rejects 2026-02-30', null, nmcDay('2026-02-30'));
eq('nmcDay rejects timestamps', null, nmcDay('2026-02-03T10:00'));
eq('week start of Wed 2 Dec 2026 is Mon 30 Nov', '2026-11-30', weekStartOf('2026-12-02'));
eq('week start of a Monday is itself', '2026-11-30', weekStartOf('2026-11-30'));
eq('week start of a Sunday is previous Monday', '2026-11-30', weekStartOf('2026-12-06'));
eq('week start across a year', '2025-12-29', weekStartOf('2026-01-01'));
eq('week start invalid -> null', null, weekStartOf('nope'));

const LB = () => [
  { id: 'a', proc: 'Skin biopsy', date: '2026-11-30', role: 'Performed', pid: 'PID-AAA', indication: 'secret', supervisor: 'Dr K' },
  { id: 'b', proc: 'Cryotherapy', date: '2026-12-02', role: 'Assisted', pid: 'PID-BBB' },
  { id: 'c', proc: 'Chemical peel', date: '2026-11-20', role: 'Observed' }
];
const wks = logbookWeeks(LB(), '2026-11-16', '2026-12-05');
eq('three weeks, newest first', ['2026-11-30', '2026-11-23', '2026-11-16'], wks.map(w => w.week));
eq('week statuses', ['pending sign-off', 'empty', 'pending sign-off'], wks.map(w => w.status));
eq('entries grouped', [2, 0, 1], wks.map(w => w.entries.length));

/* sign-off locks only that week */
const lb = LB();
const ids = signWeek(lb, '2026-11-30', 'Dr K', '2026-12-05', 'so1');
eq('signWeek stamps the week entries', ['a', 'b'], ids);
eq('stamped entries are locked', [true, true, false], lb.map(isLocked));
eq('week now signed', 'signed (locked)', logbookWeekStatus(lb, '2026-11-30'));
eq('re-sign stamps nothing new', [], signWeek(lb, '2026-11-30', 'Dr X', '2026-12-05', 'so2'));
eq('signWeek needs a name', [], signWeek(LB(), '2026-11-30', '  ', '2026-12-05'));
eq('signWeek needs a valid date', [], signWeek(LB(), '2026-11-30', 'Dr K', '2026-12-35'));
lb.push({ id: 'd', proc: 'RF ablation', date: '2026-12-03', role: 'Performed' });
eq('new entry reopens week status', 'pending sign-off', logbookWeekStatus(lb, '2026-11-30'));
eq('reopen clears only its own stamps', 2, reopenSignoff(lb, { id: 'so1', entries: ['a', 'b'] }));
eq('after reopen nothing locked', [false, false, false, false], lb.map(isLocked));

/* sign-off validation */
const wk = LB().slice(0, 2);
eq('err: no name', "Enter the supervisor's name", signoffError(wk, '', '2026-12-05', '2026-12-05'));
eq('err: bad date', 'Enter a valid sign-off date', signoffError(wk, 'Dr K', '2026-13-01', '2026-12-05'));
eq('err: future', 'Sign-off date cannot be in the future', signoffError(wk, 'Dr K', '2026-12-06', '2026-12-05'));
eq('err: before last entry', 'Sign-off date is before the last entry of the week', signoffError(wk, 'Dr K', '2026-12-01', '2026-12-05'));
eq('ok', '', signoffError(wk, 'Dr K', '2026-12-02', '2026-12-05'));

/* attendance */
const at = attendanceSummary([{ working: 26, present: 20, leave: 6, leaveType: 'Casual (paid) leave' }, { working: 25, present: 25 }, { working: '', present: '' }], 'NMC');
eq('attendance totals', [2, 51, 45, 88.2, 'ok'], [at.months, at.working, at.present, at.pct, at.status]);
eq('leave by type', { 'Casual (paid) leave': 6 }, at.leave);
eq('no rows -> null pct, warn', [null, 'warn'], (s => [s.pct, s.status])(attendanceSummary([], 'NDC')));
eq('below 80', 'below', attendanceSummary([{ working: 100, present: 79 }], 'NDC').status);

/* CSV */
eq('csv quotes commas', '"a,b"', csvCell('a,b'));
eq('csv neutralises formulas', "'=HYPERLINK(1)", csvCell('=HYPERLINK(1)'));
eq('csv numbers plain', '12', csvCell(12));
const db = { logbook: LB(), nmc: { drp: [{ id: 'd1', place: 'DH Medak', type: 'District Health System', from: '2026-01-01', to: '2026-03-31' }], attendance: [{ id: 'm', month: '2026-11', working: 25, present: 20 }] } };
signWeek(db.logbook, '2026-11-30', 'Dr K', '2026-12-05', 'so1');
const ctx = { competencies: [{ id: 'dvl-p1', domain: 'psychomotor', text: 'BLS', level: 'independent', status: 'verify with curriculum' }], courses: [{ id: 'nmc-rm', title: 'RM', required: true }], regulator: 'NMC', title: 'T', today: '2026-12-05' };
const sec = nmcSections(db, ctx);
eq('sections present', ['Weekly e-logbook', 'Supervisor sign-offs', 'Competencies', 'District Residency Programme', 'Attendance and leave', 'Academic activities', 'Formative assessments', 'Required courses'], sec.map(s => s[0]));
eq('DRP total 90 complete', 90, sec[3][1][2][4]);
eq('DRP hidden when ctx.drp false', false, nmcSections(db, Object.assign({}, ctx, { drp: false })).some(s => s[0] === 'District Residency Programme'));
const csv = nmcCSV(db, ctx);
eq('csv has no patient ids or indication', [false, false, false], ['PID-AAA', 'PID-BBB', 'secret'].map(x => csv.includes(x)));
eq('csv logbook row carries sign-off', true, csv.includes('2026-11-30,2026-11-30,Skin biopsy,,Performed,,Dr K,Dr K,2026-12-05,Yes'));
eq('csv starts with BOM for Excel', 0xfeff, csv.charCodeAt(0));
eq('works on a vault without D.nmc', true, nmcCSV({ logbook: [] }, {}).includes('WEEKLY E-LOGBOOK'));

/* Sign-off timestamps export as the LOCAL date (IST), not UTC: 01:00 local on 6 Dec must stay 6 Dec */
const early = new Date(2026, 11, 6, 1, 0).toISOString();
eq('nmcLocalDate keeps local day after midnight', '2026-12-06', N.nmcLocalDate(early));
eq('nmcLocalDate empty / bad input', ['', ''], [N.nmcLocalDate(''), N.nmcLocalDate('nope')]);
const dbE = { logbook: [], nmc: { signoffs: [{ id: 'e', week: '2026-11-30', by: 'Dr K', on: '2026-12-06', entries: [], at: early, reopened: early }] } };
const soRow = nmcSections(dbE, {}).find(s => s[0] === 'Supervisor sign-offs')[1][1];
eq('sign-off export uses local dates', ['2026-12-06', '2026-12-06'], [soRow[4], soRow[5]]);

console.log(fails ? fails + ' FAILED' : 'all passed');
