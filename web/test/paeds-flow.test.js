/* Paeds workflow data (W5 Session B): schema shape, WHO growth values, z-score worked examples, sources.
   Loads paeds-flow.js with paeds-data.js in one vm scope (like build.py concatenation) to check
   formularyId cross-references and top-level name clashes.
   Run: node web/test/paeds-flow.test.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src', 'depts');
const OWN = ['paeds-data.js', 'paeds-flow.js'];
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\).*$/m, '');
const ctx = vm.createContext({ console });
vm.runInContext(OWN.map(f => strip(fs.readFileSync(path.join(SRC, f), 'utf8'))).join('\n;\n') + '\n;globalThis.__F = { F: PAEDS_FLOW, D: PAEDS_DATA };', ctx, { filename: 'paeds-flow-bundle.js' });
const { F, D } = ctx.__F;

let fails = 0;
const ok = (n, c, x) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const near = (n, got, exp, tol) => { const c = Math.abs(got - exp) <= tol; if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' | expected ' + exp + ' ± ' + tol + ' | got ' + got)); };
const hasSrc = o => typeof o.src === 'string' && o.src.length > 3;
const uniq = a => new Set(a.map(x => x.id)).size === a.length;
const isNum = v => typeof v === 'number' && isFinite(v);

/* ---------- Scope hygiene / size ---------- */
const file = path.join(SRC, 'paeds-flow.js');
const own = fs.readFileSync(file, 'utf8');
const names = [...own.matchAll(/^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
ok('only top-level name is PAEDS_FLOW', names.length === 1 && names[0] === 'PAEDS_FLOW', names);
ok('no DOM / network', !/\b(document|window)\.\w|\bfetch\s*\(|XMLHttpRequest|localStorage/.test(own));
ok('module.exports line present', /module\.exports = \{ PAEDS_FLOW \}/.test(own));
const size = fs.statSync(file).size;
ok('paeds-flow.js under 150 KB (' + size + ' bytes)', size < 150 * 1024, size);

/* ---------- Top level ---------- */
['growth', 'imm', 'milestones', 'vitals', 'flowsheet', 'resus'].forEach(k => ok(k + ' present with src', F[k] && hasSrc(F[k])));
ok('no verify item without a question id', JSON.stringify(F).match(/"verify":true/g).length > 0);
(function walk(o, p) {
  if (Array.isArray(o)) return o.forEach((v, i) => walk(v, p + '[' + i + ']'));
  if (o && typeof o === 'object') {
    if (o.verify === true && !/^F\d+$/.test(o.q || '')) ok('verify has q at ' + p, false, o.id);
    Object.keys(o).forEach(k => { if (k !== 'rows') walk(o[k], p + '.' + k); });
  }
})(F, 'F');

/* ---------- Growth ---------- */
const G = F.growth;
const KEYS = ['wfa', 'lhfa', 'wfl', 'wfh', 'hcfa', 'bfa', 'wfa07', 'hfa07', 'bfa07'];
ok('growth has all 9 tables', KEYS.every(k => G.tables[k]), Object.keys(G.tables));
ok('growth note has LMS formula and ±3 SD rule and 0.7 cm', /\(\(x\/M\)\^L − 1\) \/ \(L·S\)/.test(G.note) && /SD3pos/.test(G.note) && /0\.7 cm/.test(G.note) && /IAP 2015/.test(G.note));
KEYS.forEach(k => {
  const t = G.tables[k];
  ok(k + ': name, x, unit, xUnit, min<max, src', t.name && ['ageDays', 'lengthCm', 'heightCm'].includes(t.x) && t.unit && t.xUnit && isNum(t.min) && isNum(t.max) && t.min < t.max && hasSrc(t));
  [1, 2].forEach(sx => {
    const r = t.rows[sx];
    ok(k + ' sex ' + sx + ': ≥ 20 rows', Array.isArray(r) && r.length >= 20, r && r.length);
    ok(k + ' sex ' + sx + ': rows [x,L,M,S], finite, M>0, S>0', r.every(a => a.length === 4 && a.every(isNum) && a[2] > 0 && a[3] > 0));
    ok(k + ' sex ' + sx + ': x strictly increasing', r.every((a, i) => i === 0 || a[0] > r[i - 1][0]));
    ok(k + ' sex ' + sx + ': first/last x = min/max', r[0][0] === t.min && r[r.length - 1][0] === t.max, [r[0][0], r[r.length - 1][0]]);
  });
});
ok('age tables use ageDays', ['wfa', 'lhfa', 'hcfa', 'bfa', 'wfa07', 'hfa07', 'bfa07'].every(k => G.tables[k].x === 'ageDays'));
ok('2006 and 2007 tables meet (1826 → 1826.25 days)', G.tables.wfa.max === 1826 && G.tables.wfa07.min === 1826.25);

/* Known WHO values (anthro weianthro / lenanthro / hcanthro; anthroplus) */
const row = (k, sx, x) => G.tables[k].rows[sx].find(a => a[0] === x);
ok('boys WFA day 0: L 0.3487 M 3.3464 S 0.14602', JSON.stringify(row('wfa', 1, 0)) === '[0,0.3487,3.3464,0.14602]', row('wfa', 1, 0));
ok('girls WFA day 0: M 3.2322', row('wfa', 2, 0) && row('wfa', 2, 0)[2] === 3.2322, row('wfa', 2, 0));
ok('boys length day 0: M 49.8842', row('lhfa', 1, 0)[2] === 49.8842);
ok('boys length day 730 (L) 87.8018 / height day 731 (H) 87.1303', row('lhfa', 1, 730)[2] === 87.8018 && row('lhfa', 1, 731)[2] === 87.1303);
ok('boys HC day 0: M 34.4618', row('hcfa', 1, 0)[2] === 34.4618);
ok('boys WFL 45 cm: M 2.441', row('wfl', 1, 45)[2] === 2.441);
ok('boys WFH 65 cm: M 7.4327', row('wfh', 1, 65)[2] === 7.4327);
ok('boys 2007 HFA 61 mo (1856.69 d): M 110.2647', row('hfa07', 1, 1856.69)[2] === 110.2647);

/* Z-score helpers (reference implementation for the screens) */
function lms(k, sx, x) {
  const r = G.tables[k].rows[sx];
  if (x < r[0][0] || x > r[r.length - 1][0]) return null;
  let i = r.findIndex(a => a[0] >= x);
  if (r[i][0] === x) return r[i].slice(1);
  const a = r[i - 1], b = r[i], f = (x - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map(j => a[j] + f * (b[j] - a[j]));
}
function z(k, sx, x, y) {
  const p = lms(k, sx, x); if (!p) return null;
  const [L, M, S] = p;
  let v = L === 0 ? Math.log(y / M) / S : (Math.pow(y / M, L) - 1) / (L * S);
  if (G.tables[k].restricted && Math.abs(v) > 3) {
    const sd = n => M * Math.pow(1 + L * S * n, 1 / L);
    if (v > 3) v = 3 + (y - sd(3)) / (sd(3) - sd(2));
    else v = -3 + (y - sd(-3)) / (sd(-2) - sd(-3));
  }
  return v;
}
/* Worked example 1: boy, day 365, weight 8.0 kg. WHO row day 365: L 0.0645, M 9.646, S 0.10925 */
ok('boys WFA day 365 row = WHO values', JSON.stringify(row('wfa', 1, 365)) === '[365,0.0645,9.646,0.10925]', row('wfa', 1, 365));
near('worked example: boy 365 d, 8.0 kg → WAZ −1.70', z('wfa', 1, 365, 8.0), (Math.pow(8.0 / 9.646, 0.0645) - 1) / (0.0645 * 0.10925), 1e-9);
near('worked example value', z('wfa', 1, 365, 8.0), -1.70, 0.005);
/* Worked example 2 (restricted): girl, day 0, 1.8 kg → below −3 SD uses the WHO restricted formula */
const g0 = row('wfa', 2, 0), sd2 = n => g0[2] * Math.pow(1 + g0[1] * g0[3] * n, 1 / g0[1]);
near('restricted example: girl day 0, 1.8 kg', z('wfa', 2, 0, 1.8), -3 + (1.8 - sd2(-3)) / (sd2(-2) - sd2(-3)), 1e-9);
ok('restricted example is below −3', z('wfa', 2, 0, 1.8) < -3, z('wfa', 2, 0, 1.8));
/* Median gives z = 0; interpolation between rows stays between neighbours */
near('z at median = 0 (boys WFA day 0, 3.3464 kg)', z('wfa', 1, 0, 3.3464), 0, 1e-9);
const mid = lms('wfa', 1, 3.5), a0 = row('wfa', 1, 0), a7 = row('wfa', 1, 7);
ok('interpolated M between day 0 and day 7', mid[1] > a0[2] && mid[1] < a7[2]);
near('height z: boy day 731, 87.1303 cm = 0', z('lhfa', 1, 731, 87.1303), 0, 1e-9);

/* ---------- Immunisation ---------- */
const I = F.imm;
const checkList = (name, list) => {
  ok(name + ': ≥ 20 items', list.length >= 20, list.length);
  ok(name + ': ids unique', uniq(list));
  ok(name + ': id, vaccine, dose, label, route, src, ageDays ≥ 0', list.every(v => v.id && v.vaccine && v.dose && v.label && v.route && hasSrc(v) && isNum(v.ageDays) && v.ageDays >= 0), list.filter(v => !(v.id && v.vaccine && v.dose && v.label && v.route && hasSrc(v))).map(v => v.id));
  ok(name + ': optional numbers valid', list.every(v => (v.minIntervalDays === undefined || (isNum(v.minIntervalDays) && v.minIntervalDays > 0)) && (v.upToDays === undefined || (isNum(v.upToDays) && v.upToDays >= v.ageDays))));
};
checkList('IAP schedule', I.schedule);
checkList('UIP (nis)', I.nis);
ok('IAP cites PMID 38243749', /38243749/.test(I.src));
const groupCheck = (name, groups, list) => {
  const ids = groups.flatMap(g => g.ids);
  ok(name + ' groups: every id exists', ids.every(id => list.some(v => v.id === id)), ids.filter(id => !list.some(v => v.id === id)));
  ok(name + ' groups: every item in exactly one group', list.every(v => ids.filter(x => x === v.id).length === 1), list.filter(v => ids.filter(x => x === v.id).length !== 1).map(v => v.id));
  ok(name + ' groups: ordered by ageDays', groups.every((g, i) => i === 0 || g.ageDays >= groups[i - 1].ageDays));
  ok(name + ' groups: item ageDays match group', groups.every(g => g.ids.every(id => list.find(v => v.id === id).ageDays === g.ageDays)), groups.filter(g => !g.ids.every(id => list.find(v => v.id === id).ageDays === g.ageDays)).map(g => g.label));
};
groupCheck('IAP', I.groups, I.schedule);
groupCheck('UIP', I.nisGroups, I.nis);
const byId = (l, id) => l.find(v => v.id === id);
ok('IAP: BCG/OPV0/HepB at birth', ['iap_bcg', 'iap_opv0', 'iap_hepb1'].every(id => byId(I.schedule, id).ageDays === 0));
ok('IAP: MMR 9 mo, 15 mo, 4–6 y', byId(I.schedule, 'iap_mmr1').ageDays === 274 && byId(I.schedule, 'iap_mmr2').ageDays === 457 && byId(I.schedule, 'iap_mmr3').ageDays === 1461);
ok('IAP: Td at 16–18 y', byId(I.schedule, 'iap_td').ageDays === 5844);
ok('UIP: Td at 10 and 16 y', byId(I.nis, 'nis_td10').ageDays === 3653 && byId(I.nis, 'nis_td16').ageDays === 5844);
ok('UIP: JE flagged endemic only', I.nis.filter(v => /JE/.test(v.vaccine)).every(v => v.endemicOnly === true));
ok('UIP: has MR, PCV, RVV, fIPV, BCG, OPV, Penta, DPT, HepB, Vit A', ['MR', 'PCV', 'Rotavirus', 'fIPV', 'BCG', 'OPV', 'Pentavalent', 'DPT', 'Hepatitis B', 'Vitamin A'].every(s => I.nis.some(v => v.vaccine.includes(s))));
ok('dose numbers: same vaccine doses in age order', [I.schedule, I.nis].every(l => {
  const by = {}; l.forEach(v => { (by[v.vaccine] = by[v.vaccine] || []).push(v.ageDays); });
  return Object.values(by).every(a => a.every((d, i) => i === 0 || d >= a[i - 1]));
}));

/* ---------- Milestones ---------- */
const M = F.milestones;
ok('4 domains', M.domains.map(d => d.id).join() === 'gm,fm,lang,soc');
ok('30–45 items', M.items.length >= 30 && M.items.length <= 45, M.items.length);
ok('milestone ids unique', uniq(M.items));
ok('every item: domain, text, src, typical ≤ redFlag, 1–60 mo', M.items.every(m => M.domains.some(d => d.id === m.domain) && m.text && hasSrc(m) && isNum(m.typicalMonths) && isNum(m.redFlagMonths) && m.typicalMonths <= m.redFlagMonths && m.typicalMonths >= 1 && m.redFlagMonths <= 60), M.items.filter(m => !(m.typicalMonths <= m.redFlagMonths)).map(m => m.id));
ok('every domain has ≥ 6 items', M.domains.every(d => M.items.filter(m => m.domain === d.id).length >= 6));
ok('regression text present', /loss of skills/i.test(M.regression) && /ANY age/.test(M.regression));
ok('walk alone red flag 18 mo', byId(M.items, 'gm_walk').redFlagMonths === 18);
ok('cites Zubler PMID 35132439', /35132439/.test(M.src));

/* ---------- Vitals ---------- */
const V = F.vitals;
ok('≥ 6 bands', V.bands.length >= 6);
ok('bands contiguous from 0 to 18 y', V.bands[0].fromDays === 0 && V.bands.every((b, i) => i === 0 || b.fromDays === V.bands[i - 1].toDays) && V.bands[V.bands.length - 1].toDays >= 6570);
ok('bands: hr/rr/sbp pairs lo<hi, src', V.bands.every(b => ['hr', 'rr', 'sbp'].every(k => Array.isArray(b[k]) && b[k].length === 2 && b[k][0] < b[k][1]) && hasSrc(b) && (b.spo2Min === undefined || (b.spo2Min > 80 && b.spo2Min < 100))));
ok('HR falls with age (upper limit)', V.bands.every((b, i) => i === 0 || b.hr[1] <= V.bands[i - 1].hr[1]));
ok('temp: fever 38, neonatal normal 36.5–37.5', V.temp.feverC === 38 && V.temp.neonatalNormal[0] === 36.5 && V.temp.neonatalNormal[1] === 37.5 && V.temp.hypoC < V.temp.neonatalNormal[0]);

/* ---------- Flowsheet ---------- */
const FS = F.flowsheet;
const want = ['hr', 'rr', 'spo2', 'temp', 'sbp', 'dbp', 'map', 'crt', 'fio2', 'mode', 'peep', 'pip', 'intake', 'urine', 'otherOut', 'glucose', 'pain', 'gcs', 'weight', 'bili', 'feeds'];
ok('flowsheet has all fields', want.every(id => FS.fields.some(f => f.id === id)), want.filter(id => !FS.fields.some(f => f.id === id)));
ok('flowsheet ids unique', uniq(FS.fields));
ok('groups valid', FS.fields.every(f => ['vitals', 'resp', 'fluids', 'neuro', 'neonatal'].includes(f.group)));
ok('numeric fields min < max', FS.fields.filter(f => f.type !== 'select').every(f => isNum(f.min) && isNum(f.max) && f.min < f.max && typeof f.unit === 'string'));
ok('mode is a select with 5 options', byId(FS.fields, 'mode').options.length === 5);
ok('map is computed', byId(FS.fields, 'map').computed === true);
ok('plausibility limits wider than every vital band', V.bands.every(b => b.hr[0] > byId(FS.fields, 'hr').min && b.hr[1] < byId(FS.fields, 'hr').max && b.rr[1] < byId(FS.fields, 'rr').max && b.sbp[1] < byId(FS.fields, 'sbp').max));
ok('neonatal-only fields flagged', ['weight', 'bili', 'feeds'].every(id => byId(FS.fields, id).neonatalOnly === true && byId(FS.fields, id).group === 'neonatal'));
ok('urine output note + src', /ml\/kg\/h/.test(FS.urineOutputNote) && /KDIGO/.test(FS.urineOutputSrc));
ok('bilirubin pointer says NOT calculated', /NOT calculate/.test(FS.bilirubin) && /35927462/.test(FS.bilirubin));

/* ---------- Resuscitation ---------- */
const R = F.resus;
ok('resus ids unique', uniq(R.steps));
ok('resus steps have label, valid group, kind', R.steps.every(s => s.label && R.groups.some(g => g.id === s.group) && ['check', 'time', 'number'].includes(s.kind)));
ok('MR SOPA has 6 steps', R.steps.filter(s => s.group === 'mrsopa').length === 6);
ok('APGAR 1/5/10 numbers 0–10', ['apgar1', 'apgar5', 'apgar10'].every(id => { const s = byId(R.steps, id); return s.kind === 'number' && s.min === 0 && s.max === 10; }));
ok('outcomes: routine, postresus, nicu, death', R.outcomes.map(o => o.id).join() === 'routine,postresus,nicu,death');
ok('no doses in resus labels', !R.steps.some(s => /\d\s*(mg|mcg|ml\/kg|mL\/kg)/i.test(s.label)));
const fids = R.steps.filter(s => s.formularyId).map(s => s.formularyId);
ok('formularyId refs exist in PAEDS_DATA.formulary', fids.length > 0 && fids.every(id => D.formulary.some(d => d.id === id)), fids);
ok('note names the formulary entry', R.note.includes(D.formulary.find(d => d.id === 'p_adr').name));

console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASSED');
process.exit(fails ? 1 : 0);
