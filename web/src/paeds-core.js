/* ===== Paediatrics workflows (W5 Session B): pure helpers — no DOM, no network =====
   Data lives in D.paeds (created lazily, see paedsData): child profiles (kids, one per patient), NICU/PICU flowsheet rows
   (flows, one record per charted row so two phones merge per row), growth measurements (growth), vaccine doses given
   (imms, one record per dose), milestones achieved (miles, one record per item) and neonatal resuscitations (resus).
   Every record has an id, the patient's pid ('' = no linked patient, resuscitations only) and updatedAt.
   Clinical values (WHO LMS tables, schedules, milestone ages, vital-sign bands, flowsheet limits, resuscitation steps)
   come ONLY from PAEDS_FLOW (depts/paeds-flow.js) and the Paeds pack (PAEDS_CALC, PAEDS_NMC). The few numbers below are
   typo guards or the WHO formulas themselves (the 0.7 cm length / height difference and the 2-year switch are part of
   the WHO Child Growth Standards method), not care thresholds.
   Uses isLocked (depts/compliance.js) and medDateOk / medTimeOk / medMAP (med-core.js) from the bundle scope.

   Linked logbook (NMC: every neonatal resuscitation is logged with the resident's role) — the same rules as OBG deliveries:
   - Saving a resuscitation writes exactly one D.logbook entry with id 'resus-' + resuscitation id and resusId.
     Shared fields: procedure, role, date, supervisor, patient.
   - The app's own words sit in one "[NICU: …]" block of the entry's notes, rewritten on each save.
   - Editing a linked entry from the logbook writes procedure, role, date, supervisor and patient back: paedsPullLog.
   - A supervisor-signed entry is never modified; it freezes the shared fields (paedsSaveResus refuses). */

const PAEDS_LISTS = ['kids', 'flows', 'growth', 'imms', 'miles', 'resus'];
const PAEDS_EMPTY = () => ({ v: 1, kids: [], flows: [], growth: [], imms: [], miles: [], resus: [] });
const PAEDS_BAD = ['__proto__', 'constructor', 'prototype'];
const PAEDS_ROLES = ['Performed', 'Assisted', 'Observed'];
const PAEDS_ROLE_OF = { P: 'Performed', A: 'Assisted', O: 'Observed' };
const PAEDS_FROZEN = ['proc', 'role', 'date', 'supervisor', 'pid'];
const PAEDS_SCHEMES = ['iap', 'nis'];
const PAEDS_METHODS = ['length', 'height'];
/* WHO Child Growth Standards method: recumbent length under 2 years (731 days), standing height from 2 years;
   a standing height is about 0.7 cm less than a recumbent length. */
const PAEDS_LEN_SWITCH_DAYS = 731, PAEDS_LEN_HT_CM = 0.7;
/* Tables where WHO applies the restricted z-score beyond ±3 SD (weight-based indicators). */
const PAEDS_RESTRICTED = ['wfa', 'wfl', 'wfh', 'bfa', 'wfa07', 'bfa07'];
/* Typo guards (not clinical limits): values outside are refused as probably mistyped. */
const PAEDS_TYPO = { weightKg: [0.2, 250, 'Weight (kg)'], lengthCm: [20, 230, 'Length / height (cm)'], hcCm: [15, 70, 'Head circumference (cm)'], gaBirthWk: [22, 44, 'Gestation at birth (weeks)'], birthWtG: [200, 7000, 'Birth weight (g)'] };
const PAEDS_MAX_AGE_DAYS = Math.floor(19 * 365.25);   /* profiles up to 19 years (the WHO 2007 reference ends there) */
const PAEDS_APGAR_MAX = 10;
const PAEDS_DAYS_PER_MONTH = 30.4375;

const paedsPlain = x => !!x && typeof x === 'object' && !Array.isArray(x);
const paedsStr = x => typeof x === 'string' ? x : '';
const paedsOwn = (o, k) => paedsPlain(o) && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
const paedsDropBad = r => { for (const k of PAEDS_BAD) if (Object.prototype.hasOwnProperty.call(r, k)) delete r[k]; return r; };
const paedsNumOrNull = x => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const paedsFlags = x => { const o = {}; if (paedsPlain(x)) for (const k of Object.keys(x)) if (!PAEDS_BAD.includes(k) && x[k] === true) o[k] = true; return o; };
const paedsNums = x => { const o = {}; if (paedsPlain(x)) for (const k of Object.keys(x)) if (!PAEDS_BAD.includes(k) && typeof x[k] === 'number' && Number.isFinite(x[k])) o[k] = x[k]; return o; };
const paedsVals = x => { const o = {}; if (paedsPlain(x)) for (const k of Object.keys(x)) if (!PAEDS_BAD.includes(k) && k.length <= 60 && ((typeof x[k] === 'number' && Number.isFinite(x[k])) || (typeof x[k] === 'string' && x[k].length <= 60))) o[k] = x[k]; return o; };
const paedsTimes = x => { const o = {}; if (paedsPlain(x)) for (const k of Object.keys(x)) if (!PAEDS_BAD.includes(k) && medTimeOk(x[k])) o[k] = x[k]; return o; };
/* Free text synced from another phone is capped at the lengths the forms allow. */
const paedsCap = (x, n) => paedsStr(x).slice(0, n);
const paedsRecOk = (r, k) => paedsPlain(r) && typeof r.id === 'string' && !!r.id && typeof r.pid === 'string' && (k === 'resus' || !!r.pid);

/* ---------- Normaliser (records synced or restored from a backup may be partial or malformed) ---------- */
const PAEDS_FIX = {
  kids(r) {
    for (const k of ['at', 'updatedAt']) r[k] = paedsCap(r[k], 40);
    r.notes = paedsCap(r.notes, 2000);
    if (!medDateOk(r.dob)) r.dob = '';
    r.sex = r.sex === 1 || r.sex === 2 ? r.sex : null;
    r.gaBirthWk = paedsNumOrNull(r.gaBirthWk); r.birthWtG = paedsNumOrNull(r.birthWtG);
    if (!PAEDS_SCHEMES.includes(r.scheme)) r.scheme = 'iap';
  },
  flows(r) {
    for (const k of ['at', 'updatedAt']) r[k] = paedsCap(r[k], 40);
    r.note = paedsCap(r.note, 500);
    if (!medDateOk(r.date)) r.date = '';
    if (!medTimeOk(r.time)) r.time = '';
    r.vals = paedsVals(r.vals);
  },
  growth(r) {
    for (const k of ['at', 'updatedAt']) r[k] = paedsCap(r[k], 40);
    if (!medDateOk(r.date)) r.date = '';
    for (const k of ['weightKg', 'lengthCm', 'hcCm']) r[k] = paedsNumOrNull(r[k]);
    if (!PAEDS_METHODS.includes(r.method)) r.method = '';
  },
  imms(r) {
    for (const k of ['doseId', 'at', 'updatedAt']) r[k] = paedsCap(r[k], k === 'doseId' ? 60 : 40);
    r.note = paedsCap(r.note, 300);
    if (!medDateOk(r.date)) r.date = '';
  },
  miles(r) {
    for (const k of ['itemId', 'at', 'updatedAt']) r[k] = paedsCap(r[k], k === 'itemId' ? 60 : 40);
    r.note = paedsCap(r.note, 300); if (!r.note) delete r.note;
    if (!medDateOk(r.date)) r.date = '';
    r.lost = r.lost === true;
  },
  resus(r) {
    for (const k of ['outcome', 'role']) r[k] = paedsCap(r[k], 60);
    for (const k of ['proc', 'logId']) r[k] = paedsCap(r[k], 200);
    for (const k of ['at', 'updatedAt']) r[k] = paedsCap(r[k], 40);
    r.supervisor = paedsCap(r.supervisor, 80); r.notes = paedsCap(r.notes, 2000);
    if (!medDateOk(r.date)) r.date = '';
    if (!medTimeOk(r.time)) r.time = '';
    if (!PAEDS_ROLES.includes(r.role)) r.role = '';
    for (const k of ['apgar1', 'apgar5', 'apgar10', 'gaWk', 'bwG']) r[k] = paedsNumOrNull(r[k]);
    r.steps = paedsFlags(r.steps); r.stimes = paedsTimes(r.stimes); r.nums = paedsNums(r.nums);
  }
};
/* Read with safe defaults; attach to the db object only when `create` is true (first write). Repairs in place. */
function paedsData(db, create) {
  let m = db && paedsPlain(db.paeds) ? db.paeds : null;
  if (!m) { const e = PAEDS_EMPTY(); if (!create || !db) return e; m = db.paeds = e; }
  for (const k of Object.keys(m)) if (k !== 'v' && !PAEDS_LISTS.includes(k)) delete m[k];   /* only v and the six lists */
  if (m.v === undefined) m.v = 1;
  for (const k of PAEDS_LISTS) {
    const seen = new Set();
    m[k] = Array.isArray(m[k]) ? m[k].filter(r => paedsRecOk(r, k) && !seen.has(r.id) && seen.add(r.id)) : [];
    for (const r of m[k]) PAEDS_FIX[k](paedsDropBad(r));
  }
  return m;
}
const paedsFind = (m, k, id) => (m[k] || []).find(r => r.id === id) || null;
const paedsKid = (m, pid) => (pid && m.kids.find(k => k.pid === pid)) || null;
const paedsOf = (m, k, pid) => (m[k] || []).filter(r => r.pid === pid);

/* ---------- Dates and age ---------- */
const paedsUTC = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const paedsDays = (a, b) => Math.round((paedsUTC(b) - paedsUTC(a)) / 864e5);
const paedsAddDays = (s, k) => new Date(paedsUTC(s) + k * 864e5).toISOString().slice(0, 10);
/* Age text: days under 4 weeks, weeks + days under 3 months, months under 2 years, then years + months. */
function paedsAgeText(days) {
  if (days == null || !Number.isFinite(days)) return '';
  if (days < 0) return Math.abs(days) + ' days before term';
  if (days < 28) return days + (days === 1 ? ' day' : ' days');
  if (days < 91) return Math.floor(days / 7) + ' wk ' + (days % 7) + ' d';
  const mo = Math.floor(days / PAEDS_DAYS_PER_MONTH);
  if (mo < 24) return mo + ' mo';
  const y = Math.floor(mo / 12), r = mo % 12; return y + ' y' + (r ? ' ' + r + ' mo' : '');
}
/* Chronological and corrected age on a date. Corrected age applies to babies born before 37 weeks while the
   chronological age is under 24 months: corrected = chronological − (40 − GA) weeks. */
function paedsAge(kid, onISO, flow) {
  if (!kid || !medDateOk(kid.dob) || !medDateOk(onISO)) return null;
  const chrono = paedsDays(kid.dob, onISO), pre = kid.gaBirthWk != null && kid.gaBirthWk < 37;
  const useCorr = pre && chrono >= 0 && chrono < 24 * PAEDS_DAYS_PER_MONTH;
  const corr = useCorr ? chrono - Math.round((40 - kid.gaBirthWk) * 7) : chrono;
  return { chrono, corr, corrected: useCorr, months: corr / PAEDS_DAYS_PER_MONTH, chronoMonths: chrono / PAEDS_DAYS_PER_MONTH };
}

/* ---------- Child profile ---------- */
function paedsKidClean(d) {
  const s = k => paedsStr(d && d[k]).trim(), n = k => { const v = s(k); if (!v) return null; const x = Number(v); return Number.isFinite(x) ? x : NaN; };
  const sx = s('sex');
  return { pid: s('pid'), dob: s('dob'), sex: sx === '1' ? 1 : sx === '2' ? 2 : null, gaBirthWk: n('gaBirthWk'), birthWtG: n('birthWtG'), scheme: PAEDS_SCHEMES.includes(s('scheme')) ? s('scheme') : 'iap', notes: s('notes').slice(0, 2000) };
}
const paedsTypoErr = (k, v) => { const L = PAEDS_TYPO[k]; if (v === null || v === undefined) return ''; if (!Number.isFinite(v)) return (L ? L[2] : k) + ': enter a number'; return L && (v < L[0] || v > L[1]) ? L[2] + ' ' + v + ' looks wrong (allowed ' + L[0] + '–' + L[1] + ')' : ''; };
function paedsKidErr(o, todayISO) {
  if (!o.pid) return 'Choose the patient';
  if (!medDateOk(o.dob)) return 'Enter the date of birth';
  if (o.dob > todayISO) return 'The date of birth cannot be in the future';
  if (paedsDays(o.dob, todayISO) > PAEDS_MAX_AGE_DAYS) return 'This date of birth gives more than 19 years: profiles are for children up to 19 years';
  if (o.sex !== 1 && o.sex !== 2) return 'Choose the sex (the growth standards are sex-specific)';
  for (const k of ['gaBirthWk', 'birthWtG']) { const e = paedsTypoErr(k, o[k]); if (e) return e; }
  return '';
}
function paedsSaveKid(db, id, data, ctx) {
  if (typeof id !== 'string' || !id) return { err: 'Could not save: reopen the form' };
  const m0 = paedsData(db, false), ex = paedsFind(m0, 'kids', id), o = paedsKidClean(data), err = paedsKidErr(o, ctx.today);
  if (err) return { err };
  if (ex && ex.pid !== o.pid) return { err: 'A child profile belongs to one patient: the patient cannot be changed' };
  const other = paedsKid(m0, o.pid); if (other && other.id !== id) return { err: 'This patient already has a child profile' };
  if (!ex && !(Array.isArray(db.patients) && db.patients.some(p => p && p.id === o.pid))) return { err: 'This patient is no longer in the app' };
  const m = paedsData(db, true); let r = paedsFind(m, 'kids', id);
  if (r) Object.assign(r, o, { updatedAt: ctx.now }); else { r = Object.assign({ id }, o, { at: ctx.now, updatedAt: ctx.now }); m.kids.push(r); }
  return { kid: r };
}
/* Sex from the patient record: 'M' → 1, 'F' → 2, otherwise ''. */
const paedsSexOf = p => { const s = String((p && p.sex) || '').toUpperCase(); return s === 'M' ? '1' : s === 'F' ? '2' : ''; };

/* ---------- Growth: WHO LMS ---------- */
const paedsTable = (flow, key) => { const T = flow && flow.growth && paedsPlain(flow.growth.tables) ? flow.growth.tables : {}; return paedsPlain(T[key]) ? T[key] : null; };
/* L, M, S at x by linear interpolation between the table rows; null outside the table range. */
function paedsLms(table, sex, x) {
  if (!table || !Number.isFinite(x)) return null;
  const rows = table.rows && Array.isArray(table.rows[sex]) ? table.rows[sex] : null; if (!rows || !rows.length) return null;
  const lo = table.min != null ? table.min : rows[0][0], hi = table.max != null ? table.max : rows[rows.length - 1][0];
  if (x < lo || x > hi || x < rows[0][0] || x > rows[rows.length - 1][0]) return null;
  let a = 0, b = rows.length - 1;
  while (b - a > 1) { const c = (a + b) >> 1; if (rows[c][0] <= x) a = c; else b = c; }
  const A = rows[a], B = rows[b];
  if (A[0] === x || a === b) return { L: A[1], M: A[2], S: A[3] };
  if (B[0] === x) return { L: B[1], M: B[2], S: B[3] };
  const t = (x - A[0]) / (B[0] - A[0]), f = i => A[i] + (B[i] - A[i]) * t;
  return { L: f(1), M: f(2), S: f(3) };
}
/* Measurement at a given z for L, M, S. */
const paedsAtZ = (lms, z) => (Math.abs(lms.L) < 1e-9 ? lms.M * Math.exp(lms.S * z) : lms.M * Math.pow(1 + lms.L * lms.S * z, 1 / lms.L));
/* z-score (WHO); restricted = true applies the WHO computation beyond ±3 SD for weight-based indicators. */
function paedsZ(lms, y, restricted) {
  if (!lms || !(y > 0)) return null;
  const { L, M, S } = lms;
  let z = Math.abs(L) < 1e-9 ? Math.log(y / M) / S : (Math.pow(y / M, L) - 1) / (L * S);
  if (restricted && z > 3) { const sd3 = paedsAtZ(lms, 3), sd23 = sd3 - paedsAtZ(lms, 2); z = 3 + (y - sd3) / sd23; }
  else if (restricted && z < -3) { const sd3 = paedsAtZ(lms, -3), sd23 = paedsAtZ(lms, -2) - sd3; z = -3 + (y - sd3) / sd23; }
  return Number.isFinite(z) ? z : null;
}
/* Standard normal CDF (Abramowitz & Stegun 7.1.26 erf, error < 1.5e-7). */
function paedsCdf(z) {
  const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}
const paedsCentile = z => (z == null ? null : paedsCdf(z) * 100);
const paedsCentileText = z => { const c = paedsCentile(z); if (c == null) return ''; return c < 0.1 ? '< 0.1' : c > 99.9 ? '> 99.9' : c < 1 || c > 99 ? c.toFixed(1) : String(Math.round(c)); };
const paedsZText = z => (z == null ? '' : (z > 0 ? '+' : z < 0 ? '−' : '') + Math.abs(z).toFixed(2));
/* One z-score by table key. Returns {z, centile, lms} or null. */
function paedsZOf(flow, key, sex, x, y) {
  const T = paedsTable(flow, key), lms = paedsLms(T, sex, x); if (!lms) return null;
  const z = paedsZ(lms, y, PAEDS_RESTRICTED.includes(key)); return z == null ? null : { z, centile: paedsCentile(z), lms };
}
/* Length / height as WHO uses it at this age: under 2 years recumbent length, from 2 years standing height. */
function paedsLenAdj(cm, method, ageDays) {
  if (!(cm > 0) || ageDays == null) return { cm: null, note: '' };
  if (ageDays < PAEDS_LEN_SWITCH_DAYS && method === 'height') return { cm: cm + PAEDS_LEN_HT_CM, note: 'standing height + ' + PAEDS_LEN_HT_CM + ' cm (under 2 years)' };
  if (ageDays >= PAEDS_LEN_SWITCH_DAYS && method === 'length') return { cm: cm - PAEDS_LEN_HT_CM, note: 'recumbent length − ' + PAEDS_LEN_HT_CM + ' cm (2 years or older)' };
  return { cm, note: '' };
}
const paedsBmi = (kg, cm) => (kg > 0 && cm > 0 ? kg / Math.pow(cm / 100, 2) : null);
/* Which table to use for an indicator at an age: the 0–5 y standard while the age is inside it, else the 2007 reference. */
function paedsPick(flow, a, b, ageDays) { const A = paedsTable(flow, a); if (A && ageDays <= (A.max != null ? A.max : -1)) return a; const B = b && paedsTable(flow, b); return B && ageDays >= (B.min != null ? B.min : Infinity) ? b : (A ? a : ''); }
/* All indicators for one measurement. age = paedsAge(...) at the measurement date. Returns
   {ageDays, len, lenNote, bmi, ind:{wfa, lhfa, wflh, hcfa, bmi}} each {key, name, z, centile, x, y} or null. */
function paedsGrowthRow(flow, kid, g, age) {
  const out = { ageDays: null, len: null, lenNote: '', wflhNote: '', bmi: null, ind: { wfa: null, lhfa: null, wflh: null, hcfa: null, bmi: null } };
  if (!kid || !g || !age) return out;
  const d = age.corr; out.ageDays = d;
  if (d < 0) return out;
  const sex = kid.sex, L = paedsLenAdj(g.lengthCm, g.method, d); out.len = L.cm; out.lenNote = L.note;
  out.bmi = paedsBmi(g.weightKg, L.cm);
  const one = (k, key, x, y) => { if (!key || y == null) return; const T = paedsTable(flow, key), r = paedsZOf(flow, key, sex, x, y); if (r) out.ind[k] = { key, name: T.name || key, z: r.z, centile: r.centile, x, y }; };
  one('wfa', paedsPick(flow, 'wfa', 'wfa07', d), d, g.weightKg);
  one('lhfa', paedsPick(flow, 'lhfa', 'hfa07', d), d, L.cm);
  one('hcfa', paedsPick(flow, 'hcfa', '', d), d, g.hcCm);
  one('bmi', paedsPick(flow, 'bfa', 'bfa07', d), d, out.bmi);
  if (L.cm != null && g.weightKg != null) {
    const k = d < PAEDS_LEN_SWITCH_DAYS ? 'wfl' : 'wfh', wfa = paedsTable(flow, 'wfa'), end = wfa && wfa.max != null ? wfa.max : null;
    /* WHO weight-for-length / height exists only in the 0–5 y standards (wfh: 731 days to the end of the 0–5 y tables); the 2007 reference has none */
    if (end != null && d > end) out.wflhNote = 'Weight-for-height is not used after 5 years; use BMI-for-age';
    else one('wflh', paedsTable(flow, k) ? k : '', L.cm, g.weightKg);
  }
  return out;
}
/* Flag words: "below −2 SD", "below −3 SD", "above +2 SD", "above +3 SD". No diagnosis. */
const paedsZFlag = z => (z == null ? '' : z < -3 ? 'below −3 SD' : z < -2 ? 'below −2 SD' : z > 3 ? 'above +3 SD' : z > 2 ? 'above +2 SD' : '');
function paedsGrowthClean(d) {
  const s = k => paedsStr(d && d[k]).trim(), n = k => { const v = s(k); if (!v) return null; const x = Number(v); return Number.isFinite(x) ? x : NaN; };
  return { date: s('date'), weightKg: n('weightKg'), lengthCm: n('lengthCm'), hcCm: n('hcCm'), method: PAEDS_METHODS.includes(s('method')) ? s('method') : '' };
}
function paedsGrowthErr(o, kid, todayISO) {
  if (!kid) return 'Add the child profile first';
  if (!medDateOk(o.date)) return 'Enter the date of the measurement';
  if (o.date > todayISO) return 'The date cannot be in the future';
  if (kid.dob && o.date < kid.dob) return 'The date is before the date of birth';
  for (const k of ['weightKg', 'lengthCm', 'hcCm']) { const e = paedsTypoErr(k, o[k]); if (e) return e; }
  if (o.weightKg == null && o.lengthCm == null && o.hcCm == null) return 'Enter at least one measurement';
  if (o.lengthCm != null && !o.method) return 'Choose how the length / height was measured (lying or standing)';
  return '';
}
function paedsSaveGrowth(db, id, pid, data, ctx) {
  const m0 = paedsData(db, false), kid = paedsKid(m0, pid), o = paedsGrowthClean(data), err = paedsGrowthErr(o, kid, ctx.today);
  if (err) return { err };
  const m = paedsData(db, true); let r = paedsFind(m, 'growth', id);
  if (r && r.pid !== pid) return { err: 'Measurement not found' };
  if (r) Object.assign(r, o, { updatedAt: ctx.now }); else { r = Object.assign({ id, pid }, o, { at: ctx.now, updatedAt: ctx.now }); m.growth.push(r); }
  return { growth: r };
}
/* Latest weight on or before a date (growth measurements, then the birth weight for the first days). {kg, date} or null. */
function paedsLatestKg(m, pid, onISO, flow) {
  const g = paedsOf(m, 'growth', pid).filter(x => x.weightKg != null && x.date && (!onISO || x.date <= onISO)).sort((a, b) => a.date.localeCompare(b.date) || a.at.localeCompare(b.at)).pop();
  const wf = flow ? paedsFields(flow).find(f => /^weight$/i.test(f.id)) : null, toKg = wf && /^g$/i.test(String(wf.unit || '')) ? 1 / 1000 : 1;
  const fr = wf ? paedsOf(m, 'flows', pid).filter(r => typeof r.vals[wf.id] === 'number' && r.date && (!onISO || r.date <= onISO)).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).pop() : null;
  if (fr && (!g || fr.date >= g.date)) return { kg: Math.round(fr.vals[wf.id] * toKg * 1000) / 1000, date: fr.date, from: 'flow' };
  if (g) return { kg: g.weightKg, date: g.date, from: 'growth' };
  /* birth weight only while the baby is in the newborn (first) vital-sign band; otherwise the screen asks for a weight */
  const k = paedsKid(m, pid), B0 = flow ? (((flow.vitals || {}).bands || []).find(b => b && b.fromDays === 0)) : null;
  if (k && k.birthWtG != null && k.dob && onISO && k.dob <= onISO && B0 && Number.isFinite(B0.toDays) && paedsDays(k.dob, onISO) < B0.toDays) return { kg: k.birthWtG / 1000, date: k.dob, from: 'birth' };
  return null;
}
/* SD curves for a chart: [{z, pts:[[x, y]]}] for z in zs, over the table range at `n` steps. */
function paedsCurves(flow, key, sex, zs, n, xmin, xmax) {
  const T = paedsTable(flow, key); if (!T) return [];
  const rows = T.rows && T.rows[sex]; if (!Array.isArray(rows) || !rows.length) return [];
  const lo = Math.max(xmin != null ? xmin : -Infinity, T.min != null ? T.min : rows[0][0], rows[0][0]), hi = Math.min(xmax != null ? xmax : Infinity, T.max != null ? T.max : rows[rows.length - 1][0], rows[rows.length - 1][0]);
  if (!(hi > lo)) return [];
  const N = Math.max(2, n || 40), xs = Array.from({ length: N + 1 }, (_, i) => lo + (hi - lo) * i / N);
  return zs.map(z => ({ z, pts: xs.map(x => { const l = paedsLms(T, sex, x); return l ? [x, paedsAtZ(l, z)] : null; }).filter(Boolean) }));
}

/* ---------- Immunisation ---------- */
const paedsScheme = (flow, scheme) => { const I = (flow && flow.imm) || {}; return Array.isArray(scheme === 'nis' ? I.nis : I.schedule) ? (scheme === 'nis' ? I.nis : I.schedule) : []; };
/* Status of each dose. kid, todayISO, given = imms records of this child. Chronological age (vaccines are not corrected).
   due date = date of birth + ageDays, or later when minIntervalDays after the previous dose of the same vaccine is later;
   overdue = past upToDays when the pack gives it, else more than 28 days past the due date (late = 'upTo' or '4wk').
   Returns [{item, status: given|due|overdue|upcoming, dueDate, lateDate, late, rec}]. */
function paedsImmStatus(schedule, kid, todayISO, given) {
  if (!kid || !medDateOk(kid.dob)) return [];
  const G = (given || []).filter(g => g && g.doseId && medDateOk(g.date)), gOf = id => G.filter(g => g.doseId === id).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
  const prevOf = new Map(), lastOfVaccine = new Map();
  const items = (schedule || []).filter(i => i && typeof i.id === 'string' && Number.isFinite(i.ageDays)).slice().sort((a, b) => a.ageDays - b.ageDays);
  for (const i of items) { prevOf.set(i.id, lastOfVaccine.get(i.vaccine) || null); lastOfVaccine.set(i.vaccine, i); }
  const age = paedsDays(kid.dob, todayISO);
  return (schedule || []).filter(i => items.includes(i)).map(i => {
    const rec = gOf(i.id);
    let due = paedsAddDays(kid.dob, i.ageDays);
    const prev = prevOf.get(i.id), pr = prev ? gOf(prev.id) : null;
    if (pr && Number.isFinite(i.minIntervalDays)) { const d2 = paedsAddDays(pr.date, i.minIntervalDays); if (d2 > due) due = d2; }
    const upTo = Number.isFinite(i.upToDays), lateDate = upTo ? paedsAddDays(kid.dob, i.upToDays) : paedsAddDays(due, 28);
    let status = 'upcoming';
    if (rec) status = 'given';
    else if (todayISO > lateDate) status = 'overdue';
    else if (todayISO >= due) status = 'due';
    return { item: i, status, dueDate: due, lateDate, late: upTo ? 'upTo' : '4wk', rec, prevId: prev ? prev.id : '', ageNow: age };
  });
}
/* Next visit: today when anything is due or overdue (and still in its window), else the earliest upcoming due date. */
function paedsNextVisit(list, todayISO) {
  const open = (list || []).filter(x => x.status === 'due' || x.status === 'overdue');
  if (open.length) return { date: todayISO, doses: open };
  const up = (list || []).filter(x => x.status === 'upcoming').sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  if (!up.length) return null;
  return { date: up[0].dueDate, doses: up.filter(x => x.dueDate === up[0].dueDate) };
}
const paedsImmCounts = list => ({ due: (list || []).filter(x => x.status === 'due').length, overdue: (list || []).filter(x => x.status === 'overdue').length, given: (list || []).filter(x => x.status === 'given').length });
/* Record a dose given. Returns {imm, warn} or {err}. One record per dose (an earlier record of the same dose is updated). */
function paedsSaveImm(db, pid, doseId, data, ctx) {
  const m0 = paedsData(db, false), kid = paedsKid(m0, pid); if (!kid) return { err: 'Add the child profile first' };
  const S = paedsScheme(ctx.flow, kid.scheme).concat(paedsScheme(ctx.flow, kid.scheme === 'nis' ? 'iap' : 'nis')), item = S.find(i => i.id === doseId);
  if (!item) return { err: 'This dose is not in the schedule' };
  const date = paedsStr(data && data.date).trim(), note = paedsStr(data && data.note).trim().slice(0, 300);
  if (!medDateOk(date)) return { err: 'Enter the date the dose was given' };
  if (date > ctx.today) return { err: 'The date cannot be in the future' };
  if (kid.dob && date < kid.dob) return { err: 'The date is before the date of birth' };
  const m = paedsData(db, true); let r = m.imms.find(x => x.pid === pid && x.doseId === doseId);
  if (r) Object.assign(r, { date, note, updatedAt: ctx.now }); else { r = { id: ctx.id || ('imm-' + pid + '-' + doseId), pid, doseId, date, note, at: ctx.now, updatedAt: ctx.now }; m.imms.push(r); }
  const minDate = paedsAddDays(kid.dob, item.ageDays);
  return { imm: r, warn: date < minDate ? 'Given before the scheduled age (' + (item.label || '') + '): check the date' : '' };
}
/* Vaccine groups for display: the pack's groups by ageDays, then any ages not in a group. */
function paedsImmGroups(flow, list, scheme) {
  const I = (flow && flow.imm) || {}, G = ((scheme === 'nis' ? I.nisGroups : I.groups) || []).filter(g => g && Number.isFinite(g.ageDays));
  const inG = (g, x) => (Array.isArray(g.ids) ? g.ids.includes(x.item.id) : x.item.ageDays === g.ageDays);
  const out = G.map(g => ({ label: g.label, ageDays: g.ageDays, rows: list.filter(x => inG(g, x)) })).filter(g => g.rows.length);
  const rest = list.filter(x => !G.some(g => inG(g, x)));
  if (rest.length) { const ages = [...new Set(rest.map(x => x.item.ageDays))].sort((a, b) => a - b); for (const a of ages) out.push({ label: rest.find(x => x.item.ageDays === a).item.label || paedsAgeText(a), ageDays: a, rows: rest.filter(x => x.item.ageDays === a) }); }
  return out.sort((a, b) => a.ageDays - b.ageDays);
}

/* ---------- Milestones ---------- */
/* Items for an age: expected by now (typicalMonths ≤ age) plus the next one per domain. Red flag when the age is at or
   past redFlagMonths and the item is not achieved. ach = miles records of this child. */
function paedsMiles(ms, ageMonths, ach) {
  const A = new Map((ach || []).filter(a => a && a.itemId).map(a => [a.itemId, a]));
  const items = ((ms && ms.items) || []).filter(i => i && typeof i.id === 'string' && Number.isFinite(i.typicalMonths));
  return ((ms && ms.domains) || []).map(d => {
    const D = items.filter(i => i.domain === d.id).sort((a, b) => a.typicalMonths - b.typicalMonths);
    const now = D.filter(i => i.typicalMonths <= ageMonths), next = D.find(i => i.typicalMonths > ageMonths);
    const rows = now.concat(next ? D.filter(i => i.typicalMonths === next.typicalMonths) : []).map(i => {
      const a = A.get(i.id), achieved = !!(a && a.date && !a.lost);
      return { item: i, rec: a || null, achieved, lost: !!(a && a.lost), expected: i.typicalMonths <= ageMonths, redFlag: !achieved && Number.isFinite(i.redFlagMonths) && ageMonths >= i.redFlagMonths };
    });
    return { domain: d, rows };
  });
}
const paedsRedFlags = groups => (groups || []).reduce((t, g) => t + g.rows.filter(r => r.redFlag).length, 0);
const paedsLost = groups => (groups || []).reduce((t, g) => t + g.rows.filter(r => r.lost).length, 0);
function paedsSaveMile(db, pid, itemId, data, ctx) {
  const m0 = paedsData(db, false), kid = paedsKid(m0, pid); if (!kid) return { err: 'Add the child profile first' };
  if (!(((ctx.flow || {}).milestones || {}).items || []).some(i => i.id === itemId)) return { err: 'This milestone is not in the list' };
  const date = paedsStr(data && data.date).trim(), lost = !!(data && data.lost === true);
  if (!date && !lost) { const m = paedsData(db, true); m.miles = m.miles.filter(x => !(x.pid === pid && x.itemId === itemId)); return { cleared: true }; }
  if (!medDateOk(date)) return { err: 'Enter the date it was achieved' };
  if (date > ctx.today) return { err: 'The date cannot be in the future' };
  if (kid.dob && date < kid.dob) return { err: 'The date is before the date of birth' };
  const m = paedsData(db, true); let r = m.miles.find(x => x.pid === pid && x.itemId === itemId);
  if (r) Object.assign(r, { date, lost, updatedAt: ctx.now }); else { r = { id: ctx.id || ('mile-' + pid + '-' + itemId), pid, itemId, date, lost, at: ctx.now, updatedAt: ctx.now }; m.miles.push(r); }
  return { mile: r };
}

/* ---------- NICU / PICU flowsheet ---------- */
const paedsFields = flow => (((flow && flow.flowsheet) || {}).fields || []).filter(f => f && typeof f.id === 'string' && f.id && !PAEDS_BAD.includes(f.id));
const paedsFieldId = (flow, re) => { const f = paedsFields(flow).find(x => re.test(x.id)); return f ? f.id : ''; };
/* Role of a field for the totals: by group ('intake' / 'output' in the pack), urine by its id. */
const paedsIsIn = f => /^(intake|in|input)$/i.test(String(f.group || '')) || /^intake/i.test(f.id);
const paedsIsOut = f => /^(output|out)$/i.test(String(f.group || '')) || /urine|^uo$|out(put)?$/i.test(f.id);
/* Fields the user types (computed ones such as MAP are shown, not entered). */
const paedsInputs = flow => paedsFields(flow).filter(f => !f.computed);
const paedsOptVals = f => (Array.isArray(f.options) ? f.options : []).map(o => String(Array.isArray(o) ? o[0] : o));
const paedsUrineId = flow => paedsFieldId(flow, /urine|^uo$/i);
/* Age band for a chronological age in days: fromDays ≤ age < toDays (the last band includes toDays). */
function paedsBand(flow, ageDays) {
  const B = (((flow && flow.vitals) || {}).bands || []).filter(b => b && Number.isFinite(b.fromDays) && Number.isFinite(b.toDays));
  if (ageDays == null) return null;
  return B.find(b => ageDays >= b.fromDays && ageDays < b.toDays) || B.find(b => ageDays === b.toDays) || null;
}
/* Values outside the age band (hr, rr, sbp ranges; spo2 below spo2Min; temperature fever / hypothermia).
   Returns {fieldId: text}. */
function paedsRowFlags(flow, band, vals, ageDays) {
  const out = {}, V = vals || {}, T = ((flow && flow.vitals) || {}).temp || {};
  const id = re => paedsFieldId(flow, re), put = (fid, t) => { if (fid) out[fid] = t; };
  const rng = (fid, r, name) => { const v = V[fid]; if (!fid || v == null || !Array.isArray(r)) return; if (v < r[0]) put(fid, name + ' ' + v + ' below ' + r[0] + '–' + r[1] + ' for age'); else if (v > r[1]) put(fid, name + ' ' + v + ' above ' + r[0] + '–' + r[1] + ' for age'); };
  if (band) {
    rng(id(/^(hr|heart_?rate|pulse)$/i), band.hr, 'HR'); rng(id(/^(rr|resp_?rate)$/i), band.rr, 'RR'); rng(id(/^(sbp|systolic)$/i), band.sbp, 'SBP');
    const s = id(/^spo2$/i); if (s && V[s] != null && Number.isFinite(band.spo2Min) && V[s] < band.spo2Min) put(s, 'SpO2 ' + V[s] + '% below ' + band.spo2Min + '%');
  }
  const t = id(/^(temp|temperature)$/i), tv = t ? V[t] : null;
  if (tv != null) {
    const neo = Array.isArray(T.neonatalNormal) && ageDays != null && ageDays < 28 ? T.neonatalNormal : null;
    if (Number.isFinite(T.feverC) && tv >= T.feverC) put(t, 'Temperature ' + tv + ' °C: fever (≥ ' + T.feverC + ')');
    else if (Number.isFinite(T.hypoC) && tv < T.hypoC) put(t, 'Temperature ' + tv + ' °C: hypothermia (< ' + T.hypoC + ')');
    else if (neo && (tv < neo[0] || tv > neo[1])) put(t, 'Temperature ' + tv + ' °C outside the newborn range ' + neo[0] + '–' + neo[1]);
  }
  return out;
}
/* MAP = DBP + (SBP − DBP) / 3, whole mmHg (medMAP). */
const paedsMap = (flow, vals) => { const s = paedsFieldId(flow, /^(sbp|systolic)$/i), d = paedsFieldId(flow, /^(dbp|diastolic)$/i); return s && d && vals ? medMAP(vals[s], vals[d]) : null; };
/* One row: numbers only, for fields in the pack, inside each field's plausibility limits (else refused as a typo). */
function paedsFlowClean(flow, raw) {
  const vals = {};
  for (const f of paedsInputs(flow)) {
    const s = paedsStr(raw && raw[f.id]).trim(); if (!s) continue;
    if (f.type === 'select') { if (!paedsOptVals(f).includes(s)) return { err: f.label + ': choose from the list' }; vals[f.id] = s; continue; }
    const n = Number(s); if (!Number.isFinite(n)) return { err: f.label + ': enter a number' };
    if ((Number.isFinite(f.min) && n < f.min) || (Number.isFinite(f.max) && n > f.max)) return { err: f.label + ' ' + n + (f.unit ? ' ' + f.unit : '') + ' looks wrong (allowed ' + f.min + '–' + f.max + ')' };
    vals[f.id] = n;
  }
  const s = paedsFieldId(flow, /^(sbp|systolic)$/i), d = paedsFieldId(flow, /^(dbp|diastolic)$/i);
  if (s && d && vals[s] != null && vals[d] != null && vals[d] >= vals[s]) return { err: 'Diastolic BP must be lower than systolic' };
  return { vals };
}
function paedsSaveFlow(db, id, pid, data, ctx) {
  const m0 = paedsData(db, false), kid = paedsKid(m0, pid); if (!kid) return { err: 'Add the child profile first' };
  const date = paedsStr(data && data.date).trim(), time = paedsStr(data && data.time).trim(), note = paedsStr(data && data.note).trim().slice(0, 500);
  if (!medDateOk(date)) return { err: 'Enter the date' };
  if (!medTimeOk(time)) return { err: 'Enter the hour (HH:MM)' };
  if (date > ctx.today) return { err: 'The date cannot be in the future' };
  if (kid.dob && date < kid.dob) return { err: 'The date is before the date of birth' };
  const c = paedsFlowClean(ctx.flow, data && data.vals); if (c.err) return { err: c.err };
  if (!Object.keys(c.vals).length && !note) return { err: 'Enter at least one value or a note' };
  const m = paedsData(db, true); let r = paedsFind(m, 'flows', id);
  if (r && r.pid !== pid) return { err: 'Row not found' };
  if (r) Object.assign(r, { date, time, vals: c.vals, note, updatedAt: ctx.now }); else { r = { id, pid, date, time, vals: c.vals, note, at: ctx.now, updatedAt: ctx.now }; m.flows.push(r); }
  return { row: r };
}
const paedsFlowRows = (m, pid, date) => m.flows.filter(r => r.pid === pid && r.date === date).sort((a, b) => a.time.localeCompare(b.time) || a.at.localeCompare(b.at));
/* Hours the urine output is spread over: 24 for a past day; for today, from 00:00 to the last charted hour (at least 1). */
/* Hours the urine output is spread over: from the first charted row to one hour after the last row (hourly rows),
   at least 1 and at most 24. No rows: 24. (date and todayISO kept for the callers.) */
function paedsFlowHours(date, rows, todayISO) {
  const T = (rows || []).map(r => r.time).filter(medTimeOk).sort(); if (!T.length) return 24;
  const min = t => +t.slice(0, 2) * 60 + +t.slice(3, 5), span = (min(T[T.length - 1]) - min(T[0])) / 60 + 1;
  return Math.max(1, Math.min(24, Math.round(span * 100) / 100));
}
/* Totals over the day: intake, output (fields grouped intake / output in the pack), balance, urine, urine ml/kg/h. */
function paedsFlowTotals(flow, rows, kg, hours) {
  const F = paedsFields(flow), ins = F.filter(paedsIsIn).map(f => f.id), outs = F.filter(paedsIsOut).map(f => f.id), u = paedsUrineId(flow);
  const feedId = paedsFieldId(flow, /^feeds?$/i), sum = ids => (rows || []).reduce((t, r) => t + ids.reduce((s, k) => s + (r && r.vals && typeof r.vals[k] === 'number' && r.vals[k] >= 0 ? r.vals[k] : 0), 0), 0);
  const intake = sum(ins), output = sum(outs.includes(u) || !u ? outs : outs.concat([u])), urine = u ? sum([u]) : 0, h = hours || 24;
  const w = Number(kg);
  return { intake, output, balance: intake - output, urine, feeds: feedId ? sum([feedId]) : null, inIds: ins, outIds: outs.includes(u) || !u ? outs : outs.concat([u]), hours: h, uoKgH: u && w > 0 && h > 0 ? Math.round(urine / w / h * 100) / 100 : null, rows: (rows || []).length };
}

/* ---------- Neonatal resuscitation + linked logbook ---------- */
const PAEDS_NRP_GROUP = 'Neonatal resuscitation';
/* Procedures a resuscitation can be logged as: the pack's neonatal resuscitation group (the first group of PAEDS_NMC). */
const paedsResusProcs = (procedures, groups) => { const g = (Array.isArray(groups) && groups[0]) || PAEDS_NRP_GROUP; return (procedures || []).filter(p => Array.isArray(p) && p[1] === g); };
/* Default: the group entry named for resuscitation at birth, else the first of the group. */
const paedsResusDefault = (procedures, groups) => { const L = paedsResusProcs(procedures, groups); return ((L.find(p => /resuscitation/i.test(p[0])) || L[0]) || [''])[0]; };
const paedsRoleFor = (proc, meta) => { const r = meta && paedsPlain(meta[proc]) ? meta[proc].role : ''; return PAEDS_ROLE_OF[r] || ''; };
const paedsLogId = id => 'resus-' + id;
const paedsLogOf = (db, id) => { const L = db && Array.isArray(db.logbook) ? db.logbook : []; return L.find(l => l && l.id === paedsLogId(id)) || L.find(l => l && l.resusId === id) || null; };
const paedsResusOfLog = (db, e, m) => (e && typeof e.resusId === 'string' && e.id === paedsLogId(e.resusId) && db && paedsPlain(db.paeds) ? paedsFind(m || paedsData(db, false), 'resus', e.resusId) : null);
const paedsLocked = (db, id) => isLocked(paedsLogOf(db, id));
const PAEDS_LOG_TAG = /\[NICU: [^\]]*\]/g;
function paedsLogNotes(prev, summary) { const own = paedsStr(prev).replace(PAEDS_LOG_TAG, ' ').replace(/\s+/g, ' ').trim(); return [own, summary ? '[NICU: ' + summary.replace(/[[\]]/g, '') + ']' : ''].filter(Boolean).join(' '); }
const paedsOutcomeLabel = (flow, id) => ((((flow && flow.resus) || {}).outcomes || []).find(o => o.id === id) || {}).label || '';
const paedsResusSummary = (r, flow) => [paedsOutcomeLabel(flow, r.outcome), ['apgar1', 'apgar5', 'apgar10'].some(k => r[k] != null) ? 'APGAR ' + ['apgar1', 'apgar5', 'apgar10'].map(k => r[k] == null ? '–' : r[k]).join('/') : ''].filter(Boolean).join(', ');
/* Write the resuscitation's shared fields to its logbook entry. Signed: returned untouched. Missing: created only with ctx.create.
   ctx: {flow, cat(proc), year(date), create}. */
function paedsLinkLog(db, r, ctx) {
  let e = paedsLogOf(db, r.id); const c = ctx || {};
  if (e && isLocked(e)) return e;
  if (!e) { if (!c.create) return null; if (!Array.isArray(db.logbook)) db.logbook = []; e = { id: paedsLogId(r.id), vid: null }; db.logbook.push(e); }
  const cat = (e.proc !== r.proc || !e.cat) && c.cat ? c.cat(r.proc) : '', year = (e.date !== r.date || !e.year) && c.year ? c.year(r.date) : '';
  Object.assign(e, { proc: r.proc, cat: cat || e.cat || 'Other', role: r.role, date: r.date, year: year || e.year || '', indication: paedsStr(e.indication) || 'Neonatal resuscitation', site: paedsStr(e.site), supervisor: r.supervisor,
    notes: c.flow ? paedsLogNotes(e.notes, paedsResusSummary(r, c.flow)) : paedsStr(e.notes), pid: r.pid || null, resusId: r.id });
  r.logId = e.id;
  return e;
}
/* Logbook → resuscitation (after an edit in the logbook, or a signed entry from sync). */
function paedsPullLog(db, e, livePids, m0) {
  const m = m0 || paedsData(db, false), r = paedsResusOfLog(db, e, m); if (!r) return null;
  const own = paedsLogOf(db, r.id); if (own && own !== e && isLocked(own)) return null;   /* a signed entry is the only one that may write back */
  if (paedsStr(e.proc).trim()) r.proc = e.proc;
  if (PAEDS_ROLES.includes(e.role)) r.role = e.role;
  if (medDateOk(e.date)) r.date = e.date;
  r.supervisor = paedsStr(e.supervisor);
  const pid = paedsStr(e.pid); r.pid = !livePids || livePids.has(pid) ? pid : '';
  return r;
}
function paedsLogEditErr(db, e, data, todayISO) {
  if (!paedsResusOfLog(db, e)) return '';
  if (!PAEDS_ROLES.includes(data.role)) return 'Choose your role';
  if (!medDateOk(data.date)) return 'Enter a valid date';
  if (data.date > todayISO) return 'The resuscitation date cannot be in the future';
  return '';
}
function paedsResusClean(d) {
  const s = k => paedsStr(d && d[k]).trim(), n = k => { const v = s(k); if (!v) return null; const x = Number(v); return Number.isFinite(x) ? x : NaN; };
  const o = {};
  for (const k of ['pid', 'date', 'time', 'outcome', 'proc', 'role', 'supervisor']) o[k] = s(k);
  o.notes = s('notes').slice(0, 2000);
  for (const k of ['apgar1', 'apgar5', 'apgar10', 'gaWk', 'bwG']) o[k] = n(k);
  o.steps = paedsFlags(d && d.steps); o.stimes = {}; o.nums = {};
  if (paedsPlain(d && d.nums)) for (const k of Object.keys(d.nums)) { const v = paedsStr(d.nums[k]).trim(); if (!PAEDS_BAD.includes(k) && v) o.nums[k] = Number(v); }
  if (paedsPlain(d && d.stimes)) for (const k of Object.keys(d.stimes)) if (!PAEDS_BAD.includes(k) && medTimeOk(paedsStr(d.stimes[k]).trim())) o.stimes[k] = d.stimes[k].trim();
  return o;
}
/* ctx: {today, flow (PAEDS_FLOW), procedures, groups} */
function paedsResusErr(o, ctx, ex) {
  const R = ((ctx.flow || {}).resus) || {};
  if (!medDateOk(o.date)) return 'Enter the date of birth / resuscitation';
  if (ctx.today && o.date > ctx.today) return 'The date cannot be in the future';
  if (o.time && !medTimeOk(o.time)) return 'Enter a valid time of birth';
  if (!o.proc) return 'Choose the logbook procedure';
  if (ctx.procedures && o.proc !== (ex && ex.proc) && !paedsResusProcs(ctx.procedures, ctx.groups).some(p => p[0] === o.proc)) return 'Choose a neonatal resuscitation procedure for the logbook entry';
  if (!PAEDS_ROLES.includes(o.role)) return 'Choose your role';
  const stepOf = id => (R.steps || []).find(s => s.id === id);
  for (const k of ['apgar1', 'apgar5', 'apgar10']) { const st = stepOf(k), mx = st && Number.isFinite(st.max) ? st.max : PAEDS_APGAR_MAX; if (o[k] !== null && !(Number.isInteger(o[k]) && o[k] >= 0 && o[k] <= mx)) return 'APGAR: a whole number from 0 to ' + mx; }
  for (const k of Object.keys(o.nums)) { const st = stepOf(k); if (!st || st.kind !== 'number' || /^apgar(1|5|10)$/.test(k)) { delete o.nums[k]; continue; } const v = o.nums[k];
    if (!Number.isFinite(v)) return st.label + ': enter a number'; if ((Number.isFinite(st.min) && v < st.min) || (Number.isFinite(st.max) && v > st.max)) return st.label + ' ' + v + ' looks wrong (allowed ' + st.min + '–' + st.max + ')'; }
  if (o.outcome && !(R.outcomes || []).some(x => x.id === o.outcome)) return 'Choose the outcome from the list';
  if (o.gaWk !== null && paedsTypoErr('gaBirthWk', o.gaWk)) return paedsTypoErr('gaBirthWk', o.gaWk);
  if (o.bwG !== null && paedsTypoErr('birthWtG', o.bwG)) return paedsTypoErr('birthWtG', o.bwG);
  const ids = new Set((R.steps || []).map(s => s.id));
  for (const k of Object.keys(o.steps)) if (!ids.has(k)) delete o.steps[k];
  for (const k of Object.keys(o.stimes)) if (!ids.has(k)) delete o.stimes[k];
  for (const k of Object.keys(o.stimes)) o.steps[k] = true;   /* a time entered means the step was done */
  return '';
}
/* Create or update a resuscitation and its logbook entry. ctx: {now, today, flow, procedures, groups, cat, year}. */
function paedsSaveResus(db, id, data, ctx) {
  if (typeof id !== 'string' || !id) return { err: 'Could not save: reopen the form' };
  const m0 = paedsData(db, false), ex = paedsFind(m0, 'resus', id), o = paedsResusClean(data), err = paedsResusErr(o, ctx, ex);
  if (err) return { err };
  if (ex && paedsLocked(db, id) && PAEDS_FROZEN.some(k => ex[k] !== o[k])) return { err: 'The logbook entry is signed: patient, procedure, role, date and supervisor are locked' };
  if (o.pid && !(ex && ex.pid === o.pid) && !(Array.isArray(db.patients) && db.patients.some(p => p && p.id === o.pid))) return { err: 'This patient is no longer in the app' };
  const m = paedsData(db, true); let r = paedsFind(m, 'resus', id);
  if (r) Object.assign(r, o, { updatedAt: ctx.now }); else { r = Object.assign({ id }, o, { at: ctx.now, updatedAt: ctx.now, logId: '' }); m.resus.push(r); }
  paedsLinkLog(db, r, Object.assign({}, ctx, { create: true }));
  return { resus: r };
}
function paedsDeleteResus(db, id) {
  const m = paedsData(db, true); if (!paedsFind(m, 'resus', id)) return { err: 'Resuscitation record not found' };
  if (paedsLocked(db, id)) return { err: 'The logbook entry is signed, so this record cannot be deleted' };
  const e = paedsLogOf(db, id); if (e) db.logbook = db.logbook.filter(l => l !== e);
  m.resus = m.resus.filter(r => r.id !== id);
  return { ok: true };
}
/* Deleting a patient (ACT.delpt): the child profile and its flowsheet, growth, vaccine and milestone records go;
   resuscitations stay as a training record, unlinked and without their free-text notes. Returns records removed. */
/* Unlinked training record: no patient, notes, time of birth, step clock times or birth weight (date, procedure, role stay). */
const paedsUnlink = r => { r.pid = ''; r.notes = ''; r.time = ''; r.stimes = {}; r.bwG = null; return r; };
function paedsDropPatient(db, pid) {
  if (!db || !paedsPlain(db.paeds) || !pid) return 0;
  const m = paedsData(db, true); let n = 0;
  for (const k of ['kids', 'flows', 'growth', 'imms', 'miles']) { const was = m[k].length; m[k] = m[k].filter(r => r.pid !== pid); n += was - m[k].length; }
  for (const r of m.resus) if (r.pid === pid) paedsUnlink(r);
  return n;
}

/* ---------- Prints (de-identified by default) ---------- */
const paedsRef = (pre, o) => { const k = String((o && o.id) || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase(); return k ? pre + '-' + k : ''; };
const paedsHeadPt = (p, ident, ref, ageText) => { const h = []; p = p || {}; if (ident) { if (p.name) h.push(['Name', String(p.name)]); if (p.uhid) h.push(['UHID', String(p.uhid)]); } else h.push(['Reference', ref]); h.push(['Age', ageText || (p.age ? p.age + ' y' : 'not recorded')]); return h; };
/* Resuscitation summary. opts: {ident, flow}. Date only unless identifiable. Recorded values only. */
function paedsResusDoc(r, p, opts) {
  const o = opts || {}, R = ((o.flow || {}).resus) || {}, nr = x => (x === null || x === undefined || x === '' ? 'not recorded' : String(x));
  const head = paedsHeadPt(p, o.ident, paedsRef('NRS', r), 'newborn').concat([o.ident ? ['Date and time of birth', [r.date, r.time].filter(Boolean).join(' ') || 'not recorded'] : ['Month of birth', r.date ? r.date.slice(0, 7) : 'not recorded'],
    ['Gestation', r.gaWk == null ? 'not recorded' : r.gaWk + ' weeks'], ['Birth weight', r.bwG == null ? 'not recorded' : r.bwG + ' g']]);
  const steps = (R.steps || []).filter(s => r.steps[s.id]).map(s => s.label + (r.stimes[s.id] && o.ident ? ' — ' + r.stimes[s.id] : r.stimes[s.id] && r.time ? ' — ' + paedsMinAfter(r.time, r.stimes[s.id]) : ''));
  const secs = [['Steps done', steps.length ? steps : 'none recorded'], ['APGAR', 'at 1 min: ' + nr(r.apgar1) + ', at 5 min: ' + nr(r.apgar5) + ', at 10 min: ' + nr(r.apgar10)],
    ['Other values', (R.steps || []).filter(s => r.nums && r.nums[s.id] != null).map(s => s.label + ': ' + r.nums[s.id]).join('; ') || 'none recorded'],
    ['Outcome', paedsOutcomeLabel(o.flow, r.outcome) || 'not recorded'], ['Resident role', r.role || 'not recorded'], ['Supervisor', r.supervisor || 'not recorded']];
  return { title: 'Neonatal resuscitation record', ident: !!o.ident, head, secs };
}
/* 'at N min' between the birth time and a step time (same day; a step after midnight wraps). */
function paedsMinAfter(t0, t1) { if (!medTimeOk(t0) || !medTimeOk(t1)) return ''; let d = (+t1.slice(0, 2) * 60 + +t1.slice(3)) - (+t0.slice(0, 2) * 60 + +t0.slice(3)); if (d < 0) d += 1440; return 'at ' + d + ' min'; }
/* Child summary (growth, vaccines, milestones). opts: {ident, flow, today, age}. Age instead of date of birth unless identifiable. */
function paedsKidDoc(kid, p, opts) {
  const o = opts || {}, F = o.flow || {}, m = o.m || PAEDS_EMPTY(), age = paedsAge(kid, o.today, F);
  const ageText = age ? paedsAgeText(age.chrono) + (age.corrected ? ' (corrected ' + paedsAgeText(age.corr) + ')' : '') : 'not recorded';
  const head = paedsHeadPt(p, o.ident, paedsRef('CH', kid), ageText).concat([['Sex', kid.sex === 1 ? 'Male' : kid.sex === 2 ? 'Female' : 'not recorded'], ['Gestation at birth', kid.gaBirthWk == null ? 'not recorded' : kid.gaBirthWk + ' weeks']]);
  if (o.ident) head.push(['Date of birth', kid.dob || 'not recorded']);
  const G = paedsOf(m, 'growth', kid.pid).slice().sort((a, b) => a.date.localeCompare(b.date)).map(g => { const a = paedsAge(kid, g.date, F), row = paedsGrowthRow(F, kid, g, a);
    const parts = [g.weightKg != null ? g.weightKg + ' kg' : '', g.lengthCm != null ? g.lengthCm + ' cm' : '', g.hcCm != null ? 'HC ' + g.hcCm + ' cm' : ''].filter(Boolean).join(', ');
    const zs = Object.entries(row.ind).filter(([, v]) => v).map(([k, v]) => k.toUpperCase() + ' ' + paedsZText(v.z)).join(', ');
    return (a ? 'Age ' + paedsAgeText(a.corr) : '') + ': ' + parts + (zs ? ' (z: ' + zs + ')' : ''); });
  const I = paedsImmStatus(paedsScheme(F, kid.scheme), kid, o.today, paedsOf(m, 'imms', kid.pid)), c = paedsImmCounts(I);
  const imm = I.filter(x => x.status !== 'upcoming').map(x => (x.item.vaccine || '') + ' ' + (x.item.dose || '') + ': ' + (x.status === 'given' ? 'given' + (o.ident ? ' ' + x.rec.date : '') : x.status));
  const ms = age ? paedsMiles(F.milestones, age.months, paedsOf(m, 'miles', kid.pid)) : [], rf = ms.flatMap(g => g.rows.filter(r => r.redFlag).map(r => g.domain.name + ': ' + r.item.text));
  return { title: 'Child summary', ident: !!o.ident, head, secs: [['Growth', G.length ? G : 'none recorded'], ['Vaccines (' + c.given + ' given, ' + c.due + ' due, ' + c.overdue + ' overdue)', imm.length ? imm : 'none due yet'], ['Milestone red flags', rf.length ? rf : 'none']] };
}

/* ---------- Calculators (PAEDS_CALC) ---------- */
const PAEDS_CALC_UNIT = { HollidaySegar: ' mL/day', BSA: ' m²', Schwartz: ' mL/min/1.73 m²', ETT: ' mm ID', APLSWeight: ' kg' };
/* Returns {main, band} or {incomplete} or {err}. v = raw form values. */
function paedsCalcRun(id, c, v) {
  const blank = k => String(v[k] == null ? '' : v[k]).trim() === '', num = k => Number(v[k]);
  for (const i of (c.inputs || []).filter(x => x.type === 'num')) if (!blank(i.key) && (!Number.isFinite(num(i.key)) || num(i.key) < 0)) return { err: 'Enter a number of 0 or more: ' + i.label };
  const t = c.calc(v), band = typeof c.band === 'function' ? c.band(t, v) : '';
  if (/^(Incomplete|Enter |Score all)/.test(band)) return { incomplete: band };
  if (c.isClassification) return { main: band.split(':')[0], band };
  if (c.max == null) return t > 0 ? { main: (id === 'ETT' ? Number(t).toFixed(1) : String(t)) + (PAEDS_CALC_UNIT[id] || ''), band } : { main: '', band };
  return { main: t + ' / ' + c.max, band };
}

/* ---------- After a 3-way sync merge (called by mergeDB) ---------- */
/* sides = [local, remote, base]; livePids = Set of patient ids (null = unknown, skip); ctx as for paedsLinkLog.
   - resuscitations deleted on one phone take their unsigned logbook entry with them;
   - records of a patient deleted on the other phone are dropped, resuscitations unlinked;
   - two profiles made for the same patient on two phones: the older one stays;
   - the same dose / milestone recorded on both phones: the earlier record stays;
   - the signed entry wins over the resuscitation, the resuscitation over an unsigned entry. */
function paedsAfterMerge(out, sides, livePids, ctx) {
  const m = paedsData(out, true), was = new Map();
  sides.forEach((db, i) => { if (db && paedsPlain(db.paeds) && Array.isArray(db.paeds.resus)) for (const r of db.paeds.resus) if (paedsRecOk(r, 'resus')) { if (!was.has(r.id)) was.set(r.id, []); was.get(r.id).push(i); } });
  const alive = new Set(m.resus.map(r => r.id));
  if (!Array.isArray(out.logbook)) out.logbook = [];
  out.logbook = out.logbook.filter(e => !(e && typeof e.resusId === 'string' && was.has(e.resusId) && !alive.has(e.resusId) && !isLocked(e))).map(e => (e && typeof e.resusId === 'string' ? Object.assign({}, e) : e));
  if (livePids) {
    for (const k of ['kids', 'flows', 'growth', 'imms', 'miles']) m[k] = m[k].filter(r => livePids.has(r.pid));
    for (const r of m.resus) if (r.pid && !livePids.has(r.pid)) paedsUnlink(r);
  }
  const first = (a, b) => (a.at || '') < (b.at || '') || ((a.at || '') === (b.at || '') && a.id < b.id);
  const uniq = (list, key) => { const best = new Map(); for (const r of list) { const k = key(r), b = best.get(k); if (!b || first(r, b)) best.set(k, r); } return list.filter(r => best.get(key(r)) === r); };
  m.kids = uniq(m.kids, r => r.pid);
  m.imms = uniq(m.imms, r => r.pid + '|' + r.doseId);
  m.miles = uniq(m.miles, r => r.pid + '|' + r.itemId);
  const kids = new Set(m.kids.map(k => k.pid));
  for (const k of ['flows', 'growth', 'imms', 'miles']) m[k] = m[k].filter(r => kids.has(r.pid));
  for (const r of m.resus) {
    const e = paedsLogOf(out, r.id), v = was.get(r.id) || [];
    if (e && isLocked(e)) paedsPullLog(out, e, livePids, m);
    else if (e || v.includes(0) !== v.includes(1)) paedsLinkLog(out, r, Object.assign({}, ctx, { create: !e && v.includes(2) }));
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = { PAEDS_LISTS, PAEDS_EMPTY, PAEDS_ROLES, PAEDS_FROZEN, PAEDS_RESTRICTED, PAEDS_LEN_SWITCH_DAYS, PAEDS_LEN_HT_CM, PAEDS_APGAR_MAX, paedsData, paedsFind, paedsKid, paedsOf, paedsDays, paedsAddDays, paedsAgeText, paedsAge, paedsKidClean, paedsKidErr, paedsSaveKid, paedsSexOf, paedsTable, paedsLms, paedsAtZ, paedsZ, paedsCdf, paedsCentile, paedsCentileText, paedsZText, paedsZOf, paedsLenAdj, paedsBmi, paedsPick, paedsGrowthRow, paedsZFlag, paedsGrowthClean, paedsGrowthErr, paedsSaveGrowth, paedsLatestKg, paedsCurves, paedsScheme, paedsImmStatus, paedsNextVisit, paedsImmCounts, paedsSaveImm, paedsImmGroups, paedsMiles, paedsRedFlags, paedsLost, paedsSaveMile, paedsFields, paedsInputs, paedsOptVals, paedsFieldId, paedsUrineId, paedsBand, paedsRowFlags, paedsMap, paedsFlowClean, paedsSaveFlow, paedsFlowRows, paedsFlowHours, paedsFlowTotals, paedsResusProcs, paedsResusDefault, paedsRoleFor, paedsLogId, paedsLogOf, paedsResusOfLog, paedsLocked, paedsLogNotes, paedsLinkLog, paedsPullLog, paedsLogEditErr, paedsResusClean, paedsResusErr, paedsSaveResus, paedsDeleteResus, paedsDropPatient, paedsRef, paedsResusDoc, paedsMinAfter, paedsUnlink, paedsKidDoc, paedsCalcRun, paedsAfterMerge, paedsRecOk };
