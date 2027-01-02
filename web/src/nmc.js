/* ===== NMC core hub (W0 Session B) — behind Settings → Beta departments =====
   Weekly e-logbook sign-off + lock, competencies, DRP, attendance & leave, academics, formative assessments,
   required courses, CSV / printable export. Rules come from REGULATORS[pack.regulator] (depts/compliance.js);
   data lives in D.nmc (nmc-core.js). With Beta off the route redirects and the tile is hidden. */

const NMC_OPTIONAL_COURSES = [
  { id: 'opt-bls', title: 'BLS only (if your college asks for it separately)', required: false },
  { id: 'opt-ic', title: 'Infection control', required: false },
  { id: 'opt-nabh', title: 'NABH / quality training', required: false }
];
const NMC_COMP_LEVELS = ['Observed', 'Assisted', 'Performed under supervision', 'Independent'];
const NMC_COMP_LEVELS_KA = ['In progress', 'Achieved'];
const NMC_DRP_TYPES = ['District Hospital (public, 50+ beds)', 'District Health System'];
const NMC_LEAVE_TYPES = ['Casual (paid) leave', 'Academic leave', 'Medical leave', 'Other'];
const NMC_ACAD_TYPES = ['Seminar', 'Journal club', 'Case presentation', 'UG teaching', 'Poster', 'Podium presentation', 'Paper', 'Other'];
const NMC_ELIG_TYPES = ['Poster', 'Podium presentation', 'Paper'];
const NMC_ASSESS_TYPES = ['Theory', 'Clinical / practical', 'Viva', 'OSCE / OSPE', 'Work-place based', 'Other'];

function nmcCtx() {
  const pack = getDept(activeDept()) || getDept(DEFAULT_DEPT);
  const regId = REGULATORS[pack.regulator] ? pack.regulator : 'NMC', reg = REGULATORS[regId];
  const comps = pack.competencies && pack.competencies.length ? pack.competencies : (COMPETENCIES[pack.id] || []);
  const courses = reg.items.filter(i => /Required-courses checklist/i.test(i.app))
    .map(i => ({ id: i.id, title: i.title.replace(/\s*\((mandated)\)\s*$/i, ''), required: true, rule: i })).concat(NMC_OPTIONAL_COURSES);
  const cite = regId === 'NDC' ? MDS17 + '. ' + NDC_NOTE : PGMER;
  return { pack, regId, reg, comps, courses, drp: reg.drpRequired !== false, cite, roles: pack.roles || ROLES };
}
const nmcRule = (reg, suffix) => reg.items.find(i => i.id.endsWith('-' + suffix));
const nmcVerify = st => st === 'verify with curriculum' ? ' <span class="badge amber">verify with curriculum</span>' : '';
const nmcRuleBox = it => it ? `<details class="nmcrule"><summary class="small muted">What the rule says</summary><p class="small">${esc(it.rule)}</p><p class="tiny muted">${esc(it.source)}${nmcVerify(it.status)}</p></details>` : '';
const nmcN = () => nmcData(D, true);
/* max="today" on inputs is only a hint (typed/pasted values bypass it), so every saved date is checked here too. */
const nmcDateErr = v => nmcDay(v) == null ? 'Enter a valid date' : v > today() ? 'Date cannot be in the future' : '';
const nmcStatusBadge = st => st === 'empty' ? '<span class="badge">empty</span>' : st === 'pending sign-off' ? '<span class="badge amber">pending sign-off</span>' : '<span class="badge green">signed · locked</span>';
const nmcAttBadge = (pct, st) => pct == null ? '<span class="badge">no data</span>' : `<span class="badge ${st === 'ok' ? 'green' : st === 'below' ? 'red' : 'amber'}">${pct}%</span>`;
const nmcBar = (n, of) => { const pc = of ? Math.min(100, Math.round(n / of * 100)) : 0; return `<span class="bar"><i style="width:${pc}%" class="${pc >= 100 ? 'ok' : ''}"></i></span>`; };

function nmcSecs(c) {
  return [['sum', 'Overview'], ['log', 'Weekly logbook'], ['comp', 'Competencies'], ...(c.drp ? [['drp', 'DRP']] : []), ['att', 'Attendance'], ['acad', 'Academics'], ['assess', 'Assessments'], ['courses', 'Courses'], ['export', 'Export']];
}
function vNMC() {
  if (D.settings.betaDepts !== true) return go('#/more');
  const c = nmcCtx(), secs = nmcSecs(c);
  const s = secs.some(x => x[0] === ROUTE.q.s) ? ROUTE.q.s : 'sum';
  setTitle(c.regId + ' core');
  const body = { sum: nmcSum, log: nmcLog, comp: nmcComp, drp: nmcDrp, att: nmcAtt, acad: nmcAcad, assess: nmcAssess, courses: nmcCourses, export: nmcExport }[s](c);
  main().innerHTML = `<div id="nmcwrap"><p class="small muted">${esc(c.pack.degree + ' ' + c.pack.name)} · ${esc(c.reg.name)} <span class="badge">Beta</span></p>
  <div class="chips scroll">${secs.map(([k, l]) => `<a class="chip${k === s ? ' on' : ''}" href="#/nmc?s=${k}">${esc(l)}</a>`).join('')}</div>${body}</div>`;
  $('#nmcwrap').addEventListener('change', nmcOnChange);
}

/* ---------- Overview ---------- */
function nmcSum(c) {
  const n = nmcData(D, false), lw = nmcWeeks();
  const pend = lw.filter(w => w.status === 'pending sign-off').length, emptyPast = lw.filter(w => w.status === 'empty' && w.end < today()).length;
  const psy = c.comps.filter(k => k.domain === 'psychomotor'), done = c.comps.filter(k => (n.competencies[k.id] || {}).level).length;
  const at = attendanceSummary(n.attendance, c.regId), dp = drpProgress(n.drp);
  const req = c.courses.filter(k => k.required), reqDone = req.filter(k => (n.courses[k.id] || {}).done).length;
  const elig = n.academics.some(a => NMC_ELIG_TYPES.includes(a.type));
  const row = (sec, label, right, bar, sub) => `<a class="pg" href="#/nmc?s=${sec}"><span class="pgb"><span class="row between"><b>${esc(label)}</b><small>${right}</small></span>${bar || ''}${sub ? `<small>${sub}</small>` : ''}</span></a>`;
  return `<div class="card">
  ${row('log', 'Weekly logbook', pend ? `<span class="badge amber">${pend} week${pend > 1 ? 's' : ''} to sign</span>` : '<span class="badge green">up to date</span>', '', emptyPast ? esc(emptyPast + ' past week' + (emptyPast > 1 ? 's' : '') + ' with no entries') : '')}
  ${row('comp', 'Competencies', esc(done + ' / ' + c.comps.length), nmcBar(done, c.comps.length), psy.length ? esc('Psychomotor independent: ' + psy.filter(k => (n.competencies[k.id] || {}).level === 'Independent').length + ' / ' + psy.length) : '')}
  ${c.drp ? row('drp', 'District Residency Programme', esc(dp.days + ' / ' + dp.required + ' days'), nmcBar(dp.days, dp.required), dp.complete ? 'Complete' : '') : ''}
  ${row('att', 'Attendance', nmcAttBadge(at.pct, at.status), '', at.months ? esc(at.months + ' month' + (at.months > 1 ? 's' : '') + ' entered') : 'No months entered yet')}
  ${row('acad', 'Academic activities', esc(String(n.academics.length)), '', nmcRule(c.reg, 'present') ? (elig ? 'Poster / podium / paper: recorded' : 'Poster / podium / paper: not yet') : '')}
  ${row('assess', 'Formative assessments', esc(String(n.assessments.length)))}
  ${row('courses', 'Required courses', esc(reqDone + ' / ' + req.length), nmcBar(reqDone, req.length))}
  </div><p class="tiny muted">Rules: ${esc(c.cite)}. Nothing here is verified by the app; check with your department.</p>`;
}

/* ---------- Weekly e-logbook ---------- */
function nmcWeeks() {
  const t = today(), dates = D.logbook.map(e => e.date).filter(d => nmcDay(d) != null && d <= t).sort();
  const rs = nmcDay(D.settings.residencyStart) != null && D.settings.residencyStart <= t ? D.settings.residencyStart : null;
  const from = [rs, dates[0], t].filter(Boolean).sort()[0];
  return logbookWeeks(D.logbook, from, t);
}
function nmcLog(c) {
  const n = nmcData(D, false), all = nmcWeeks(), lim = Math.max(8, +ROUTE.q.n || 8), wks = all.slice(0, lim), thisWk = weekStartOf(today());
  const card = w => {
    const sos = n.signoffs.filter(s => s.week === w.week && !s.reopened), unl = w.entries.filter(e => !isLocked(e));
    const ent = w.entries.map(e => { const lk = isLocked(e);
      return `<div class="li"><div>${lk ? `<b>${esc(e.proc)}</b>` : `<a href="#/logadd?id=${esc(e.id)}"><b>${esc(e.proc)}</b></a>`}<small>${fmt(e.date)} · ${esc(e.year || '')}${e.supervisor ? ' · ' + esc(e.supervisor) : ''}</small></div>
      ${lk ? `<span class="badge green">${esc(e.role)} · locked</span>` : `<select class="nmcrole" data-id="${esc(e.id)}" aria-label="Role" style="width:auto;max-width:44%">${optList(c.roles, e.role)}</select>`}</div>`; }).join('');
    return `<div class="card" data-week="${w.week}"><div class="row between"><b>Week of ${fmt(w.week)}</b>${nmcStatusBadge(w.status)}</div>
    ${ent}
    ${w.status === 'empty' ? (w.week < thisWk ? `<p class="warn">No entries logged this week. Add any procedures you did, or note the reason (leave, exam, posting) for your guide.</p><a class="btn sm ghost" href="#/logadd">+ Log procedure</a>` : '<p class="small muted">Nothing logged yet this week.</p>') : ''}
    ${sos.map(s => `<div class="row between"><small class="muted">Signed by ${esc(s.by)} on ${fmt(s.on)} (entered by you)</small><button class="btn xs ghost" data-act="nmcreopen" data-id="${esc(s.id)}">Reopen</button></div>`).join('')}
    ${!sos.length && w.entries.some(isLocked) ? (e => `<small class="muted">Signed by ${esc(e.signedBy)} on ${fmt(e.signedAt)}</small>`)(w.entries.find(isLocked)) : ''}
    ${unl.length ? `${sos.length ? `<p class="small muted">${unl.length} entr${unl.length > 1 ? 'ies' : 'y'} added after the last sign-off.</p>` : ''}<button class="btn sm" data-act="nmcsign" data-week="${w.week}">Supervisor sign-off</button>` : ''}</div>`;
  };
  return `${nmcRuleBox(nmcRule(c.reg, 'elog') || nmcRule(c.reg, 'logbook'))}
  <p class="small muted">Weeks run Monday to Sunday. After your supervisor reviews a week, record the sign-off here. Signed entries are locked: they cannot be edited or deleted.${D.settings.residencyStart ? '' : ' Set your residency start date in Settings to see every week since you joined.'}</p>
  <div class="btnrow"><a class="btn sm ghost" href="#/logadd">+ Log procedure</a><a class="btn sm ghost" href="#/logbook">Full logbook</a></div>
  ${wks.map(card).join('')}
  ${all.length > lim ? `<a class="btn sm ghost wide" href="#/nmc?s=log&n=${lim + 8}">Show 8 more weeks</a>` : ''}`;
}
ACT.nmcsign = el => {
  const w = el.dataset.week, wk = D.logbook.filter(e => weekStartOf(e.date) === w && !isLocked(e));
  if (!wk.length) return toast('Nothing to sign this week');
  const sups = wk.map(e => e.supervisor).filter(Boolean), sup = sups.sort((a, b) => sups.filter(x => x === b).length - sups.filter(x => x === a).length)[0] || D.settings.lastSup || '';
  openSheet(`<h3>Supervisor sign-off</h3><p class="small muted">Week of ${fmt(w)} · ${wk.length} entr${wk.length > 1 ? 'ies' : 'y'}. Record this after your supervisor has reviewed the week. Signed entries are locked.</p>
  <div class="form"><label>Supervisor name<input id="so_by" value="${esc(sup)}" autocomplete="off"></label>
  <label>Date signed<input id="so_on" type="date" value="${today()}" max="${today()}"></label>
  <label class="row small"><input type="checkbox" id="so_ok"> <span>My supervisor has reviewed and signed these entries. I am recording it on their behalf.</span></label>
  <p id="so_err" class="err"></p>
  <div class="actions"><button class="btn ghost" data-act="closesheet">Cancel</button><button class="btn" data-act="nmcsignsave" data-week="${w}">Sign off and lock</button></div></div>`);
};
ACT.nmcsignsave = el => {
  const w = el.dataset.week, by = val('so_by'), on = val('so_on'), wk = D.logbook.filter(e => weekStartOf(e.date) === w && !isLocked(e));
  const err = signoffError(wk, by, on, today()) || (!$('#so_ok').checked ? 'Tick the box to confirm your supervisor has signed' : '');
  if (err) { $('#so_err').textContent = err; return; }
  const n = nmcN(), so = { id: uid(), week: w, by, on, at: new Date().toISOString() };
  so.entries = signWeek(D.logbook, w, by, on, so.id);
  if (!so.entries.length) { closeSheet(); return toast('Nothing to sign this week'); }
  n.signoffs.push(so); Store.save(); closeSheet(); toast('Week signed and locked'); render();
};
ACT.nmcreopen = async el => {
  const n = nmcN(), so = n.signoffs.find(s => s.id === el.dataset.id); if (!so) return;
  if (!(await uiType('Reopen the week of ' + fmt(so.week) + '? Its entries become editable again and need a new sign-off. The old sign-off stays in your record, marked "reopened".', 'REOPEN'))) return;
  reopenSignoff(D.logbook, so); so.reopened = new Date().toISOString(); Store.save(); render();
};

/* ---------- Competencies ---------- */
function nmcComp(c) {
  const n = nmcData(D, false), doms = [...new Set(c.comps.map(k => k.domain || 'other'))], d = doms.includes(ROUTE.q.d) ? ROUTE.q.d : '';
  if (!c.comps.length) return `<div class="card">${empty('No competency list for this department yet')}</div>`;
  const list = c.comps.filter(k => !d || (k.domain || 'other') === d);
  const rec = list.filter(k => (n.competencies[k.id] || {}).level).length;
  const row = k => { const r = n.competencies[k.id] || {}, lv = k.domain === 'psychomotor' ? NMC_COMP_LEVELS : NMC_COMP_LEVELS_KA;
    return `<div class="li"><div><b>${esc(k.text)}</b><small>${esc(k.domain || '')}${k.level ? ' · curriculum: ' + esc(k.level) : ''}${nmcVerify(k.status)}</small>
    <div class="grid2"><select data-comp="${esc(k.id)}" data-k="level" aria-label="Level reached">${optList([['', 'Not yet'], ...lv], r.level || '')}</select><input type="date" data-comp="${esc(k.id)}" data-k="date" aria-label="Date" value="${esc(r.date || '')}" max="${today()}"></div></div></div>`; };
  return `${nmcRuleBox(nmcRule(c.reg, 'cbme'))}
  <div class="chips scroll">${[['', 'All'], ...doms.map(x => [x, x[0].toUpperCase() + x.slice(1)])].map(([k, l]) => `<a class="chip${k === d ? ' on' : ''}" href="#/nmc?s=comp${k ? '&d=' + encodeURIComponent(k) : ''}">${esc(l)}</a>`).join('')}</div>
  <p class="small muted">${rec} of ${list.length} recorded. Pick the level you have reached; the date fills in for you.</p>
  <div class="card list">${list.map(row).join('')}</div>`;
}

/* ---------- DRP ---------- */
function nmcDrp(c) {
  const n = nmcData(D, false), pr = drpProgress(n.drp);
  return `${nmcRuleBox(nmcRule(c.reg, 'drp'))}
  <div class="card"><div class="row between"><b>Progress</b><b id="drpdays">${pr.days} / ${pr.required} days</b></div>${nmcBar(pr.days, pr.required)}
  <p class="small ${pr.complete ? '' : 'muted'}">${pr.complete ? 'Days complete. You still need the satisfactory-completion certificate from your DRP Coordinator before the final exam.' : esc((pr.required - pr.days) + ' days to go. Overlapping postings are counted once. 3 months is counted as ' + pr.required + ' days; the dates on your DRP Coordinator\'s certificate decide.')}</p></div>
  <div class="card list">${n.drp.slice().sort((a, b) => String(b.from).localeCompare(String(a.from))).map(p => { const a = nmcDay(p.from), b = nmcDay(p.to);
    return `<div class="li"><div><b>${esc(p.place)}</b><small>${esc(p.type)} · ${fmt(p.from)} to ${fmt(p.to)} · ${a != null && b != null ? b - a + 1 : 0} days</small>${p.activities ? `<small>${esc(p.activities)}</small>` : ''}</div><button class="icon" data-act="nmcdel" data-k="drp" data-id="${esc(p.id)}" aria-label="Delete posting">✕</button></div>`; }).join('') || empty('No postings yet')}</div>
  <div class="form card"><h3>Add posting</h3>
  <label>Hospital / place<input id="dr_place" placeholder="e.g. District Hospital, Sangareddy"></label>
  <label>Type<select id="dr_type">${optList(NMC_DRP_TYPES)}</select></label>
  <div class="grid2"><label>From<input id="dr_from" type="date"></label><label>To<input id="dr_to" type="date"></label></div>
  <label>Activities<textarea id="dr_act" rows="2" placeholder="OPD, camps, outreach, teaching"></textarea></label>
  <button class="btn" data-act="nmcdrpadd">Add posting</button></div>`;
}
ACT.nmcdrpadd = () => {
  const p = { id: uid(), place: val('dr_place'), type: val('dr_type'), from: val('dr_from'), to: val('dr_to'), activities: val('dr_act') };
  if (!p.place) return toast('Enter the hospital or place');
  const a = nmcDay(p.from), b = nmcDay(p.to);
  if (a == null || b == null) return toast('Enter valid From and To dates');
  if (b < a) return toast('To date is before From date');
  nmcN().drp.push(p); Store.save(); toast('Posting added'); render();
};

/* ---------- Attendance & leave ---------- */
function nmcAtt(c) {
  const n = nmcData(D, false), at = attendanceSummary(n.attendance, c.regId), min = c.reg.attendanceMin, ndc = c.regId === 'NDC';
  const rows = n.attendance.slice().sort((a, b) => String(b.month).localeCompare(String(a.month)));
  const byYr = {}; for (const r of n.attendance) (byYr[residencyYear(r.month + '-15')] = byYr[residencyYear(r.month + '-15')] || []).push(r);
  const warn = at.status === 'below' ? (ndc ? `Below ${min}%. ${c.reg.name}: a PG student with biometric attendance below ${min}% is not allowed to appear in the exam. Check your biometric record with the department.` : `Below ${min}%. You need ${min}% attendance to appear in the final exam (PGMER-2023 cl. 5.5).`)
    : at.status === 'warn' && at.pct != null ? `${min} to ${ATTENDANCE_WARN - 0.1}%: eligible, but with little margin.` : '';
  const leaveTot = Object.entries(at.leave);
  return `${nmcRuleBox(nmcRule(c.reg, 'attend'))}
  <div class="card"><div class="row between"><b>Overall attendance</b><span id="attpct">${nmcAttBadge(at.pct, at.status)}</span></div>
  <p class="small muted">${at.months ? esc(at.present + ' of ' + at.working + ' working days present, ' + at.months + ' month' + (at.months > 1 ? 's' : '')) : 'Add a month below to see your percentage.'}</p>
  ${warn ? `<p class="warn">${esc(warn)}</p>` : ''}
  ${ndc ? `<p class="small muted">${esc(c.reg.name)} counts biometric attendance for each academic year. Enter the figures from your biometric record.</p>` : ''}
  ${Object.keys(byYr).length > 1 ? `<table class="tbl"><tr><th>Year</th><th>Days</th><th>%</th></tr>${Object.keys(byYr).sort().map(y => { const s = attendanceSummary(byYr[y], c.regId); return `<tr><td>${esc(y)}</td><td>${s.present} / ${s.working}</td><td>${nmcAttBadge(s.pct, s.status)}</td></tr>`; }).join('')}</table>` : ''}
  ${leaveTot.length ? `<p class="small"><b>Leave taken:</b> ${leaveTot.map(([t, d]) => esc(t + ' ' + d + ' d')).join(' · ')}</p>` : ''}</div>
  <div class="card list">${rows.map(r => { const p = attendancePct(r.present, r.working);
    return `<div class="li"><div><b>${esc(nmcMonthLabel(r.month))}</b><small>${esc(r.present + ' / ' + r.working + ' days')}${+r.leave ? ' · ' + esc(r.leave + ' d ' + (r.leaveType || 'leave')) : ''}</small></div>${nmcAttBadge(p, attendanceStatus(p, c.regId))}<button class="icon" data-act="nmcdel" data-k="attendance" data-id="${esc(r.id)}" aria-label="Delete month">✕</button></div>`; }).join('') || empty('No months yet')}</div>
  <div class="form card"><h3>Add a month</h3>
  <label>Month<input id="at_month" type="month" value="${today().slice(0, 7)}"></label>
  <div class="grid2"><label>Working days<input id="at_work" type="number" inputmode="numeric" min="0" max="31"></label><label>Days present<input id="at_pres" type="number" inputmode="numeric" min="0" max="31"></label></div>
  <div class="grid2"><label>Leave days<input id="at_leave" type="number" inputmode="numeric" min="0" max="31" value="0"></label><label>Leave type<select id="at_ltype">${optList(NMC_LEAVE_TYPES)}</select></label></div>
  <button class="btn" data-act="nmcattadd">Save month</button></div>`;
}
const nmcMonthLabel = m => nmcMonthOk(m) ? MON[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4) : String(m || '');
ACT.nmcattadd = () => {
  const month = val('at_month'), w = val('at_work'), p = val('at_pres'), l = val('at_leave') || '0';
  if (!nmcMonthOk(month)) return toast('Choose a month');
  if (month > today().slice(0, 7)) return toast('Month cannot be in the future');
  if (!(+w > 0) || +w > 31) return toast('Working days must be 1 to 31');
  if (p === '' || !(+p >= 0) || +p > +w) return toast('Days present must be 0 to the working days');
  if (!(+l >= 0) || +l > 31) return toast('Leave days must be 0 to 31');
  const n = nmcN(), r = { id: uid(), month, working: +w, present: +p, leave: +l, leaveType: +l ? val('at_ltype') : '' };
  const ex = n.attendance.find(x => x.month === month);
  if (ex) Object.assign(ex, r, { id: ex.id }); else n.attendance.push(r);
  Store.save(); toast(ex ? 'Month updated' : 'Month saved'); render();
};

/* ---------- Academic activities ---------- */
function nmcAcad(c) {
  const n = nmcData(D, false), pres = nmcRule(c.reg, 'present'), yr = today().slice(0, 4);
  const cnt = NMC_ACAD_TYPES.map(t => [t, n.academics.filter(a => a.type === t && String(a.date).startsWith(yr)).length]).filter(x => x[1]);
  return `${nmcRuleBox(nmcRule(c.reg, 'academic'))}${pres ? nmcRuleBox(pres) : ''}
  ${pres ? `<p class="${n.academics.some(a => NMC_ELIG_TYPES.includes(a.type)) ? 'info' : 'warn'}">${n.academics.some(a => NMC_ELIG_TYPES.includes(a.type)) ? 'Exam eligibility: a poster, podium presentation or paper is recorded.' : 'Exam eligibility: no poster, podium presentation or paper recorded yet.'}</p>` : ''}
  ${cnt.length ? `<p class="small"><b>${yr}:</b> ${cnt.map(([t, k]) => esc(t + ' ' + k)).join(' · ')}</p>` : ''}
  <div class="card list">${n.academics.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(a => `<div class="li"><div><b>${esc(a.title)}</b><small>${fmt(a.date)} · ${esc(a.type)}${a.faculty ? ' · signed: ' + esc(a.faculty) : ''}</small></div><button class="icon" data-act="nmcdel" data-k="academics" data-id="${esc(a.id)}" aria-label="Delete">✕</button></div>`).join('') || empty('No academic activities yet')}</div>
  <div class="form card"><h3>Add activity</h3>
  <div class="grid2"><label>Date<input id="ac_date" type="date" value="${today()}" max="${today()}"></label><label>Type<select id="ac_type">${optList(NMC_ACAD_TYPES)}</select></label></div>
  <label>Title<input id="ac_title" placeholder="e.g. Journal club: JAK inhibitors in vitiligo"></label>
  <label>Faculty sign-off (name)<input id="ac_fac"></label>
  <button class="btn" data-act="nmcacadadd">Add activity</button></div>`;
}
ACT.nmcacadadd = () => {
  const a = { id: uid(), date: val('ac_date'), type: val('ac_type'), title: val('ac_title'), faculty: val('ac_fac') };
  const de = nmcDateErr(a.date); if (de) return toast(de); if (!a.title) return toast('Enter a title');
  nmcN().academics.push(a); Store.save(); toast('Activity added'); render();
};

/* ---------- Formative assessments ---------- */
function nmcAssess(c) {
  const n = nmcData(D, false);
  return `${nmcRuleBox(nmcRule(c.reg, 'formative'))}<p class="small muted">Format as per your university.</p>
  <div class="card list">${n.assessments.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(a => `<div class="li"><div><b>${esc([a.term, a.type].filter(Boolean).join(' · '))}</b><small>${fmt(a.date)}${a.score ? ' · ' + esc(a.score) : ''}${a.assessor ? ' · ' + esc(a.assessor) : ''}</small></div><button class="icon" data-act="nmcdel" data-k="assessments" data-id="${esc(a.id)}" aria-label="Delete">✕</button></div>`).join('') || empty('No assessments yet')}</div>
  <div class="form card"><h3>Add assessment</h3>
  <div class="grid2"><label>Date<input id="as_date" type="date" value="${today()}" max="${today()}"></label><label>Term<input id="as_term" placeholder="e.g. JR1 term 2"></label></div>
  <div class="grid2"><label>Type<select id="as_type">${optList(NMC_ASSESS_TYPES)}</select></label><label>Score / grade<input id="as_score" placeholder="e.g. 68/100, B+"></label></div>
  <label>Assessor<input id="as_by"></label>
  <button class="btn" data-act="nmcassessadd">Add assessment</button></div>`;
}
ACT.nmcassessadd = () => {
  const a = { id: uid(), date: val('as_date'), term: val('as_term'), type: val('as_type'), score: val('as_score'), assessor: val('as_by') };
  const de = nmcDateErr(a.date); if (de) return toast(de);
  nmcN().assessments.push(a); Store.save(); toast('Assessment added'); render();
};

/* ---------- Required courses ---------- */
function nmcCourses(c) {
  const n = nmcData(D, false);
  const row = k => { const r = n.courses[k.id] || {};
    return `<div class="li"><div><b>${esc(k.title)}</b> ${k.required ? '<span class="badge red">mandated</span>' : '<span class="badge">optional</span>'}${r.done ? ' <span class="badge green">done</span>' : ''}
    ${k.rule ? `<small>${esc(k.rule.rule)}</small><small class="tiny">${esc(k.rule.source)}${nmcVerify(k.rule.status)}</small>` : '<small>College-dependent.</small>'}
    <div class="grid2"><input type="date" data-course="${esc(k.id)}" data-k="done" aria-label="Completed on" value="${esc(r.done || '')}" max="${today()}"><input data-course="${esc(k.id)}" data-k="note" aria-label="Certificate or provider" placeholder="Certificate / provider" value="${esc(r.note || '')}"></div></div></div>`; };
  return `<p class="small muted">Enter the date you completed each course. Mandated courses are needed to appear in the exam.</p><div class="card list">${c.courses.map(row).join('')}</div>`;
}

/* ---------- Export ---------- */
function nmcExport(c) {
  return `<div class="card"><h3>Export for your department</h3>
  <p class="small">Both exports hold your logbook (procedure, date, role, supervisor and sign-off only), competencies, ${c.drp ? 'DRP, ' : ''}attendance, academics, assessments and courses. <b>No patient names or UHIDs are included.</b></p>
  <div class="btnrow wrap"><button class="btn" data-act="nmccsv">⬇ CSV (opens in Excel)</button><button class="btn ghost" data-act="nmcprint">🖨 Printable report (Save as PDF)</button></div></div>`;
}
function nmcExpCtx() {
  const c = nmcCtx(), s = D.settings;
  return Object.assign({}, c, { competencies: c.comps, regulator: c.regId, today: today(),
    title: c.regId + ' core record: ' + (s.name ? 'Dr. ' + s.name : 'Resident'),
    header: [['Resident', s.name ? 'Dr. ' + s.name : ''], ['Institution', s.inst || ''], ['Course', c.pack.degree + ' ' + c.pack.name], ['Regulator', c.reg.name], ['Rules', c.cite], ['Residency start', s.residencyStart || '']] });
}
ACT.nmccsv = () => { const x = nmcExpCtx(); download(new Blob([nmcCSV(D, x)], { type: 'text/csv;charset=utf-8' }), x.regId + '-core-record-' + today() + '.csv'); };
ACT.nmcprint = () => {
  const x = nmcExpCtx();
  const tbl = rows => `<table>${rows.map((r, i) => `<tr>${r.map(v => i ? `<td>${esc(v)}</td>` : `<th>${esc(v)}</th>`).join('')}</tr>`).join('')}</table>`;
  $('#print').innerHTML = `<h1>${esc(x.title)}</h1><p>${x.header.filter(h => h[1]).map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join(' &nbsp; ')}</p>
  ${nmcSections(D, x).map(([name, rows]) => `<h2>${esc(name)}</h2>${rows.length > 1 ? tbl(rows) : '<p>None recorded.</p>'}`).join('')}
  <p style="margin-top:14px">Exported ${esc(fmt(x.today))}. Contains no patient identifiers. Sign-offs are recorded by the resident on behalf of the supervisor.</p>
  <div class="sig"><span>PG Guide</span><span>Head of Department</span><span>${x.drp ? 'DRP Coordinator' : 'Principal / Dean'}</span></div>`;
  window.print();
};

/* ---------- shared: delete, inline edits ---------- */
ACT.nmcdel = async el => {
  const k = el.dataset.k; if (!['drp', 'attendance', 'academics', 'assessments'].includes(k)) return;
  if (!(await uiConfirm('Delete this record?'))) return;
  const n = nmcN(); n[k] = n[k].filter(x => x.id !== el.dataset.id); Store.save(); render();
};
function nmcOnChange(e) {
  const t = e.target;
  if (t.classList.contains('nmcrole')) {
    const en = D.logbook.find(x => x.id === t.dataset.id); if (!en) return;
    if (isLocked(en)) { toast('This entry is signed and locked'); return render(); }
    en.role = t.value; surgPullLog(D, en); /* linked operation, if any */ if (typeof obgPullLog === 'function') obgPullLog(D, en); /* or delivery */ if (typeof paedsPullLog === 'function') paedsPullLog(D, en); /* or neonatal resuscitation */ Store.save(); toast('Role saved'); return;
  }
  if (t.dataset.comp) {
    const n = nmcN(), id = t.dataset.comp, r = Object.assign({}, n.competencies[id] || {});
    if (t.dataset.k === 'date' && t.value && nmcDateErr(t.value)) { toast(nmcDateErr(t.value)); t.value = (n.competencies[id] || {}).date || ''; return; }
    r[t.dataset.k] = t.value;
    if (t.dataset.k === 'level' && t.value && !r.date) { r.date = today(); const di = $(`input[data-comp="${CSS.escape(id)}"][data-k="date"]`); if (di) di.value = r.date; }
    if (!r.level && !r.date) delete n.competencies[id]; else n.competencies[id] = r;
    Store.save(); return;
  }
  if (t.dataset.course) {
    const n = nmcN(), id = t.dataset.course, r = Object.assign({}, n.courses[id] || {});
    if (t.dataset.k === 'done' && t.value && nmcDateErr(t.value)) { toast(nmcDateErr(t.value)); t.value = (n.courses[id] || {}).done || ''; return; }
    r[t.dataset.k] = t.value.trim();
    if (!r.done && !r.note) delete n.courses[id]; else n.courses[id] = r;
    Store.save(); if (t.dataset.k === 'done') render();
  }
}

/* ---------- Settings: Beta departments ---------- */
function betaDeptsCardHTML() {
  const s = D.settings, on = s.betaDepts === true, cur = activeDept();
  return `<div class="card" id="betacard"><h3>Beta departments</h3>
  <label class="row"><input type="checkbox" id="s_beta" data-act="betadepts" ${on ? 'checked' : ''}> <span>Try new features early: the NMC core record (weekly logbook sign-off, competencies, DRP, attendance, export) and other departments as they arrive.</span></label>
  <p class="small muted">Turn this off any time to go back to the usual app. Anything you entered is kept.</p>
  ${on ? `<div class="list">${listDepts().filter(p => deptEnabled(p.id)).map(p => `<label class="check"><input type="radio" name="s_dept" value="${esc(p.id)}" ${p.id === cur ? 'checked' : ''}> <span><b>${esc(p.name)}</b><br><small class="muted">${esc(p.degree)} · ${esc((REGULATORS[p.regulator] || {}).name || p.regulator)}</small></span></label>`).join('')}</div>
  <a class="btn sm ghost" href="#/nmc">Open ${esc((getDept(cur) || {}).regulator || 'NMC')} core</a>` : ''}</div>`;
}
ACT.betadepts = el => { D.settings.betaDepts = !!el.checked; Store.save(); const c = $('#betacard'); if (c) c.outerHTML = betaDeptsCardHTML(); toast(el.checked ? 'Beta departments on' : 'Beta departments off'); };
/* radios: the global click handler would preventDefault on [data-act], so this listens for change instead */
document.addEventListener('change', e => { const el = e.target; if (el.name !== 's_dept' || !D || !deptEnabled(el.value)) return; D.settings.dept = el.value; Store.save(); toast('Department: ' + ((getDept(el.value) || {}).short || el.value)); });
