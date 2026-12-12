/* ===== General Medicine workflows (W2 Session B): pure helpers — no DOM, no network =====
   Data lives in D.med (created lazily, see medData): ward-round SOAP notes, ICU flowsheet rows (one record per row,
   so two devices adding rows both survive sync), weights for urine ml/kg/h, drug-chart orders and discharge summaries.
   Every record has id + pid (a D.patients id). The app structures and calculates; clinical prose comes from the resident.
   Range checks below are data-entry plausibility limits (typo guards), not clinical thresholds. */

const MED_LISTS = ['rounds', 'flows', 'weights', 'charts', 'discharges'];
const MED_EMPTY = () => ({ v: 1, rounds: [], flows: [], weights: [], charts: [], discharges: [] });
const medPlain = x => !!x && typeof x === 'object' && !Array.isArray(x);
/* Read with safe defaults; attach to the db object only when `create` is true (first write).
   Malformed input is repaired in place: non-arrays become [], list items that are not {id, pid} objects are dropped. */
function medData(db, create) {
  let m = db && medPlain(db.med) ? db.med : null;
  if (!m) { const e = MED_EMPTY(); if (!create || !db) return e; m = db.med = e; }
  if (m.v === undefined) m.v = 1;
  for (const k of MED_LISTS) m[k] = Array.isArray(m[k]) ? m[k].filter(r => medPlain(r) && r.id != null && typeof r.pid === 'string') : [];
  for (const r of m.rounds) { r.dx = medDxList(r.dx); r.scores = Array.isArray(r.scores) ? r.scores.filter(x => typeof x === 'string') : []; if (!medPlain(r.o)) r.o = {}; }
  for (const r of m.discharges) r.dx = medDxList(r.dx);
  for (const r of m.charts) r.given = medGiven(r.given);
  m.weights = m.weights.filter(w => typeof w.date === 'string' && typeof w.kg === 'number' && isFinite(w.kg));
  return m;
}
const MED_BAD_KEYS = ['__proto__', 'constructor', 'prototype'];
/* Nested-field repair (records synced from another device may be partial or malformed). */
const medDxList = dx => Array.isArray(dx) ? dx.filter(d => medPlain(d) && typeof d.name === 'string' && d.name).map(d => ({ name: d.name, icd10: typeof d.icd10 === 'string' ? d.icd10 : '' })) : [];
/* given: {YYYY-MM-DD: ['HH:MM', ...]} — only date keys, only time strings, sorted and unique. */
function medGiven(g) {
  const o = {};
  if (!medPlain(g)) return o;
  for (const k of Object.keys(g)) if (!MED_BAD_KEYS.includes(k) && medDateOk(k) && Array.isArray(g[k])) o[k] = [...new Set(g[k].filter(t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t)))].sort();
  return o;
}
/* Deleting a patient removes their Medicine records too (called from ACT.delpt). Returns the number removed. */
function medDropPatient(db, pid) {
  if (!db || !medPlain(db.med)) return 0;
  let n = 0;
  for (const k of MED_LISTS) if (Array.isArray(db.med[k])) { const before = db.med[k].length; db.med[k] = db.med[k].filter(r => !(medPlain(r) && r.pid === pid)); n += before - db.med[k].length; }
  return n;
}

/* Strict YYYY-MM-DD check (rejects 2026-02-30). */
const medDateOk = s => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const y = +s.slice(0, 4), mo = +s.slice(5, 7), d = +s.slice(8, 10), dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
};
const medTimeOk = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/* ---------- Numbers ---------- */
/* Entry limits: [min, max, label, unit]. Values outside are refused with a message (typo guard). */
const MED_LIMITS = {
  hr: [20, 250, 'Heart rate', '/min'], sbp: [40, 300, 'Systolic BP', 'mmHg'], dbp: [20, 200, 'Diastolic BP', 'mmHg'],
  rr: [4, 80, 'Respiratory rate', '/min'], spo2: [40, 100, 'SpO2', '%'], fio2: [21, 100, 'FiO2', '%'],
  temp: [30, 45, 'Temperature', '°C'], gcs: [3, 15, 'GCS', ''], uo: [0, 3000, 'Urine output', 'ml'],
  intake: [0, 5000, 'Intake', 'ml'], peep: [0, 30, 'PEEP', 'cmH2O'], kg: [2, 300, 'Weight', 'kg']
};
/* Parse one numeric field. Returns {v} (v = null when blank) or {err}. */
function medNum(key, raw) {
  const L = MED_LIMITS[key], s = raw == null ? '' : String(raw).trim();
  if (!s) return { v: null };
  const n = Number(s);
  if (!Number.isFinite(n)) return { err: (L ? L[2] : key) + ': enter a number' };
  if (n < 0) return { err: (L ? L[2] : key) + ' cannot be negative' };
  if (L && (n < L[0] || n > L[1])) return { err: L[2] + ' ' + n + (L[3] ? ' ' + L[3] : '') + ' looks wrong (allowed ' + L[0] + '–' + L[1] + ')' };
  if (key === 'gcs' && !Number.isInteger(n)) return { err: 'GCS must be a whole number' };
  return { v: n };
}
/* Parse a set of fields; adds the SBP > DBP check. Returns {vals, err}. */
function medVitals(raw, keys) {
  const vals = {};
  for (const k of keys) { const r = medNum(k, raw && raw[k]); if (r.err) return { vals, err: r.err }; vals[k] = r.v; }
  if (vals.sbp != null && vals.dbp != null && vals.dbp >= vals.sbp) return { vals, err: 'Diastolic BP must be lower than systolic' };
  if ((vals.sbp == null) !== (vals.dbp == null) && keys.includes('sbp') && keys.includes('dbp')) return { vals, err: 'Enter both systolic and diastolic BP' };
  return { vals, err: '' };
}
/* Mean arterial pressure = (SBP + 2·DBP) / 3, rounded to a whole mmHg; null when either is missing. */
const medMAP = (sbp, dbp) => {
  const s = Number(sbp), d = Number(dbp);
  if (sbp == null || dbp == null || sbp === '' || dbp === '' || !Number.isFinite(s) || !Number.isFinite(d) || s <= 0 || d <= 0) return null;
  return Math.round((s + 2 * d) / 3);
};

/* ---------- ICU flowsheet ---------- */
const MED_FLOW_VITALS = [['hr', 'HR'], ['sbp', 'SBP'], ['dbp', 'DBP'], ['map', 'MAP'], ['rr', 'RR'], ['spo2', 'SpO2'], ['fio2', 'FiO2'], ['temp', 'Temp'], ['gcs', 'GCS']];
const medFlowRows = (m, pid, date) => (m.flows || []).filter(r => r.pid === pid && r.date === date).sort((a, b) => String(a.time).localeCompare(String(b.time)));
/* Hours the day's urine output is spread over: 24 for a finished day; for today, from 00:00 to the last charted hour (min 1). */
function medFlowHours(date, rows, todayISO) {
  if (!todayISO || date < todayISO) return 24;
  const last = (rows || []).map(r => r.time).filter(medTimeOk).sort().pop();
  if (!last) return 24;
  return Math.max(1, Math.min(24, +last.slice(0, 2) + (+last.slice(3, 5) > 0 ? 1 : 0)));
}
/* 24-h summary: totals, fluid balance (intake − output), min/max of each vital, urine ml/kg/h when weight known. */
function medFlowSummary(rows, kg, hours) {
  const out = { n: 0, intake: 0, output: 0, balance: 0, range: {}, uoKgH: null, hours: hours || 24 };
  const num = x => (x == null || x === '' ? null : Number.isFinite(Number(x)) ? Number(x) : null);
  for (const r of rows || []) {
    if (!r || typeof r !== 'object') continue;
    out.n++;
    const i = num(r.intake), u = num(r.uo);
    if (i != null && i >= 0) out.intake += i;
    if (u != null && u >= 0) out.output += u;
    const row = Object.assign({}, r, { map: medMAP(r.sbp, r.dbp) });
    for (const [k] of MED_FLOW_VITALS) {
      const v = num(row[k]); if (v == null) continue;
      const g = out.range[k] || (out.range[k] = { min: v, max: v });
      if (v < g.min) g.min = v; if (v > g.max) g.max = v;
    }
  }
  out.balance = out.intake - out.output;
  const w = num(kg);
  if (w && w > 0 && out.hours > 0) out.uoKgH = Math.round(out.output / w / out.hours * 100) / 100;
  return out;
}

/* ---------- Formulary display ---------- */
const medR = x => Math.round(Number(x) * 1000) / 1000;
/* "2.4" when low and high are equal, else "15–20". */
const medKgRange = kg => Array.isArray(kg) && kg.length ? (medR(kg[0]) === medR(kg[kg.length - 1]) ? String(medR(kg[0])) : medR(kg[0]) + '–' + medR(kg[kg.length - 1])) : '';
const medDoseText = d => d && Array.isArray(d.kg) && d.kg.length ? medKgRange(d.kg) + ' ' + String(d.per || 'mg/kg').trim() : '';
/* The cap's meaning comes from the pack's `per` text: "mg/kg total" → total dose; "/dose" → per dose; "load" / "single" → single dose. */
function medMaxText(d) {
  if (!d || d.max == null || d.max === '' || !Number.isFinite(Number(d.max))) return '';
  const per = String(d.per || ''), unit = /MU/i.test(per) ? 'MU' : 'mg', m = 'max ' + medR(d.max) + ' ' + unit;
  if (/total/i.test(per)) return m + ' total';
  if (/load|single/i.test(per)) return m + ' (single dose)';
  if (/\/\s*dose/i.test(per)) return m + ' per dose';
  return m;
}
/* Weight-based dose for a given weight (capped at max). Returns {text, capped} or null. */
function medWtDose(d, w) {
  w = Number(w);
  if (!d || !Array.isArray(d.kg) || !d.kg.length || !(w > 0)) return null;
  const per = String(d.per || ''), unit = /MU/i.test(per) ? 'MU' : 'mg', cap = d.max != null && Number.isFinite(Number(d.max)) ? Number(d.max) : null;
  const f = x => { const v = cap != null ? Math.min(x, cap) : x; return Math.round(v * 10) / 10; };
  const lo = f(d.kg[0] * w), hi = f(d.kg[d.kg.length - 1] * w);
  return { text: (lo === hi ? lo : lo + '–' + hi) + ' ' + unit, capped: cap != null && d.kg[d.kg.length - 1] * w > cap };
}

/* ---------- Calculators ---------- */
/* Generic run: score + band from the pack calculator (band receives v for CHA2DS2-VASc / GCS). */
function medCalcRun(c, v) {
  if (!c || typeof c.calc !== 'function') return null;
  const score = c.calc(v || {});
  return { score, band: typeof c.band === 'function' ? c.band(score, v || {}) : '', src: c.src || '' };
}
/* GCS with the intubated option: verbal is not scored, shown as "E4 VT M5" with no total and no band. */
function medGcs(v, intubated) {
  v = v || {};
  const g = k => { const n = parseInt(v[k], 10); return Number.isFinite(n) && n >= 1 ? n : null; };
  const e = g('e'), vb = g('v'), m = g('m');
  if (intubated) {
    if (e == null || m == null) return { text: 'Incomplete: score eye and motor', total: null, band: '' };
    return { text: 'E' + e + ' VT M' + m, total: null, band: 'Intubated: verbal not testable, so no total or severity band is given', intubated: true };
  }
  if (e == null || vb == null || m == null) return { text: 'Incomplete: score all three components', total: null, band: '' };
  const t = e + vb + m;
  return { text: 'E' + e + ' V' + vb + ' M' + m + ' = ' + t, total: t, band: t <= 8 ? 'Severe (3–8)' : t <= 12 ? 'Moderate (9–12)' : 'Mild (13–15)' };
}

/* Lab-entry sanity for calculator number fields (UI only; scoring is unchanged).
   Returns {err} for a value that cannot be right, {warn} for a likely unit mix-up, or {}. */
function medLabCheck(key, raw) {
  const s = raw == null ? '' : String(raw).trim(); if (!s) return {};
  const n = Number(s);
  if (!Number.isFinite(n)) return { err: 'Enter a number' };
  if (n < 0) return { err: 'Values cannot be negative' };
  if (key === 'alb' && n > 6) return { warn: 'Albumin ' + n + ' looks like g/L: enter g/dL (divide by 10)' };
  if (key === 'bili' && n > 50) return { warn: 'Bilirubin ' + n + ' looks like µmol/L: enter mg/dL (divide by 17.1)' };
  if (key === 'cr' && n > 25) return { warn: 'Creatinine ' + n + ' looks like µmol/L: enter mg/dL (divide by 88.4)' };
  if (key === 'inr' && n > 15) return { warn: 'INR ' + n + ' looks implausible: check the value' };
  return {};
}

/* ---------- Drug chart ---------- */
function medOrderErr(o, todayISO) {
  if (!o || !String(o.drug || '').trim()) return 'Enter the drug';
  if (!String(o.dose || '').trim()) return 'Enter the dose';
  if (!medDateOk(o.start)) return 'Enter a valid start date';
  if (o.stop && !medDateOk(o.stop)) return 'Enter a valid stop date';
  if (o.stop && o.stop < o.start) return 'Stop date cannot be before the start date';
  return '';
}
/* 'scheduled' (starts after today), 'active' or 'stopped' (stopped by hand, or stop date passed). */
const medOrderState = (o, todayISO) => !o ? 'stopped' : o.status === 'stopped' || (o.stop && todayISO && o.stop < todayISO) ? 'stopped' : o.start && todayISO && o.start > todayISO ? 'scheduled' : 'active';
const medOrderActive = (o, todayISO) => medOrderState(o, todayISO) === 'active';
const medOrderLine = o => [o.drug, o.dose, o.route, o.freq].map(x => String(x || '').trim()).filter(Boolean).join(' ');

/* ---------- Discharge summary ---------- */
function medDischargeErr(r, todayISO) {
  if (!r || !medDateOk(r.adm)) return 'Enter a valid admission date';
  if (todayISO && r.adm > todayISO) return 'Admission date cannot be in the future';
  if (!medDateOk(r.dis)) return 'Enter a valid discharge date';
  if (r.dis < r.adm) return 'Discharge date cannot be before admission';
  if (todayISO && r.dis > todayISO) return 'Discharge date cannot be in the future';
  return '';
}
/* Internal reference from the record id (never the UHID). Unsaved drafts have no reference yet. */
const medRef = r => { const k = String((r && r.id) || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase(); return k ? 'DS-' + k : 'Draft (reference given when saved)'; };
/* Structured summary. De-identified unless opts.ident: age/sex and an internal reference, never name or UHID. */
function medDischarge(r, p, opts) {
  r = r || {}; p = p || {}; const o = opts || {};
  const head = [];
  if (o.ident) { if (p.name) head.push(['Name', String(p.name)]); if (p.uhid) head.push(['UHID', String(p.uhid)]); }
  else head.push(['Reference', medRef(r)]);
  head.push(['Age / sex', [p.age ? p.age + ' y' : '', p.sex || ''].filter(Boolean).join(' / ') || 'not recorded']);
  head.push(['Admitted', r.adm || ''], ['Discharged', r.dis || '']);
  if (o.dept) head.push(['Department', String(o.dept)]);
  const dx = (Array.isArray(r.dx) ? r.dx : []).filter(d => d && d.name).map(d => String(d.name) + (d.icd10 ? ' (ICD-10 ' + d.icd10 + ')' : ''));
  const secs = [
    ['Final diagnosis', dx.length ? dx : ['not recorded']],
    ['Course in hospital', String(r.course || '').trim() || 'not recorded'],
    ['Key investigations', String(r.inv || '').trim() || 'not recorded'],
    ['Discharge medications', String(r.meds || '').split('\n').map(s => s.trim()).filter(Boolean)],
    ['Advice', String(r.advice || '').trim() || 'not recorded'],
    ['Follow-up', String(r.followup || '').trim() || 'not recorded']
  ];
  if (!secs[3][1].length) secs[3][1] = ['none'];
  return { title: 'Discharge summary', ident: !!o.ident, head, secs };
}
const medDischargeText = s => [s.title.toUpperCase(), ...s.head.map(([k, v]) => k + ': ' + v), '',
  ...s.secs.flatMap(([h, b]) => [h.toUpperCase(), ...(Array.isArray(b) ? b.map(x => '- ' + x) : [b]), ''])].join('\n').trim();
/* Free-text fields that contain the patient's name or UHID (warns before a de-identified print). */
function medIdentLeaks(r, p) {
  const keys = [p && p.name, p && p.uhid].map(x => String(x || '').trim().toLowerCase()).filter(x => x.length >= 3);
  if (!keys.length || !r) return [];
  return [['course', 'Course'], ['inv', 'Investigations'], ['meds', 'Medications'], ['advice', 'Advice'], ['followup', 'Follow-up']]
    .filter(([k]) => keys.some(x => String(r[k] || '').toLowerCase().includes(x))).map(([, l]) => l);
}

if (typeof module !== 'undefined') module.exports = { MED_LISTS, MED_EMPTY, MED_LIMITS, MED_FLOW_VITALS, medData, medDateOk, medTimeOk, medNum, medVitals, medMAP, medFlowRows, medFlowHours, medFlowSummary, medKgRange, medDoseText, medMaxText, medWtDose, medCalcRun, medGcs, medOrderErr, medOrderState, medOrderActive, medLabCheck, medDxList, medGiven, medDropPatient, medOrderLine, medDischargeErr, medRef, medDischarge, medDischargeText, medIdentLeaks };
