/* Thesis Studio (part 1): sample size, CRF schema helpers, scale library, templates, checklists.
   Plain JS, no DOM, no network. Department-agnostic. The app structures and calculates; it never writes thesis prose. */

const ThesisStudio = (function () {
'use strict';
/* ---------- Inverse normal: Acklam's rational approximation (relative error < 1.15e-9) ---------- */
function invNorm(p) {
  if (!(p > 0 && p < 1)) throw new RangeError('invNorm: p must be in (0,1)');
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const lo = 0.02425, hi = 1 - lo;
  let q, r;
  if (p < lo) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  if (p > hi) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  q = p - 0.5; r = q * q;
  return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}

/* ---------- Sample size ---------- */
const SS_SOURCES = {
  lwanga: 'Lwanga SK, Lemeshow S. Sample size determination in health studies: a practical manual. Geneva: World Health Organization; 1991.',
  fleiss: 'Fleiss JL, Levin B, Paik MC. Statistical Methods for Rates and Proportions. 3rd ed. Hoboken (NJ): Wiley; 2003. Ch. 4.',
  chow: 'Chow SC, Shao J, Wang H. Sample Size Calculations in Clinical Research. 2nd ed. Boca Raton (FL): Chapman & Hall/CRC; 2008.',
  kirkwood: 'Kirkwood BR, Sterne JAC. Essential Medical Statistics. 2nd ed. Oxford: Blackwell Science; 2003. Ch. 35.',
  hulley: 'Hulley SB, Cummings SR, Browner WS, Grady DG, Newman TB. Designing Clinical Research. 4th ed. Philadelphia: Lippincott Williams & Wilkins; 2013. Ch. 6 and Appendix 6C.'
};
const ceilUp = x => Math.ceil(x - 1e-9); /* round UP, tolerant of float noise like 63.0000000001 */
const r4 = x => Math.round(x * 1e4) / 1e4;
function zAlpha(alpha) { if (!(alpha > 0 && alpha < 1)) throw new RangeError('alpha must be in (0,1)'); return invNorm(1 - alpha / 2); }
function zBeta(power) { if (!(power > 0 && power < 1)) throw new RangeError('power must be in (0,1)'); return invNorm(power); }
const need = (ok, msg) => { if (!ok) throw new RangeError(msg); };
/* Coerce inputs to numbers (UI fields arrive as strings). spec: {key: default}; REQUIRED = no default.
   Blank optional values take the default; anything non-finite throws RangeError. */
const REQUIRED = {};
function nums(o, spec) {
  const out = {}; o = o || {};
  Object.keys(spec).forEach(k => {
    const raw = o[k], blank = raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');
    if (blank) { need(spec[k] !== REQUIRED, k + ' is required'); out[k] = spec[k]; return; }
    const v = typeof raw === 'number' ? raw : (typeof raw === 'string' ? Number(raw.trim()) : NaN);
    need(Number.isFinite(v), k + ' must be a finite number');
    out[k] = v;
  });
  return out;
}
const asBool = v => v === true || v === 'true' || v === 1 || v === '1';

/* Single proportion (prevalence survey). d = absolute precision (e.g. 0.05 = ±5 percentage points). */
function ssSingleProportion(o) {
  const { p, d, alpha, N, nonResponse } = nums(o, { p: REQUIRED, d: REQUIRED, alpha: 0.05, N: null, nonResponse: 0 });
  need(p > 0 && p < 1, 'p must be in (0,1)'); need(d > 0 && d < 1, 'd must be in (0,1)');
  need(nonResponse >= 0 && nonResponse < 1, 'nonResponse must be in [0,1)');
  const z = zAlpha(alpha), n0 = z * z * p * (1 - p) / (d * d), steps = [];
  steps.push(`Z(1−α/2) = ${r4(z)} for two-sided α = ${alpha}`);
  steps.push(`n0 = ${r4(z)}² × ${p} × ${r4(1 - p)} / ${d}² = ${r4(n0)}`);
  let n = n0;
  if (N !== null) { need(N > 1, 'N must be > 1'); n = n0 / (1 + (n0 - 1) / N); steps.push(`Finite population correction (N = ${N}): n = n0 / (1 + (n0 − 1)/N) = ${r4(n)}`); }
  let nInt = ceilUp(n); steps.push(`Round up: ${nInt}`);
  if (nonResponse) { const inf = ceilUp(nInt / (1 - nonResponse)); steps.push(`Inflate for ${nonResponse * 100}% non-response: ${nInt} / (1 − ${nonResponse}) = ${r4(nInt / (1 - nonResponse))} → ${inf}`); nInt = inf; }
  const warnings = [];
  if (d >= p || d >= 1 - p) warnings.push(`Precision d = ${d} is not smaller than p = ${p} (or 1 − p = ${r4(1 - p)}): the interval p ± d would reach 0 or 1. Choose a smaller d (for a rare or very common outcome, d is often set relative to p).`);
  return { n: nInt, total: nInt, warnings, formula: 'n = Z(1−α/2)² × p(1−p) / d²; FPC: n = n0 / (1 + (n0−1)/N); non-response: n / (1 − r)', steps, source: SS_SOURCES.lwanga };
}

/* Single mean. d = absolute precision in the units of the measurement. */
function ssSingleMean(o) {
  const { sd, d, alpha, N, nonResponse } = nums(o, { sd: REQUIRED, d: REQUIRED, alpha: 0.05, N: null, nonResponse: 0 });
  need(sd > 0, 'sd must be > 0'); need(d > 0, 'd must be > 0'); need(nonResponse >= 0 && nonResponse < 1, 'nonResponse must be in [0,1)');
  const z = zAlpha(alpha), n0 = z * z * sd * sd / (d * d), steps = [`Z(1−α/2) = ${r4(z)}`, `n0 = ${r4(z)}² × ${sd}² / ${d}² = ${r4(n0)}`];
  let n = n0;
  if (N !== null) { need(N > 1, 'N must be > 1'); n = n0 / (1 + (n0 - 1) / N); steps.push(`Finite population correction (N = ${N}): ${r4(n)}`); }
  let nInt = ceilUp(n); steps.push(`Round up: ${nInt}`);
  if (nonResponse) { nInt = ceilUp(nInt / (1 - nonResponse)); steps.push(`Inflate for ${nonResponse * 100}% non-response → ${nInt}`); }
  return { n: nInt, total: nInt, formula: 'n = Z(1−α/2)² × σ² / d²', steps, source: SS_SOURCES.lwanga };
}

/* Two independent proportions, equal groups. Fleiss formula without CC; with CC (Fleiss, Tytun & Ury 1980) as an option. */
function ssTwoProportions(o) {
  const { p1, p2, alpha, power, nonResponse } = nums(o, { p1: REQUIRED, p2: REQUIRED, alpha: 0.05, power: 0.8, nonResponse: 0 });
  const continuityCorrection = asBool(o && o.continuityCorrection);
  need(p1 > 0 && p1 < 1 && p2 > 0 && p2 < 1, 'p1, p2 must be in (0,1)'); need(p1 !== p2, 'p1 must differ from p2');
  need(nonResponse >= 0 && nonResponse < 1, 'nonResponse must be in [0,1)');
  const za = zAlpha(alpha), zb = zBeta(power), pbar = (p1 + p2) / 2, delta = Math.abs(p1 - p2);
  const nRaw = Math.pow(za * Math.sqrt(2 * pbar * (1 - pbar)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)), 2) / (delta * delta);
  const nCC = nRaw / 4 * Math.pow(1 + Math.sqrt(1 + 4 / (nRaw * delta)), 2);
  const steps = [`Zα/2 = ${r4(za)}, Zβ = ${r4(zb)} (α = ${alpha} two-sided, power = ${power})`, `p̄ = (${p1} + ${p2})/2 = ${r4(pbar)}`,
    `n (no continuity correction) = ${r4(nRaw)} → ${ceilUp(nRaw)} per group`, `n (with continuity correction) = n/4 × (1 + √(1 + 4/(n|p1−p2|)))² = ${r4(nCC)} → ${ceilUp(nCC)} per group`];
  let per = ceilUp(continuityCorrection ? nCC : nRaw);
  if (nonResponse) { per = ceilUp(per / (1 - nonResponse)); steps.push(`Inflate for ${nonResponse * 100}% drop-out → ${per} per group`); }
  return { n: per, perGroup: per, total: per * 2, method: continuityCorrection ? 'with continuity correction (Fleiss)' : 'without continuity correction',
    perGroupNoCC: ceilUp(nRaw), perGroupCC: ceilUp(nCC),
    formula: 'n per group = [Zα/2 √(2p̄(1−p̄)) + Zβ √(p1(1−p1) + p2(1−p2))]² / (p1−p2)²; with CC: n′ = n/4 × (1 + √(1 + 4/(n|p1−p2|)))²',
    steps, source: SS_SOURCES.fleiss };
}

/* Two independent means, equal groups, common SD. */
function ssTwoMeans(o) {
  const { sd, delta, alpha, power, nonResponse } = nums(o, { sd: REQUIRED, delta: REQUIRED, alpha: 0.05, power: 0.8, nonResponse: 0 });
  need(sd > 0, 'sd must be > 0'); need(delta > 0, 'delta (difference to detect) must be > 0'); need(nonResponse >= 0 && nonResponse < 1, 'nonResponse must be in [0,1)');
  const za = zAlpha(alpha), zb = zBeta(power), nRaw = 2 * Math.pow(za + zb, 2) * sd * sd / (delta * delta);
  const steps = [`Zα/2 = ${r4(za)}, Zβ = ${r4(zb)}`, `n = 2 × (${r4(za)} + ${r4(zb)})² × ${sd}² / ${delta}² = ${r4(nRaw)}`];
  let per = ceilUp(nRaw); steps.push(`Round up: ${per} per group`);
  if (nonResponse) { per = ceilUp(per / (1 - nonResponse)); steps.push(`Inflate for ${nonResponse * 100}% drop-out → ${per} per group`); }
  return { n: per, perGroup: per, total: per * 2, formula: 'n per group = 2 (Zα/2 + Zβ)² σ² / Δ²', steps,
    note: 'Normal approximation; t-based software (e.g. G*Power) gives about 1 more per group.', source: SS_SOURCES.kirkwood + ' Also: ' + SS_SOURCES.chow };
}

/* Correlation coefficient (H0: rho = 0), Fisher z. */
function ssCorrelation(o) {
  const { r, alpha, power, nonResponse } = nums(o, { r: REQUIRED, alpha: 0.05, power: 0.8, nonResponse: 0 });
  need(r !== 0 && Math.abs(r) < 1, 'r must be non-zero and |r| < 1'); need(nonResponse >= 0 && nonResponse < 1, 'nonResponse must be in [0,1)');
  const za = zAlpha(alpha), zb = zBeta(power), C = 0.5 * Math.log((1 + Math.abs(r)) / (1 - Math.abs(r))), nRaw = Math.pow((za + zb) / C, 2) + 3;
  const steps = [`Zα/2 = ${r4(za)}, Zβ = ${r4(zb)}`, `C = 0.5 × ln((1 + ${Math.abs(r)})/(1 − ${Math.abs(r)})) = ${r4(C)}`, `n = ((Zα/2 + Zβ)/C)² + 3 = ${r4(nRaw)}`];
  let n = ceilUp(nRaw); steps.push(`Round up: ${n}`);
  if (nonResponse) { n = ceilUp(n / (1 - nonResponse)); steps.push(`Inflate for ${nonResponse * 100}% non-response → ${n}`); }
  return { n, total: n, formula: 'n = ((Zα/2 + Zβ) / C)² + 3, C = 0.5 × ln((1+r)/(1−r))', steps, source: SS_SOURCES.hulley };
}

/* ---------- Questionnaire / CRF schema ---------- */
const FIELD_TYPES = ['likert', 'mcq', 'multi', 'numeric', 'date', 'text', 'bodymap', 'photo'];
const isEmpty = v => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
const optVals = f => (f.options || []).map(o => (o && typeof o === 'object') ? o.value : o);
function isoDateOk(s) { if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d = new Date(s + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; }

/* Returns {ok, error}. Empty values pass unless field.required. */
function validateField(field, value) {
  const bad = error => ({ ok: false, error }), ok = { ok: true, error: null };
  if (!field || FIELD_TYPES.indexOf(field.type) < 0) return bad('unknown field type');
  if (isEmpty(value)) return field.required ? bad('required') : ok;
  switch (field.type) {
    case 'likert': {
      const min = field.min != null ? field.min : 1, max = field.max != null ? field.max : 5, v = Number(value);
      return Number.isInteger(v) && v >= min && v <= max ? ok : bad(`must be a whole number ${min}–${max}`);
    }
    case 'mcq': return optVals(field).some(o => String(o) === String(value)) ? ok : bad('not one of the options');
    case 'multi': {
      if (!Array.isArray(value)) return bad('must be a list');
      const vals = optVals(field).map(String);
      if (!value.every(v => vals.indexOf(String(v)) >= 0)) return bad('contains a value that is not an option');
      if (new Set(value.map(String)).size !== value.length) return bad('duplicate selection');
      if (field.maxSelect && value.length > field.maxSelect) return bad(`select at most ${field.maxSelect}`);
      return ok;
    }
    case 'numeric': {
      const v = typeof value === 'number' ? value : (String(value).trim() === '' ? NaN : Number(value));
      if (!isFinite(v)) return bad('not a number');
      if (field.integer && !Number.isInteger(v)) return bad('must be a whole number');
      if (field.min != null && v < field.min) return bad(`below minimum ${field.min}`);
      if (field.max != null && v > field.max) return bad(`above maximum ${field.max}`);
      return ok;
    }
    case 'date': {
      if (!isoDateOk(value)) return bad('date must be YYYY-MM-DD');
      if (field.min && value < field.min) return bad(`before ${field.min}`);
      if (field.max && value > field.max) return bad(`after ${field.max}`);
      return ok;
    }
    case 'text': {
      if (typeof value !== 'string') return bad('must be text');
      if (field.maxLength && value.length > field.maxLength) return bad(`longer than ${field.maxLength} characters`);
      return ok;
    }
    case 'bodymap': {
      if (!Array.isArray(value)) return bad('must be a list of regions');
      if (field.regions && !value.every(v => field.regions.indexOf(typeof v === 'object' ? v.region : v) >= 0)) return bad('unknown body region');
      return ok;
    }
    case 'photo': {
      /* Store a local reference only (IndexedDB key); never raw image data inside the CRF record. */
      const refs = Array.isArray(value) ? value : [value];
      if (!refs.every(x => x && typeof x === 'object' && typeof x.ref === 'string' && x.ref)) return bad('photo must be a local reference {ref}');
      if (refs.some(x => typeof x.ref === 'string' && /^data:|^https?:/i.test(x.ref))) return bad('photo ref must be a local key, not data or a URL');
      if (field.maxPhotos && refs.length > field.maxPhotos) return bad(`at most ${field.maxPhotos} photos`);
      return ok;
    }
  }
  return ok;
}

/* Skip logic. field.showIf: {field, op, value} | {all:[...]} | {any:[...]}. Missing showIf => shown. */
function evalCond(c, answers) {
  if (!c) return true;
  if (Array.isArray(c.all)) return c.all.every(x => evalCond(x, answers));
  if (Array.isArray(c.any)) return c.any.some(x => evalCond(x, answers));
  const a = answers ? answers[c.field] : undefined;
  switch (c.op) {
    case '=': return Array.isArray(a) ? a.map(String).indexOf(String(c.value)) >= 0 : String(a) === String(c.value) && !isEmpty(a);
    case '!=': return isEmpty(a) ? true : (Array.isArray(a) ? a.map(String).indexOf(String(c.value)) < 0 : String(a) !== String(c.value));
    case '>': return !isEmpty(a) && isFinite(Number(a)) && Number(a) > Number(c.value);
    case '<': return !isEmpty(a) && isFinite(Number(a)) && Number(a) < Number(c.value);
    case 'in': return Array.isArray(c.value) && !isEmpty(a) && (Array.isArray(a) ? a.some(x => c.value.map(String).indexOf(String(x)) >= 0) : c.value.map(String).indexOf(String(a)) >= 0);
  }
  throw new RangeError('unknown op ' + c.op);
}
function condFields(c, acc) {
  acc = acc || [];
  if (!c) return acc;
  if (Array.isArray(c.all)) c.all.forEach(x => condFields(x, acc));
  else if (Array.isArray(c.any)) c.any.forEach(x => condFields(x, acc));
  else if (c.field != null) acc.push(c.field);
  return acc;
}
/* Resolve visibility for a whole form. A field whose controlling field is hidden is hidden too: hidden answers are
   treated as absent, recursively. Cycle guard: a field reached again while being resolved counts as hidden.
   Returns {shown: {id: bool}, answers: answers with hidden fields removed}. */
function resolveVisibility(form, answers) {
  answers = answers || {};
  const byId = {}; (form && form.fields || []).forEach(f => byId[f.id] = f);
  const state = {};
  function vis(id) {
    if (state[id] === true || state[id] === false) return state[id];
    if (state[id] === 'visiting') return false;
    const f = byId[id]; if (!f) return true; /* not a form field (external value): taken as given */
    state[id] = 'visiting';
    const eff = {};
    condFields(f.showIf).forEach(dep => { if (vis(dep)) eff[dep] = answers[dep]; });
    const r = evalCond(f.showIf, eff);
    state[id] = r; return r;
  }
  const shown = {}, eff = {};
  Object.keys(byId).forEach(id => { shown[id] = vis(id); });
  Object.keys(answers).forEach(k => { if (!(k in byId) || shown[k]) eff[k] = answers[k]; });
  return { shown, answers: eff };
}
/* isShown(field, answers[, form]): pass the form to apply chained hiding; without it only the field's own condition is checked. */
function isShown(field, answers, form) {
  if (form) return resolveVisibility(form, answers).shown[field.id] !== false;
  return evalCond(field && field.showIf, answers || {});
}

/* Validate a whole form: hidden fields are skipped (and their answers ignored). */
function validateForm(form, answers) {
  const errors = {}, vis = resolveVisibility(form, answers);
  (form.fields || []).forEach(f => { if (!vis.shown[f.id]) return; const r = validateField(f, vis.answers[f.id]); if (!r.ok) errors[f.id] = r.error; });
  return { ok: Object.keys(errors).length === 0, errors };
}

/* Auto-scoring. form.scoring = {method:'sum'|'mean', items:[ids], reverse:[ids], minAnswered?, bands?:[{max,label}]}.
   Reverse item value = (min + max) − v, using the item's own min/max (default 1–5).
   Sum requires all shown items answered (no imputation); mean uses answered items if count >= minAnswered (default all). */
function scoreForm(form, answers) {
  const s = form.scoring; if (!s) return null;
  const byId = {}; (form.fields || []).forEach(f => byId[f.id] = f);
  const vis = resolveVisibility(form, answers); answers = vis.answers;
  const items = (s.items || []).filter(id => byId[id] && vis.shown[id]);
  const rev = new Set(s.reverse || []), vals = [], missing = [];
  items.forEach(id => {
    const f = byId[id], raw = answers[id];
    if (isEmpty(raw) || !isFinite(Number(raw))) { missing.push(id); return; }
    const min = f.min != null ? f.min : 1, max = f.max != null ? f.max : 5, v = Number(raw);
    vals.push(rev.has(id) ? (min + max) - v : v);
  });
  const sum = vals.reduce((x, y) => x + y, 0);
  let score = null;
  if (s.method === 'mean') { const minN = s.minAnswered != null ? s.minAnswered : items.length; if (vals.length && vals.length >= minN) score = sum / vals.length; }
  else if (!missing.length) score = sum;
  let band = null;
  if (score != null && Array.isArray(s.bands)) { const b = s.bands.find(b => score <= b.max); band = b ? b.label : null; }
  const flags = [];
  (s.flags || []).forEach(fl => { if (evalCond(fl.when, answers)) flags.push(fl.message); });
  return { score, method: s.method || 'sum', answered: vals.length, missing, complete: missing.length === 0, band, flags };
}

/* Versioning. A form version is editable until data exists; after that an edit produces v+1 and the old version is frozen.
   Returns {form, frozen}. `frozen` is the old version (deep-frozen) when a new version was made, otherwise null. */
const clone = o => JSON.parse(JSON.stringify(o));
function deepFreeze(o) { Object.freeze(o); Object.keys(o).forEach(k => { if (o[k] && typeof o[k] === 'object' && !Object.isFrozen(o[k])) deepFreeze(o[k]); }); return o; }
function bumpVersion(form, hasData) {
  const v = form.version || 1;
  if (!hasData && !form.locked) { const f = clone(form); f.version = v; return { form: f, frozen: null }; }
  const old = clone(form); old.version = v; old.locked = true; delete old.history;
  const next = clone(form); next.version = v + 1; next.locked = false;
  const frozenOld = deepFreeze(clone(old));
  next.history = Object.freeze(clone(form.history || []).map(deepFreeze).concat([frozenOld]));
  return { form: next, frozen: frozenOld };
}
function stampRecord(form, answers) { return { formId: form.id, formVersion: form.version || 1, answers: clone(answers) }; }
function formForRecord(form, record) {
  if ((form.version || 1) === record.formVersion) return form;
  return (form.history || []).find(h => h.version === record.formVersion) || null;
}

/* ---------- Scale library ---------- */
const LIKERT_AGREE5 = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];
const PHQ_OPTS = [{ value: 0, label: 'Not at all' }, { value: 1, label: 'Several days' }, { value: 2, label: 'More than half the days' }, { value: 3, label: 'Nearly every day' }];
const SCALE_LIBRARY = [
  { id: 'phq9', name: 'Patient Health Questionnaire-9 (PHQ-9)', range: [0, 27], licence: 'free',
    licenceNote: 'Developed by Spitzer, Williams, Kroenke and colleagues with an educational grant from Pfizer. Pfizer released PHQ and GAD-7 for use without copyright restriction and at no charge (2010). Use validated Hindi/Telugu versions; do not self-translate.',
    stem: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?', options: PHQ_OPTS,
    items: ['Little interest or pleasure in doing things', 'Feeling down, depressed, or hopeless', 'Trouble falling or staying asleep, or sleeping too much',
      'Feeling tired or having little energy', 'Poor appetite or overeating', 'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
      'Trouble concentrating on things, such as reading the newspaper or watching television',
      'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual',
      'Thoughts that you would be better off dead or of hurting yourself in some way'],
    scoring: { method: 'sum', reverse: [], bands: [{ max: 4, label: 'minimal' }, { max: 9, label: 'mild' }, { max: 14, label: 'moderate' }, { max: 19, label: 'moderately severe' }, { max: 27, label: 'severe' }],
      flags: [{ when: { field: 'phq9_9', op: '>', value: 0 }, message: 'Item 9 positive: needs same-day clinical assessment per your institution\'s protocol.' }] },
    source: 'Kroenke K, Spitzer RL, Williams JB. The PHQ-9: validity of a brief depression severity measure. J Gen Intern Med. 2001;16(9):606-13.' },
  { id: 'gad7', name: 'Generalized Anxiety Disorder-7 (GAD-7)', range: [0, 21], licence: 'free',
    licenceNote: 'Released by Pfizer without copyright restriction and at no charge (2010). Use validated Hindi/Telugu versions.',
    stem: 'Over the last 2 weeks, how often have you been bothered by the following problems?', options: PHQ_OPTS,
    items: ['Feeling nervous, anxious, or on edge', 'Not being able to stop or control worrying', 'Worrying too much about different things', 'Trouble relaxing',
      'Being so restless that it is hard to sit still', 'Becoming easily annoyed or irritable', 'Feeling afraid, as if something awful might happen'],
    scoring: { method: 'sum', reverse: [], bands: [{ max: 4, label: 'minimal' }, { max: 9, label: 'mild' }, { max: 14, label: 'moderate' }, { max: 21, label: 'severe' }] },
    source: 'Spitzer RL, Kroenke K, Williams JB, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092-7.' },
  { id: 'rses', name: 'Rosenberg Self-Esteem Scale (RSES)', range: [0, 30], licence: 'public domain',
    licenceNote: 'University of Maryland Department of Sociology states the scale is in the public domain; no permission or fee needed, translations allowed with scholarly attribution.',
    stem: 'Below is a list of statements dealing with your general feelings about yourself.',
    options: [{ value: 0, label: 'Strongly disagree' }, { value: 1, label: 'Disagree' }, { value: 2, label: 'Agree' }, { value: 3, label: 'Strongly agree' }],
    items: ['On the whole, I am satisfied with myself.', 'At times I think I am no good at all.', 'I feel that I have a number of good qualities.',
      'I am able to do things as well as most other people.', 'I feel I do not have much to be proud of.', 'I certainly feel useless at times.',
      'I feel that I\'m a person of worth, at least on an equal plane with others.', 'I wish I could have more respect for myself.',
      'All in all, I am inclined to feel that I am a failure.', 'I take a positive attitude toward myself.'],
    scoring: { method: 'sum', reverse: [2, 5, 6, 8, 9], min: 0, max: 3 },
    source: 'Rosenberg M. Society and the Adolescent Self-Image. Princeton (NJ): Princeton University Press; 1965. Licence: socy.umd.edu (Using the Rosenberg Self-Esteem Scale).' },
  { id: 'nrs', name: 'Numeric Rating Scale 0–10 (pain or itch)', range: [0, 10], licence: 'public domain', licenceNote: 'Generic single-item format; not owned by anyone. Anchor wording is yours to set (e.g. 0 = no itch, 10 = worst imaginable itch).',
    items: ['{{anchorQuestion}}'], options: null, scoring: { method: 'sum', reverse: [], min: 0, max: 10 },
    source: 'Hawker GA, Mian S, Kendzerska T, French M. Measures of adult pain. Arthritis Care Res. 2011;63(S11):S240-52.' },
  { id: 'vas', name: 'Visual Analogue Scale 0–100 mm', range: [0, 100], licence: 'public domain', licenceNote: 'Generic format. On screen, a 100 mm line is not 100 mm on every phone: record the value 0–100, not millimetres.',
    items: ['{{anchorQuestion}}'], options: null, scoring: { method: 'sum', reverse: [], min: 0, max: 100 },
    source: 'Hawker GA, Mian S, Kendzerska T, French M. Measures of adult pain. Arthritis Care Res. 2011;63(S11):S240-52.' },
  { id: 'likert5_agree', name: 'Likert template, 5-point agreement', range: [1, 5], licence: 'public domain', licenceNote: 'Response format only; your own items. A home-made questionnaire needs content validation and a pilot (state this in Methods).',
    items: [], options: LIKERT_AGREE5.map((l, i) => ({ value: i + 1, label: l })), scoring: { method: 'mean', reverse: [] }, source: 'Likert R. A technique for the measurement of attitudes. Arch Psychol. 1932;22(140):1-55.' },
  { id: 'likert5_freq', name: 'Likert template, 5-point frequency', range: [1, 5], licence: 'public domain', licenceNote: 'Response format only; your own items.',
    items: [], options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'].map((l, i) => ({ value: i + 1, label: l })), scoring: { method: 'mean', reverse: [] }, source: 'Likert R. A technique for the measurement of attitudes. Arch Psychol. 1932;22(140):1-55.' },
  /* Permission-needed placeholders: NO items reproduced. */
  { id: 'dlqi', name: 'Dermatology Life Quality Index (DLQI)', items: null, range: [0, 30], licence: 'permission needed',
    licenceNote: 'Copyright Cardiff University (Finlay & Khan 1992). Wording/format must not be changed; copyright line on every copy. Students/researchers may need a licence. Contact: Cardiff University Dermatology Quality of Life team / Technology Transfer Office (cardiff.ac.uk > quality-of-life questionnaires). Use only official Hindi/Telugu translations.',
    source: 'Finlay AY, Khan GK. Dermatology Life Quality Index (DLQI): a simple practical measure for routine clinical use. Clin Exp Dermatol. 1994;19(3):210-6.' },
  { id: 'cdlqi', name: "Children's Dermatology Life Quality Index (CDLQI)", items: null, range: [0, 30], licence: 'permission needed',
    licenceNote: 'Cardiff University (Lewis-Jones & Finlay). Same licensing route as DLQI — verify licence terms on the Cardiff page before use.',
    source: "Lewis-Jones MS, Finlay AY. The Children's Dermatology Life Quality Index (CDLQI): initial validation and practical use. Br J Dermatol. 1995;132(6):942-9." },
  { id: 'skindex29', name: 'Skindex-29', items: null, range: [0, 100], licence: 'permission needed',
    licenceNote: 'Copyright Mary-Margaret Chren. Verify licence: request via the author / Mapi Research Trust (ePROVIDE) — contact route not confirmed by us.',
    source: 'Chren MM, Lasek RJ, Flocke SA, Zyzanski SJ. Improved discriminative and evaluative capability of a refined version of Skindex. Arch Dermatol. 1997;133(11):1433-40.' },
  { id: 'sf36', name: 'SF-36 Health Survey', items: null, range: [0, 100], licence: 'permission needed',
    licenceNote: 'SF-36v2 is licensed (QualityMetric, now part of Optum). Note: the RAND 36-Item Health Survey 1.0 has the same items and RAND states it is free to use — verify RAND terms if you want a free alternative.',
    source: 'Ware JE Jr, Sherbourne CD. The MOS 36-item short-form health survey (SF-36). I. Conceptual framework and item selection. Med Care. 1992;30(6):473-83.' },
  { id: 'eq5d', name: 'EQ-5D (EQ-5D-3L / 5L / Y)', items: null, range: null, licence: 'permission needed',
    licenceNote: 'EuroQol Research Foundation: registration required for every use; fees may apply depending on study type. Contact via euroqol.org registration form.',
    source: 'EuroQol Group. EuroQol — a new facility for the measurement of health-related quality of life. Health Policy. 1990;16(3):199-208.' },
  { id: 'whoqolbref', name: 'WHOQOL-BREF', items: null, range: [0, 100], licence: 'permission needed',
    licenceNote: 'Copyright World Health Organization. Permission requested from WHO (verify current request route on who.int). Use an officially validated Indian-language version.',
    source: 'The WHOQOL Group. Development of the World Health Organization WHOQOL-BREF quality of life assessment. Psychol Med. 1998;28(3):551-8.' },
  { id: 'hads', name: 'Hospital Anxiety and Depression Scale (HADS)', items: null, range: [0, 21], licence: 'permission needed',
    licenceNote: 'Copyright held by the authors, licensed through GL Assessment — verify licence before use.',
    source: 'Zigmond AS, Snaith RP. The hospital anxiety and depression scale. Acta Psychiatr Scand. 1983;67(6):361-70.' }
];

/* Build a CRF form from a free scale (refuses permission-needed scales). */
function formFromScale(id) {
  const s = SCALE_LIBRARY.find(x => x.id === id);
  if (!s) throw new RangeError('unknown scale ' + id);
  if (s.licence === 'permission needed' || !s.items) throw new Error(s.name + ': permission needed — items not bundled. ' + s.licenceNote);
  const min = s.scoring.min != null ? s.scoring.min : (s.options ? Math.min.apply(null, s.options.map(o => o.value)) : s.range[0]);
  const max = s.scoring.max != null ? s.scoring.max : (s.options ? Math.max.apply(null, s.options.map(o => o.value)) : s.range[1]);
  const fields = s.items.map((t, i) => ({ id: `${s.id}_${i + 1}`, type: s.options ? 'likert' : 'numeric', label: t, min, max, integer: !!s.options, options: s.options || undefined }));
  return { id: s.id, name: s.name, version: 1, fields,
    scoring: { method: s.scoring.method, items: fields.map(f => f.id), reverse: (s.scoring.reverse || []).map(n => `${s.id}_${n}`), bands: s.scoring.bands, flags: s.scoring.flags } };
}

/* ---------- Templates ---------- */
const REG = {
  icmr: 'Indian Council of Medical Research. National Ethical Guidelines for Biomedical and Health Research Involving Human Participants. New Delhi: ICMR; 2017.',
  icmrBox51: 'ICMR National Ethical Guidelines 2017, Section 5 (Informed consent process), Box 5.1 Essential elements of an informed consent document.',
  ndct: 'Ministry of Health and Family Welfare. New Drugs and Clinical Trials Rules, 2019. G.S.R. 227(E), Gazette of India, 19 March 2019.',
  ctriFaq: 'Clinical Trials Registry – India (ctri.nic.in), FAQ.',
  whoTrds: 'World Health Organization ICTRP. WHO Trial Registration Data Set (TRDS), version 1.3.1.'
};

const PROTOCOL_SECTIONS = [
  { id: 'title', heading: 'Title', guide: 'Design, population, setting and main variable in one line; avoid abbreviations.' },
  { id: 'background', heading: 'Background / Introduction', guide: 'What is known, the gap, and why it matters locally; cite each claim.' },
  { id: 'aims', heading: 'Aim', guide: 'One broad statement of what the study sets out to do.' },
  { id: 'objectives', heading: 'Objectives', guide: 'Primary then secondary; each measurable and matching one analysis.' },
  { id: 'hypothesis', heading: 'Hypothesis', guide: 'Null and alternative for the primary objective (skip for purely descriptive studies).' },
  { id: 'rol', heading: 'Review of literature (outline)', guide: 'Headings only at protocol stage: disease, pathogenesis, measures, key prior studies.' },
  { id: 'design', heading: 'Study design', guide: 'Type (cross-sectional, case-control, cohort, RCT…), setting, study period.' },
  { id: 'population', heading: 'Study population and sample size', guide: 'Source population; sample size with formula, inputs and their reference.' },
  { id: 'inclusion', heading: 'Inclusion criteria', guide: 'Bulleted, objective, checkable at screening.' },
  { id: 'exclusion', heading: 'Exclusion criteria', guide: 'Bulleted; not simply the negation of inclusion criteria.' },
  { id: 'methodology', heading: 'Methodology', guide: 'Recruitment, sampling, consent, data collection tools (with licence), visits, outcome definitions.' },
  { id: 'analysis', heading: 'Statistical analysis', guide: 'Software, descriptive measures, test for each objective, significance level.' },
  { id: 'ethics', heading: 'Ethical considerations', guide: 'IEC approval, consent/assent, confidentiality, CTRI number if applicable.' },
  { id: 'timeline', heading: 'Timeline', guide: 'Gantt by month: approval, recruitment, follow-up, analysis, writing, submission.' },
  { id: 'budget', heading: 'Budget', guide: 'Items, who pays; state if no extra cost to participants.' },
  { id: 'references', heading: 'References', guide: 'Vancouver style, numbered in order of citation.' },
  { id: 'annexures', heading: 'Annexures', guide: 'PIS, consent forms (all languages), CRF/proforma, scale licences.' }
];

/* Consent elements each template must contain (Box 5.1 essential + applicable additional). */
const CONSENT_ELEMENTS = [
  { id: 'research', label: 'Statement that the study involves research', source: REG.icmrBox51 },
  { id: 'purpose', label: 'Purpose and methods in simple language', source: REG.icmrBox51 },
  { id: 'duration', label: 'Duration, frequency of contact, number of participants, data collection methods', source: REG.icmrBox51 },
  { id: 'benefits', label: 'Expected benefits to participant/community', source: REG.icmrBox51 },
  { id: 'risks', label: 'Foreseeable risks, discomfort, inconvenience', source: REG.icmrBox51 },
  { id: 'confidentiality', label: 'Extent and limits of confidentiality', source: REG.icmrBox51 },
  { id: 'payment', label: 'Payment / reimbursement of expenses, if any', source: REG.icmrBox51 },
  { id: 'compensation', label: 'Free treatment and compensation for research-related injury', source: REG.icmrBox51 + ' Also ' + REG.ndct + ' (compensation provisions, Chapter VI — verify rule numbers).' },
  { id: 'withdrawal', label: 'Voluntary participation; right to withdraw without penalty or loss of benefits; how to withdraw; what happens to data already collected (deleted or kept de-identified)', source: REG.icmrBox51 },
  { id: 'contacts', label: 'Investigator contact and IEC Chairperson/Member Secretary contact', source: REG.icmrBox51 },
  { id: 'alternatives', label: 'Alternative treatments available (if applicable)', source: REG.icmrBox51 + ' (additional elements)' },
  { id: 'photos', label: 'Use of photographs/data, storage period, publication plan (if applicable)', source: REG.icmrBox51 + ' (additional elements)' }
];

const VERIFY = 'native speaker / IEC';
const CONSENT_TEMPLATES = {
  en: { lang: 'English', verify: null,
    pis: [
      { el: 'research', text: 'You are invited to take part in a research study titled "{{studyTitle}}". This sheet explains the study. Please read it, or have it read to you, and ask any questions before you decide.' },
      { el: 'purpose', text: 'Purpose of the study: {{studyPurpose}}. What will be done: {{procedures}}.' },
      { el: 'duration', text: 'Your part in the study will last {{duration}} with {{visits}} visits. About {{sampleSize}} people will take part.' },
      { el: 'risks', text: 'Possible risks or discomforts: {{risks}}.' },
      { el: 'benefits', text: 'Possible benefits: {{benefits}}.' },
      { el: 'alternatives', text: 'Other treatments available to you: {{alternatives}}.' },
      { el: 'confidentiality', text: 'Your records will be identified by a code number. Your name will not appear in any report or publication. Your records may be seen by the investigators, the Ethics Committee and regulatory authorities. Study data are stored in encrypted form on the investigator\'s own device (and its encrypted backup); only the study team can open them. {{confidentialityLimits}}' },
      { el: 'photos', text: 'Photographs: {{photoUse}}. Photographs that could identify you will not be published without your separate written permission. Data will be kept for {{storagePeriod}}.' },
      { el: 'payment', text: 'Costs and payment: {{payment}}.' },
      { el: 'compensation', text: 'If you are harmed because of this study, free treatment will be given and compensation will be provided as per {{compensationPolicy}}.' },
      { el: 'withdrawal', text: 'Taking part is voluntary. You may refuse, or withdraw at any time without giving a reason. Your usual treatment and benefits will not be affected. To withdraw, tell the investigator in person or by phone ({{investigatorPhone}}). If you withdraw, the data already collected about you will be {{dataOnWithdrawal}}.' },
      { el: 'contacts', text: 'Questions about the study: {{investigatorName}}, {{investigatorPhone}}. Guide: {{guideName}}, Department of {{department}}, {{institution}}. Questions about your rights: Member Secretary, Institutional Ethics Committee, {{iecContact}}. Complaints or grievances about this study: {{grievanceContact}}.' }
    ],
    icf: [
      'I confirm that I have read, or had read to me, the participant information sheet (version {{pisVersion}}, dated {{pisDate}}) for the study "{{studyTitle}}", and I have had the opportunity to ask questions.',
      'I understand that my participation is voluntary and that I am free to withdraw at any time, without giving any reason, without my medical care or legal rights being affected.',
      'I understand that the investigators, the Ethics Committee and regulatory authorities may look at my health records for this study. I agree to this access. My identity will not be revealed in any information released or published.',
      '[Optional] I agree to photographs of the affected area being taken and used for this study as described. Yes / No',
      'I agree to take part in the above study.'
    ],
    signatures: ['Participant name, signature or thumb impression, date', 'Legally acceptable representative (if applicable): name, relation, signature, date', 'Impartial witness (if participant cannot read): name, signature, date', 'Investigator: name, signature, date'] },
  te: { lang: 'Telugu', verify: VERIFY,
    pis: [
      { el: 'research', text: '"{{studyTitle}}" అనే పరిశోధన అధ్యయనంలో పాల్గొనమని మిమ్మల్ని ఆహ్వానిస్తున్నాము. ఈ పత్రం అధ్యయనం గురించి వివరిస్తుంది. నిర్ణయం తీసుకునే ముందు దయచేసి దీనిని చదవండి లేదా చదివి వినిపించుకోండి, మరియు మీ సందేహాలు అడగండి.' },
      { el: 'purpose', text: 'అధ్యయనం యొక్క ఉద్దేశ్యం: {{studyPurpose}}. చేయబోయేది: {{procedures}}.' },
      { el: 'duration', text: 'మీరు ఈ అధ్యయనంలో {{duration}} పాటు ఉంటారు, {{visits}} సార్లు రావలసి ఉంటుంది. సుమారు {{sampleSize}} మంది పాల్గొంటారు.' },
      { el: 'risks', text: 'సంభవించగల ప్రమాదాలు లేదా అసౌకర్యాలు: {{risks}}.' },
      { el: 'benefits', text: 'సంభవించగల ప్రయోజనాలు: {{benefits}}.' },
      { el: 'alternatives', text: 'మీకు అందుబాటులో ఉన్న ఇతర చికిత్సలు: {{alternatives}}.' },
      { el: 'confidentiality', text: 'మీ రికార్డులు ఒక కోడ్ నంబర్‌తో గుర్తించబడతాయి. ఏ నివేదికలోనూ, ప్రచురణలోనూ మీ పేరు ఉండదు. పరిశోధకులు, నైతిక కమిటీ మరియు నియంత్రణ అధికారులు మీ రికార్డులను చూడవచ్చు. అధ్యయన సమాచారం పరిశోధకుని స్వంత పరికరంలో (మరియు దాని ఎన్‌క్రిప్ట్ చేసిన బ్యాకప్‌లో) ఎన్‌క్రిప్ట్ చేసిన రూపంలో భద్రపరచబడుతుంది; అధ్యయన బృందం మాత్రమే దానిని తెరవగలదు. {{confidentialityLimits}}' },
      { el: 'photos', text: 'ఫోటోలు: {{photoUse}}. మిమ్మల్ని గుర్తించగల ఫోటోలు మీ ప్రత్యేక వ్రాతపూర్వక అనుమతి లేకుండా ప్రచురించబడవు. సమాచారం {{storagePeriod}} పాటు భద్రపరచబడుతుంది.' },
      { el: 'payment', text: 'ఖర్చులు మరియు చెల్లింపు: {{payment}}.' },
      { el: 'compensation', text: 'ఈ అధ్యయనం వల్ల మీకు హాని జరిగితే, ఉచిత చికిత్స అందించబడుతుంది మరియు {{compensationPolicy}} ప్రకారం పరిహారం ఇవ్వబడుతుంది.' },
      { el: 'withdrawal', text: 'పాల్గొనడం పూర్తిగా మీ ఇష్టం. మీరు నిరాకరించవచ్చు, లేదా ఏ సమయంలోనైనా కారణం చెప్పకుండా వైదొలగవచ్చు. మీ సాధారణ చికిత్స మరియు ప్రయోజనాలు ప్రభావితం కావు. వైదొలగాలంటే, పరిశోధకునికి నేరుగా లేదా ఫోన్ ద్వారా ({{investigatorPhone}}) తెలియజేయండి. మీరు వైదొలగితే, ఇప్పటికే సేకరించిన మీ సమాచారం {{dataOnWithdrawal}}.' },
      { el: 'contacts', text: 'అధ్యయనం గురించి ప్రశ్నలకు: {{investigatorName}}, {{investigatorPhone}}. గైడ్: {{guideName}}, {{department}} విభాగం, {{institution}}. మీ హక్కుల గురించి ప్రశ్నలకు: మెంబర్ సెక్రటరీ, సంస్థాగత నైతిక కమిటీ, {{iecContact}}. ఈ అధ్యయనం గురించి ఫిర్యాదులు: {{grievanceContact}}.' }
    ],
    icf: [
      '"{{studyTitle}}" అధ్యయనానికి సంబంధించిన సమాచార పత్రాన్ని (వెర్షన్ {{pisVersion}}, తేదీ {{pisDate}}) నేను చదివాను లేదా నాకు చదివి వినిపించారు, మరియు ప్రశ్నలు అడిగే అవకాశం నాకు లభించింది అని నేను ధృవీకరిస్తున్నాను.',
      'నా భాగస్వామ్యం స్వచ్ఛందమని, నా వైద్య సంరక్షణ లేదా చట్టపరమైన హక్కులు ప్రభావితం కాకుండా, ఏ కారణం చెప్పకుండా ఏ సమయంలోనైనా వైదొలగవచ్చని నాకు అర్థమైంది.',
      'ఈ అధ్యయనం కోసం పరిశోధకులు, నైతిక కమిటీ మరియు నియంత్రణ అధికారులు నా ఆరోగ్య రికార్డులను చూడవచ్చని నాకు అర్థమైంది. దీనికి నేను అంగీకరిస్తున్నాను. ప్రచురించే ఏ సమాచారంలోనూ నా గుర్తింపు వెల్లడించబడదు.',
      '[ఐచ్ఛికం] వివరించిన విధంగా ప్రభావిత ప్రాంతం యొక్క ఫోటోలు తీసి ఈ అధ్యయనం కోసం ఉపయోగించడానికి నేను అంగీకరిస్తున్నాను. అవును / కాదు',
      'పై అధ్యయనంలో పాల్గొనడానికి నేను అంగీకరిస్తున్నాను.'
    ],
    signatures: ['పాల్గొనేవారి పేరు, సంతకం లేదా వేలిముద్ర, తేదీ', 'చట్టబద్ధమైన ప్రతినిధి (వర్తిస్తే): పేరు, సంబంధం, సంతకం, తేదీ', 'నిష్పక్షపాత సాక్షి (పాల్గొనేవారు చదవలేకపోతే): పేరు, సంతకం, తేదీ', 'పరిశోధకులు: పేరు, సంతకం, తేదీ'] },
  hi: { lang: 'Hindi', verify: VERIFY,
    pis: [
      { el: 'research', text: 'आपको "{{studyTitle}}" नामक शोध अध्ययन में भाग लेने के लिए आमंत्रित किया जाता है। यह पत्र अध्ययन के बारे में बताता है। निर्णय लेने से पहले कृपया इसे पढ़ें या पढ़वाकर सुनें, और अपने प्रश्न पूछें।' },
      { el: 'purpose', text: 'अध्ययन का उद्देश्य: {{studyPurpose}}। क्या किया जाएगा: {{procedures}}।' },
      { el: 'duration', text: 'अध्ययन में आपकी भागीदारी {{duration}} तक रहेगी, जिसमें {{visits}} बार आना होगा। लगभग {{sampleSize}} लोग भाग लेंगे।' },
      { el: 'risks', text: 'संभावित जोखिम या असुविधाएँ: {{risks}}।' },
      { el: 'benefits', text: 'संभावित लाभ: {{benefits}}।' },
      { el: 'alternatives', text: 'आपके लिए उपलब्ध अन्य उपचार: {{alternatives}}।' },
      { el: 'confidentiality', text: 'आपके रिकॉर्ड एक कोड नंबर से पहचाने जाएँगे। किसी भी रिपोर्ट या प्रकाशन में आपका नाम नहीं होगा। आपके रिकॉर्ड शोधकर्ता, आचार समिति और नियामक प्राधिकरण देख सकते हैं। अध्ययन की जानकारी अन्वेषक के अपने उपकरण (और उसके एन्क्रिप्टेड बैकअप) पर एन्क्रिप्टेड रूप में रखी जाएगी; केवल अध्ययन दल ही उसे खोल सकता है। {{confidentialityLimits}}' },
      { el: 'photos', text: 'फ़ोटो: {{photoUse}}। जिन फ़ोटो से आपकी पहचान हो सकती है, वे आपकी अलग लिखित अनुमति के बिना प्रकाशित नहीं की जाएँगी। जानकारी {{storagePeriod}} तक रखी जाएगी।' },
      { el: 'payment', text: 'खर्च और भुगतान: {{payment}}।' },
      { el: 'compensation', text: 'यदि इस अध्ययन के कारण आपको कोई हानि होती है, तो मुफ़्त उपचार दिया जाएगा और {{compensationPolicy}} के अनुसार मुआवज़ा दिया जाएगा।' },
      { el: 'withdrawal', text: 'भाग लेना पूरी तरह स्वैच्छिक है। आप मना कर सकते हैं, या किसी भी समय बिना कारण बताए अध्ययन छोड़ सकते हैं। आपका सामान्य उपचार और लाभ प्रभावित नहीं होंगे। अध्ययन छोड़ने के लिए अन्वेषक को स्वयं या फ़ोन ({{investigatorPhone}}) पर बताएँ। यदि आप अध्ययन छोड़ते हैं, तो आपके बारे में पहले से एकत्र की गई जानकारी {{dataOnWithdrawal}}।' },
      { el: 'contacts', text: 'अध्ययन के बारे में प्रश्नों के लिए: {{investigatorName}}, {{investigatorPhone}}। गाइड: {{guideName}}, {{department}} विभाग, {{institution}}। अपने अधिकारों के बारे में प्रश्नों के लिए: सदस्य सचिव, संस्थागत आचार समिति, {{iecContact}}। इस अध्ययन के बारे में शिकायत: {{grievanceContact}}।' }
    ],
    icf: [
      'मैं पुष्टि करता/करती हूँ कि मैंने "{{studyTitle}}" अध्ययन का प्रतिभागी सूचना पत्र (संस्करण {{pisVersion}}, दिनांक {{pisDate}}) पढ़ लिया है या मुझे पढ़कर सुनाया गया है, और मुझे प्रश्न पूछने का अवसर मिला है।',
      'मैं समझता/समझती हूँ कि मेरी भागीदारी स्वैच्छिक है और मैं किसी भी समय, बिना कारण बताए, अपनी चिकित्सा देखभाल या कानूनी अधिकारों को प्रभावित किए बिना अध्ययन छोड़ सकता/सकती हूँ।',
      'मैं समझता/समझती हूँ कि इस अध्ययन के लिए शोधकर्ता, आचार समिति और नियामक प्राधिकरण मेरे स्वास्थ्य रिकॉर्ड देख सकते हैं। मैं इसकी अनुमति देता/देती हूँ। प्रकाशित किसी भी जानकारी में मेरी पहचान प्रकट नहीं की जाएगी।',
      '[वैकल्पिक] मैं बताए अनुसार प्रभावित भाग की फ़ोटो लेने और इस अध्ययन में उपयोग करने की सहमति देता/देती हूँ। हाँ / नहीं',
      'मैं उपरोक्त अध्ययन में भाग लेने के लिए सहमत हूँ।'
    ],
    signatures: ['प्रतिभागी का नाम, हस्ताक्षर या अंगूठे का निशान, दिनांक', 'कानूनी रूप से स्वीकार्य प्रतिनिधि (यदि लागू हो): नाम, संबंध, हस्ताक्षर, दिनांक', 'निष्पक्ष गवाह (यदि प्रतिभागी पढ़ नहीं सकते): नाम, हस्ताक्षर, दिनांक', 'शोधकर्ता: नाम, हस्ताक्षर, दिनांक'] }
};

const CONSENT_PLACEHOLDERS = ['studyTitle', 'studyPurpose', 'procedures', 'duration', 'visits', 'sampleSize', 'risks', 'benefits', 'alternatives', 'confidentialityLimits',
  'photoUse', 'storagePeriod', 'payment', 'compensationPolicy', 'investigatorName', 'investigatorPhone', 'guideName', 'department', 'institution', 'iecContact', 'pisVersion', 'pisDate',
  'dataOnWithdrawal', /* e.g. "deleted" or "kept without your name or any identifier" (in each language) */ 'grievanceContact'];

/* Fill {{placeholders}}; unfilled ones are left visible as [[name]] so nothing is silently blank. */
function fillTemplate(text, values) {
  return String(text).replace(/\{\{(\w+)\}\}/g, (m, k) => (values && values[k] != null && values[k] !== '') ? String(values[k]) : `[[${k}]]`);
}
function missingPlaceholders(lang, values) {
  const t = CONSENT_TEMPLATES[lang]; if (!t) throw new RangeError('unknown language ' + lang);
  const all = new Set(); t.pis.map(x => x.text).concat(t.icf).forEach(s => (s.match(/\{\{(\w+)\}\}/g) || []).forEach(m => all.add(m.slice(2, -2))));
  return Array.from(all).filter(k => !values || values[k] == null || values[k] === '');
}

const TEMPLATES = { protocol: PROTOCOL_SECTIONS, consentElements: CONSENT_ELEMENTS, consent: CONSENT_TEMPLATES, placeholders: CONSENT_PLACEHOLDERS,
  sources: [REG.icmr, REG.ndct] };

/* ---------- Checklists ---------- */
const IEC_CHECKLIST = [
  { id: 'cover', item: 'Covering letter signed by PI (PG student) and guide, forwarded by HOD', source: REG.icmr + ' Section 4 (ethical review procedures) — exact list varies by IEC; use your IEC\'s own form.' },
  { id: 'form', item: 'IEC application form (institution format), signed', source: 'Your IEC SOP' },
  { id: 'protocol', item: 'Full protocol with version number and date', source: REG.icmr + ' Section 4' },
  { id: 'pis', item: 'Participant information sheet — English and every local language used, with version/date', source: REG.icmrBox51 },
  { id: 'icf', item: 'Informed consent form — English and local languages; assent form for 7–17 years if children are enrolled', source: REG.icmr + ' Sections 5 and 6 (children: Section 6 — verify)' },
  { id: 'translation', item: 'Translation / back-translation certificate for local-language forms', source: 'Common IEC requirement — verify with your IEC SOP' },
  { id: 'crf', item: 'CRF / proforma / questionnaires as they will be used', source: REG.icmr + ' Section 4' },
  { id: 'licence', item: 'Permission letters for any copyrighted scale (e.g. DLQI, EQ-5D, WHOQOL-BREF)', source: 'Scale owner terms (see scale library)' },
  { id: 'cv', item: 'CVs of PI and guide; GCP / research ethics training certificates', source: REG.icmr + ' Section 4 — verify requirement in your IEC SOP' },
  { id: 'coi', item: 'Conflict-of-interest declaration', source: REG.icmr + ' Section 2 (general principles; conflict of interest) — verify section' },
  { id: 'budget', item: 'Budget and statement of who bears study costs', source: REG.icmr + ' Section 4' },
  { id: 'undertaking', item: 'Undertaking to follow protocol, report SAEs and submit progress / final reports', source: REG.icmr + ' Section 4' },
  { id: 'ndct', item: 'If a drug is used outside its approved indication/dose/route: decide with the IEC whether it is an academic clinical trial under NDCT Rules 2019 and whether CDSCO permission is required', source: REG.ndct + ' (definition of academic clinical trial — verify rule number)' },
  { id: 'insurance', item: 'Compensation / insurance arrangement for interventional studies', source: REG.icmr + '; ' + REG.ndct + ' Chapter VI — verify' },
  { id: 'ctri', item: 'Plan to register on CTRI before first enrolment (and to report CTRI number to IEC)', source: REG.ctriFaq }
];

const CTRI_CHECKLIST = [
  /* WHO TRDS items as used by CTRI */
  { id: 'secondaryIds', item: 'Secondary identifying numbers (protocol number, other registries)', source: REG.whoTrds },
  { id: 'funding', item: 'Source(s) of monetary or material support', source: REG.whoTrds },
  { id: 'sponsor', item: 'Primary sponsor (for a thesis usually the institution) and secondary sponsor(s)', source: REG.whoTrds },
  { id: 'publicContact', item: 'Contact for public queries (name, address, email, phone)', source: REG.whoTrds },
  { id: 'scientificContact', item: 'Contact for scientific queries', source: REG.whoTrds },
  { id: 'publicTitle', item: 'Public title (lay language)', source: REG.whoTrds },
  { id: 'scientificTitle', item: 'Scientific title, with acronym if any', source: REG.whoTrds },
  { id: 'countries', item: 'Countries of recruitment; CTRI also asks for each site in India with site PI', source: REG.whoTrds + '; ' + REG.ctriFaq },
  { id: 'condition', item: 'Health condition(s) studied, coded with ICD-10', source: REG.whoTrds + '; ' + REG.ctriFaq },
  { id: 'intervention', item: 'Intervention(s) and comparator(s): name, dose, duration', source: REG.whoTrds },
  { id: 'eligibility', item: 'Key inclusion and exclusion criteria, age, sex', source: REG.whoTrds },
  { id: 'studyType', item: 'Study type and design (allocation, masking, assignment, phase)', source: REG.whoTrds },
  { id: 'firstEnrolment', item: 'Anticipated date of first enrolment (must be after registration — prospective only since 1 April 2018)', source: REG.whoTrds + '; ' + REG.ctriFaq },
  { id: 'sampleSize', item: 'Target sample size (total and India)', source: REG.whoTrds + '; ' + REG.ctriFaq },
  { id: 'status', item: 'Recruitment status', source: REG.whoTrds },
  { id: 'primaryOutcome', item: 'Primary outcome(s) with time points', source: REG.whoTrds },
  { id: 'secondaryOutcome', item: 'Key secondary outcomes with time points', source: REG.whoTrds },
  { id: 'ethics', item: 'Ethics review: IEC name, approval status and date; upload approval letter (mandatory)', source: REG.whoTrds + '; ' + REG.ctriFaq },
  { id: 'regulatory', item: 'DCGI/CDSCO approval, if applicable', source: REG.ctriFaq },
  { id: 'completion', item: 'Anticipated study completion date', source: REG.whoTrds },
  { id: 'ipd', item: 'Individual participant data (IPD) sharing statement', source: REG.whoTrds },
  { id: 'summary', item: 'Brief summary (lay)', source: 'CTRI registration form — verify field name' },
  { id: 'emailVerify', item: 'PI, public and scientific contacts and site PIs each confirm by replying to the CTRI verification email', source: REG.ctriFaq },
  { id: 'thesis', item: 'Note: PG thesis studies are registered in CTRI; check whether your institution mandates it for all clinical studies', source: REG.ctriFaq }
];

const CHECKLISTS = { iec: IEC_CHECKLIST, ctri: CTRI_CHECKLIST };

return { resolveVisibility, invNorm, ssSingleProportion, ssSingleMean, ssTwoProportions, ssTwoMeans, ssCorrelation, SS_SOURCES, FIELD_TYPES, validateField, validateForm, isShown, evalCond, scoreForm, bumpVersion, stampRecord, formForRecord, SCALE_LIBRARY, formFromScale, TEMPLATES, fillTemplate, missingPlaceholders, CHECKLISTS };
})();
if (typeof module !== 'undefined') module.exports = ThesisStudio;
