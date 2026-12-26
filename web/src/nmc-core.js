/* ===== NMC core (W0 Session B): pure helpers — no DOM, no network =====
   Data lives in D.nmc (created lazily, see nmcData). Uses isLocked / logbookWeekStatus / attendancePct /
   attendanceStatus / drpProgress from depts/compliance.js (globals in the bundle; the unit test loads them). */

const NMC_EMPTY = () => ({ v: 1, signoffs: [], competencies: {}, drp: [], attendance: [], academics: [], assessments: [], courses: {} });
/* Read with safe defaults; attach to the db object only when `create` is true (first write). */
function nmcData(db, create) {
  const e = NMC_EMPTY();
  let n = db && db.nmc && typeof db.nmc === 'object' && !Array.isArray(db.nmc) ? db.nmc : null;
  if (!n) { if (!create || !db) return e; n = db.nmc = e; }
  for (const k in e) {
    const want = Array.isArray(e[k]) ? 'a' : typeof e[k] === 'object' ? 'o' : 'v';
    const ok = want === 'a' ? Array.isArray(n[k]) : want === 'o' ? (n[k] && typeof n[k] === 'object' && !Array.isArray(n[k])) : n[k] !== undefined;
    if (!ok) n[k] = e[k];
  }
  return n;
}

/* Strict YYYY-MM-DD -> UTC day number (rejects 2026-02-30 etc.). */
const nmcDay = s => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10), t = Date.UTC(y, m - 1, d), dt = new Date(t);
  if (isNaN(t) || dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return Math.round(t / 864e5);
};
const nmcISO = n => new Date(n * 864e5).toISOString().slice(0, 10);
/* Timestamp → the resident's LOCAL calendar date (IST), not UTC: 01:00 IST on 6 Dec stays 6 Dec */
const nmcLocalDate = s => { if (!s) return ''; const d = new Date(s); if (isNaN(d)) return ''; return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
/* Weeks run Monday..Sunday. 1970-01-01 (day 0) was a Thursday. */
const weekStartOf = iso => { const n = nmcDay(iso); return n == null ? null : nmcISO(n - ((n + 3) % 7)); };
const nmcMonthOk = s => typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

/* Weeks from the week of `fromISO` to the week of `toISO`, newest first, each with its entries and status. */
function logbookWeeks(entries, fromISO, toISO) {
  const a = weekStartOf(fromISO), b = weekStartOf(toISO);
  if (!a || !b) return [];
  const out = [];
  for (let n = nmcDay(b); n >= nmcDay(a); n -= 7) {
    const w = nmcISO(n);
    const list = (entries || []).filter(e => { const d = nmcDay(e && e.date); return d != null && d >= n && d < n + 7; }).sort((x, y) => x.date.localeCompare(y.date));
    out.push({ week: w, end: nmcISO(n + 6), status: logbookWeekStatus(list, w), entries: list });
  }
  return out;
}

/* Supervisor sign-off for one week: stamps every not-yet-locked entry of that week (signedBy + signedAt => isLocked).
   Returns the stamped ids. `on` = the date the supervisor signed (YYYY-MM-DD). */
function signWeek(entries, week, by, on, signoffId) {
  const s = nmcDay(week), name = String(by || '').trim();
  if (s == null || !name || nmcDay(on) == null) return [];
  const ids = [];
  for (const e of entries || []) {
    const d = nmcDay(e && e.date);
    if (d == null || d < s || d >= s + 7 || isLocked(e)) continue;
    e.signedBy = name; e.signedAt = on; if (signoffId) e.signoff = signoffId; ids.push(e.id);
  }
  return ids;
}
/* Undo one sign-off (audit kept on the sign-off record by the caller). Only touches entries that sign-off stamped. */
function reopenSignoff(entries, so) {
  const ids = new Set((so && so.entries) || []); let n = 0;
  for (const e of entries || []) if (ids.has(e.id) && e.signoff === so.id) { delete e.signedBy; delete e.signedAt; delete e.signoff; n++; }
  return n;
}

/* Sign-off validation: name required; date valid, not in the future, not before the last entry of the week. */
function signoffError(weekEntries, by, on, todayISO) {
  if (!String(by || '').trim()) return 'Enter the supervisor\'s name';
  const d = nmcDay(on); if (d == null) return 'Enter a valid sign-off date';
  if (todayISO && d > nmcDay(todayISO)) return 'Sign-off date cannot be in the future';
  const last = Math.max(...(weekEntries || []).map(e => nmcDay(e.date)).filter(x => x != null), -Infinity);
  if (d < last) return 'Sign-off date is before the last entry of the week';
  return '';
}

/* Attendance: totals over the given monthly rows. */
function attendanceSummary(rows, regulator) {
  let working = 0, present = 0, n = 0; const leave = {};
  for (const r of rows || []) {
    const w = Number(r.working), p = Number(r.present);
    if (w > 0 && p >= 0) { working += w; present += Math.min(p, w); n++; }
    const l = Number(r.leave); if (l > 0) { const t = r.leaveType || 'Other'; leave[t] = (leave[t] || 0) + l; }
  }
  const pct = n ? attendancePct(present, working) : null;
  return { months: n, working, present, pct, status: attendanceStatus(pct, regulator), leave };
}

/* Excel-safe CSV cell: quotes when needed; a leading = + - @ (formula) is neutralised with an apostrophe. */
const csvCell = v => {
  if (v == null) return '';
  if (typeof v === 'number') return isFinite(v) ? String(v) : '';
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const csvText = rows => '﻿' + rows.map(r => r.map(csvCell).join(',')).join('\r\n');

/* The NMC export, as sections of rows. Logbook rows deliberately carry NO patient fields (no pid / UHID / name,
   no indication, site or notes): procedure, date, role, supervisor and sign-off only. */
function nmcSections(db, ctx) {
  const n = nmcData(db, false), c = ctx || {};
  const lb = ((db && db.logbook) || []).slice().filter(e => nmcDay(e.date) != null).sort((a, b) => a.date.localeCompare(b.date));
  const sec = [];
  sec.push(['Weekly e-logbook', [['Week starting', 'Date', 'Procedure', 'Category', 'Role', 'Residency year', 'Supervisor', 'Signed off by', 'Sign-off date', 'Locked'],
    ...lb.map(e => [weekStartOf(e.date), e.date, e.proc || '', e.cat || '', e.role || '', e.year || '', e.supervisor || '', e.signedBy || '', e.signedAt || '', isLocked(e) ? 'Yes' : 'No'])]]);
  sec.push(['Supervisor sign-offs', [['Week starting', 'Signed off by', 'Sign-off date', 'Entries', 'Entered by resident on', 'Reopened on'],
    ...n.signoffs.slice().sort((a, b) => String(a.week).localeCompare(String(b.week))).map(s => [s.week, s.by, s.on, (s.entries || []).length, nmcLocalDate(s.at), nmcLocalDate(s.reopened)])]]);
  const comps = c.competencies || [];
  sec.push(['Competencies', [['ID', 'Domain', 'Competency', 'Curriculum level', 'Level reached', 'Date', 'Source status'],
    ...comps.map(k => { const r = n.competencies[k.id] || {}; return [k.id, k.domain || '', k.text, k.level || '', r.level || '', r.date || '', k.status || '']; })]]);
  if (c.drp !== false) {
    const pr = drpProgress(n.drp);
    sec.push(['District Residency Programme', [['Place', 'Type', 'From', 'To', 'Days', 'Activities'],
      ...n.drp.slice().sort((a, b) => String(a.from).localeCompare(String(b.from))).map(p => { const a = nmcDay(p.from), b = nmcDay(p.to); return [p.place, p.type, p.from, p.to, a != null && b != null && b >= a ? b - a + 1 : '', p.activities || '']; }),
      ['Total (overlaps merged)', '', '', '', pr.days, pr.complete ? 'Complete (' + pr.required + ' days)' : 'Not complete: ' + pr.days + ' of ' + pr.required + ' days']]]);
  }
  const at = attendanceSummary(n.attendance, c.regulator);
  sec.push(['Attendance and leave', [['Month', 'Working days', 'Days present', 'Attendance %', 'Leave days', 'Leave type'],
    ...n.attendance.slice().sort((a, b) => String(a.month).localeCompare(String(b.month))).map(r => [r.month, r.working, r.present, attendancePct(r.present, r.working) ?? '', r.leave || 0, r.leaveType || '']),
    ['Overall', at.working, at.present, at.pct ?? '', Object.values(at.leave).reduce((x, y) => x + y, 0), '']]]);
  sec.push(['Academic activities', [['Date', 'Type', 'Title', 'Faculty sign-off'],
    ...n.academics.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).map(a => [a.date, a.type, a.title, a.faculty || ''])]]);
  sec.push(['Formative assessments', [['Date', 'Term', 'Type', 'Score / grade', 'Assessor'],
    ...n.assessments.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).map(a => [a.date, a.term || '', a.type || '', a.score || '', a.assessor || ''])]]);
  sec.push(['Required courses', [['Course', 'Required', 'Completed on', 'Certificate / provider'],
    ...(c.courses || []).map(k => { const r = n.courses[k.id] || {}; return [k.title, k.required ? 'Mandated' : 'Optional (college-dependent)', r.done || '', r.note || '']; })]]);
  return sec;
}
/* One multi-section CSV: a title block, then each section with a heading row and a blank line between. */
function nmcCSV(db, ctx) {
  const c = ctx || {}, rows = [];
  rows.push([c.title || 'NMC core record']);
  for (const l of c.header || []) rows.push(l);
  rows.push(['Exported', c.today || '']);
  for (const [name, r] of nmcSections(db, c)) { rows.push([]); rows.push([name.toUpperCase()]); rows.push(...r); }
  return csvText(rows);
}

/* ---------- Logbook Excel / PDF export (views2.js logxlsx / logpdf) ----------
   UHIDs are left out unless the resident ticks "Include UHIDs" for that one export (never saved as a default).
   Confidential procedures NEVER carry UHID, patient name, indication or free-text notes, even when UHIDs are asked for:
   - MTP Act 1971 s.5A (as amended 2021): the name and particulars of a woman whose pregnancy has been terminated
     must not be revealed except to a person authorised by law;
   - DPDP Act 2023: data minimisation; family-planning procedures (sterilisation, IUCD, vasectomy...) are treated the same way.
   Matched by procedure name (case-insensitive) or by the pack's 'Family planning' category. Errs on the side of withholding. */
const LOG_CONFIDENTIAL_RE = /\bMTPs?\b(?!\s*joints?\b)|termination of pregnancy|\btermination\b|abortion|\bMVA\b|manual vacuum aspiration|vacuum aspiration|electric vacuum|\bEVA\b|dilatation (and|&) evacuation|\bD\s*(&|and|\/)\s*[CE]\b|steril[iy][sz]ation|tubectomy|tubal ligation|minilap|recanali[sz]ation|\b(PP|PA)?IUCDs?\b|\bIUDs?\b|copper[\s-]?T(?![a-z])|\bCu\s?-?\s?T(?![a-z]|-?\s?down)|vasectomy|\bNSV\b|contracepti|\bM\.?\s?T\.?\s?P\b\.?(?!\s*joints?\b)|medical termination|suction\s*(and|&|\/)?\s*evacuation|\bS\s*(&|\/)\s*E\b|\bERPC\b|retained products|hysterotomy|\bMMA\b|dilatation (and|&) curettage|check curettage|\bLTL\b|\bTL\b|pomeroy|falope|\bDMPA\b|injectable contracept|contraceptive implant|implanon|nexplanon|\bAntara\b|mifepristone|misoprostol|\bIUS\b|mirena|\bLNG\b|tubal occlusion|ethacridine|\bRPOC\b|abort|multiload|centchroman|ormeloxifene|\bOCPs?\b/i;
/* Indication / notes typed by the resident can name the procedure even when the procedure name does not: same pattern.
   Narrowed against known false positives: "MTP joint" (metatarsophalangeal), "sterile" (only sterilisation), "cut-down". */
const LOG_CONFIDENTIAL_TEXT_RE = LOG_CONFIDENTIAL_RE;
const LOG_CONFIDENTIAL_CATS = ['family planning'];
const logConfidential = e => !!e && (LOG_CONFIDENTIAL_RE.test(String(e.proc || '')) || LOG_CONFIDENTIAL_CATS.includes(String(e.cat || '').trim().toLowerCase())
  || LOG_CONFIDENTIAL_TEXT_RE.test(String(e.indication || '')) || LOG_CONFIDENTIAL_TEXT_RE.test(String(e.notes || '')));
const LOG_WITHHELD = 'Withheld (confidential procedure)';
/* Patient fields of one entry for an export: { uhid, indication, notes }. uhidOf(pid) -> UHID string. */
function logExportCells(e, uhidOf, includeUhid) {
  if (logConfidential(e)) return { uhid: '', indication: LOG_WITHHELD, notes: '' };
  return { uhid: includeUhid && e.pid && uhidOf ? String(uhidOf(e.pid) || '') : '', indication: e.indication || '', notes: e.notes || '' };
}
/* Excel rows: the UHID column is only present when includeUhid is true. */
function logExportRows(entries, uhidOf, includeUhid) {
  const inc = includeUhid === true;
  const rows = [['S.No', 'Date', 'Residency year', 'Procedure', 'Category', 'Role', ...(inc ? ['Patient UHID'] : []), 'Indication / diagnosis', 'Site', 'Supervisor', 'Notes', 'Faculty signature']];
  (entries || []).slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).forEach((l, i) => {
    const c = logExportCells(l, uhidOf, inc);
    rows.push([i + 1, l.date, l.year, l.proc, l.cat, l.role, ...(inc ? [c.uhid] : []), c.indication, l.site || '', l.supervisor || '', c.notes, '']);
  });
  return rows;
}

if (typeof module !== 'undefined') module.exports = { NMC_EMPTY, nmcData, nmcDay, nmcLocalDate, weekStartOf, nmcMonthOk, logbookWeeks, signWeek, reopenSignoff, signoffError, attendanceSummary, csvCell, nmcSections, nmcCSV, LOG_CONFIDENTIAL_RE, LOG_CONFIDENTIAL_TEXT_RE, logConfidential, logExportCells, logExportRows };
