const C = require('../src/depts/compliance.js');
const { REGULATORS, COMPETENCIES, attendancePct, attendanceStatus, drpProgress, logbookWeekStatus, isLocked } = C;
let fails = 0;
const eq = (n, e, g) => { const ok = JSON.stringify(e) === JSON.stringify(g); console.log((ok ? 'PASS ' : 'FAIL ') + n, ok ? '' : ('expected ' + JSON.stringify(e) + ' got ' + JSON.stringify(g))); if (!ok) { fails++; process.exitCode = 1; } };

/* attendancePct */
eq('pct 80/100', 80, attendancePct(80, 100));
eq('pct 0 working days -> null', null, attendancePct(0, 0));
eq('pct negative working days -> null', null, attendancePct(5, -1));
eq('pct 2/3 rounds to 1 dp', 66.7, attendancePct(2, 3));
eq('pct present > working capped at 100', 100, attendancePct(120, 100));
eq('pct string input', 85, attendancePct('85', '100'));
eq('pct null present -> null', null, attendancePct(null, 100));
eq('pct blank present -> null', null, attendancePct('', 100));
eq('pct whitespace present -> null', null, attendancePct('  ', 100));
eq('pct non-numeric present -> null', null, attendancePct('abc', 100));
eq('pct undefined present -> null', null, attendancePct(undefined, 100));
eq('pct 0 present is 0', 0, attendancePct(0, 100));

/* attendanceStatus */
eq('exactly 80 NMC = warn', 'warn', attendanceStatus(80, 'NMC'));
eq('79.9 = below', 'below', attendanceStatus(79.9, 'NMC'));
eq('84.9 = warn', 'warn', attendanceStatus(84.9, 'NDC'));
eq('85 = ok', 'ok', attendanceStatus(85, 'NDC'));
eq('null pct = warn', 'warn', attendanceStatus(null, 'NMC'));
eq('unknown regulator falls back to 80', 'below', attendanceStatus(70, 'XYZ'));
eq('0 working days end-to-end', 'warn', attendanceStatus(attendancePct(0, 0), 'NMC'));

/* drpProgress */
eq('DRP empty', { days: 0, required: 90, complete: false }, drpProgress([]));
eq('DRP single day inclusive', 1, drpProgress([{ from: '2026-01-01', to: '2026-01-01' }]).days);
eq('DRP 90 days exact complete', { days: 90, required: 90, complete: true }, drpProgress([{ from: '2026-01-01', to: '2026-03-31' }]));
eq('DRP overlap not double-counted', 45, drpProgress([{ from: '2026-01-01', to: '2026-01-31' }, { from: '2026-01-20', to: '2026-02-14' }]).days);
eq('DRP nested range', 31, drpProgress([{ from: '2026-01-01', to: '2026-01-31' }, { from: '2026-01-10', to: '2026-01-15' }]).days);
eq('DRP adjacent ranges', 60, drpProgress([{ from: '2026-02-01', to: '2026-03-02' }, { from: '2026-01-02', to: '2026-01-31' }]).days);
eq('DRP month 13 ignored', 0, drpProgress([{ from: '2026-12-01', to: '2026-13-01' }]).days);
eq('DRP Feb 30 ignored', 0, drpProgress([{ from: '2026-02-01', to: '2026-02-30' }]).days);
eq('DRP Feb 29 non-leap ignored', 0, drpProgress([{ from: '2026-02-29', to: '2026-03-10' }]).days);
eq('DRP day 00 ignored', 0, drpProgress([{ from: '2026-01-00', to: '2026-01-10' }]).days);
eq('logbook impossible date not in week', 'empty', logbookWeekStatus([{ date: '2026-11-31' }], '2026-11-30'));
eq('week start impossible date', 'empty', logbookWeekStatus([{ date: '2026-12-01' }], '2026-02-30'));
eq('DRP gap', 20, drpProgress([{ from: '2026-01-01', to: '2026-01-10' }, { from: '2026-02-01', to: '2026-02-10' }]).days);
eq('DRP reversed/invalid ignored', 10, drpProgress([{ from: '2026-01-10', to: '2026-01-01' }, { from: 'x', to: '2026-01-01' }, null, { from: '2026-01-01', to: '2026-01-10' }]).days);
eq('DRP across leap day', 29, drpProgress([{ from: '2028-02-01', to: '2028-02-29' }]).days);
eq('DRP 89 days incomplete', false, drpProgress([{ from: '2026-01-01', to: '2026-03-30' }]).complete);

/* isLocked + logbookWeekStatus */
const signed = { date: '2026-11-30', signedBy: 'guide', signedAt: '2026-12-01' };
const pending = { date: '2026-12-02' };
eq('signed entry locked', true, isLocked(signed));
eq('explicit locked flag', true, isLocked({ locked: true }));
eq('signedBy without signedAt not locked', false, isLocked({ signedBy: 'guide' }));
eq('unsigned not locked', false, isLocked(pending));
eq('null not locked', false, isLocked(null));
eq('week empty', 'empty', logbookWeekStatus([], '2026-11-30'));
eq('week only signed', 'signed (locked)', logbookWeekStatus([signed], '2026-11-30'));
eq('week mixed = pending', 'pending sign-off', logbookWeekStatus([signed, pending], '2026-11-30'));
eq('entry on day 7 is next week', 'empty', logbookWeekStatus([{ date: '2026-12-07' }], '2026-11-30'));
eq('entry on day 6 in week', 'pending sign-off', logbookWeekStatus([{ date: '2026-12-06' }], '2026-11-30'));
eq('bad week start', 'empty', logbookWeekStatus([signed], 'nope'));

/* data shape */
const ST = ['cited', 'verify with curriculum'];
for (const r of ['NMC', 'NDC']) {
  const ids = new Set();
  REGULATORS[r].items.forEach(it => {
    if (!(it.id && it.title && it.rule && it.source && 'url' in it && ST.includes(it.status))) eq(r + ' item shape ' + it.id, true, false);
    if (ids.has(it.id)) eq(r + ' unique id ' + it.id, true, false); ids.add(it.id);
  });
  eq(r + ' attendance min 80', 80, REGULATORS[r].attendanceMin);
}
eq('NMC requires DRP', true, REGULATORS.NMC.drpRequired);
eq('NDC no DRP', false, REGULATORS.NDC.drpRequired);
const dv = COMPETENCIES.derma;
eq('derma has 3 domains', ['affective', 'cognitive', 'psychomotor'], [...new Set(dv.map(c => c.domain))].sort());
eq('derma all verify', true, dv.every(c => c.status === 'verify with curriculum' && c.source && c.id && c.text));
eq('derma unique ids', dv.length, new Set(dv.map(c => c.id)).size);
eq('psychomotor all have level', true, dv.filter(c => c.domain === 'psychomotor').every(c => c.level));
eq('no "Verified" anywhere', false, /"Verified"|status: 'Verified'/.test(JSON.stringify({ REGULATORS, COMPETENCIES })));

console.log(fails ? fails + ' FAILED' : 'ALL PASS');
