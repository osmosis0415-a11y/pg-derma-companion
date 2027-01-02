/* ===== General Surgery workflows (W3 Session B): pure helpers — no DOM, no network =====
   Data lives in D.surg (created lazily, see surgData): operations (ots), complications (comps, one record each so
   additions on two phones merge), WHO checklists (checks, one per operation with id 'chk-' + operation id) and
   operation notes (notes). Every record has an id and a pid ('' = no linked patient); comps/checks/notes also an otId.
   Uses isLocked (depts/compliance.js) and medDateOk / medTimeOk / medDxList (med-core.js) from the bundle scope.

   Linked logbook (NMC: every operation is logged with the resident's role)
   - Saving an operation writes exactly one D.logbook entry with id 'ot-' + operation id (so two phones never duplicate it)
     and otId. Shared fields: procedure, role, date, supervisor, patient, diagnosis (indication), side (site).
   - The app's own words in the entry's notes sit in one "[OT log: …]" block, which is rewritten on each save.
     Anything outside that block was typed by the user and is never changed.
   - A site typed in the logbook ("Right groin") is kept as long as it names the same side as the operation.
   - Editing a linked entry from the logbook (also with Beta off) writes the shared fields back: surgPullLog.
   - A supervisor-signed entry is never modified; it freezes the shared fields of the operation (surgSaveOt refuses). */

const SURG_LISTS = ['ots', 'comps', 'checks', 'notes'];
const SURG_EMPTY = () => ({ v: 1, ots: [], comps: [], checks: [], notes: [] });
const SURG_BAD = ['__proto__', 'constructor', 'prototype'];
const SURG_ROLES = ['Performed', 'Assisted', 'Observed'];
const SURG_SIDES = ['Right', 'Left', 'Bilateral', 'Midline', 'Not applicable'];
const SURG_ANAES = ['General', 'Spinal', 'Epidural', 'Combined spinal-epidural', 'Regional block', 'Local', 'Sedation'];
const SURG_FROZEN = ['proc', 'role', 'date', 'supervisor', 'pid', 'side']; /* plus dx */
const SURG_PHASES = ['signin', 'timeout', 'signout'];
const SURG_K_ALLERGY = 'si_allergy', SURG_K_COUNTS = 'so_counts';
/* Operation-note fields written by the resident: [key, label, textarea rows (0 = one line)] */
const SURG_NOTE_FIELDS = [['preop', 'Preoperative diagnosis', 0], ['postop', 'Postoperative diagnosis', 0], ['surgeon', 'Surgeon', 0], ['assistants', 'Assistants', 0],
  ['anaesthetist', 'Anaesthetist', 0], ['position', 'Position', 0], ['incision', 'Incision / approach', 0], ['findings', 'Findings', 3], ['steps', 'Procedure (steps)', 6],
  ['specimens', 'Specimens', 0], ['drains', 'Drains', 0], ['closure', 'Closure', 2], ['instr', 'Postoperative instructions', 4]];

const surgPlain = x => !!x && typeof x === 'object' && !Array.isArray(x);
const surgStr = x => typeof x === 'string' ? x : '';
const surgOwn = (o, k) => surgPlain(o) && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
const surgDropBad = r => { for (const k of SURG_BAD) if (Object.prototype.hasOwnProperty.call(r, k)) delete r[k]; return r; };
const surgStamp = t => typeof t === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(t) && Number.isFinite(Date.parse(t));
const surgRecOk = (r, child) => surgPlain(r) && typeof r.id === 'string' && !!r.id && typeof r.pid === 'string' && (!child || (typeof r.otId === 'string' && !!r.otId));

/* ---------- Normaliser (records synced or restored from a backup may be partial or malformed) ---------- */
const SURG_FIX = {
  ots(r) {
    for (const k of ['proc', 'supervisor', 'asa', 'wound', 'ncepod', 'notes', 'at', 'edited', 'logId']) r[k] = surgStr(r[k]);
    if (!medDateOk(r.date)) r.date = '';
    for (const k of ['start', 'end']) if (!medTimeOk(r[k])) r[k] = '';
    if (!SURG_ROLES.includes(r.role)) r.role = '';
    if (!SURG_SIDES.includes(r.side)) r.side = '';
    if (!SURG_ANAES.includes(r.anaes)) r.anaes = '';
    r.asaE = r.asaE === true; r.dx = medDxList(r.dx);
    r.bloodMl = typeof r.bloodMl === 'number' && Number.isFinite(r.bloodMl) && r.bloodMl >= 0 ? r.bloodMl : null;
  },
  comps(r) { if (!medDateOk(r.date)) r.date = ''; r.grade = surgStr(r.grade); r.d = r.d === true; r.text = surgStr(r.text); },
  checks(r) {
    r.items = surgItems(r.items); r.note = surgStr(r.note);
    const t = surgPlain(r.times) ? r.times : {}; r.times = {};
    for (const k of SURG_PHASES) if (surgStamp(surgOwn(t, k))) r.times[k] = t[k];
  },
  notes(r) { for (const [k] of SURG_NOTE_FIELDS) r[k] = surgStr(r[k]); }
};
function surgItems(x) { const o = {}; if (surgPlain(x)) for (const k of Object.keys(x)) if (!SURG_BAD.includes(k) && typeof x[k] === 'string' && x[k]) o[k] = x[k]; return o; }
/* Read with safe defaults; attach to the db object only when `create` is true (first write). Repairs in place. */
function surgData(db, create) {
  let m = db && surgPlain(db.surg) ? db.surg : null;
  if (!m) { const e = SURG_EMPTY(); if (!create || !db) return e; m = db.surg = e; }
  surgDropBad(m); if (m.v === undefined) m.v = 1;
  for (const k of SURG_LISTS) {
    const seen = new Set();
    m[k] = Array.isArray(m[k]) ? m[k].filter(r => surgRecOk(r, k !== 'ots') && !seen.has(r.id) && seen.add(r.id)) : [];
    for (const r of m[k]) SURG_FIX[k](surgDropBad(r));
  }
  return m;
}
const surgOt = (m, id) => m.ots.find(o => o.id === id) || null;
const surgOf = (m, k, otId) => m[k].filter(r => r.otId === otId);

/* ---------- Classifications ---------- */
const surgClsItem = (cls, kind, id) => (((cls || {})[kind] || {}).items || []).find(i => i.id === id) || null;
const surgGrade = c => (c && c.grade ? c.grade + (c.d ? '-d' : '') : '');
const surgAsa = o => (o && o.asa ? 'ASA ' + o.asa + (o.asaE ? '-E' : '') : '');
/* "Class II – Clean-contaminated" → "clean-contaminated" */
const surgWoundShort = (cls, id) => { const i = surgClsItem(cls, 'wound', id); return i ? String(i.label).split(/\s[–-]\s/).pop().trim().toLowerCase() : ''; };
/* Worst Clavien-Dindo grade, ordered as listed in the pack; at the same grade "d" (disability) is worse. '' when none. */
function surgWorst(comps, cls) {
  const order = (((cls || {}).clavien || {}).items || []).map(i => i.id);
  let best = null, bs = -1;
  for (const c of comps || []) { const i = order.indexOf(c.grade); if (i < 0) continue; const s = i * 2 + (c.d ? 1 : 0); if (s > bs) { bs = s; best = c; } }
  return surgGrade(best);
}
const surgSummary = (o, comps, cls) => {
  const a = [surgAsa(o), surgWoundShort(cls, o.wound)].filter(Boolean).join(', '), w = surgWorst(comps, cls);
  return [a, w ? 'CD ' + w : ''].filter(Boolean).join('; ');
};

/* ---------- Times ---------- */
/* Minutes from start to end; an end before the start means after midnight. null when either is missing. */
function surgMinutes(start, end) {
  if (!medTimeOk(start) || !medTimeOk(end)) return null;
  const m = t => +t.slice(0, 2) * 60 + +t.slice(3, 5), d = m(end) - m(start);
  return d < 0 ? d + 1440 : d;
}
const surgDuration = (start, end) => { const m = surgMinutes(start, end); return m == null ? '' : (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + (m % 60) + ' min' + (end < start ? ' (ends next day)' : ''); };

/* ---------- Operation: clean + validate ---------- */
/* bloodMl: a number, null (blank) or NaN (not a usable number, refused by surgOtErr). 30,000 ml is a typo guard, not a clinical limit. */
const surgBlood = raw => { const s = raw == null ? '' : String(raw).trim(); if (!s) return null; const n = Number(s); return Number.isFinite(n) ? n : NaN; };
function surgOtClean(d) {
  const o = {}, s = k => surgStr(d && d[k]).trim();
  for (const k of ['pid', 'date', 'start', 'end', 'proc', 'role', 'supervisor', 'side', 'asa', 'wound', 'ncepod', 'anaes', 'notes']) o[k] = s(k);
  o.dx = medDxList(d && d.dx); o.asaE = !!(d && d.asaE === true && o.asa); o.bloodMl = surgBlood(d && d.bloodMl);
  return o;
}
function surgOtErr(o, todayISO, cls) {
  if (!o.proc) return 'Choose the procedure';
  if (!SURG_ROLES.includes(o.role)) return 'Choose your role';
  if (!medDateOk(o.date)) return 'Enter a valid date';
  if (todayISO && o.date > todayISO) return 'The operation date cannot be in the future';
  for (const [k, l] of [['start', 'start'], ['end', 'end']]) if (o[k] && !medTimeOk(o[k])) return 'Enter a valid ' + l + ' time';
  if (o.end && !o.start) return 'Enter the start time too';
  if (o.start && o.start === o.end) return 'Start and end times are the same';
  if (o.side && !SURG_SIDES.includes(o.side)) return 'Choose the side from the list';
  if (o.anaes && !SURG_ANAES.includes(o.anaes)) return 'Choose the anaesthesia from the list';
  for (const [k, kind, l] of [['asa', 'asa', 'ASA class'], ['wound', 'wound', 'wound class'], ['ncepod', 'ncepod', 'urgency']]) if (o[k] && !surgClsItem(cls, kind, o[k])) return 'Choose the ' + l + ' from the list';
  if (o.bloodMl !== null && !(Number.isFinite(o.bloodMl) && o.bloodMl >= 0 && o.bloodMl <= 30000)) return 'Blood loss looks wrong: enter ml between 0 and 30000';
  return '';
}

/* ---------- Linked logbook entry ---------- */
const surgLogId = otId => 'ot-' + otId;
const surgLogOf = (db, otId) => { const L = db && Array.isArray(db.logbook) ? db.logbook : []; return L.find(l => l && l.id === surgLogId(otId)) || L.find(l => l && l.otId === otId) || null; };
/* The operation behind a logbook entry, or null (entries made directly in the logbook have none). */
const surgOtOfLog = (db, e, m) => (e && typeof e.otId === 'string' && db && surgPlain(db.surg) ? surgOt(m || surgData(db, false), e.otId) : null);
const surgLocked = (db, otId) => isLocked(surgLogOf(db, otId));
const surgDxNames = dx => medDxList(dx).map(d => d.name).join(', ');
const surgSideWord = side => (side && side !== 'Not applicable' ? side : '');
/* The side named in free text: exactly one of right / left / bilateral / midline, else ''. */
function surgSideOf(site) {
  const s = surgStr(site).toLowerCase(), hit = ['Right', 'Left', 'Bilateral', 'Midline'].filter(x => new RegExp('\\b' + x.toLowerCase() + '\\b').test(s));
  return hit.length === 1 ? hit[0] : '';
}
const SURG_LOG_TAG = /\[OT log: [^\]]*\]/g;
/* Notes rule: the app owns the "[OT log: …]" block, the user owns everything else. */
function surgLogNotes(prev, summary) { const own = surgStr(prev).replace(SURG_LOG_TAG, ' ').replace(/\s+/g, ' ').trim(); return [own, summary ? '[OT log: ' + summary.replace(/[[\]]/g, '') + ']' : ''].filter(Boolean).join(' '); }
/* Write the operation's shared fields to its logbook entry. A signed entry is returned untouched; a missing one is
   created only with ctx.create. ctx: {cls, cat(proc), year(date), create, m (already normalised D.surg)}. */
function surgLinkLog(db, o, ctx) {
  let e = surgLogOf(db, o.id); const c = ctx || {};
  if (e && isLocked(e)) return e;
  if (!e) { if (!c.create) return null; if (!Array.isArray(db.logbook)) db.logbook = []; e = { id: surgLogId(o.id), vid: null }; db.logbook.push(e); }
  const cat = (e.proc !== o.proc || !e.cat) && c.cat ? c.cat(o.proc) : '', year = (e.date !== o.date || !e.year) && c.year ? c.year(o.date) : '';
  const side = surgSideWord(o.side);
  Object.assign(e, { proc: o.proc, cat: cat || e.cat || 'Other', role: o.role, date: o.date, year: year || e.year || '', indication: surgDxNames(o.dx),
    site: e.site && surgSideOf(e.site) === side ? e.site : side, supervisor: o.supervisor,
    notes: c.cls ? surgLogNotes(e.notes, surgSummary(o, surgOf(c.m || surgData(db, false), 'comps', o.id), c.cls)) : surgStr(e.notes), pid: o.pid || null, otId: o.id });
  o.logId = e.id;
  return e;
}
/* The other direction: copy the shared fields of a logbook entry to its operation (after an edit in the logbook, or
   when a signed entry came in through sync). ICD-10 codes are kept unless the indication text changed. */
function surgPullLog(db, e, livePids, m0) {
  const m = m0 || surgData(db, false), o = surgOtOfLog(db, e, m); if (!o) return null;
  if (surgStr(e.proc).trim()) o.proc = e.proc;
  if (SURG_ROLES.includes(e.role)) o.role = e.role;
  if (medDateOk(e.date)) o.date = e.date;
  o.supervisor = surgStr(e.supervisor);
  const pid = surgStr(e.pid); o.pid = !livePids || livePids.has(pid) ? pid : '';
  const ind = surgStr(e.indication).trim(); if (surgDxNames(o.dx).trim() !== ind) o.dx = ind ? [{ name: ind, icd10: '' }] : [];
  const side = surgSideOf(e.site); if (side !== surgSideWord(o.side)) o.side = side;
  surgChildPid(m, o);
  return o;
}
const surgChildPid = (m, o) => { for (const k of ['comps', 'checks', 'notes']) for (const r of m[k]) if (r.otId === o.id) r.pid = o.pid; };
const surgFirstComp = (m, otId) => surgOf(m, 'comps', otId).map(c => c.date).filter(Boolean).sort()[0] || '';
/* Checks before a linked entry is edited in the logbook, so the operation never gets a value its own form would refuse. */
function surgLogEditErr(db, e, data, todayISO) {
  const o = surgOtOfLog(db, e); if (!o) return '';
  if (!SURG_ROLES.includes(data.role)) return 'Choose your role';
  if (!medDateOk(data.date)) return 'Enter a valid date';
  if (data.date > todayISO) return 'The operation date cannot be in the future';
  const f = surgFirstComp(surgData(db, false), o.id); if (f && data.date > f) return 'A complication of this operation is dated ' + f + ', before this date';
  return '';
}

/* ---------- Save / delete ---------- */
/* Create or update an operation and its logbook entry. ctx: {now, today, cls, cat, year}. Returns {ot} or {err} (nothing written). */
function surgSaveOt(db, id, data, ctx) {
  if (typeof id !== 'string' || !id) return { err: 'Could not save: reopen the form' };
  const m = surgData(db, false), ex = surgOt(m, id), o = surgOtClean(data), err = surgOtErr(o, ctx.today, ctx.cls);
  if (err) return { err };
  if (ex && surgLocked(db, id) && (SURG_FROZEN.some(k => ex[k] !== o[k]) || JSON.stringify(ex.dx) !== JSON.stringify(o.dx))) return { err: 'The logbook entry is signed: procedure, role, date, supervisor, patient, diagnosis and side are locked' };
  if (o.pid && !(ex && ex.pid === o.pid) && !(Array.isArray(db.patients) && db.patients.some(p => p && p.id === o.pid))) return { err: 'This patient is no longer in the app' };
  const f = surgFirstComp(m, id); if (f && o.date > f) return { err: 'A complication is dated ' + f + ', before this operation date' };
  const w = surgData(db, true); let ot = ex;
  if (ot) Object.assign(ot, o, { edited: ctx.now }); else { ot = Object.assign({ id }, o, { at: ctx.now, edited: ctx.now, logId: '' }); w.ots.push(ot); }
  surgChildPid(w, ot);
  surgLinkLog(db, ot, Object.assign({}, ctx, { create: true }));
  return { ot };
}
/* Deletes the operation with its unsigned logbook entry, complications, checklist and notes. */
function surgDeleteOt(db, id) {
  const m = surgData(db, true); if (!surgOt(m, id)) return { err: 'Operation not found' };
  if (surgLocked(db, id)) return { err: 'The logbook entry is signed, so this operation cannot be deleted' };
  const e = surgLogOf(db, id); if (e) db.logbook = db.logbook.filter(l => l !== e);
  m.ots = m.ots.filter(o => o.id !== id);
  for (const k of ['comps', 'checks', 'notes']) m[k] = m[k].filter(r => r.otId !== id);
  return { ok: true };
}
function surgCompErr(c, ot, todayISO, cls) {
  if (!ot) return 'Operation not found';
  if (!medDateOk(c.date)) return 'Enter a valid date';
  if (ot.date && c.date < ot.date) return 'The date cannot be before the operation';
  if (c.date > todayISO) return 'The date cannot be in the future';
  if (!surgClsItem(cls, 'clavien', c.grade)) return 'Choose the Clavien-Dindo grade';
  if (c.d && c.grade === 'V') return 'Grade V (death) cannot have the d suffix';
  if (!surgStr(c.text).trim()) return 'Describe the complication';
  return '';
}
/* Deleting a patient (ACT.delpt): checklists, notes and complications go; operations stay as a training record, unlinked
   and without their free-text notes. Returns the number of records removed. */
function surgDropPatient(db, pid) {
  if (!db || !surgPlain(db.surg) || !pid) return 0;
  const m = surgData(db, true), ids = new Set(m.ots.filter(o => o.pid === pid).map(o => o.id)); let n = 0;
  for (const k of ['comps', 'checks', 'notes']) { const was = m[k].length; m[k] = m[k].filter(r => r.pid !== pid && !ids.has(r.otId)); n += was - m[k].length; }
  for (const o of m.ots) if (ids.has(o.id)) { o.pid = ''; o.notes = ''; }
  return n;
}

/* ---------- WHO checklist ---------- */
const surgCheckId = otId => 'chk-' + otId;
const surgCheckOf = (m, otId) => m.checks.find(c => c.id === surgCheckId(otId)) || m.checks.find(c => c.otId === otId) || null;
/* The stored answer if it is one of the item's options, else '' (unanswered). */
const surgAns = (item, chk) => { const v = chk ? surgOwn(chk.items, item.key) : ''; return item.options.some(o => o[0] === v) ? v : ''; };
function surgWhoProgress(who, chk) {
  const phases = who.phases.map(p => { const n = p.items.filter(i => surgAns(i, chk)).length; return { id: p.id, title: p.title, n, total: p.items.length, done: n === p.items.length }; });
  return { n: phases.reduce((t, p) => t + p.n, 0), total: phases.reduce((t, p) => t + p.total, 0), phases };
}
/* A phase has a time only while all its items are answered: keep the stamp it has, else use `now`. */
function surgWhoTimes(who, chk, now) {
  const t = {}; for (const p of surgWhoProgress(who, chk).phases) if (p.done) { const h = surgOwn(chk.times, p.id); t[p.id] = surgStamp(h) ? h : now; }
  chk.times = t; return chk;
}
/* Phases that were started while an earlier one is incomplete: {phaseId: [titles of the incomplete ones]}. */
function surgWhoSkips(who, chk) {
  const ph = surgWhoProgress(who, chk).phases, o = {};
  ph.forEach((p, i) => { const miss = ph.slice(0, i).filter(x => !x.done).map(x => x.title.split(':')[0]); if (p.n && miss.length) o[p.id] = miss; });
  return o;
}
/* Get or create the one checklist of an operation. */
function surgCheckFor(db, ot, now) {
  const m = surgData(db, true); let c = surgCheckOf(m, ot.id);
  if (!c) { c = { id: surgCheckId(ot.id), pid: ot.pid, otId: ot.id, items: {}, times: {}, note: '', at: now, edited: now }; m.checks.push(c); }
  return c;
}
/* Tap an answer: sets it, or clears it when it was already selected. Unknown items and values are ignored. */
function surgWhoTap(who, db, ot, key, value, now) {
  const item = who.phases.flatMap(p => p.items).find(i => i.key === key);
  if (!ot || !item || !item.options.some(o => o[0] === value)) return null;
  const c = surgCheckFor(db, ot, now);
  if (surgAns(item, c) === value) delete c.items[key]; else c.items[key] = value;
  c.edited = now;
  return surgWhoTimes(who, c, now);
}
/* Safety flags and allergies recorded for a patient (same content as ptSafety in views1.js, safe on malformed records). */
function surgSafety(p) {
  const a = k => (p && Array.isArray(p[k]) ? p[k].filter(x => typeof x === 'string' && x) : []), oth = surgStr(p && p.allergyOther).trim();
  return a('flags').concat(a('allergies').filter(x => x !== 'None known').map(x => 'Allergy: ' + x), oth ? ['Allergy: ' + oth] : []);
}
const surgAllergyClash = (chk, p) => (chk && surgOwn(chk.items, SURG_K_ALLERGY) === 'no' ? surgSafety(p).filter(x => x.startsWith('Allergy: ')) : []);
const surgCounts = chk => (chk && surgOwn(chk.items, SURG_K_COUNTS) === 'yes' ? 'confirmed' : 'not recorded');

/* ---------- Operation note ---------- */
const surgRef = o => { const k = String((o && o.id) || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase(); return k ? 'OT-' + k : ''; };
/* Structured note. De-identified unless opts.ident. opts: {ident, comps, check, cls, dept}. Only recorded values: no generated prose. */
function surgNote(n, ot, p, opts) {
  const o = opts || {}, nr = x => surgStr(x).trim() || 'not recorded', cls = o.cls, lab = (k, id) => (surgClsItem(cls, k, id) || {}).label || 'not recorded';
  n = n || {}; p = p || {};
  const head = [];
  if (o.ident) { if (p.name) head.push(['Name', String(p.name)]); if (p.uhid) head.push(['UHID', String(p.uhid)]); } else head.push(['Reference', surgRef(ot)]);
  head.push(['Age / sex', [p.age ? p.age + ' y' : '', p.sex || ''].filter(Boolean).join(' / ') || 'not recorded'], ['Date', ot.date || 'not recorded'],
    ['Time', ot.start ? ot.start + (ot.end ? ' to ' + ot.end + ' (' + surgDuration(ot.start, ot.end).replace(/ \((.*)\)$/, ', $1') + ')' : '') : 'not recorded'],
    ['Procedure', ot.proc || 'not recorded'], ['Side', ot.side || 'not recorded'],
    ['Diagnosis', medDxList(ot.dx).map(d => d.name + (d.icd10 ? ' (ICD-10 ' + d.icd10 + ')' : '')).join(', ') || 'not recorded'],
    ['Anaesthesia', ot.anaes || 'not recorded'], ['ASA', surgAsa(ot) || 'not recorded'], ['Wound class', lab('wound', ot.wound)], ['Urgency (NCEPOD)', lab('ncepod', ot.ncepod)]);
  if (o.dept) head.push(['Department', String(o.dept)]);
  const comps = (o.comps || []).map(c => [c.date, c.grade ? 'Clavien-Dindo ' + surgGrade(c) : '', c.text].filter(Boolean).join(': '));
  const own = k => [SURG_NOTE_FIELDS.find(f => f[0] === k)[1], nr(n[k])];
  const secs = ['preop', 'postop', 'surgeon', 'assistants', 'anaesthetist', 'position', 'incision', 'findings', 'steps', 'specimens', 'drains', 'closure'].map(own).concat([
    ['Blood loss', ot.bloodMl == null ? 'not recorded' : ot.bloodMl + ' ml'],
    ['Instrument, sponge and needle counts (WHO checklist)', surgCounts(o.check)],
    ['Complications', comps.length ? comps : 'none recorded'], own('instr')]);
  return { title: 'Operation note', ident: !!o.ident, head, secs };
}
/* Free text that holds the patient's name, any single word of the name with 3 or more letters, or the UHID.
   `fields` = [[label, text]]. Returns the labels. Staff with the same name also match: better one warning too many. */
function surgLeaks(fields, p) {
  const low = x => String(x == null ? '' : x).toLowerCase(), words = s => low(s).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  const name = low(p && p.name).trim(), uhid = low(p && p.uhid).trim(), sq = s => low(s).replace(/[^\p{L}\p{N}]/gu, '');
  const nw = words(name).filter(w => [...w].length >= 3 && !['mrs', 'miss'].includes(w));
  return fields.filter(([, t]) => {
    const w = new Set(words(t)), s = low(t);
    return (name.length >= 3 && s.includes(name)) || nw.some(x => w.has(x)) || (uhid.length >= 3 && s.includes(uhid)) || (uhid && uhid.length < 3 && w.has(uhid)) || (sq(uhid).length >= 4 && sq(t).includes(sq(uhid)));
  }).map(([l]) => l);
}
const surgNoteTexts = (n, ot, comps) => SURG_NOTE_FIELDS.map(([k, l]) => [l, n[k]]).concat([['Procedure name', ot.proc], ['Diagnosis', surgDxNames(ot.dx)]], (comps || []).map(c => ['Complications', c.text]))
  .reduce((a, x) => { const h = a.find(y => y[0] === x[0]); if (h) h[1] += '\n' + x[1]; else a.push(x.slice()); return a; }, []);

/* ---------- OT log export (de-identified: no name, UHID or free-text notes) ---------- */
function surgRows(db, cls, who, year) {
  const m = surgData(db, false), L = (k, id) => (surgClsItem(cls, k, id) || {}).label || '';
  return [['Ref', 'Date', 'Start', 'End', 'Minutes', 'Procedure', 'Role', 'Residency year', 'Supervisor', 'Diagnosis', 'ICD-10', 'Side', 'ASA', 'Wound class', 'Urgency (NCEPOD)', 'Anaesthesia', 'Blood loss (ml)', 'Complications (Clavien-Dindo)', 'Worst grade', 'WHO items answered', 'Logbook signed']]
    .concat(m.ots.slice().sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)).map(o => { const cs = surgOf(m, 'comps', o.id), w = surgWhoProgress(who, surgCheckOf(m, o.id)), e = surgLogOf(db, o.id);
      return [surgRef(o), o.date, o.start, o.end, surgMinutes(o.start, o.end), o.proc, o.role, (e && surgStr(e.year)) || (o.date && year ? year(o.date) : ''), o.supervisor, surgDxNames(o.dx), o.dx.map(d => d.icd10).filter(Boolean).join(', '), o.side, surgAsa(o),
        L('wound', o.wound), L('ncepod', o.ncepod), o.anaes, o.bloodMl, cs.map(surgGrade).filter(Boolean).join(', '), surgWorst(cs, cls), w.n + '/' + w.total, isLocked(e) ? 'Yes' : 'No']; }));
}

/* ---------- Formulary (Surgery rows carry maxPer: 'dose' | 'day' | 'total' per procedure) ---------- */
function surgMaxText(d) {
  if (!d || d.max == null || d.max === '' || !Number.isFinite(Number(d.max))) return '';
  return 'max ' + Number(d.max) + ' mg' + ({ dose: ' per dose', day: ' per day', total: ' in total per procedure' }[d.maxPer] || '');
}
/* medWtDose plus what the dose is per, from the pack's `per` text: "140–210 mg total per procedure". */
function surgWtDose(d, w) {
  const r = medWtDose(d, w); if (!r) return null;
  return { text: r.text.replace(/ mg$/, '') + ' ' + String(d.per || 'mg/kg').replace(/^mg\/kg/, 'mg').trim(), capped: r.capped };
}

/* ---------- Calculators ---------- */
/* Returns {main, band} or {incomplete: why} or {err}. v = raw form values ('' = blank); none = "none of these present" ticked. */
function surgCalc(id, c, v, none) {
  const blank = k => String(v[k] == null ? '' : v[k]).trim() === '', num = k => Number(v[k]);
  const nums = c.inputs.filter(i => i.type === 'num');
  for (const i of nums) if (!blank(i.key)) {
    if (!Number.isFinite(num(i.key)) || num(i.key) < 0) return { err: 'Enter a number of 0 or more: ' + i.label };
    if ((id === 'BurnsTBSA' || i.key === 'tbsa') && num(i.key) > 100) return { err: 'A percentage cannot be more than 100: ' + i.label };
    if (i.key === 'hb' && num(i.key) > 30) return { err: 'Haemoglobin ' + num(i.key) + ' looks like g/L: enter g/dL (divide by 10)' };
    if (i.key === 'sbp') { const r = medNum('sbp', v.sbp); if (r.err) return { err: r.err }; }
    if (i.key === 'elapsed' && num(i.key) > 24) return { err: 'The formula covers only the first 24 hours after the burn' };
  }
  const miss = c.inputs.filter(i => i.type === 'select' && blank(i.key)).concat(id === 'GBS' ? nums.filter(i => !(num(i.key) > 0)) : id === 'Parkland' ? nums.filter(i => i.key !== 'elapsed' && !(num(i.key) > 0)) : []);
  if (miss.length) return { incomplete: 'Still needed: ' + c.inputs.filter(i => miss.includes(i)).map(i => i.label).join(', ') };
  if (id === 'BurnsTBSA' && nums.every(i => blank(i.key))) return { incomplete: 'Enter the percentage burned for at least one region' };
  if (c.inputs.every(i => i.type === 'bool') && !none && !c.inputs.some(i => v[i.key] === true)) return { incomplete: 'Tick the findings that are present, or "None of these"' };
  const s = Math.round(c.calc(v) * 10) / 10, band = typeof c.band === 'function' ? c.band(s, v) : '';
  if (/^(Incomplete|Not selected|Enter )/.test(band)) return { incomplete: band };
  if (c.isClassification) { const it = c.inputs.find(i => i.type === 'select'), o = it.options.find(x => String(x[0]) === String(v[it.key])); return { main: 'ASA ' + (o ? o[1] : '') + (v.e === true ? '-E' : ''), band }; }
  if (id === 'BurnsTBSA') return { main: s + '% TBSA', band };
  if (id === 'Parkland') return { main: s + ' ml in the first 24 h', band };
  return { main: s + ' / ' + c.max, band };
}

/* ---------- After a 3-way sync merge (called by mergeDB) ---------- */
/* Repairs links that a per-record merge cannot see. sides = [local, remote, base] databases; ctx as for surgLinkLog.
   - operations deleted on one phone take their unsigned logbook entry with them;
   - livePids (null = unknown, skip): records of a patient deleted on the other phone are dropped, operations unlinked;
   - the signed logbook entry wins over the operation, the operation wins over an unsigned entry. */
function surgAfterMerge(out, sides, livePids, ctx) {
  const m = surgData(out, true), was = new Map();
  sides.forEach((db, i) => { if (db && surgPlain(db.surg) && Array.isArray(db.surg.ots)) for (const o of db.surg.ots) if (surgRecOk(o)) { if (!was.has(o.id)) was.set(o.id, []); was.get(o.id).push(Object.assign({ _side: i }, o)); } });
  const alive = new Set(m.ots.map(o => o.id));
  if (!Array.isArray(out.logbook)) out.logbook = [];
  out.logbook = out.logbook.filter(e => !(e && typeof e.otId === 'string' && was.has(e.otId) && !alive.has(e.otId) && !isLocked(e))).map(e => (e && typeof e.otId === 'string' ? Object.assign({}, e) : e));
  if (livePids) {
    /* a record unlinked on one phone while its patient was deleted on the other still belongs to the deleted patient */
    const gone = (k, id) => sides.some(db => db && surgPlain(db.surg) && Array.isArray(db.surg[k]) && db.surg[k].some(r => surgPlain(r) && r.id === id && typeof r.pid === 'string' && r.pid && !livePids.has(r.pid)));
    for (const k of ['comps', 'checks', 'notes']) m[k] = m[k].filter(r => (r.pid ? livePids.has(r.pid) : !gone(k, r.id)));
    for (const o of m.ots) {
      const dead = (was.get(o.id) || []).filter(x => x.pid && !livePids.has(x.pid));
      if (o.pid && !livePids.has(o.pid)) { o.pid = ''; o.notes = ''; }
      else if (!o.pid && dead.some(x => x.notes === o.notes)) o.notes = '';   /* notes typed for the deleted patient on the other phone */
    }
  }
  for (const k of ['comps', 'checks', 'notes']) m[k] = m[k].filter(r => alive.has(r.otId));
  for (const o of m.ots) {
    const e = surgLogOf(out, o.id), v = was.get(o.id) || [];
    if (e && isLocked(e)) surgPullLog(out, e, livePids, m);
    else if (e || v.some(x => x._side === 0) !== v.some(x => x._side === 1)) surgLinkLog(out, o, Object.assign({}, ctx, { m, create: !e && v.some(x => x._side === 2) }));
    surgChildPid(m, o);
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = { SURG_LISTS, SURG_EMPTY, SURG_ROLES, SURG_SIDES, SURG_ANAES, SURG_NOTE_FIELDS, surgData, surgOt, surgOf, surgGrade, surgAsa, surgWoundShort, surgWorst, surgSummary, surgMinutes, surgDuration, surgOtClean, surgOtErr, surgLogId, surgLogOf, surgOtOfLog, surgLocked, surgDxNames, surgSideOf, surgLogNotes, surgLinkLog, surgPullLog, surgLogEditErr, surgSaveOt, surgDeleteOt, surgCompErr, surgDropPatient, surgCheckId, surgCheckOf, surgAns, surgWhoProgress, surgWhoTimes, surgWhoSkips, surgCheckFor, surgWhoTap, surgSafety, surgAllergyClash, surgCounts, surgRef, surgNote, surgLeaks, surgNoteTexts, surgRows, surgMaxText, surgWtDose, surgCalc, surgAfterMerge };
