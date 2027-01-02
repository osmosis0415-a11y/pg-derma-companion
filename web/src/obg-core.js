/* ===== Obstetrics & Gynaecology workflows (W4 Session B): pure helpers — no DOM, no network =====
   Data lives in D.obg (created lazily, see obgData): pregnancies (pregs), antenatal visits (ancs), labours on the
   Labour Care Guide (lcg; observation rows inside each labour, each row with its own id), deliveries (dels) and PPH
   episodes (pphs; blood-loss and vitals rows inside, each with its own id; ticked steps per step id). Every record has
   an id, the patient's pid ('' = no linked patient, deliveries only), pregId where it belongs to a pregnancy, and updatedAt.
   Clinical values (schedules, alert rules, thresholds, steps) come ONLY from the pack data: OBG_FLOW (depts/obg-flow.js),
   OBG_DATA (classifications) and OBG_CALC (EDD, APGAR, shock index, PPH band, Robson). Nothing here hard-codes a number
   that changes care; the few numbers below are typo guards (e.g. 30,000 mL), not clinical limits.
   Uses isLocked (depts/compliance.js) and medDateOk / medTimeOk / medNum (med-core.js) from the bundle scope.

   Linked logbook (NMC: every delivery is logged with the resident's role) — the same rules as surgery's otId:
   - Saving a delivery writes exactly one D.logbook entry with id 'del-' + delivery id and delId. Shared fields:
     procedure, role, date, supervisor, patient, mode (written as the indication).
   - The app's own words sit in one "[Labour room: …]" block of the entry's notes, rewritten on each save.
   - Editing a linked entry from the logbook writes procedure, role, date, supervisor and patient back: obgPullLog.
   - A supervisor-signed entry is never modified; it freezes the shared fields of the delivery (obgSaveDel refuses). */

const OBG_LISTS = ['pregs', 'ancs', 'lcg', 'dels', 'pphs'];
const OBG_EMPTY = () => ({ v: 1, pregs: [], ancs: [], lcg: [], dels: [], pphs: [] });
const OBG_BAD = ['__proto__', 'constructor', 'prototype'];
const OBG_ROLES = ['Performed', 'Assisted', 'Observed'];
const OBG_ROLE_OF = { P: 'Performed', A: 'Assisted', O: 'Observed' };
const OBG_FROZEN = ['proc', 'role', 'date', 'supervisor', 'pid', 'mode'];
/* Which logbook procedure a delivery mode is logged as: matched by the start of the pack's procedure name, so the
   pack keeps the exact wording. A mode without a match (e.g. assisted breech) asks the resident to choose. */
const OBG_MODE_PROC = { svd: 'Normal vaginal delivery', vbac: 'Normal vaginal delivery', vacuum: 'Instrumental delivery', forceps: 'Instrumental delivery', lscs_el: 'Caesarean section', lscs_em: 'Caesarean section' };
const OBG_PARITY = ['nullip', 'multip'];

const obgPlain = x => !!x && typeof x === 'object' && !Array.isArray(x);
const obgStr = x => typeof x === 'string' ? x : '';
const obgOwn = (o, k) => obgPlain(o) && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
const obgDropBad = r => { for (const k of OBG_BAD) if (Object.prototype.hasOwnProperty.call(r, k)) delete r[k]; return r; };
const obgStamp = t => typeof t === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(t) && Number.isFinite(Date.parse(t));
/* Local date-time as typed in <input type=datetime-local>: 'YYYY-MM-DDTHH:MM' */
const obgDtOk = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(s) && medDateOk(s.slice(0, 10));
const obgNumOrNull = x => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const obgRecOk = (r, k) => obgPlain(r) && typeof r.id === 'string' && !!r.id && typeof r.pid === 'string' && (k === 'dels' || k === 'pphs' || !!r.pid);
const obgRows = (x, fix) => { const seen = new Set(); return (Array.isArray(x) ? x : []).filter(r => obgPlain(r) && typeof r.id === 'string' && r.id && !seen.has(r.id) && seen.add(r.id)).map(r => { obgDropBad(r); fix(r); return r; }); };
const obgFlags = x => { const o = {}; if (obgPlain(x)) for (const k of Object.keys(x)) if (!OBG_BAD.includes(k) && x[k] === true) o[k] = true; return o; };
const obgTimes = x => { const o = {}; if (obgPlain(x)) for (const k of Object.keys(x)) if (!OBG_BAD.includes(k) && (obgDtOk(x[k]) || obgStamp(x[k]))) o[k] = x[k]; return o; };
const obgVals = x => { const o = {}; if (obgPlain(x)) for (const k of Object.keys(x)) if (!OBG_BAD.includes(k) && (typeof x[k] === 'string' || (typeof x[k] === 'number' && Number.isFinite(x[k])))) o[k] = x[k]; return o; };

/* ---------- Normaliser (records synced or restored from a backup may be partial or malformed) ---------- */
const OBG_FIX = {
  pregs(r) {
    for (const k of ['dating', 'schedule', 'notes', 'at', 'updatedAt', 'status']) r[k] = obgStr(r[k]);
    for (const k of ['lmp', 'usgEdd', 'edd']) if (!medDateOk(r[k])) r[k] = '';
    for (const k of ['g', 'p', 'l', 'a']) r[k] = Number.isInteger(r[k]) && r[k] >= 0 && r[k] <= 30 ? r[k] : null;
    r.cycle = Number.isInteger(r.cycle) ? r.cycle : null;
    if (!['lmp', 'usg'].includes(r.dating)) r.dating = r.usgEdd ? 'usg' : 'lmp';
    if (!['active', 'closed'].includes(r.status)) r.status = 'active';
    r.risks = Array.isArray(r.risks) ? [...new Set(r.risks.filter(x => typeof x === 'string' && x))] : [];
  },
  ancs(r) {
    for (const k of ['pregId', 'urine', 'contactId', 'notes', 'at', 'updatedAt']) r[k] = obgStr(r[k]);
    if (!medDateOk(r.date)) r.date = '';
    for (const k of ['sbp', 'dbp', 'wt', 'hb', 'fh', 'fhr', 'ga']) r[k] = obgNumOrNull(r[k]);
    r.checks = obgFlags(r.checks); r.danger = obgFlags(r.danger); r.dangerAsked = r.dangerAsked === true;
  },
  lcg(r) {
    for (const k of ['pregId', 'notes', 'at', 'updatedAt']) r[k] = obgStr(r[k]);
    if (!obgDtOk(r.activeAt)) r.activeAt = '';
    if (!obgDtOk(r.fullAt)) r.fullAt = '';
    if (!OBG_PARITY.includes(r.parity)) r.parity = '';
    r.obs = obgRows(r.obs, o => { if (!obgDtOk(o.t)) o.t = ''; o.vals = obgVals(o.vals); o.plan = obgStr(o.plan); o.updatedAt = obgStr(o.updatedAt); });
  },
  dels(r) {
    for (const k of ['pregId', 'mode', 'outcome', 'sex', 'placenta', 'episiotomy', 'tear', 'robson', 'proc', 'role', 'supervisor', 'notes', 'logId', 'at', 'updatedAt', 'time']) r[k] = obgStr(r[k]);
    if (!medDateOk(r.date)) r.date = '';
    if (!medTimeOk(r.time)) r.time = '';
    if (!OBG_ROLES.includes(r.role)) r.role = '';
    for (const k of ['bw', 'apgar1', 'apgar5', 'bloodMl']) r[k] = obgNumOrNull(r[k]);
    r.tearBH = r.tearBH === true; r.amtsl = obgFlags(r.amtsl);
    r.rob = obgVals(r.rob);
  },
  pphs(r) {
    for (const k of ['pregId', 'delId', 'notes', 'at', 'updatedAt']) r[k] = obgStr(r[k]);
    if (!obgDtOk(r.birthAt)) r.birthAt = '';
    r.losses = obgRows(r.losses, o => { if (!obgDtOk(o.t)) o.t = ''; o.ml = obgNumOrNull(o.ml); o.how = obgStr(o.how); });
    r.vitals = obgRows(r.vitals, o => { if (!obgDtOk(o.t)) o.t = ''; for (const k of ['hr', 'sbp', 'dbp']) o[k] = obgNumOrNull(o[k]); });
    r.steps = obgTimes(r.steps);
  }
};
/* Read with safe defaults; attach to the db object only when `create` is true (first write). Repairs in place. */
function obgData(db, create) {
  let m = db && obgPlain(db.obg) ? db.obg : null;
  if (!m) { const e = OBG_EMPTY(); if (!create || !db) return e; m = db.obg = e; }
  obgDropBad(m); if (m.v === undefined) m.v = 1;
  for (const k of OBG_LISTS) {
    const seen = new Set();
    m[k] = Array.isArray(m[k]) ? m[k].filter(r => obgRecOk(r, k) && !seen.has(r.id) && seen.add(r.id)) : [];
    for (const r of m[k]) OBG_FIX[k](obgDropBad(r));
  }
  return m;
}
const obgFind = (m, k, id) => (m[k] || []).find(r => r.id === id) || null;
const obgOfPreg = (m, k, pregId) => m[k].filter(r => r.pregId === pregId);

/* ---------- Dates ---------- */
const obgUTC = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const obgDays = (a, b) => Math.round((obgUTC(b) - obgUTC(a)) / 864e5);
const obgAddDays = (s, k) => new Date(obgUTC(s) + k * 864e5).toISOString().slice(0, 10);
/* Hours between two local date-times 'YYYY-MM-DDTHH:MM' (both read the same way, so the zone cancels out). */
const obgHours = (a, b) => (obgDtOk(a) && obgDtOk(b) ? (Date.parse(b + ':00Z') - Date.parse(a + ':00Z')) / 36e5 : null);
const obgWd = d => (d == null ? '' : Math.floor(d / 7) + 'w ' + (((d % 7) + 7) % 7) + 'd');
const obgHm = h => { if (h == null || !Number.isFinite(h)) return ''; const m = Math.max(0, Math.round(h * 60)); return (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + (m % 60) + ' min'; };

/* ---------- Pregnancy: dating ---------- */
/* EDD from the LMP by the pack's EDD calculator (calc = OBG_CALC). Returns {edd} or {err}. */
function obgEddFromLmp(calc, lmp, cycle, todayISO) {
  if (!calc || !calc.EDD || typeof calc.EDD.info !== 'function') return { err: 'EDD calculator missing from the pack' };
  const r = calc.EDD.info({ lmp, cycle: cycle == null ? '' : cycle, today: todayISO });
  return r.ok ? { edd: r.edd } : { err: r.err };
}
/* Gestational age in days on a date, from the stored EDD. */
/* Days from LMP to EDD, read from the pack's EDD calculator (LMP on day 0 → its daysToEdd), not typed here. */
const obgTermDays = calc => { const C = calc || (typeof OBG_CALC !== 'undefined' ? OBG_CALC : null); if (!C || !C.EDD) return null; const r = C.EDD.info({ lmp: '2026-01-01', today: '2026-01-01' }); return r && r.ok ? r.daysToEdd : null; };
const obgGaDays = (preg, onISO, calc) => { const T = obgTermDays(calc); return preg && T != null && medDateOk(preg.edd) && medDateOk(onISO) ? T - obgDays(onISO, preg.edd) : null; };
function obgPregClean(d) {
  const s = k => obgStr(d && d[k]).trim(), n = k => { const v = s(k); if (!v) return null; const x = Number(v); return Number.isFinite(x) ? x : NaN; };
  const o = { pid: s('pid'), dating: s('dating') === 'usg' ? 'usg' : 'lmp', lmp: s('lmp'), usgEdd: s('usgEdd'), schedule: s('schedule'), notes: s('notes') };
  for (const k of ['g', 'p', 'l', 'a', 'cycle']) o[k] = n(k);
  o.risks = Array.isArray(d && d.risks) ? [...new Set(d.risks.filter(x => typeof x === 'string' && x.trim()).map(x => x.trim()))] : [];
  return o;
}
/* Validates and fills o.edd. flow = OBG_FLOW.anc (for the schedule list). */
/* active === false (a closed pregnancy) skips the gestational-age limits. Sets o.edd and o.warn ('' or a post-term warning). */
function obgPregErr(o, todayISO, calc, ancFlow, active) {
  if (!o.pid) return 'Choose the patient';
  for (const [k, l] of [['g', 'Gravida'], ['p', 'Para'], ['l', 'Living'], ['a', 'Abortions']]) if (o[k] !== null && !(Number.isInteger(o[k]) && o[k] >= 0 && o[k] <= 30)) return l + ': enter a whole number from 0 to 30';
  if (o.g !== null && o.g < 1) return 'Gravida counts this pregnancy, so it is at least 1';
  if (o.g !== null && (o.p || 0) + (o.a || 0) > o.g - 1) return 'Para + abortions cannot be more than gravida − 1 (gravida counts this pregnancy)';
  if (o.dating === 'lmp') {
    if (!medDateOk(o.lmp)) return 'Enter the LMP date';
    if (o.lmp > todayISO) return 'The LMP cannot be in the future';
    const cy = (ancFlow && ancFlow.cycleDays) || {};
    if (o.cycle !== null && !Number.isInteger(o.cycle)) return 'Cycle length: enter whole days (e.g. 28), or leave blank';
    if (o.cycle !== null && ((cy.min != null && o.cycle < cy.min) || (cy.max != null && o.cycle > cy.max))) return 'Cycle length ' + o.cycle + ' days is outside ' + cy.min + '–' + cy.max + ' days: LMP dating is not reliable, date by the scan instead';
    const r = obgEddFromLmp(calc, o.lmp, o.cycle, todayISO); if (r.err) return r.err; o.edd = r.edd;
  } else {
    if (!medDateOk(o.usgEdd)) return 'Enter the EDD from the dating scan';
    o.edd = o.usgEdd;
  }
  o.warn = '';
  const lim = (ancFlow && ancFlow.gaLimitsWk) || {}, ga = active === false ? null : obgGaDays(o, todayISO, calc);
  if (ga != null && ga < 0) return 'These dates give a gestational age below 0 weeks today: check the ' + (o.dating === 'lmp' ? 'LMP' : 'EDD');
  if (ga != null && lim.max != null && ga > lim.max * 7) return 'These dates give ' + obgWd(ga) + ' today, more than ' + lim.max + ' weeks: check the ' + (o.dating === 'lmp' ? 'LMP' : 'EDD') + ', or close the pregnancy if she has delivered';
  if (ga != null && lim.postTerm != null && ga >= lim.postTerm * 7) o.warn = 'GA today ' + obgWd(ga) + ': ' + lim.postTerm + ' weeks or more (post-term)';
  const sch = ancFlow && obgPlain(ancFlow.schedules) ? ancFlow.schedules : {};
  if (!o.schedule || !Object.prototype.hasOwnProperty.call(sch, o.schedule)) o.schedule = ancFlow && ancFlow.defaultSchedule && sch[ancFlow.defaultSchedule] ? ancFlow.defaultSchedule : (Object.keys(sch)[0] || '');
  return '';
}
function obgSavePreg(db, id, data, ctx) {
  if (typeof id !== 'string' || !id) return { err: 'Could not save: reopen the form' };
  const m0 = obgData(db, false), ex = obgFind(m0, 'pregs', id), o = obgPregClean(data), err = obgPregErr(o, ctx.today, ctx.calc, ctx.anc, !ex || ex.status === 'active');
  if (err) return { err };
  const warn = o.warn; delete o.warn;
  if (ex && ex.pid !== o.pid && m0.dels.some(d => d.pregId === id && obgLocked(db, d.id))) return { err: 'A delivery of this pregnancy has a signed logbook entry, so the patient cannot be changed' };
  if (!(ex && ex.pid === o.pid) && !(Array.isArray(db.patients) && db.patients.some(p => p && p.id === o.pid))) return { err: 'This patient is no longer in the app' };
  const m = obgData(db, true); let r = obgFind(m, 'pregs', id);
  if (r) Object.assign(r, o, { updatedAt: ctx.now }); else { r = Object.assign({ id, status: 'active' }, o, { at: ctx.now, updatedAt: ctx.now }); m.pregs.push(r); }
  for (const k of ['ancs', 'lcg', 'pphs']) for (const x of m[k]) if (x.pregId === id) x.pid = o.pid;
  /* deliveries move with the pregnancy, and so does their (unsigned) logbook entry */
  for (const d of m.dels) if (d.pregId === id && d.pid !== o.pid) { d.pid = o.pid; d.updatedAt = ctx.now; obgChildPid(m, d); obgLinkLog(db, d, ctx); }
  return { preg: r, warn };
}

/* ---------- ANC schedule ---------- */
const obgSchedule = (ancFlow, key) => { const s = ancFlow && obgPlain(ancFlow.schedules) ? ancFlow.schedules : {}; return s[key] || s[ancFlow && ancFlow.defaultSchedule] || s[Object.keys(s)[0]] || { name: '', contacts: [] }; };
/* A contact window runs from the start of week fromWk to the end of week toWk (toWk + 6 days).
   Status: done (a visit was in the window or was recorded for this contact), due (today is in the window), overdue
   (the window has passed without a visit), upcoming. visits: [{id, ga (days at the visit), contactId}]. */
function obgContacts(schedule, gaDays, visits) {
  const V = (visits || []).filter(v => v && (typeof v.ga === 'number' || v.contactId));
  return ((schedule && schedule.contacts) || []).map(c => {
    const lo = c.fromWk * 7, hi = c.toWk * 7 + 6, hit = V.find(v => v.contactId === c.id) || V.find(v => !v.contactId && typeof v.ga === 'number' && v.ga >= lo && v.ga <= hi);
    const status = hit ? 'done' : gaDays == null ? 'upcoming' : gaDays > hi ? 'overdue' : gaDays >= lo ? 'due' : 'upcoming';
    return { id: c.id, label: c.label, fromWk: c.fromWk, toWk: c.toWk, status, visitId: hit ? hit.id : '' };
  });
}
/* The contact a new visit at this GA belongs to: the first not-done one whose window contains it. */
const obgContactFor = (list, gaDays) => (list || []).find(c => c.status !== 'done' && gaDays >= c.fromWk * 7 && gaDays <= c.toWk * 7 + 6) || null;
const obgInWk = (c, ga) => ga != null && (c.fromWk == null || ga >= c.fromWk * 7) && (c.toWk == null || ga <= c.toWk * 7 + 6);
/* Checks due at a visit at gaDays. prev = earlier visits of this pregnancy (their `checks` ticks).
   when: 'every' = each visit in the window; 'first' = the booking (first) visit only; 'once' = in the window until done once. */
function obgChecksDue(checks, gaDays, prev) {
  const P = prev || [], done = id => P.some(v => v && v.checks && v.checks[id] === true);
  return (checks || []).filter(c => {
    if (c.when === 'first') return !P.length;
    if (!obgInWk(c, gaDays)) return false;
    return c.when === 'once' ? !done(c.id) : true;
  });
}
/* Alert rule check shared by ANC (if the pack has rules) and the Labour Care Guide.
   rule: {lt?, lte?, gt?, gte?, in?:[...]} — true when the value meets ANY of the given conditions. Blank never alerts. */
function obgRuleHit(rule, raw) {
  if (!obgPlain(rule) || raw == null || String(raw).trim() === '') return false;
  if (Array.isArray(rule.in) && rule.in.map(String).includes(String(raw))) return true;
  const n = Number(raw); if (!Number.isFinite(n)) return false;
  return (rule.lt != null && n < rule.lt) || (rule.lte != null && n <= rule.lte) || (rule.gt != null && n > rule.gt) || (rule.gte != null && n >= rule.gte);
}
/* ANC alerts only from pack rules: ancFlow.alerts = [{field, alert, text}] (absent = record only, no flag). */
const obgAncAlerts = (ancFlow, visit) => ((ancFlow && Array.isArray(ancFlow.alerts)) ? ancFlow.alerts : []).filter(a => a && obgRuleHit(a.alert, visit && visit[a.field])).map(a => a.text || a.label || a.field);
function obgAncClean(d) {
  const s = k => obgStr(d && d[k]).trim(), n = k => { const v = s(k); if (!v) return null; const x = Number(v); return Number.isFinite(x) ? x : NaN; };
  const o = { date: s('date'), urine: s('urine'), contactId: s('contactId'), notes: s('notes'), checks: obgFlags(d && d.checks), danger: obgFlags(d && d.danger), dangerAsked: !!(d && d.dangerAsked === true) };
  for (const k of ['sbp', 'dbp', 'wt', 'hb', 'fh', 'fhr']) o[k] = n(k);
  return o;
}
/* Typo guards only (not clinical limits): values outside are refused as probably mistyped. */
const OBG_TYPO = { sbp: [40, 300, 'Systolic BP'], dbp: [20, 200, 'Diastolic BP'], wt: [20, 250, 'Weight (kg)'], hb: [1, 25, 'Hb (g/dL)'], fh: [5, 60, 'Fundal height (cm)'], fhr: [40, 250, 'FHR (/min)'], hr: [20, 250, 'Heart rate'] };
const obgTypoErr = (k, v) => { const L = OBG_TYPO[k]; if (v === null || v === undefined) return ''; if (!Number.isFinite(v)) return (L ? L[2] : k) + ': enter a number'; return L && (v < L[0] || v > L[1]) ? L[2] + ' ' + v + ' looks wrong (allowed ' + L[0] + '–' + L[1] + ')' : ''; };
function obgAncErr(o, preg, todayISO) {
  if (!preg) return 'Pregnancy not found';
  if (!medDateOk(o.date)) return 'Enter a valid visit date';
  if (o.date > todayISO) return 'The visit date cannot be in the future';
  if (preg.lmp && o.date < preg.lmp) return 'The visit date is before the LMP';
  for (const k of ['sbp', 'dbp', 'wt', 'hb', 'fh', 'fhr']) { const e = obgTypoErr(k, o[k]); if (e) return e; }
  if ((o.sbp === null) !== (o.dbp === null)) return 'Enter both systolic and diastolic BP';
  if (o.sbp !== null && o.dbp >= o.sbp) return 'Diastolic BP must be lower than systolic';
  if (o.hb !== null && o.hb > 25) return 'Hb looks like g/L: enter g/dL';
  return '';
}
function obgSaveAnc(db, id, pregId, data, ctx) {
  const m = obgData(db, true), preg = obgFind(m, 'pregs', pregId), o = obgAncClean(data), err = obgAncErr(o, preg, ctx.today);
  if (err) return { err };
  o.ga = obgGaDays(preg, o.date, ctx.calc);
  let r = obgFind(m, 'ancs', id);
  if (r) Object.assign(r, o, { updatedAt: ctx.now }); else { r = Object.assign({ id, pid: preg.pid, pregId }, o, { at: ctx.now, updatedAt: ctx.now }); m.ancs.push(r); }
  return { anc: r };
}

/* ---------- Labour Care Guide ---------- */
const obgField = (lcgFlow, id) => ((lcgFlow && lcgFlow.fields) || []).find(f => f.id === id) || null;
const obgFieldAlert = (f, raw) => !!f && obgRuleHit(f.alert, raw);
/* Field ids of one observation row that meet their alert rule. */
const obgRowAlerts = (lcgFlow, row) => ((lcgFlow && lcgFlow.fields) || []).filter(f => obgFieldAlert(f, row && row.vals ? row.vals[f.id] : undefined)).map(f => f.id);
/* The cervical dilatation field: the one the pack names cervix / dilatation (cm). */
const obgCervixId = lcgFlow => { const f = ((lcgFlow && lcgFlow.fields) || []).find(x => /cervi|dilat/i.test(x.id)); return f ? f.id : ''; };
const obgSortObs = obs => (obs || []).filter(o => obgDtOk(o.t)).slice().sort((a, b) => a.t.localeCompare(b.t));
/* Cervix alert (WHO LCG): the same dilatation for at least cervixAlertHours[cm] hours.
   Returns {rows: {rowId: text}, current: {cm, hours, limit, alert}|null}. `now` = 'YYYY-MM-DDTHH:MM' for the open labour. */
/* fullAt (optional): the second stage has started — rows from then on and the current first-stage alert are not shown. */
function obgCervixAlerts(lcgFlow, obs, now, fullAt) {
  const id = obgCervixId(lcgFlow), H = (lcgFlow && lcgFlow.cervixAlertHours) || {}, out = { rows: {}, current: null };
  if (!id) return out;
  const L = obgSortObs(obs).filter(o => !(fullAt && o.t >= fullAt)).filter(o => o.vals && o.vals[id] !== undefined && String(o.vals[id]).trim() !== '' && Number.isFinite(Number(o.vals[id])));
  let since = null, cm = null;
  for (const o of L) {
    const c = Number(o.vals[id]);
    if (c !== cm) { cm = c; since = o.t; }
    const lim = Number(H[String(c)]), h = obgHours(since, o.t);
    if (Number.isFinite(lim) && h != null && h >= lim) out.rows[o.id] = 'Cervix ' + c + ' cm for ' + obgHm(h) + ' (alert at ' + lim + ' h)';
  }
  if (cm !== null && !fullAt) { const lim = Number(H[String(cm)]), h = now ? obgHours(since, now) : null; out.current = { cm, since, hours: h, limit: Number.isFinite(lim) ? lim : null, alert: Number.isFinite(lim) && h != null && h >= lim }; }
  return out;
}
/* Second stage: from labour.fullAt (or the first row with the pack's fully dilated value) to `now` (or the last row).
   Alert when it reaches secondStageAlertHours[parity]. Returns null before the second stage. */
function obgSecondStage(lcgFlow, labour, obs, now) {
  const id = obgCervixId(lcgFlow), full = lcgFlow && lcgFlow.fullDilatationCm != null ? Number(lcgFlow.fullDilatationCm) : null;
  let start = labour && obgDtOk(labour.fullAt) ? labour.fullAt : '';
  if (!start && id && full != null) { const r = obgSortObs(obs).find(o => o.vals && Number(o.vals[id]) >= full); if (r) start = r.t; }
  if (!start) return null;
  const S = (lcgFlow && lcgFlow.secondStageAlertHours) || {}, lim = Number(S[labour && labour.parity]), last = obgSortObs(obs).pop();
  const end = now || (last && last.t) || start, h = obgHours(start, end);
  return { start, hours: h, limit: Number.isFinite(lim) ? lim : null, alert: Number.isFinite(lim) && h != null && h >= lim };
}
/* Points for the cervix-vs-time plot: [{x: hours since active phase start, y: cm, alert}] */
function obgPlotPoints(lcgFlow, labour, obs) {
  const id = obgCervixId(lcgFlow), al = obgCervixAlerts(lcgFlow, obs, '').rows, t0 = labour && labour.activeAt;
  if (!id) return [];
  return obgSortObs(obs).filter(o => o.vals && String(o.vals[id] ?? '').trim() !== '' && Number.isFinite(Number(o.vals[id]))).map(o => ({ x: t0 ? obgHours(t0, o.t) : 0, y: Number(o.vals[id]), alert: !!al[o.id], t: o.t }));
}
function obgLcgErr(o, todayISO, nowLocal) {
  if (!obgDtOk(o.activeAt)) return 'Enter the date and time the active phase started';
  if (o.activeAt.slice(0, 10) > todayISO || obgFuture(o.activeAt, nowLocal)) return 'The start cannot be in the future';
  if (o.fullAt && obgFuture(o.fullAt, nowLocal)) return 'Full dilatation cannot be in the future';
  if (!OBG_PARITY.includes(o.parity)) return 'Choose nulliparous or multiparous';
  if (o.fullAt && !obgDtOk(o.fullAt)) return 'Enter a valid time for full dilatation';
  if (o.fullAt && o.fullAt < o.activeAt) return 'Full dilatation cannot be before the active phase started';
  return '';
}
/* One observation row: values only for fields in the pack; numbers parsed, selects checked against their options. */
/* Typo guards for Labour Care Guide numbers (not clinical limits): a value outside is refused as probably mistyped. */
const OBG_LCG_TYPO = { fhr: [50, 240], pulse: [30, 220], sbp: [50, 260], dbp: [20, 160], temp: [30, 43], cervix: [0, 10], contractions: [0, 10], contractionSec: [0, 200] };
/* Allowed clock difference between phones / the bedside clock when refusing times in the future. */
const OBG_SKEW_MIN = 5;
const obgFuture = (t, nowLocal) => !!nowLocal && obgDtOk(t) && obgDtOk(nowLocal) && obgHours(nowLocal, t) * 60 > OBG_SKEW_MIN;
function obgObsClean(lcgFlow, raw) {
  const vals = {}, F = (lcgFlow && lcgFlow.fields) || [];
  for (const f of F) {
    const s = obgStr(raw && raw[f.id]).trim(); if (!s) continue;
    if (f.type === 'num') {
      const n = Number(s), L = OBG_LCG_TYPO[f.id]; if (!Number.isFinite(n)) return { err: f.label + ': enter a number' };
      if (L && (n < L[0] || n > L[1])) return { err: f.label + ' ' + n + (f.unit ? ' ' + f.unit : '') + ' looks wrong (allowed ' + L[0] + '–' + L[1] + ')' };
      vals[f.id] = n;
    }
    else if (f.type === 'select') { if (!(f.options || []).some(o => String(o[0]) === s)) return { err: f.label + ': choose from the list' }; vals[f.id] = s; }
    else vals[f.id] = s.slice(0, 500);
  }
  return { vals };
}
function obgObsErr(labour, t, vals, plan, todayISO, nowLocal) {
  if (!labour) return 'Labour not found';
  if (!obgDtOk(t)) return 'Enter the time of the observation';
  if (t.slice(0, 10) > todayISO || obgFuture(t, nowLocal)) return 'The time cannot be in the future';
  if (labour.activeAt && t < labour.activeAt) return 'The observation is before the active phase started';
  if (!Object.keys(vals).length && !obgStr(plan).trim()) return 'Enter at least one observation or the plan';
  return '';
}

/* Start or edit a labour. ctx: {now, today}. Returns {lcg} or {err}. */
function obgSaveLcg(db, id, data, ctx) {
  const m = obgData(db, true), preg = obgFind(m, 'pregs', obgStr(data && data.pregId)), ex = obgFind(m, 'lcg', id);
  if (!preg) return { err: 'Choose the pregnancy' };
  const o = { pregId: preg.id, activeAt: obgStr(data.activeAt).trim(), parity: obgStr(data.parity), fullAt: obgStr(data.fullAt).trim(), notes: obgStr(data.notes).trim() };
  const err = obgLcgErr(o, ctx.today, ctx.local); if (err) return { err };
  if (ex) { if (ex.obs.some(r => r.t && r.t < o.activeAt)) return { err: 'An observation is before this start time' }; Object.assign(ex, o, { pid: preg.pid, updatedAt: ctx.now }); return { lcg: ex }; }
  const r = Object.assign({ id, pid: preg.pid }, o, { obs: [], at: ctx.now, updatedAt: ctx.now }); m.lcg.push(r); return { lcg: r };
}
/* Add or replace one observation row of a labour. */
function obgSaveObs(db, lcgId, rowId, t, raw, plan, lcgFlow, ctx) {
  const m = obgData(db, true), L = obgFind(m, 'lcg', lcgId); if (!L) return { err: 'Labour not found' };
  const c = obgObsClean(lcgFlow, raw); if (c.err) return { err: c.err };
  const err = obgObsErr(L, t, c.vals, plan, ctx.today, ctx.local); if (err) return { err };
  let row = L.obs.find(r => r.id === rowId);
  if (row) Object.assign(row, { t, vals: c.vals, plan: obgStr(plan).trim(), updatedAt: ctx.now }); else { row = { id: rowId, t, vals: c.vals, plan: obgStr(plan).trim(), updatedAt: ctx.now }; L.obs.push(row); }
  L.updatedAt = ctx.now;
  return { row };
}
/* Deleting a pregnancy deletes its ANC visits and labours; deliveries and PPH records stay, without the pregnancy link. */
function obgDeletePreg(db, id) {
  const m = obgData(db, true); if (!obgFind(m, 'pregs', id)) return { err: 'Pregnancy not found' };
  m.pregs = m.pregs.filter(p => p.id !== id);
  for (const k of ['ancs', 'lcg']) m[k] = m[k].filter(r => r.pregId !== id);
  for (const r of m.dels.concat(m.pphs)) if (r.pregId === id) r.pregId = '';
  return { ok: true };
}

/* ---------- Delivery ---------- */
const obgClsItem = (cls, kind, id) => (((cls || {})[kind] || {}).items || []).find(i => i.id === id) || null;
const obgOpt = (list, v) => (Array.isArray(list) ? list : []).find(o => Array.isArray(o) ? String(o[0]) === String(v) : o === v);
const obgOptLabel = (list, v) => { const o = obgOpt(list, v); return o ? (Array.isArray(o) ? String(o[1]) : String(o)) : ''; };
/* Logbook procedure for a mode: the pack procedure whose name starts with the mapped text, or ''. */
const obgModeProc = (mode, procedures) => { const p = OBG_MODE_PROC[mode]; return p ? ((procedures || []).find(x => String(x[0]).startsWith(p)) || [''])[0] : ''; };
/* Procedures a delivery can be logged as: the pack's obstetric groups only (operations and family planning are logged
   elsewhere). A procedure already saved on the delivery stays allowed. */
const OBG_DEL_GROUPS = ['Obstetric', 'Operative obstetrics'];
const obgDelProcs = procedures => (procedures || []).filter(p => OBG_DEL_GROUPS.includes(p[1]));
/* Default role from the pack's expected role for the procedure (P/A/O), or ''. */
const obgRoleFor = (proc, meta) => { const r = meta && obgPlain(meta[proc]) ? meta[proc].role : ''; return OBG_ROLE_OF[r] || ''; };
/* Robson group text from the pack's calculator: '2a', '5', '' (incomplete). */
function obgRobson(calc, v) {
  const R = calc && calc.Robson; if (!R) return '';
  const g = typeof R.group === 'function' ? R.group(v || {}) : { g: R.calc(v || {}), sub: '' };
  return g && g.g >= 1 ? String(g.g) + (g.sub || '') : '';
}
/* Birth-weight flags from the pack: delivery.lowBirthWeightG and delivery.birthWeightBands [{label, minG?, maxG?}]
   (whole grams; maxG is the last gram inside the band). */
function obgBwInfo(delFlow, bw) {
  if (bw == null || !Number.isFinite(bw)) return { lbw: false, band: '' };
  const lim = delFlow && Number(delFlow.lowBirthWeightG), bands = (delFlow && Array.isArray(delFlow.birthWeightBands)) ? delFlow.birthWeightBands : [];
  const b = bands.find(x => x && (x.minG != null || x.maxG != null) && (x.minG == null || bw >= x.minG) && (x.maxG == null || bw < x.maxG + 1));
  return { lbw: Number.isFinite(lim) && bw < lim, band: b ? String(b.label || '') : '' };
}
function obgDelClean(d) {
  const s = k => obgStr(d && d[k]).trim(), n = k => { const v = s(k); if (!v) return null; const x = Number(v); return Number.isFinite(x) ? x : NaN; };
  const o = {};
  for (const k of ['pid', 'pregId', 'date', 'time', 'mode', 'outcome', 'sex', 'placenta', 'episiotomy', 'tear', 'proc', 'role', 'supervisor', 'notes']) o[k] = s(k);
  for (const k of ['bw', 'apgar1', 'apgar5', 'bloodMl']) o[k] = n(k);
  o.tearBH = !!(d && d.tearBH === true); o.amtsl = obgFlags(d && d.amtsl); o.rob = obgVals(d && d.rob);
  return o;
}
/* ctx: {today, cls, calc, flow (OBG_FLOW.delivery)} */
function obgDelErr(o, ctx) {
  const F = ctx.flow || {}, cls = ctx.cls;
  if (!medDateOk(o.date)) return 'Enter a valid date of birth';
  if (ctx.today && o.date > ctx.today) return 'The date cannot be in the future';
  if (o.time && !medTimeOk(o.time)) return 'Enter a valid time of birth';
  if (!obgClsItem(cls, 'mode', o.mode)) return 'Choose the mode of delivery';
  if (!o.proc) return 'Choose the logbook procedure';
  if (!OBG_ROLES.includes(o.role)) return 'Choose your role';
  for (const [k, l] of [['outcome', 'outcome'], ['sex', 'sex'], ['placenta', 'placenta'], ['episiotomy', 'episiotomy']]) if (o[k] && !obgOpt(F[k], o[k])) return 'Choose the ' + l + ' from the list';
  if (o.tear && !obgClsItem(cls, 'tear', o.tear)) return 'Choose the perineal tear from the list';
  if (o.bw !== null && !(Number.isFinite(o.bw) && o.bw >= 100 && o.bw <= 8000)) return 'Birth weight looks wrong: enter grams (e.g. 2850)';
  const amax = ctx.calc && ctx.calc.APGAR && ctx.calc.APGAR.max != null ? ctx.calc.APGAR.max : 10;
  for (const k of ['apgar1', 'apgar5']) if (o[k] !== null && !(Number.isInteger(o[k]) && o[k] >= 0 && o[k] <= amax)) return 'APGAR: a whole number from 0 to ' + amax;
  if (o.bloodMl !== null && !(Number.isFinite(o.bloodMl) && o.bloodMl >= 0 && o.bloodMl <= 30000)) return 'Blood loss looks wrong: enter mL between 0 and 30000';
  for (const k of Object.keys(o.amtsl)) if (!(F.amtsl || []).some(a => a.id === k)) delete o.amtsl[k];
  o.robson = obgRobson(ctx.calc, o.rob);
  return '';
}
const obgLogId = delId => 'del-' + delId;
const obgLogOf = (db, delId) => { const L = db && Array.isArray(db.logbook) ? db.logbook : []; return L.find(l => l && l.id === obgLogId(delId)) || L.find(l => l && l.delId === delId) || null; };
const obgDelOfLog = (db, e, m) => (e && typeof e.delId === 'string' && db && obgPlain(db.obg) ? obgFind(m || obgData(db, false), 'dels', e.delId) : null);
const obgLocked = (db, delId) => isLocked(obgLogOf(db, delId));
const OBG_LOG_TAG = /\[Labour room: [^\]]*\]/g;
function obgLogNotes(prev, summary) { const own = obgStr(prev).replace(OBG_LOG_TAG, ' ').replace(/\s+/g, ' ').trim(); return [own, summary ? '[Labour room: ' + summary.replace(/[[\]]/g, '') + ']' : ''].filter(Boolean).join(' '); }
const obgModeLabel = (cls, id) => (obgClsItem(cls, 'mode', id) || {}).label || '';
const obgDelSummaryLine = (d, cls) => [obgModeLabel(cls, d.mode), d.robson ? 'Robson ' + d.robson : ''].filter(Boolean).join(', ');
/* Write the delivery's shared fields to its logbook entry. Signed: returned untouched. Missing: created only with ctx.create.
   ctx: {cls, cat(proc), year(date), create}. */
function obgLinkLog(db, d, ctx) {
  let e = obgLogOf(db, d.id); const c = ctx || {};
  if (e && isLocked(e)) return e;
  if (!e) { if (!c.create) return null; if (!Array.isArray(db.logbook)) db.logbook = []; e = { id: obgLogId(d.id), vid: null }; db.logbook.push(e); }
  const cat = (e.proc !== d.proc || !e.cat) && c.cat ? c.cat(d.proc) : '', year = (e.date !== d.date || !e.year) && c.year ? c.year(d.date) : '';
  Object.assign(e, { proc: d.proc, cat: cat || e.cat || 'Other', role: d.role, date: d.date, year: year || e.year || '', indication: obgModeLabel(c.cls, d.mode), site: obgStr(e.site), supervisor: d.supervisor,
    notes: c.cls ? obgLogNotes(e.notes, obgDelSummaryLine(d, c.cls)) : obgStr(e.notes), pid: d.pid || null, delId: d.id });
  d.logId = e.id;
  return e;
}
/* Logbook → delivery (after an edit in the logbook, or a signed entry from sync). */
function obgPullLog(db, e, livePids, m0) {
  const m = m0 || obgData(db, false), d = obgDelOfLog(db, e, m); if (!d) return null;
  if (obgStr(e.proc).trim()) d.proc = e.proc;
  if (OBG_ROLES.includes(e.role)) d.role = e.role;
  if (medDateOk(e.date)) d.date = e.date;
  d.supervisor = obgStr(e.supervisor);
  const pid = obgStr(e.pid); d.pid = !livePids || livePids.has(pid) ? pid : '';
  if (d.pid === '') d.pregId = '';
  obgChildPid(m, d);
  return d;
}
const obgChildPid = (m, d) => { for (const r of m.pphs) if (r.delId === d.id) r.pid = d.pid; };
/* Checks before a linked entry is edited in the logbook, so the delivery never gets a value its own form would refuse. */
function obgLogEditErr(db, e, data, todayISO) {
  if (!obgDelOfLog(db, e)) return '';
  if (!OBG_ROLES.includes(data.role)) return 'Choose your role';
  if (!medDateOk(data.date)) return 'Enter a valid date';
  if (data.date > todayISO) return 'The delivery date cannot be in the future';
  return '';
}
/* Create or update a delivery and its logbook entry. ctx: {now, today, cls, calc, flow, cat, year}. Returns {del} or {err}. */
function obgSaveDel(db, id, data, ctx) {
  if (typeof id !== 'string' || !id) return { err: 'Could not save: reopen the form' };
  const m0 = obgData(db, false), ex = obgFind(m0, 'dels', id), o = obgDelClean(data), err = obgDelErr(o, ctx);
  if (err) return { err };
  if (ctx.procedures && o.proc !== (ex && ex.proc) && !obgDelProcs(ctx.procedures).some(p => p[0] === o.proc)) return { err: 'Choose an obstetric procedure for the logbook entry' };
  if (ex && obgLocked(db, id) && OBG_FROZEN.some(k => ex[k] !== o[k])) return { err: 'The logbook entry is signed: patient, procedure, role, date, supervisor and mode are locked' };
  if (o.pid && !(ex && ex.pid === o.pid) && !(Array.isArray(db.patients) && db.patients.some(p => p && p.id === o.pid))) return { err: 'This patient is no longer in the app' };
  if (o.pregId) { const pr = obgFind(m0, 'pregs', o.pregId); if (!pr || pr.pid !== o.pid) o.pregId = ''; }
  const m = obgData(db, true); let d = obgFind(m, 'dels', id);
  if (d) Object.assign(d, o, { updatedAt: ctx.now }); else { d = Object.assign({ id }, o, { at: ctx.now, updatedAt: ctx.now, logId: '' }); m.dels.push(d); }
  obgChildPid(m, d);
  if (d.pregId) { const pr = obgFind(m, 'pregs', d.pregId); if (pr && pr.status !== 'closed') { pr.status = 'closed'; pr.updatedAt = ctx.now; } }
  obgLinkLog(db, d, Object.assign({}, ctx, { create: true }));
  return { del: d };
}
function obgDeleteDel(db, id) {
  const m = obgData(db, true); if (!obgFind(m, 'dels', id)) return { err: 'Delivery not found' };
  if (obgLocked(db, id)) return { err: 'The logbook entry is signed, so this delivery cannot be deleted' };
  const e = obgLogOf(db, id); if (e) db.logbook = db.logbook.filter(l => l !== e);
  m.dels = m.dels.filter(d => d.id !== id);
  for (const p of m.pphs) if (p.delId === id) p.delId = '';
  return { ok: true };
}
/* Deleting a patient (ACT.delpt): pregnancies, visits, labours and PPH records go; deliveries stay as a training record,
   unlinked and without their free-text notes (like surgery's operations). Returns the number of records removed. */
/* Unlinked training record: no patient, pregnancy, notes, time of birth or birth weight (date, mode, procedure, role stay). */
const obgUnlinkDel = d => { d.pid = ''; d.pregId = ''; d.notes = ''; d.time = ''; d.bw = null; return d; };
function obgDropPatient(db, pid) {
  if (!db || !obgPlain(db.obg) || !pid) return 0;
  const m = obgData(db, true); let n = 0;
  for (const k of ['pregs', 'ancs', 'lcg', 'pphs']) { const was = m[k].length; m[k] = m[k].filter(r => r.pid !== pid); n += was - m[k].length; }
  for (const d of m.dels) if (d.pid === pid) obgUnlinkDel(d);
  return n;
}

/* ---------- PPH tracker ---------- */
const obgPphLoss = p => ((p && p.losses) || []).reduce((t, x) => t + (typeof x.ml === 'number' && Number.isFinite(x.ml) ? x.ml : 0), 0);
/* One blood-loss entry: a positive number of mL (30,000 is a typo guard), a valid time, not in the future. */
function obgLossErr(raw, t, nowLocal) {
  const s = String(raw == null ? '' : raw).trim(), n = Number(s);
  if (!s || !Number.isFinite(n)) return 'Enter the blood loss in mL';
  if (n <= 0) return 'Blood loss must be more than 0 mL';
  if (n > 30000) return 'Blood loss looks wrong: enter mL up to 30000';
  if (!obgDtOk(t)) return 'Enter the time';
  if (obgFuture(t, nowLocal)) return 'The time cannot be in the future';
  return '';
}
/* Minutes since birth, or null. */
const obgPphMinutes = (p, now) => { const h = p ? obgHours(p.birthAt, now) : null; return h == null ? null : Math.round(h * 60); };
/* Severity by blood loss, from the pack: the PPH calculator's band (OBG_CALC.PPH) and the matching PPH-severity
   classification item (OBG_DATA classifications.pphStage) when its label starts the band text. */
function obgPphSeverity(ml, cls, calc) {
  const C = calc && calc.PPH; if (!C || !(ml > 0)) return { band: '', item: null };
  const band = C.band(C.calc({ ebl: ml }));
  return { band, item: (((cls || {}).pphStage || {}).items || []).find(i => band.startsWith(i.label)) || null };
}
const obgShock = (calc, hr, sbp) => { const C = calc && calc.ShockIndex; if (!C || !(hr > 0) || !(sbp > 0)) return null; const t = C.calc({ hr, sbp }); return { si: t, text: C.band(t, { hr, sbp }) }; };
/* Abnormal vital signs by the pack's rules (pph.vitalsAlert keys '<sign>_<lt|lte|gt|gte>': pulse, sbp, dbp, shockIndex).
   v: {hr, sbp, dbp}. Returns the list of signs out of range (texts). */
function obgVitalsAbn(pphFlow, v, calc) {
  const A = pphFlow && obgPlain(pphFlow.vitalsAlert) ? pphFlow.vitalsAlert : {}, out = [], s = obgShock(calc, v && v.hr, v && v.sbp);
  const val = { pulse: v && v.hr, sbp: v && v.sbp, dbp: v && v.dbp, shockIndex: s ? s.si : null }, name = { pulse: 'Pulse', sbp: 'Systolic BP', dbp: 'Diastolic BP', shockIndex: 'Shock index' };
  const sym = { lt: '<', lte: '≤', gt: '>', gte: '≥' };
  for (const k of Object.keys(A)) {
    const m = /^(\w+)_(lt|lte|gt|gte)$/.exec(k), lim = Number(A[k]); if (!m || !Number.isFinite(lim)) continue;
    const x = val[m[1]]; if (x == null || !Number.isFinite(x) || !(x > 0)) continue;
    if (obgRuleHit({ [m[2]]: lim }, x)) out.push((name[m[1]] || m[1]) + ' ' + (m[1] === 'shockIndex' ? obgSi2(x) : x) + ' (' + sym[m[2]] + ' ' + lim + ')');
  }
  return out;
}
/* Has the pack's PPH trigger been reached? triggerMl alone, or earlyTriggerMl with any abnormal vital sign. */
function obgPphTrigger(pphFlow, ml, abnormal) {
  const T = pphFlow && Number(pphFlow.triggerMl), E = pphFlow && Number(pphFlow.earlyTriggerMl);
  if (Number.isFinite(T) && ml >= T) return 'Blood loss ' + ml + ' mL (≥ ' + T + ' mL)';
  if (Number.isFinite(E) && ml >= E && abnormal) return 'Blood loss ' + ml + ' mL (≥ ' + E + ' mL) with an abnormal vital sign';
  return '';
}
const obgSi2 = x => (x == null ? '' : Number(x).toFixed(2));
/* Tap a step: ticks it with the time, or clears it. Unknown steps are ignored. */
function obgPphTick(pphFlow, p, stepId, now) {
  if (!p || !((pphFlow && pphFlow.steps) || []).some(s => s.id === stepId)) return null;
  if (obgOwn(p.steps, stepId)) delete p.steps[stepId]; else p.steps[stepId] = now;
  return p;
}
/* Minutes from birth to a ticked step, or null. */
const obgStepAfter = (p, stepId) => { const t = p && obgOwn(p.steps, stepId); return t && p.birthAt ? Math.round(obgHours(p.birthAt, t.slice(0, 16)) * 60) : null; };
/* Hint for a timed step whose window is in the pack (step.withinMin / withinH); '' when the pack has no window. */
function obgStepHint(step, p, now) {
  const lim = step && (step.withinMin != null ? Number(step.withinMin) : step.withinH != null ? Number(step.withinH) * 60 : null);
  if (!Number.isFinite(lim) || !p || !p.birthAt) return '';
  const done = obgStepAfter(p, step.id), m = obgPphMinutes(p, now);
  if (done != null) return 'Given ' + done + ' min after birth' + (done > lim ? ' (after the ' + lim + ' min window)' : '');
  if (m == null) return '';
  return m <= lim ? (lim - m) + ' min left of the ' + lim + ' min window after birth' : 'The ' + lim + ' min window after birth has passed (' + m + ' min)';
}

/* ---------- Prints ---------- */
const obgRef = (pre, o) => { const k = String((o && o.id) || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase(); return k ? pre + '-' + k : ''; };
const obgHeadPt = (p, ident, ref) => { const h = []; p = p || {}; if (ident) { if (p.name) h.push(['Name', String(p.name)]); if (p.uhid) h.push(['UHID', String(p.uhid)]); } else h.push(['Reference', ref]); h.push(['Age', p.age ? p.age + ' y' : 'not recorded']); return h; };
/* Delivery summary. De-identified unless opts.ident. opts: {ident, cls, flow (OBG_FLOW.delivery), preg}. Recorded values only. */
function obgDelDoc(d, p, opts) {
  const o = opts || {}, F = o.flow || {}, cls = o.cls, nr = x => (x === null || x === undefined || x === '' ? 'not recorded' : String(x)), bw = obgBwInfo(F, d.bw);
  const head = obgHeadPt(p, o.ident, obgRef('DEL', d)).concat([o.ident ? ['Date and time of birth', [d.date, d.time].filter(Boolean).join(' ') || 'not recorded'] : ['Month of birth', d.date ? d.date.slice(0, 7) : 'not recorded'],
    ['Mode', obgModeLabel(cls, d.mode) || 'not recorded'], ['Robson group', d.robson || 'not recorded']]);
  if (o.preg) head.push(['Gravida / para', ['G' + nr(o.preg.g), 'P' + nr(o.preg.p), 'L' + nr(o.preg.l), 'A' + nr(o.preg.a)].join(' ')]);
  const tear = obgClsItem(cls, 'tear', d.tear);
  const secs = [['Outcome', obgOptLabel(F.outcome, d.outcome) || 'not recorded'], ['Sex', obgOptLabel(F.sex, d.sex) || 'not recorded'],
    ['Birth weight', d.bw == null ? 'not recorded' : d.bw + ' g' + (bw.lbw ? ' (low birth weight)' : '') + (bw.band ? ' · ' + bw.band : '')],
    ['APGAR', 'at 1 min: ' + nr(d.apgar1) + ', at 5 min: ' + nr(d.apgar5)],
    ['Active management of the third stage', (F.amtsl || []).map(a => (d.amtsl[a.id] ? 'Done: ' : 'Not recorded: ') + a.label)],
    ['Placenta', obgOptLabel(F.placenta, d.placenta) || 'not recorded'], ['Episiotomy', obgOptLabel(F.episiotomy, d.episiotomy) || 'not recorded'],
    ['Perineal tear', tear ? tear.label + (d.tearBH ? '; ' + ((cls.tear.suffix || {}).label || '') : '') : (d.tearBH ? (cls.tear.suffix || {}).label || '' : 'not recorded')],
    ['Blood loss', d.bloodMl == null ? 'not recorded' : d.bloodMl + ' mL'], ['Resident role', d.role || 'not recorded'], ['Supervisor', d.supervisor || 'not recorded']];
  return { title: 'Delivery summary', ident: !!o.ident, head, secs };
}
/* PPH summary. opts: {ident, cls, calc, flow (OBG_FLOW.pph), now}. */
function obgPphDoc(x, p, opts) {
  const o = opts || {}, F = o.flow || {}, sev = obgPphSeverity(obgPphLoss(x), o.cls, o.calc);
  const head = obgHeadPt(p, o.ident, obgRef('PPH', x)).concat([['Time of birth', x.birthAt ? x.birthAt.replace('T', ' ') : 'not recorded'], ['Cumulative blood loss', obgPphLoss(x) + ' mL'], ['Severity', sev.item ? sev.item.label : sev.band || 'not recorded']]);
  const L = obgSortObs(x.losses).map(l => l.t.replace('T', ' ') + ': ' + (l.ml == null ? '?' : l.ml) + ' mL' + (l.how ? ' (' + l.how + ')' : ''));
  const V = obgSortObs(x.vitals).map(v => { const s = obgShock(o.calc, v.hr, v.sbp); return v.t.replace('T', ' ') + ': HR ' + (v.hr ?? '–') + ', BP ' + (v.sbp ?? '–') + '/' + (v.dbp ?? '–') + (s ? ', shock index ' + obgSi2(s.si) : ''); });
  const S = (F.steps || []).filter(s => obgOwn(x.steps, s.id)).map(s => { const t = x.steps[s.id], a = obgStepAfter(x, s.id); return s.label + ' — ' + String(t).slice(0, 16).replace('T', ' ') + (a != null ? ' (' + a + ' min after birth)' : ''); });
  return { title: 'PPH summary', ident: !!o.ident, head, secs: [['Blood loss entries', L.length ? L : 'none recorded'], ['Vitals', V.length ? V : 'none recorded'], ['Steps done', S.length ? S : 'none recorded'], ['Notes', obgStr(x.notes).trim() || 'none']] };
}

/* ---------- Calculators (OBG screen; fixes #44: EDD by date, own result lines, 2-decimal shock index, Robson subgroup) ---------- */
/* Calculators kept off the screen until a review question is answered (Q15: modified Bishop). */
const OBG_CALC_HIDDEN = ['ModBishop'];
/* Returns {main, band} or {incomplete} or {err}. v = raw form values; v.lmp = 'YYYY-MM-DD' from the date input. */
function obgCalcRun(id, c, v, todayISO) {
  const blank = k => String(v[k] == null ? '' : v[k]).trim() === '', num = k => Number(v[k]);
  for (const i of c.inputs.filter(x => x.type === 'num')) if (!blank(i.key) && (!Number.isFinite(num(i.key)) || num(i.key) < 0)) return { err: 'Enter a number of 0 or more: ' + i.label };
  if (id === 'EDD') {
    if (blank('lmp')) return { incomplete: 'Enter the LMP date' };
    const r = c.info({ lmp: v.lmp, cycle: v.cycle, today: todayISO });
    if (!r.ok) return { err: r.err };
    return { main: 'EDD ' + r.eddText, sub: 'GA today ' + (r.ga || '0w0d') + ' (' + Math.max(0, r.gaDays) + ' days)', band: c.band(0, { lmp: v.lmp, cycle: v.cycle, today: todayISO }) };
  }
  const miss = c.inputs.filter(i => i.type === 'select' && blank(i.key));
  if (id === 'Robson') {
    const g = c.group(v); if (!(g.g >= 1)) return { incomplete: c.band(0, v) };
    return { main: 'Group ' + g.g + (g.sub || ''), band: c.band(g.g, v) };
  }
  if (miss.length) return { incomplete: 'Still needed: ' + miss.map(i => i.label.split(':')[0]).join(', ') };
  const t = c.calc(v), band = typeof c.band === 'function' ? c.band(t, v) : '';
  if (/^(Incomplete|Enter )/.test(band)) return { incomplete: band };
  if (id === 'ShockIndex') return { main: 'Shock index ' + obgSi2(t), band };
  if (id === 'CRL') { const d = Math.round(c.days(v)); return { main: 'GA ' + obgWd(d).replace(' ', '') + ' (' + d + ' days)', band }; }
  if (id === 'Ganzoni') return { main: 'Iron deficit ' + t + ' mg', band };
  if (id === 'MTXdose') return { main: 'Methotrexate ' + t + ' mg', band };
  if (id === 'PPH') return { main: t + ' mL', band };
  if (id === 'BMI') return { main: 'BMI ' + t + ' kg/m²', band };
  if (id === 'MAP') return { main: 'MAP ' + t + ' mmHg', band };
  if (id === 'MEOWS') return { main: band.split(':')[0].split('.')[0], band };
  return { main: c.max != null ? t + ' / ' + c.max : String(t), band };
}

/* ---------- After a 3-way sync merge (called by mergeDB) ---------- */
/* sides = [local, remote, base]; livePids = Set of patient ids (null = unknown, skip); ctx as for obgLinkLog.
   - deliveries deleted on one phone take their unsigned logbook entry with them;
   - records of a patient deleted on the other phone are dropped, deliveries unlinked;
   - children whose pregnancy is gone lose the link; the signed entry wins over the delivery, the delivery over an unsigned entry. */
function obgAfterMerge(out, sides, livePids, ctx) {
  const m = obgData(out, true), was = new Map();
  sides.forEach((db, i) => { if (db && obgPlain(db.obg) && Array.isArray(db.obg.dels)) for (const d of db.obg.dels) if (obgRecOk(d, 'dels')) { if (!was.has(d.id)) was.set(d.id, []); was.get(d.id).push(Object.assign({}, d, { _side: i })); } });
  const alive = new Set(m.dels.map(d => d.id));
  if (!Array.isArray(out.logbook)) out.logbook = [];
  out.logbook = out.logbook.filter(e => !(e && typeof e.delId === 'string' && was.has(e.delId) && !alive.has(e.delId) && !isLocked(e))).map(e => (e && typeof e.delId === 'string' ? Object.assign({}, e) : e));
  if (livePids) {
    for (const k of ['pregs', 'ancs', 'lcg', 'pphs']) m[k] = m[k].filter(r => !r.pid || livePids.has(r.pid));
    for (const d of m.dels) if (d.pid && !livePids.has(d.pid)) obgUnlinkDel(d);
  }
  const pregs = new Set(m.pregs.map(p => p.id));
  for (const k of ['ancs', 'lcg']) m[k] = m[k].filter(r => pregs.has(r.pregId));
  for (const r of m.dels.concat(m.pphs)) if (r.pregId && !pregs.has(r.pregId)) r.pregId = '';
  for (const p of m.pphs) if (p.delId && !alive.has(p.delId)) p.delId = '';
  for (const d of m.dels) {
    const e = obgLogOf(out, d.id), v = was.get(d.id) || [];
    if (e && isLocked(e)) obgPullLog(out, e, livePids, m);
    else if (e || v.some(x => x._side === 0) !== v.some(x => x._side === 1)) obgLinkLog(out, d, Object.assign({}, ctx, { create: !e && v.some(x => x._side === 2) }));
    obgChildPid(m, d);
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = { OBG_LISTS, OBG_EMPTY, OBG_ROLES, OBG_FROZEN, OBG_MODE_PROC, OBG_CALC_HIDDEN, obgData, obgFind, obgOfPreg, obgDtOk, obgHours, obgWd, obgHm, obgDays, obgAddDays, obgEddFromLmp, obgTermDays, obgGaDays, obgPregClean, obgPregErr, obgSavePreg, obgSchedule, obgContacts, obgContactFor, obgChecksDue, obgRuleHit, obgAncAlerts, obgAncClean, obgAncErr, obgSaveAnc, obgField, obgFieldAlert, obgRowAlerts, obgCervixId, obgSortObs, obgCervixAlerts, obgSecondStage, obgPlotPoints, obgLcgErr, obgObsClean, obgObsErr, obgSaveLcg, obgSaveObs, obgDeletePreg, obgClsItem, obgOptLabel, obgModeProc, obgDelProcs, OBG_DEL_GROUPS, OBG_LCG_TYPO, obgRoleFor, obgRobson, obgBwInfo, obgDelClean, obgDelErr, obgLogId, obgLogOf, obgDelOfLog, obgLocked, obgLogNotes, obgLinkLog, obgPullLog, obgLogEditErr, obgSaveDel, obgDeleteDel, obgDropPatient, obgPphLoss, obgLossErr, obgPphMinutes, obgPphSeverity, obgShock, obgVitalsAbn, obgPphTrigger, obgSi2, obgPphTick, obgStepAfter, obgStepHint, obgRef, obgDelDoc, obgPphDoc, obgCalcRun, obgAfterMerge, obgRecOk, obgStamp };
