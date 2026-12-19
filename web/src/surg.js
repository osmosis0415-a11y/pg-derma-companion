/* ===== General Surgery workflows (W3 Session B) — behind Settings → Beta departments + General Surgery selected =====
   OT log (with the linked logbook entry and complications), WHO surgical safety checklist, operation note, calculators,
   formulary. Data: D.surg (surg-core.js); clinical lists: the Surgery pack (depts/surgery*.js).
   With Beta off or another department selected the route redirects to More and the tile is hidden.
   The operation-note print is de-identified by default; "include identifiers" is for one print and resets on leaving. */

const surgOn = () => !!(D && D.settings && D.settings.betaDepts === true && activeDept() === 'surgery');
const surgPack = () => getDept('surgery');
const surgCls = () => surgPack().classifications;
const surgNow = () => new Date().toISOString();
/* Also used by sync (surgAfterMerge), so it names the Surgery pack and not the active department. */
const surgCtx = () => ({ now: surgNow(), today: today(), cls: surgCls(), cat: proc => (surgPack().procedures.find(p => p[0] === proc) || [, 'Other'])[1], year: residencyYear });
const SURG_SECS = [['ot', 'OT log'], ['who', 'WHO checklist'], ['note', 'Operation note'], ['calc', 'Calculators'], ['form', 'Formulary']];
const SURG_PAGE = 50;
let surgIdent = false, surgIdentKey = null, surgDxSel = [], surgDirty = false, surgPrintNo = 0;
function surgReset() { surgIdent = false; surgIdentKey = null; surgDirty = false; surgClearPrint(); }
/* A printed note never lingers in the DOM: cleared after printing, on leaving the route or the note, and on lock. */
function surgClearPrint() { const p = document.getElementById('print'); if (p && p.dataset.src === 'surg') { p.innerHTML = ''; delete p.dataset.src; } }
/* Sync calls this before re-rendering with changes from the other phone. True = keep the screen: a form with unsaved
   typing is open, or the checklist has been refreshed in place. Saving still checks the signed state and the dates. */
function surgHold() {
  if (ROUTE.path !== 'surg' || !$('#surgbody')) return false;
  if (surgDirty) return true;
  if (ROUTE.q.s === 'who' && $('#sw_list') && surgCur()) { surgWhoPaint(); return true; }
  return false;
}
const SURG_IDENT_OFF = '<p class="tiny muted" id="sn_identhint">De-identified by default: the print shows age/sex and an internal reference, not name or UHID.</p>';
const SURG_IDENT_ON = '<p class="small warn" id="sn_identhint">Identifiable: name and UHID will be printed. Keep the printout within the clinical team.</p>';
function surgIdentOff() { surgIdent = false; const c = document.getElementById('sn_ident'); if (c) c.checked = false; const h = document.getElementById('sn_identhint'); if (h) h.outerHTML = SURG_IDENT_OFF; }

const surgHref = o => '#/surg?' + new URLSearchParams(Object.entries(o).filter(([, v]) => v));
const surgGo = o => { const h = surgHref(o); surgDirty = false; if (location.hash === h) render(); else go(h); };
const surgCur = () => surgOt(surgData(D, false), ROUTE.q.o);
const surgLabel = o => [o.date ? fmt(o.date) : 'no date', o.proc, surgSideWord(o.side), o.pid && P(o.pid) ? ptLabel(P(o.pid)) : ''].filter(Boolean).join(' · ');
const surgSorted = m => m.ots.slice().sort((a, b) => b.date.localeCompare(a.date) || b.start.localeCompare(a.start) || b.at.localeCompare(a.at));
const surgPtLine = p => p ? [ptLabel(p), p.age ? p.age + ' y' : '', p.sex || ''].filter(Boolean).join(' · ') : '';

function vSurg() {
  if (!surgOn()) return go('#/more');
  const s = SURG_SECS.some(x => x[0] === ROUTE.q.s) ? ROUTE.q.s : 'ot', key = s === 'note' ? (ROUTE.q.o || '') + '|' + (ROUTE.q.e || '') : null;
  if (key !== surgIdentKey) surgReset();
  surgIdentKey = key; surgDirty = false;
  setTitle('Surgery');
  const keep = s === 'calc' || s === 'form' ? '' : ROUTE.q.o;
  main().innerHTML = `<div id="surgwrap"><p class="small muted">MS General Surgery <span class="badge">Beta</span></p>
  <nav class="chips scroll" aria-label="Surgery sections">${SURG_SECS.map(([k, l]) => `<a class="chip${k === s ? ' on' : ''}"${k === s ? ' aria-current="page"' : ''} href="${esc(surgHref({ s: k, o: k === 'who' || k === 'note' ? keep : '' }))}">${esc(l)}</a>`).join('')}</nav><div id="surgbody"></div></div>`;
  const nv = $('#surgwrap nav'), cur = $('.chip.on', nv); nv.scrollLeft = cur.offsetLeft - nv.offsetLeft - 60;   /* keep the open tab in view at 360 px */
  SURGV[s]();
  const dirty = e => { if (e.target.closest('[data-draft]')) surgDirty = true; };
  $('#surgwrap').addEventListener('input', dirty);
  $('#surgwrap').addEventListener('click', e => { if (e.target.closest('button.chip')) dirty(e);
    const a = e.target.closest('a[href]'); if (!a || !surgDirty) return;
    e.preventDefault(); uiConfirm('Leave without saving? What you typed on this screen will be lost.', { ok: 'Leave' }).then(y => { if (y) { surgDirty = false; go(a.getAttribute('href')); } }); });
  $('#surgwrap').addEventListener('change', e => { dirty(e); if (e.target.id === 'sg_opick' && e.target.value) surgGo({ s, o: e.target.value }); });
}
const SURGV = {};

/* ---------- Diagnosis picker (updates in place, so typed text stays) ---------- */
const surgDxChips = off => surgDxSel.length ? surgDxSel.map((d, i) => `<span class="tag">${esc(d.name)}${d.icd10 ? ' · ICD-10 ' + esc(d.icd10) : ''}${off ? '' : ` <button type="button" class="link" data-act="surgdxrm" data-i="${i}" aria-label="Remove ${esc(d.name)}">×</button>`}</span>`).join('') : '<span class="small muted">None added</span>';
const surgDxOpts = () => { const pk = surgPack(), cats = pk.dxCategories || {}; return Object.keys(cats).map(c => `<optgroup label="${esc(cats[c])}">${pk.diagnoses.map((d, i) => [d, i]).filter(([d]) => d.cat === c).map(([d, i]) => `<option value="${i}">${esc(d.name)}${d.icd10 ? ' (' + esc(d.icd10) + ')' : ''}</option>`).join('')}</optgroup>`).join(''); };
ACT.surgdxadd = () => { const i = val('sg_dxs'); if (i === '') return toast('Choose a diagnosis'); const d = surgPack().diagnoses[+i]; if (!d) return; if (!surgDxSel.some(x => x.name === d.name)) surgDxSel.push({ name: d.name, icd10: d.icd10 || '' }); $('#sg_dxl').innerHTML = surgDxChips(); $('#sg_dxs').value = ''; surgDirty = true; };
ACT.surgdxrm = el => { surgDxSel.splice(+el.dataset.i, 1); $('#sg_dxl').innerHTML = surgDxChips(); surgDirty = true; };

/* ---------- 1. OT log ---------- */
SURGV.ot = () => { if (ROUTE.q.e) return surgOtForm(); if (ROUTE.q.o) return surgCompView(); surgOtList(); };
function surgOtList() {
  const m = surgData(D, false), role = SURG_ROLES.includes(ROUTE.q.r) ? ROUTE.q.r : '', all = surgSorted(m), list = all.filter(o => !role || o.role === role), lim = Math.max(SURG_PAGE, parseInt(ROUTE.q.n, 10) || 0), cls = surgCls();
  const row = o => {
    const cs = surgOf(m, 'comps', o.id), worst = surgWorst(cs, cls), w = surgWhoProgress(SURG_WHO, surgCheckOf(m, o.id)), p = P(o.pid), dur = surgDuration(o.start, o.end), nt = surgOf(m, 'notes', o.id).length;
    return `<div class="li surgli" data-id="${esc(o.id)}"><b>${esc(o.proc || 'Procedure not recorded')}</b>${surgSideWord(o.side) ? ' · ' + esc(o.side) : ''}
      <small>${o.date ? esc(fmt(o.date)) : 'Date not recorded'}${dur ? ' · ' + esc(dur) : ''}${o.supervisor ? ' · ' + esc(o.supervisor) : ''}</small>
      <small>${p ? esc(ptLabel(p)) : 'No patient linked'}${o.dx.length ? ' · ' + esc(surgDxNames(o.dx)) : ''}</small>
      <div><span class="badge ${o.role === 'Performed' ? 'green' : ''}">${esc(o.role || 'Role not recorded')}</span>${o.asa ? ` <span class="tag">${esc(surgAsa(o))}</span>` : ''}${o.wound ? ` <span class="tag">${esc(surgWoundShort(cls, o.wound) || o.wound)}</span>` : ''}${worst ? ` <span class="badge red">Clavien-Dindo ${esc(worst)}</span>` : ''}${surgLocked(D, o.id) ? ' <span class="badge">signed</span>' : ''}</div>
      <div class="surgacts"><a class="btn ghost" href="${esc(surgHref({ s: 'ot', e: o.id }))}">Edit</a><a class="btn ghost" href="${esc(surgHref({ s: 'who', o: o.id }))}">WHO ${w.n}/${w.total}</a><a class="btn ghost" href="${esc(surgHref({ s: 'note', o: o.id }))}">Op note${nt ? ' ✓' : ''}</a><a class="btn ghost" href="${esc(surgHref({ s: 'ot', o: o.id }))}">Complications${cs.length ? ' (' + cs.length + ')' : ''}</a></div></div>`;
  };
  $('#surgbody').innerHTML = `<a class="btn" style="width:100%" href="#/surg?s=ot&amp;e=new">+ Log an operation</a>
  <p class="tiny muted">Each operation also writes one entry in your logbook, with your role, for the weekly sign-off.</p>
  <div class="stats" id="so_stats">${SURG_ROLES.map(r => `<a class="stat${role === r ? ' on' : ''}" aria-label="${r === role ? 'Show all roles' : 'Show only ' + r}" href="${esc(surgHref({ s: 'ot', r: role === r ? '' : r }))}"><b>${all.filter(o => o.role === r).length}</b><small>${esc(r)}</small></a>`).join('')}</div>
  ${all.length ? '<div class="btnrow"><button class="btn sm ghost" data-act="surgxlsx">⬇ Excel (no name or UHID columns)</button></div>' : ''}
  <div class="list" id="so_list">${list.slice(0, lim).map(row).join('') || empty(role ? 'No ' + esc(role.toLowerCase()) + ' operations' : 'No operations yet')}</div>
  ${list.length > lim ? `<a class="btn sm ghost" href="${esc(surgHref({ s: 'ot', r: role, n: lim + SURG_PAGE }))}">Show more (${list.length - lim} left)</a>` : ''}`;
}
/* Field shown with the chosen class's description from the pack */
const surgClsField = (id, kind, label, v) => `<label>${esc(label)}<select id="${id}" data-cls="${kind}">${optList([['', 'Not recorded'], ...surgCls()[kind].items.map(i => [i.id, i.label])], v)}</select></label><p class="tiny muted" id="${id}_d"></p>`;
function surgOtForm() {
  const isNew = ROUTE.q.e === 'new', m = surgData(D, false), ex = isNew ? null : surgOt(m, ROUTE.q.e);
  if (!isNew && !ex) { $('#surgbody').innerHTML = `<div class="card"><p>This operation is no longer in the log.</p><a class="btn sm ghost" href="#/surg?s=ot">Back to the OT log</a></div>`; return; }
  const lk = !!ex && surgLocked(D, ex.id), e = lk ? surgLogOf(D, ex.id) : null, off = lk ? ' disabled' : '', o = ex || { date: today(), supervisor: D.settings.lastSup || '', pid: P(ROUTE.q.p) ? ROUTE.q.p : '', dx: [], role: '' };
  const PL = surgPack().procedures, inList = PL.some(p => p[0] === o.proc), other = !!o.proc && !inList;
  surgDxSel = medDxList(o.dx);
  $('#surgbody').innerHTML = `<div class="card form" id="so_form" data-draft><h3>${ex ? 'Edit operation' : 'Log an operation'}</h3>
    ${lk ? `<p class="warn" id="so_lock">The logbook entry was signed by ${esc(e.signedBy)} on ${esc(fmt(surgStr(e.signedAt)))}. Patient, procedure, role, date, supervisor, diagnosis and side are locked, and this operation cannot be deleted. You can still change the other fields, the WHO checklist, the operation note and complications.</p>` : ''}
    <label>Patient (optional)<select id="so_pid"${off}>${optList([['', 'No patient linked'], ...D.patients.slice().reverse().map(p => [p.id, ptLabel(p)])], o.pid)}</select></label>
    <label>Procedure<select id="so_proc"${off}><option value="">Choose…</option>${[...new Set(PL.map(p => p[1]))].map(c => `<optgroup label="${esc(c)}">${optList(PL.filter(p => p[1] === c).map(p => p[0]), o.proc)}</optgroup>`).join('')}<option value="__other"${other ? ' selected' : ''}>Other…</option></select></label>
    <label id="so_otherw"${other ? '' : ' hidden'}>Other procedure<input id="so_other" maxlength="120" placeholder="Name of the operation (no patient details)" value="${other ? esc(o.proc) : ''}"${off}></label>
    <p class="small muted" id="so_hint"></p>
    <fieldset id="so_rolef"${off}><legend>Your role</legend>${chips('so_role', SURG_ROLES, o.role)}</fieldset>
    <div class="grid2"><label>Date<input id="so_date" type="date" max="${today()}" value="${esc(o.date)}"${off}></label><label>Supervisor<input id="so_sup" maxlength="80" autocomplete="off" value="${esc(o.supervisor)}"${off}></label></div>
    <p class="tiny muted" id="so_year"></p>
    <div class="grid2"><label>Start time<input id="so_start" type="time" value="${esc(o.start || '')}"></label><label>End time<input id="so_end" type="time" value="${esc(o.end || '')}"></label></div>
    <p class="tiny muted" id="so_dur"></p>
    <fieldset><legend>Diagnosis</legend>${lk ? '' : `<label>Diagnosis (ICD-10)<select id="sg_dxs"><option value="">Choose…</option>${surgDxOpts()}</select></label><div class="btnrow"><button type="button" class="btn sm ghost" data-act="surgdxadd">+ Add diagnosis</button></div>`}<div id="sg_dxl" class="meddx">${surgDxChips(lk)}</div></fieldset>
    <label>Side<select id="so_side"${off}>${optList([['', 'Not recorded'], ...SURG_SIDES], o.side)}</select></label>
    ${surgClsField('so_asa', 'asa', 'ASA class', o.asa)}
    <label class="check"><input type="checkbox" id="so_asae"${o.asaE ? ' checked' : ''}> <span>${esc(surgCls().asa.suffix.label)}</span></label>
    ${surgClsField('so_wound', 'wound', 'Wound class', o.wound)}
    ${surgClsField('so_ncepod', 'ncepod', 'Urgency (NCEPOD)', o.ncepod)}
    <div class="grid2"><label>Anaesthesia<select id="so_anaes">${optList([['', 'Not recorded'], ...SURG_ANAES], o.anaes)}</select></label><label>Blood loss (ml)<input id="so_blood" type="number" inputmode="numeric" min="0" step="any" value="${esc(o.bloodMl ?? '')}"></label></div>
    <label>Notes (stay in the OT log, not copied to the logbook)<textarea id="so_notes" rows="3" maxlength="4000">${esc(o.notes || '')}</textarea></label>
    <details><summary class="small">Sources of the classifications</summary>${['asa', 'wound', 'ncepod'].map(k => `<p class="tiny muted">${esc(surgCls()[k].name)}: ${esc(surgCls()[k].src)}</p>`).join('')}</details>
    <div class="actions"><a class="btn ghost" href="#/surg?s=ot">Cancel</a><button class="btn" data-act="surgosave" data-id="${esc(ex ? ex.id : uid())}">Save</button></div>
    ${ex && !lk ? `<button class="btn sm ghost danger" data-act="surgodel" data-id="${esc(ex.id)}">Delete operation</button>` : ''}</div>`;
  const desc = sel => { const i = surgClsItem(surgCls(), sel.dataset.cls, sel.value); $('#' + sel.id + '_d').textContent = i ? i.desc : ''; };
  const upd = () => {
    const ot = $('#so_proc').value === '__other'; $('#so_otherw').hidden = !ot; $('#so_hint').textContent = ot ? '' : logRoleHint($('#so_proc').value);
    const d = val('so_date'); $('#so_year').textContent = medDateOk(d) ? 'Residency year on this date: ' + residencyYear(d) : '';
    const t = surgDuration(val('so_start'), val('so_end')); $('#so_dur').textContent = t ? 'Duration: ' + t : '';
    $$('#so_form select[data-cls]').forEach(desc);
  };
  $('#so_form').addEventListener('change', upd); $('#so_form').addEventListener('input', upd); upd();
}
ACT.surgosave = async el => {
  const id = el.dataset.id, m = surgData(D, false), ex = surgOt(m, id), lk = !!ex && surgLocked(D, id), proc = val('so_proc');
  const data = { pid: val('so_pid'), proc: proc === '__other' ? val('so_other') : proc, role: getChips('so_role'), date: val('so_date'), supervisor: val('so_sup'), side: val('so_side'), dx: surgDxSel.slice(),
    start: val('so_start'), end: val('so_end'), asa: val('so_asa'), asaE: $('#so_asae').checked, wound: val('so_wound'), ncepod: val('so_ncepod'), anaes: val('so_anaes'), bloodMl: $('#so_blood').validity.badInput ? 'x' : val('so_blood'), notes: val('so_notes') };
  if (data.asaE && !data.asa) return toast('Choose the ASA class, or untick E');
  /* the form was drawn locked: send back the stored values. If it was signed while open, changed values are refused by surgSaveOt */
  if (lk && $('#so_proc').disabled) { for (const k of SURG_FROZEN) data[k] = ex[k]; data.dx = ex.dx; }
  if (ex && ex.pid && ex.pid !== data.pid && ['checks', 'notes', 'comps'].some(k => surgOf(m, k, id).length)
    && !(await uiConfirm('You are changing the patient. The WHO checklist, operation note and complications already recorded will move with this operation ' + (data.pid ? 'to the new patient' : 'and have no patient') + '. Continue?', { ok: 'Change patient' }))) return;
  const r = surgSaveOt(D, id, data, surgCtx()); if (r.err) return toast(r.err, 4000);
  if (!lk && data.supervisor) D.settings.lastSup = data.supervisor;
  Store.save(); toast(lk ? 'Operation saved (signed logbook entry unchanged)' : 'Operation and logbook entry saved'); surgGo({ s: 'ot' });
};
ACT.surgodel = async el => {
  if (surgLocked(D, el.dataset.id)) return toast('The logbook entry is signed, so this operation cannot be deleted');
  if (!(await uiConfirm('Delete this operation with its logbook entry, WHO checklist, operation notes and complications?'))) return;
  const r = surgDeleteOt(D, el.dataset.id); if (r.err) return toast(r.err);
  Store.save(); toast('Operation deleted'); surgGo({ s: 'ot' });
};
ACT.surgxlsx = async () => {
  const hit = surgData(D, false).ots.filter(o => o.pid && surgLeaks([['Procedure', o.proc], ['Diagnosis', surgDxNames(o.dx)]], P(o.pid)).length);
  if (hit.length && !(await uiConfirm('The patient\'s name or UHID is typed in the procedure or diagnosis of: ' + hit.slice(0, 5).map(surgRef).join(', ') + (hit.length > 5 ? ' and ' + (hit.length - 5) + ' more' : '') + '. The file will not be de-identified. Export anyway?', { ok: 'Export anyway' }))) return;
  download(makeXLSX([['OT log', surgRows(D, surgCls(), SURG_WHO, residencyYear)]]), 'OT-log-' + today() + '.xlsx');
};

/* Complications of one operation */
function surgCompView() {
  const m = surgData(D, false), ot = surgCur(); if (!ot) { $('#surgbody').innerHTML = surgGone(); return; }
  const cs = surgOf(m, 'comps', ot.id).sort((a, b) => b.date.localeCompare(a.date)), cl = surgCls().clavien;
  $('#surgbody').innerHTML = `${surgHead(ot)}
  <div class="card"><h3>Complications (${cs.length})</h3><div class="list" id="sc_list">${cs.map(c => { const i = surgClsItem(surgCls(), 'clavien', c.grade); return `<div class="li" data-id="${esc(c.id)}"><div><b>${i ? esc(i.label) + (c.d ? '-d' : '') : 'Grade not recorded'}</b><small>${c.date ? esc(fmt(c.date)) : 'Date not recorded'}${ot.date && c.date ? ' · day ' + daysBetween(ot.date, c.date) + ' after the operation' : ''}</small><p class="small" style="white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 0">${esc(c.text)}</p></div><button class="btn sm ghost danger" data-act="surgcdel" data-id="${esc(c.id)}" aria-label="Delete complication">Delete</button></div>`; }).join('') || empty('None recorded')}</div></div>
  <div class="card form" id="sc_form" data-draft><h3>Add a complication</h3>
    <label>Date<input id="sc_date" type="date"${ot.date ? ` min="${esc(ot.date)}"` : ''} max="${today()}" value="${today()}"></label>
    <label>Clavien-Dindo grade<select id="sc_grade">${optList([['', 'Choose…'], ...cl.items.map(i => [i.id, i.label])])}</select></label><p class="tiny muted" id="sc_desc"></p>
    <label class="check"><input type="checkbox" id="sc_d"> <span>${esc(cl.suffix.label)}<br><small class="muted">${esc(cl.suffix.desc)}</small></span></label>
    <label>What happened and what was done<textarea id="sc_text" rows="3" maxlength="2000"></textarea></label>
    <p class="tiny muted">Source: ${esc(cl.src)}</p>
    <button class="btn" data-act="surgcadd" data-o="${esc(ot.id)}">Add complication</button></div>`;
  $('#sc_grade').addEventListener('change', e => { const i = surgClsItem(surgCls(), 'clavien', e.target.value); $('#sc_desc').textContent = i ? i.desc : ''; });
}
/* A new or removed complication also refreshes the grade in the unsigned logbook entry (never creates one) */
const surgTouchLog = ot => { if (ot) surgLinkLog(D, ot, surgCtx()); };
ACT.surgcadd = el => {
  const m = surgData(D, true), ot = surgOt(m, el.dataset.o), c = { date: val('sc_date'), grade: val('sc_grade'), d: $('#sc_d').checked, text: val('sc_text') };
  const err = surgCompErr(c, ot, today(), surgCls()); if (err) return toast(err);
  m.comps.push(Object.assign({ id: uid(), pid: ot.pid, otId: ot.id, at: surgNow() }, c)); surgTouchLog(ot);
  Store.save(); toast('Complication added'); surgDirty = false; render();
};
ACT.surgcdel = async el => {
  if (!(await uiConfirm('Delete this complication?'))) return;
  const m = surgData(D, true), c = m.comps.find(x => x.id === el.dataset.id); if (!c) return render();
  m.comps = m.comps.filter(x => x !== c); surgTouchLog(surgOt(m, c.otId)); Store.save();
  /* remove the row only: text being typed in the form below stays */
  if (surgDirty) { const n = $$('#sc_list .li').find(x => x.dataset.id === c.id); if (n) n.remove(); } else render();
};

/* ---------- Shared: operation header and picker ---------- */
const surgGone = () => '<div class="card"><p>This operation is no longer in the log.</p><a class="btn sm ghost" href="#/surg?s=ot">Open the OT log</a></div>';
const surgHead = ot => { const p = P(ot.pid);
  return `<div class="card" id="sg_head"><h3 style="overflow-wrap:anywhere">${esc(ot.proc || 'Procedure not recorded')}</h3>
  <p><b>Side: ${esc(ot.side || 'not recorded')}</b> · ${ot.date ? esc(fmt(ot.date)) : 'date not recorded'}</p>
  <p id="sg_pt" style="overflow-wrap:anywhere">${p ? `<b>${esc(surgPtLine(p))}</b>` : '<span class="warn">No patient is linked to this operation.</span>'}</p></div>`; };
const surgPick = s => { const l = surgSorted(surgData(D, false));
  return l.length ? `<div class="card form"><label>Operation<select id="sg_opick">${optList([['', 'Choose an operation…'], ...l.map(o => [o.id, surgLabel(o)])])}</select></label><p class="small muted">${s}</p></div>`
    : `<div class="card"><p>No operations yet. Log the operation first.</p><a class="btn" href="#/surg?s=ot&amp;e=new">+ Log an operation</a></div>`; };
const surgOther = s => `<a class="btn sm ghost" href="#/surg?s=${s}">Choose another operation</a>`;

/* ---------- 2. WHO surgical safety checklist ---------- */
SURGV.who = () => {
  if (!ROUTE.q.o) { $('#surgbody').innerHTML = surgPick('Choose the operation to fill its checklist.') + surgWhoSrc(); return; }
  const ot = surgCur(); if (!ot) { $('#surgbody').innerHTML = surgGone(); return; }
  const c = surgCheckOf(surgData(D, false), ot.id);
  $('#surgbody').innerHTML = `<div id="sw_head"></div><div id="sw_safety" role="status"></div><p><b id="sw_prog"></b> <span class="small muted">Tap an answer to select it, tap again to clear it. Saved as you go.</span></p>
  <div id="sw_list">${SURG_WHO.phases.map(p => `<section class="card" data-ph="${esc(p.id)}" aria-label="${esc(p.title)}"><h3>${esc(p.title)}</h3><p class="small muted">${esc(p.who)}</p><p class="small"><b class="swn"></b></p><p class="warn swskip" role="status" hidden></p>
    ${p.items.map(i => `<div class="whoitem" data-k="${esc(i.key)}" role="group" aria-labelledby="sw_${esc(i.key)}"><p id="sw_${esc(i.key)}">${i.by ? '<span class="muted">' + esc(i.by) + ':</span> ' : ''}${esc(i.label)}</p><small class="whost"></small>
      <div class="whoopts">${i.options.map(([v, l]) => `<button type="button" class="whoopt" data-act="surgwho" data-k="${esc(i.key)}" data-v="${esc(v)}" aria-pressed="false">${esc(l)}</button>`).join('')}</div></div>`).join('')}</section>`).join('')}</div>
  <div class="card form"><label>Note (optional)<textarea id="sw_note" rows="2" maxlength="1000">${esc(c ? c.note : '')}</textarea></label></div>
  ${surgWhoSrc()}${surgOther('who')}`;
  $('#sw_note').addEventListener('input', e => { const o = surgCur(); if (!o) return; const ch = surgCheckFor(D, o, surgNow()); ch.note = e.target.value; ch.edited = surgNow(); Store.save(); });
  surgWhoPaint();
};
const surgWhoSrc = () => `<p class="tiny muted">${esc(SURG_WHO.note)}</p><p class="tiny muted">Source: ${esc(SURG_WHO.src)}</p>`;
/* Refreshes everything that can change without rebuilding the answer buttons, so scroll position and focus stay. */
function surgWhoPaint() {
  const ot = surgCur(), c = surgCheckOf(surgData(D, false), ot.id), p = P(ot.pid), saf = surgSafety(p), clash = surgAllergyClash(c, p), w = surgWhoProgress(SURG_WHO, c), skip = surgWhoSkips(SURG_WHO, c);
  const put = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
  put($('#sw_head'), surgHead(ot));
  put($('#sw_safety'), `${clash.length ? `<p class="warn" id="sw_clash"><b>Check the allergy answer.</b> "Known allergy" is answered No, but this patient's record lists: ${esc(clash.join('; '))}.</p>` : ''}${saf.length ? `<p class="small"><b>Recorded allergies and safety flags</b></p><div class="flags" id="sw_flags">${saf.map(f => `<span class="flag">${esc(f)}</span>`).join('')}</div>`
    : `<p class="small muted" id="sw_noflags">${p ? 'No drug allergy or safety flag is recorded in the app for this patient. Ask and check the case sheet.' : 'No patient linked, so recorded allergies cannot be shown.'}</p>`}`);
  $('#sw_prog').textContent = w.n + ' of ' + w.total + ' answered';
  for (const ph of w.phases) {
    const box = $(`#sw_list [data-ph="${ph.id}"]`), t = c && c.times[ph.id];
    $('.swn', box).textContent = ph.done ? 'Complete' + (t ? ': ' + fmt(t) + ', ' + new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '') : ph.n + ' of ' + ph.total + ' answered';
    const sk = $('.swskip', box); sk.hidden = !skip[ph.id]; sk.textContent = skip[ph.id] ? 'Started before this was complete: ' + skip[ph.id].join(', ') + '.' : '';
  }
  for (const i of SURG_WHO.phases.flatMap(x => x.items)) {
    const row = $(`#sw_list [data-k="${i.key}"].whoitem`), a = surgAns(i, c), st = $('.whost', row);
    row.classList.toggle('open', !a); st.textContent = a ? 'Answered' : 'Not answered yet'; st.className = 'whost ' + (a ? 'muted' : 'err');
    $$('.whoopt', row).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === a)));
  }
  const nt = $('#sw_note'); if (nt && document.activeElement !== nt && nt.value !== (c ? c.note : '')) nt.value = c ? c.note : '';
}
ACT.surgwho = el => { const ot = surgCur(); if (!ot) return render(); surgWhoTap(SURG_WHO, D, ot, el.dataset.k, el.dataset.v, surgNow()); Store.save(); surgWhoPaint(); };

/* ---------- 3. Operation note ---------- */
SURGV.note = () => {
  if (!ROUTE.q.o) { $('#surgbody').innerHTML = surgPick('Choose the operation to write or print its note.'); return; }
  const m = surgData(D, false), ot = surgCur(); if (!ot) { $('#surgbody').innerHTML = surgGone(); return; }
  const saved = surgOf(m, 'notes', ot.id).sort((a, b) => surgStr(b.at).localeCompare(surgStr(a.at))), ex = ROUTE.q.e === 'new' ? null : ROUTE.q.e ? saved.find(n => n.id === ROUTE.q.e) || null : saved[0] || null;
  const n = ex || { preop: surgDxNames(ot.dx) }, cs = surgOf(m, 'comps', ot.id), s = surgNote(n, ot, P(ot.pid), { comps: cs, check: surgCheckOf(m, ot.id), cls: surgCls() });
  const auto = s.head.filter(([k]) => !['Reference', 'Age / sex', 'Side', 'Procedure'].includes(k)).concat(s.secs.filter(([k]) => /^(Blood loss|Instrument|Complications)/.test(k)));
  $('#surgbody').innerHTML = `${surgHead(ot)}
  ${saved.length > 1 || (saved.length && !ex) ? `<div class="card"><h3>Saved notes</h3><div class="list">${saved.map(x => `<a class="li" href="${esc(surgHref({ s: 'note', o: ot.id, e: x.id }))}"><div><b>Operation note</b><small>Saved ${surgStamp(x.edited) || surgStamp(x.at) ? esc(fmt(surgStamp(x.edited) ? x.edited : x.at)) : ''}</small></div>${ex && ex.id === x.id ? '<span class="badge">open</span>' : ''}</a>`).join('')}</div></div>` : ''}
  <div class="card"><h3>From the OT log</h3><table class="tbl" id="sn_auto"><tbody>${auto.map(([k, v]) => `<tr><td>${esc(k)}</td><td style="overflow-wrap:anywhere">${Array.isArray(v) ? v.map(esc).join('<br>') : esc(k === 'Date' && ot.date ? fmt(v) : v)}</td></tr>`).join('')}</tbody></table>
    <div class="surgacts"><a class="btn ghost" href="${esc(surgHref({ s: 'ot', e: ot.id }))}">Edit operation</a><a class="btn ghost" href="${esc(surgHref({ s: 'who', o: ot.id }))}">WHO checklist</a><a class="btn ghost" href="${esc(surgHref({ s: 'ot', o: ot.id }))}">Complications</a></div></div>
  <div class="card form" id="sn_form" data-draft><h3>${ex ? 'Edit operation note' : 'New operation note'}</h3>
    ${SURG_NOTE_FIELDS.map(([k, l, r]) => `<label>${esc(l)}${r ? `<textarea id="sn_${k}" rows="${r}" maxlength="8000">${esc(n[k] || '')}</textarea>` : `<input id="sn_${k}" maxlength="300" autocomplete="off" value="${esc(n[k] || '')}">`}</label>`).join('')}
    <div class="actions"><button class="btn" data-act="surgnsave" data-o="${esc(ot.id)}" data-id="${esc(ex ? ex.id : uid())}">Save note</button></div></div>
  <div class="card form"><h3>Print</h3><label class="check"><input type="checkbox" id="sn_ident" data-act="surgident"${surgIdent ? ' checked' : ''}> <span>Include identifiers (name, UHID) for this print only</span></label>
    ${surgIdent ? SURG_IDENT_ON : SURG_IDENT_OFF}
    <div class="actions"><button class="btn ghost" data-act="surgnprev">Preview</button><button class="btn ghost" data-act="surgnprint">🖨 Print</button></div></div>
  <div class="card" id="sn_prev" hidden></div>
  <div class="btnrow">${surgOther('note')}${ex ? `<button class="btn sm ghost danger" data-act="surgndel" data-id="${esc(ex.id)}">Delete note</button>` : ''}</div>`;
};
const surgNoteForm = () => Object.fromEntries(SURG_NOTE_FIELDS.map(([k]) => [k, val('sn_' + k)]));
function surgNoteDoc(ident) {
  const m = surgData(D, false), ot = surgCur(), p = P(ot.pid), comps = surgOf(m, 'comps', ot.id), n = surgNoteForm(), leaks = ident ? [] : surgLeaks(surgNoteTexts(n, ot, comps), p);
  const s = surgNote(n, ot, p, { ident, comps, check: surgCheckOf(m, ot.id), cls: surgCls(), dept: 'General Surgery' });
  const body = b => Array.isArray(b) ? `<ul>${b.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(b)}</p>`;
  const html = `<h1>${esc(s.title)}</h1><table>${s.head.map(([k, v]) => `<tr><th>${esc(k)}</th><td style="overflow-wrap:anywhere">${esc(k === 'Date' && ot.date ? fmt(v) : v)}</td></tr>`).join('')}</table>
    ${s.secs.map(([h, b]) => `<h2>${esc(h)}</h2>${body(b)}`).join('')}
    <p style="margin-top:14px">${ident ? 'Contains patient identifiers.' : leaks.length ? 'Reference ' + esc(surgRef(ot)) + '. Free text may identify the patient (' + esc(leaks.join(', ')) + ').' : 'De-identified copy (reference ' + esc(surgRef(ot)) + ').'} Personal training record. Prepared ${esc(fmt(today()))}.</p><div class="sig"><span>Resident</span><span>Surgeon</span><span>Consultant</span></div>`;
  return { html, leaks };
}
const surgPrevOff = () => { const b = $('#sn_prev'); if (b) { b.hidden = true; b.innerHTML = ''; delete b.dataset.ident; } };
function surgPreview(scroll) {
  if (!surgCur()) return render();
  const d = surgNoteDoc(surgIdent), b = $('#sn_prev'); b.hidden = false; if (surgIdent) b.dataset.ident = '1'; else delete b.dataset.ident;
  b.innerHTML = `${d.leaks.length ? `<p class="small warn" id="sn_leak">The patient's name or UHID may appear in: ${esc(d.leaks.join(', '))}. Remove it for a de-identified copy.</p>` : ''}<div class="mdprint">${d.html}</div>`;
  if (scroll) b.scrollIntoView({ block: 'start' });
}
ACT.surgnprev = () => surgPreview(true);
ACT.surgnprint = async () => {
  if (!surgCur()) return render();
  const ident = surgIdent, d = surgNoteDoc(ident), key = surgIdentKey;
  if (d.leaks.length && !(await uiConfirm('The patient\'s name or UHID may appear in: ' + d.leaks.join(', ') + '. This copy may not be de-identified. Print anyway?', { ok: 'Print anyway' }))) return;
  if (!D || ROUTE.path !== 'surg' || surgIdentKey !== key) return;   /* left or locked while the question was open */
  const pr = $('#print'), no = ++surgPrintNo; pr.innerHTML = d.html; pr.dataset.src = 'surg';
  /* delayed: some mobile browsers fire afterprint before the print dialog has captured the page */
  addEventListener('afterprint', () => setTimeout(() => { if (no === surgPrintNo) surgClearPrint(); }, 1500), { once: true });
  window.print();
  surgIdentOff(); const b = $('#sn_prev'); if (b && b.dataset.ident) surgPrevOff();
};
ACT.surgident = async el => {
  const key = surgIdentKey;
  if (el.checked && !(await uiConfirm('Print the patient\'s name and UHID on this operation note? Only for this print.', { ok: 'Include' }))) { el.checked = false; return; }
  if (!D || surgIdentKey !== key || !el.isConnected) return;
  surgIdent = el.checked; const h = $('#sn_identhint'); if (h) h.outerHTML = surgIdent ? SURG_IDENT_ON : SURG_IDENT_OFF;
  const b = $('#sn_prev'); if (b && !b.hidden) surgPreview(false);
};
ACT.surgnsave = el => {
  const m = surgData(D, true), ot = surgOt(m, el.dataset.o), n = surgNoteForm(); if (!ot) return toast('This operation is no longer in the log');
  if (!Object.entries(n).some(([k, v]) => v && k !== 'preop')) return toast('The note is empty');
  let ex = m.notes.find(x => x.id === el.dataset.id); const isNew = !ex, now = surgNow();
  if (!ex) { ex = { id: el.dataset.id, pid: ot.pid, otId: ot.id, at: now }; m.notes.push(ex); }
  Object.assign(ex, n, { pid: ot.pid, edited: now }); Store.save(); toast('Operation note saved'); surgDirty = false; surgIdentOff(); surgPrevOff();
  if (isNew) location.replace(surgHref({ s: 'note', o: ot.id, e: ex.id }));
};
ACT.surgndel = async el => { if (!(await uiConfirm('Delete this operation note?'))) return; const m = surgData(D, true); m.notes = m.notes.filter(x => x.id !== el.dataset.id); Store.save(); toast('Note deleted'); surgGo({ s: 'ot' }); };

/* ---------- 4. Calculators ---------- */
SURGV.calc = () => {
  const C = surgPack().calculators || {}, id = typeof ROUTE.q.c === 'string' && Object.prototype.hasOwnProperty.call(C, ROUTE.q.c) ? ROUTE.q.c : '';
  if (!id) {
    $('#surgbody').innerHTML = `<div class="card"><h3>Calculators</h3><div class="list">${Object.entries(C).map(([k, c]) => `<a class="li" href="${esc(surgHref({ s: 'calc', c: k }))}"><div><b>${esc(c.full)}</b><small>${esc(String(c.src || '').split(/[.;]/)[0])}</small></div><span class="badge">open</span></a>`).join('')}</div></div>`;
    return;
  }
  const c = C[id], bools = c.inputs.every(i => i.type === 'bool'), burns = id === 'BurnsTBSA';
  const field = i => i.type === 'bool' ? `<label class="check"><input type="checkbox" class="scin" data-k="${esc(i.key)}"> <span>${esc(i.label)}${i.points ? ' <small class="muted">(+' + esc(i.points) + ')</small>' : ''}</span></label>`
    : i.type === 'select' ? `<label>${esc(i.label)}<select class="scin" data-k="${esc(i.key)}"><option value="">Choose…</option>${optList(i.options)}</select></label>`
      : `<label>${esc(i.label)}<input class="scin" data-k="${esc(i.key)}" type="number" inputmode="decimal" step="any" min="0"></label>`;
  $('#surgbody').innerHTML = `<div class="card form" id="scform"><h3>${esc(c.full)}</h3>
    ${burns ? '<p class="warn">Adults only. Not for children (use Lund-Browder). Regions left blank count as 0%.</p>' : ''}
    ${id === 'Parkland' ? '<p class="warn">Adults only. Not for children: use your paediatric burns protocol (maintenance fluid and a different urine target).</p>' : ''}
    ${c.inputs.map(field).join('')}
    ${bools ? '<label class="check"><input type="checkbox" id="sc_none"> <span><b>None of these</b> is present</span></label>' : ''}
    <div class="calc" id="sc_res" aria-live="polite"></div><p class="tiny muted">Source: ${esc(c.src || '')}</p></div>
  <a class="btn ghost sm" href="#/surg?s=calc">← All calculators</a>`;
  const run = e => {
    const none = $('#sc_none');
    if (e && none) { if (e.target === none && none.checked) $$('.scin').forEach(x => { x.checked = false; }); else if (e.target !== none && e.target.checked) none.checked = false; }
    const v = {}; let bad = false; $$('.scin').forEach(x => { v[x.dataset.k] = x.type === 'checkbox' ? x.checked : x.value; if (x.validity.badInput) bad = true; });
    const r = bad ? { err: 'Enter a number' } : surgCalc(id, c, v, !!(none && none.checked));
    $('#sc_res').innerHTML = r.err ? `<b id="sc_score" class="err">${esc(r.err)}</b>` : r.incomplete ? `<b id="sc_score">Incomplete</b><br><span id="sc_band">${esc(r.incomplete)}</span>` : `<b id="sc_score">${esc(r.main)}</b>${r.band ? `<br><span id="sc_band">${esc(r.band)}</span>` : ''}`;
  };
  $('#scform').addEventListener('input', run); run();
};

/* ---------- 5. Formulary (read-only) ---------- */
SURGV.form = () => {
  $('#surgbody').innerHTML = `<div class="card form"><div class="grid2"><label>Search<input id="sf_q" type="search" placeholder="Drug or class"></label><label>Weight (kg, optional)<input id="sf_w" type="number" inputmode="decimal" min="0" step="any"></label></div><p class="small err" id="sf_err" role="status"></p>
    <p class="tiny muted">Adult doses from the Surgery pack, each with its source. Read-only: check the current guideline and the patient before prescribing.</p></div><div id="sf_list"></div>`;
  const f = () => { const q = val('sf_q').toLowerCase(), w = medNum('kg', $('#sf_w').validity.badInput ? 'x' : val('sf_w')); $('#sf_err').textContent = w.err || '';
    $('#sf_list').innerHTML = surgPack().formulary.filter(d => !q || (d.name + ' ' + d.cls).toLowerCase().includes(q)).map(d => surgDrugCard(d, w.err ? null : w.v)).join('') || empty('No drug matches'); };
  $('#sf_q').oninput = f; $('#sf_w').oninput = f; f();
};
function surgDrugCard(d, w) {
  const dd = w ? surgWtDose(d, w) : null, mx = surgMaxText(d);
  return `<details class="drug" data-id="${esc(d.id)}"><summary><b>${esc(d.name)}</b> <small>${esc(d.cls)}</small>${dd ? `<div class="calc">${esc(w)} kg → <b>${esc(dd.text)}</b>${dd.capped ? ' <span class="badge" style="white-space:normal">capped: ' + esc(mx) + '</span>' : ''}</div>` : ''}</summary>
  <p><b>Adult:</b> ${esc(d.adult)}</p>${d.kg ? `<p class="sfkg"><b>Weight-based:</b> ${esc(medDoseText(d))}${mx ? ' (' + esc(mx) + ')' : ''}</p>` : mx ? `<p class="sfkg"><b>Ceiling:</b> ${esc(mx)}</p>` : ''}
  ${d.notes ? `<p><b>Notes:</b> ${esc(d.notes)}</p>` : ''}${d.monitor ? `<p><b>Monitor:</b> ${esc(d.monitor)}</p>` : ''}<p class="tiny muted">Source: ${esc(d.src || '')}</p></details>`;
}
