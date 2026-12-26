/* ===== Obstetrics & Gynaecology workflows (W4 Session B) — behind Settings → Beta departments + OBG selected =====
   Home, pregnancy + ANC visits, WHO Labour Care Guide, deliveries (labour room log with the linked logbook entry),
   PPH tracker, calculators, formulary. Data: D.obg (obg-core.js); clinical content: the OBG pack (depts/obg*.js) and
   OBG_FLOW (depts/obg-flow.js). No threshold, dose or schedule is typed in this file.
   With Beta off or another department selected the route redirects to More and the tile is hidden.
   Delivery and PPH prints are de-identified by default; "include identifiers" is for one print and resets on leaving. */

const obgOn = () => !!(D && D.settings && D.settings.betaDepts === true && activeDept() === 'obg');
const obgPack = () => getDept('obg');
const obgCls = () => obgPack().classifications;
const obgCalcs = () => obgPack().calculators || {};
const obgFlow = () => (typeof OBG_FLOW !== 'undefined' && OBG_FLOW ? OBG_FLOW : {});
const obgNow = () => new Date().toISOString();
const obgLocalNow = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); };
/* Also used by sync (obgAfterMerge), so it names the OBG pack and not the active department. */
const obgCtx = () => ({ now: obgNow(), today: today(), local: obgLocalNow(), procedures: obgPack().procedures, cls: obgCls(), calc: obgCalcs(), flow: obgFlow().delivery || {}, anc: obgFlow().anc || {}, cat: proc => (obgPack().procedures.find(p => p[0] === proc) || [, 'Other'])[1], year: residencyYear });
const OBG_SECS = [['home', 'Home'], ['anc', 'ANC'], ['lcg', 'Labour'], ['del', 'Deliveries'], ['pph', 'PPH'], ['calc', 'Calculators'], ['form', 'Formulary']];
const OBG_STEP_GROUPS = [['detect', 'Detect'], ['first', 'First response'], ['bundle', 'Treatment bundle'], ['escalate', 'If bleeding continues'], ['refractory', 'Refractory bleeding']];
const OBG_LCG_SECS = [['support', 'Supportive care'], ['baby', 'Care of the baby'], ['woman', 'Care of the woman'], ['labour', 'Labour progress'], ['meds', 'Medication']];
let obgIdent = false, obgIdentKey = null, obgDirty = false, obgPrintNo = 0, obgTimer = null, obgRiskSel = [];
function obgStopTimer() { if (obgTimer) { clearInterval(obgTimer); obgTimer = null; } }
function obgReset() { obgIdent = false; obgIdentKey = null; obgDirty = false; obgClearPrint(); obgStopTimer(); }
/* A printed summary never lingers in the DOM: cleared after printing, on leaving the route and on lock. */
function obgClearPrint() { const p = document.getElementById('print'); if (p && p.dataset.src === 'obg') { p.innerHTML = ''; delete p.dataset.src; } }
/* Sync calls this before re-rendering with changes from the other phone. True = keep the screen (unsaved typing). */
function obgHold() { return ROUTE.path === 'obg' && !!$('#obgbody') && obgDirty; }
const OBG_IDENT_OFF = '<p class="tiny muted" id="ob_identhint">De-identified by default: the print shows age and an internal reference, not name or UHID.</p>';
const OBG_IDENT_ON = '<p class="small warn" id="ob_identhint">Identifiable: name and UHID will be printed. Keep the printout within the clinical team.</p>';

const obgHref = o => '#/obg?' + new URLSearchParams(Object.entries(o).filter(([, v]) => v));
const obgGo = o => { const h = obgHref(o); obgDirty = false; if (location.hash === h) render(); else go(h); };
const obgM = () => obgData(D, false);
const obgPtName = pid => { const p = pid && P(pid); return p ? ptLabel(p) : ''; };
const obgPtLine = p => p ? [ptLabel(p), p.age ? p.age + ' y' : ''].filter(Boolean).join(' · ') : '';
const obgGaNow = pr => obgGaDays(pr, today(), obgCalcs());
const obgGpla = pr => ['G', 'P', 'L', 'A'].map((k, i) => k + (pr[['g', 'p', 'l', 'a'][i]] ?? '–')).join(' ');
const obgPregLabel = pr => [obgPtName(pr.pid) || 'Patient not in the app', 'EDD ' + (pr.edd ? fmt(pr.edd) : '?')].join(' · ');
const obgNum = (id, opts) => `<input id="${id}" type="number" inputmode="decimal" step="any" min="0"${opts || ''}>`;
const obgBad = id => { const e = document.getElementById(id); return e && e.validity && e.validity.badInput ? 'x' : val(id); };
const obgSrc = s => s ? `<p class="tiny muted">Source: ${esc(s)}</p>` : '';
const obgGone = (what, s) => `<div class="card"><p>This ${esc(what)} is no longer in the app.</p><a class="btn sm ghost" href="${esc(obgHref({ s }))}">Back</a></div>`;

function vObg() {
  if (!obgOn()) return go('#/more');
  obgStopTimer();
  const s = OBG_SECS.some(x => x[0] === ROUTE.q.s) ? ROUTE.q.s : 'home', key = (s === 'del' || s === 'pph') ? s + '|' + (ROUTE.q.o || ROUTE.q.x || '') : null;
  if (key !== obgIdentKey) { obgIdent = false; obgClearPrint(); }
  obgIdentKey = key; obgDirty = false;
  setTitle('OBG');
  main().innerHTML = `<div id="obgwrap"><p class="small muted">MS Obstetrics &amp; Gynaecology <span class="badge">Beta</span></p>
  <nav class="chips scroll" aria-label="OBG sections">${OBG_SECS.map(([k, l]) => `<a class="chip${k === s ? ' on' : ''}"${k === s ? ' aria-current="page"' : ''} href="${esc(obgHref({ s: k }))}">${esc(l)}</a>`).join('')}</nav><div id="obgbody"></div></div>`;
  const nv = $('#obgwrap nav'), cur = $('.chip.on', nv); nv.scrollLeft = cur.offsetLeft - nv.offsetLeft - 60;
  OBGV[s]();
  const dirty = e => { if (e.target.closest('[data-draft]')) obgDirty = true; };
  $('#obgwrap').addEventListener('input', dirty);
  $('#obgwrap').addEventListener('click', e => { if (e.target.closest('button.chip')) dirty(e);
    const a = e.target.closest('a[href]'); if (!a || !obgDirty) return;
    e.preventDefault(); uiConfirm('Leave without saving? What you typed on this screen will be lost.', { ok: 'Leave' }).then(y => { if (y) { obgDirty = false; go(a.getAttribute('href')); } }); });
  $('#obgwrap').addEventListener('change', dirty);
}
const OBGV = {};

/* ---------- Home ---------- */
OBGV.home = () => {
  const m = obgM(), act = m.pregs.filter(p => p.status === 'active').sort((a, b) => a.edd.localeCompare(b.edd));
  const open = m.lcg.filter(l => !m.dels.some(d => d.pregId && d.pregId === l.pregId));
  $('#obgbody').innerHTML = `<div class="obgtiles" id="oh_tiles">${OBG_SECS.slice(1).map(([k, l]) => `<a href="${esc(obgHref({ s: k }))}">${esc(l === 'Labour' ? 'Labour (LCG)' : l)}</a>`).join('')}</div>
  <div class="card"><h3>Current pregnancies (${act.length})</h3><div class="list" id="oh_pregs">${act.map(pr => { const ga = obgGaNow(pr);
    return `<div class="li obgli"><b>${esc(obgPtName(pr.pid) || 'Patient not in the app')}</b><small>${ga != null ? 'GA ' + esc(obgWd(ga)) + ' · ' : ''}EDD ${esc(pr.edd ? fmt(pr.edd) : 'not set')} · ${esc(obgGpla(pr))}</small>${pr.risks.length ? `<div>${pr.risks.map(r => `<span class="tag">${esc(r)}</span>`).join(' ')}</div>` : ''}
    <div class="obgacts"><a class="btn ghost" href="${esc(obgHref({ s: 'anc', g: pr.id }))}">ANC</a><a class="btn ghost" href="${esc(obgHref({ s: 'lcg', g: pr.id }))}">Labour</a><a class="btn ghost" href="${esc(obgHref({ s: 'del', e: 'new', g: pr.id }))}">Delivery</a></div></div>`; }).join('') || empty('No current pregnancies', 'Register one from ANC')}</div>
  <a class="btn" style="width:100%;margin-top:8px" href="#/obg?s=anc&amp;e=new">+ Register a pregnancy</a></div>
  ${open.length ? `<div class="card"><h3>Labours on the Labour Care Guide</h3><div class="list">${open.map(l => `<a class="li" href="${esc(obgHref({ s: 'lcg', l: l.id }))}"><div><b>${esc(obgPtName(l.pid) || 'Patient')}</b><small>Active phase from ${esc(l.activeAt.replace('T', ' '))} · ${l.obs.length} observation${l.obs.length === 1 ? '' : 's'}</small></div></a>`).join('')}</div></div>` : ''}`;
};

/* ---------- Pregnancy + ANC ---------- */
OBGV.anc = () => { if (ROUTE.q.e) return obgPregForm(); if (ROUTE.q.g && ROUTE.q.v) return obgAncForm(); if (ROUTE.q.g) return obgPregView(); obgPregList(); };
function obgPregList() {
  const m = obgM(), L = m.pregs.slice().sort((a, b) => (a.status === b.status ? b.edd.localeCompare(a.edd) : a.status === 'active' ? -1 : 1));
  $('#obgbody').innerHTML = `<a class="btn" style="width:100%" href="#/obg?s=anc&amp;e=new">+ Register a pregnancy</a>
  <div class="list" id="oa_list">${L.map(pr => { const ga = obgGaNow(pr); return `<a class="li obgli" href="${esc(obgHref({ s: 'anc', g: pr.id }))}"><b>${esc(obgPtName(pr.pid) || 'Patient not in the app')}</b><small>${pr.status === 'active' ? (ga != null ? 'GA ' + esc(obgWd(ga)) + ' · ' : '') : 'Closed · '}EDD ${esc(pr.edd ? fmt(pr.edd) : '?')} · ${esc(obgGpla(pr))} · ${obgOfPreg(m, 'ancs', pr.id).length} visit(s)</small></a>`; }).join('') || empty('No pregnancies yet')}</div>`;
}
const obgRiskChips = off => obgRiskSel.length ? obgRiskSel.map((r, i) => `<span class="tag">${esc(r)}${off ? '' : ` <button type="button" class="link" data-act="obgriskrm" data-i="${i}" aria-label="Remove ${esc(r)}">×</button>`}</span>`).join(' ') : '<span class="small muted">None added</span>';
const obgDxOpts = () => { const pk = obgPack(), cats = pk.dxCategories || {}; return Object.keys(cats).map(c => `<optgroup label="${esc(cats[c])}">${pk.diagnoses.map((d, i) => [d, i]).filter(([d]) => d.cat === c).map(([d, i]) => `<option value="${i}">${esc(d.name)}</option>`).join('')}</optgroup>`).join(''); };
ACT.obgriskadd = () => { const i = val('op_dxs'); if (i === '') return toast('Choose a risk factor'); const d = obgPack().diagnoses[+i]; if (!d) return; if (!obgRiskSel.includes(d.name)) obgRiskSel.push(d.name); $('#op_risks').innerHTML = obgRiskChips(); $('#op_dxs').value = ''; obgDirty = true; };
ACT.obgriskrm = el => { obgRiskSel.splice(+el.dataset.i, 1); $('#op_risks').innerHTML = obgRiskChips(); obgDirty = true; };
function obgPregForm() {
  const isNew = ROUTE.q.e === 'new', m = obgM(), ex = isNew ? null : obgFind(m, 'pregs', ROUTE.q.e), A = obgFlow().anc || {};
  if (!isNew && !ex) { $('#obgbody').innerHTML = obgGone('pregnancy', 'anc'); return; }
  const o = ex || { pid: P(ROUTE.q.p) ? ROUTE.q.p : '', dating: 'lmp', schedule: A.defaultSchedule || '', risks: [] };
  obgRiskSel = (o.risks || []).slice();
  const sch = Object.entries(A.schedules || {});
  $('#obgbody').innerHTML = `<div class="card form" id="op_form" data-draft><h3>${ex ? 'Edit pregnancy' : 'Register a pregnancy'}</h3>
    <label>Patient<select id="op_pid">${optList([['', 'Choose…'], ...D.patients.slice().reverse().map(p => [p.id, ptLabel(p)])], o.pid)}</select></label>
    ${D.patients.length ? '' : '<p class="small warn">Add the patient first (Patients → Add), then register the pregnancy.</p>'}
    <fieldset><legend>Dating</legend>${chips('op_dating', [['lmp', 'By LMP'], ['usg', 'By dating scan (EDD)']], o.dating)}
    <div id="op_lmpw"><div class="grid2"><label>LMP<input id="op_lmp" type="date" max="${today()}" value="${esc(o.lmp || '')}"></label><label>Cycle (days, optional)<input id="op_cycle" type="number" inputmode="numeric"${(A.cycleDays || {}).min != null ? ` min="${esc(A.cycleDays.min)}"` : ''}${(A.cycleDays || {}).max != null ? ` max="${esc(A.cycleDays.max)}"` : ''} value="${esc(o.cycle ?? '')}"></label></div></div>
    <div id="op_usgw"><label>EDD from the dating scan<input id="op_usg" type="date" value="${esc(o.usgEdd || '')}"></label></div>
    <p class="small" id="op_edd" role="status"></p><p class="small err" id="op_err" role="status"></p></fieldset>
    <div class="grid4"><label>Gravida<input id="op_g" type="number" inputmode="numeric" min="1" value="${esc(o.g ?? '')}"></label><label>Para<input id="op_p" type="number" inputmode="numeric" min="0" value="${esc(o.p ?? '')}"></label><label>Living<input id="op_l" type="number" inputmode="numeric" min="0" value="${esc(o.l ?? '')}"></label><label>Abortions<input id="op_a" type="number" inputmode="numeric" min="0" value="${esc(o.a ?? '')}"></label></div>
    <fieldset><legend>Risk factors</legend><label>From the OBG diagnosis list<select id="op_dxs"><option value="">Choose…</option>${obgDxOpts()}</select></label><div class="btnrow"><button type="button" class="btn sm ghost" data-act="obgriskadd">+ Add risk factor</button></div><div id="op_risks">${obgRiskChips()}</div></fieldset>
    <label>ANC schedule<select id="op_sch">${optList(sch.map(([k, v]) => [k, v.name]), o.schedule)}</select></label><p class="tiny muted" id="op_schsrc"></p>
    <label>Notes (stay in the app)<textarea id="op_notes" rows="2" maxlength="2000">${esc(o.notes || '')}</textarea></label>
    <div class="actions"><a class="btn ghost" href="${esc(ex ? obgHref({ s: 'anc', g: ex.id }) : '#/obg?s=anc')}">Cancel</a><button class="btn" data-act="obgpsave" data-id="${esc(ex ? ex.id : uid())}">Save</button></div>
    ${ex ? `<div class="btnrow"><button class="btn sm ghost" data-act="obgpstatus" data-id="${esc(ex.id)}">${ex.status === 'active' ? 'Close this pregnancy' : 'Reopen this pregnancy'}</button><button class="btn sm ghost danger" data-act="obgpdel" data-id="${esc(ex.id)}">Delete pregnancy</button></div>` : ''}</div>`;
  const upd = () => {
    const usg = getChips('op_dating') === 'usg'; $('#op_lmpw').hidden = usg; $('#op_usgw').hidden = !usg;
    const t = obgPregClean(obgPregData()), err = obgPregErr(t, today(), obgCalcs(), A, !ex || ex.status === 'active'), ga = err ? null : obgGaDays(t, today(), obgCalcs());
    $('#op_edd').textContent = err ? '' : 'EDD ' + fmt(t.edd) + (ga != null ? ' · GA today ' + obgWd(ga) : '') + (t.warn ? ' · ' + t.warn : '');
    $('#op_err').textContent = err && err !== 'Choose the patient' && (t.lmp || t.usgEdd) ? err : '';
    const sc = (A.schedules || {})[val('op_sch')]; $('#op_schsrc').textContent = sc ? 'Source: ' + sc.src : '';
  };
  $('#op_form').addEventListener('input', upd); $('#op_form').addEventListener('change', upd); $('#op_form').addEventListener('click', () => setTimeout(upd)); upd();
}
const obgPregData = () => ({ pid: val('op_pid'), dating: getChips('op_dating') || 'lmp', lmp: val('op_lmp'), cycle: obgBad('op_cycle'), usgEdd: val('op_usg'), g: obgBad('op_g'), p: obgBad('op_p'), l: obgBad('op_l'), a: obgBad('op_a'), risks: obgRiskSel.slice(), schedule: val('op_sch'), notes: val('op_notes') });
ACT.obgpsave = el => {
  const r = obgSavePreg(D, el.dataset.id, obgPregData(), obgCtx()); if (r.err) return toast(r.err, 4000);
  Store.save(); toast(r.warn ? 'Pregnancy saved. ' + r.warn : 'Pregnancy saved', r.warn ? 4000 : 2200); obgGo({ s: 'anc', g: r.preg.id });
};
ACT.obgpstatus = el => { const pr = obgFind(obgData(D, true), 'pregs', el.dataset.id); if (!pr) return render(); pr.status = pr.status === 'active' ? 'closed' : 'active'; pr.updatedAt = obgNow(); Store.save(); toast(pr.status === 'active' ? 'Pregnancy reopened' : 'Pregnancy closed'); obgGo({ s: 'anc', g: pr.id }); };
ACT.obgpdel = async el => {
  if (!(await uiConfirm('Delete this pregnancy with its ANC visits and Labour Care Guide? Deliveries and PPH records stay in the log.'))) return;
  const r = obgDeletePreg(D, el.dataset.id); if (r.err) return toast(r.err); Store.save(); toast('Pregnancy deleted'); obgGo({ s: 'anc' });
};
const obgStatusBadge = st => ({ done: '<span class="badge green">done</span>', due: '<span class="badge amber">due now</span>', overdue: '<span class="badge red">overdue</span>', upcoming: '<span class="badge">upcoming</span>' }[st] || '');
const obgPregHead = pr => { const ga = pr.status === 'active' ? obgGaNow(pr) : null, p = P(pr.pid);
  return `<div class="card" id="op_head"><h3 style="overflow-wrap:anywhere">${p ? esc(obgPtLine(p)) : '<span class="warn">Patient not in the app</span>'}</h3>
  <p><b>${ga != null ? 'GA today ' + esc(obgWd(ga)) : pr.status === 'active' ? 'GA not known' : 'Closed'}</b> · EDD ${esc(pr.edd ? fmt(pr.edd) : '?')} (${pr.dating === 'usg' ? 'dating scan' : 'LMP ' + esc(pr.lmp ? fmt(pr.lmp) : '?')})</p>
  <p class="small">${esc(obgGpla(pr))}</p>${pr.risks.length ? `<div>${pr.risks.map(r => `<span class="tag">${esc(r)}</span>`).join(' ')}</div>` : ''}</div>`; };
function obgPregView() {
  const m = obgM(), pr = obgFind(m, 'pregs', ROUTE.q.g); if (!pr) { $('#obgbody').innerHTML = obgGone('pregnancy', 'anc'); return; }
  const A = obgFlow().anc || {}, sc = obgSchedule(A, pr.schedule), visits = obgOfPreg(m, 'ancs', pr.id).sort((a, b) => b.date.localeCompare(a.date)), ga = pr.status === 'active' ? obgGaNow(pr) : null;
  const cts = obgContacts(sc, ga, visits), ur = obgField(obgFlow().lcg, 'urineProtein');
  $('#obgbody').innerHTML = `${obgPregHead(pr)}
  <div class="obgacts"><a class="btn" href="${esc(obgHref({ s: 'anc', g: pr.id, v: 'new' }))}">+ Add ANC visit</a><a class="btn ghost" href="${esc(obgHref({ s: 'anc', e: pr.id }))}">Edit pregnancy</a><a class="btn ghost" href="${esc(obgHref({ s: 'lcg', g: pr.id }))}">Labour</a><a class="btn ghost" href="${esc(obgHref({ s: 'del', e: 'new', g: pr.id }))}">Delivery</a></div>
  <div class="card"><h3>${esc(sc.name || 'ANC schedule')}</h3><div id="op_contacts">${cts.map(c => `<div class="obgct" data-c="${esc(c.id)}"><span><b>${esc(c.label)}</b><br><small class="muted">weeks ${esc(c.fromWk)}–${esc(c.toWk)}</small></span>${obgStatusBadge(c.status)}</div>`).join('') || '<p class="small muted">No schedule in the pack.</p>'}</div>${obgSrc(sc.src)}</div>
  <div class="card"><h3>ANC visits (${visits.length})</h3><div class="list" id="op_visits">${visits.map(v => { const al = obgAncAlerts(A, v), dg = (A.dangerSigns || []).filter(d => v.danger[d.id]);
    return `<a class="li obgli" href="${esc(obgHref({ s: 'anc', g: pr.id, v: v.id }))}"><b>${esc(fmt(v.date))}${v.ga != null ? ' · GA ' + esc(obgWd(v.ga)) : ''}</b>
    <small>${[v.sbp != null ? 'BP ' + v.sbp + '/' + v.dbp : '', v.wt != null ? v.wt + ' kg' : '', v.hb != null ? 'Hb ' + v.hb : '', v.urine ? 'Urine protein ' + (ur ? obgOptLabel(ur.options, v.urine) || v.urine : v.urine) : '', v.fh != null ? 'FH ' + v.fh + ' cm' : '', v.fhr != null ? 'FHR ' + v.fhr : ''].filter(Boolean).map(esc).join(' · ') || 'No values recorded'}</small>
    ${al.length ? `<div>${al.map(a => `<span class="badge red">${esc(a)}</span>`).join(' ')}</div>` : ''}${dg.length ? `<div><span class="badge red">Danger signs: ${esc(dg.map(d => d.label).join(', '))}</span></div>` : ''}</a>`; }).join('') || empty('No visits yet')}</div></div>`;
}
function obgAncForm() {
  const m = obgM(), pr = obgFind(m, 'pregs', ROUTE.q.g); if (!pr) { $('#obgbody').innerHTML = obgGone('pregnancy', 'anc'); return; }
  const isNew = ROUTE.q.v === 'new', ex = isNew ? null : obgFind(m, 'ancs', ROUTE.q.v); if (!isNew && !ex) { $('#obgbody').innerHTML = obgGone('visit', 'anc'); return; }
  const A = obgFlow().anc || {}, sc = obgSchedule(A, pr.schedule), v = ex || { date: today(), checks: {}, danger: {} }, ur = obgField(obgFlow().lcg, 'urineProtein');
  $('#obgbody').innerHTML = `${obgPregHead(pr)}<div class="card form" id="ov_form" data-draft><h3>${ex ? 'Edit ANC visit' : 'ANC visit'}</h3>
    <div class="grid2"><label>Date<input id="ov_date" type="date" max="${today()}" value="${esc(v.date)}"></label><label>Contact<select id="ov_ct">${optList([['', 'Automatic (by GA)'], ...(sc.contacts || []).map(c => [c.id, c.label])], v.contactId)}</select></label></div>
    <p class="small" id="ov_ga" role="status"></p>
    <div class="grid2"><label>BP systolic<input id="ov_sbp" type="number" inputmode="numeric" min="0" value="${esc(v.sbp ?? '')}"></label><label>BP diastolic<input id="ov_dbp" type="number" inputmode="numeric" min="0" value="${esc(v.dbp ?? '')}"></label></div>
    <div class="grid2"><label>Weight (kg)<input id="ov_wt" type="number" inputmode="decimal" step="any" min="0" value="${esc(v.wt ?? '')}"></label><label>Hb (g/dL)<input id="ov_hb" type="number" inputmode="decimal" step="any" min="0" value="${esc(v.hb ?? '')}"></label></div>
    <div class="grid2"><label>Urine protein<select id="ov_ur">${optList([['', 'Not done'], ...((ur && ur.options) || [])], v.urine)}</select></label><label>Fundal height (cm)<input id="ov_fh" type="number" inputmode="decimal" step="any" min="0" value="${esc(v.fh ?? '')}"></label></div>
    <label>FHR (/min)<input id="ov_fhr" type="number" inputmode="numeric" min="0" value="${esc(v.fhr ?? '')}"></label>
    <div id="ov_alerts" role="status"></div>
    <fieldset class="obgchk"><legend>Checks due at this visit</legend><div id="ov_checks"></div></fieldset>
    <fieldset class="obgchk"><legend>Danger signs</legend><label class="check"><input type="checkbox" id="ov_asked"${v.dangerAsked ? ' checked' : ''}> <span><b>Asked about danger signs</b></span></label>
      <p class="tiny muted">Tick any that are present:</p>${(A.dangerSigns || []).map(d => `<label class="check"><input type="checkbox" class="ovdg" data-k="${esc(d.id)}"${v.danger[d.id] ? ' checked' : ''}> <span>${esc(d.label)}</span></label>`).join('')}</fieldset>
    <label>Notes<textarea id="ov_notes" rows="2" maxlength="2000">${esc(v.notes || '')}</textarea></label>
    ${obgSrc(A.src)}
    <div class="actions"><a class="btn ghost" href="${esc(obgHref({ s: 'anc', g: pr.id }))}">Cancel</a><button class="btn" data-act="obgvsave" data-g="${esc(pr.id)}" data-id="${esc(ex ? ex.id : uid())}">Save visit</button></div>
    ${ex ? `<button class="btn sm ghost danger" data-act="obgvdel" data-id="${esc(ex.id)}" data-g="${esc(pr.id)}">Delete visit</button>` : ''}</div>`;
  const ticked = new Set(Object.keys(v.checks));
  const upd = () => {
    $$('.ovck').forEach(x => { if (x.checked) ticked.add(x.dataset.k); else ticked.delete(x.dataset.k); });
    const d = val('ov_date'), ga = medDateOk(d) ? obgGaDays(pr, d, obgCalcs()) : null;
    const prev = obgOfPreg(obgM(), 'ancs', pr.id).filter(x => x.id !== (ex && ex.id) && x.date && (x.date < d || (x.date === d && ex && x.at < ex.at)));
    const auto = ga != null ? obgContactFor(obgContacts(sc, ga, prev), ga) : null;
    $('#ov_ga').textContent = ga != null ? 'GA at this visit ' + obgWd(ga) + (auto && !val('ov_ct') ? ' · ' + auto.label : '') : '';
    const due = obgChecksDue(A.checks, ga, prev), box = $('#ov_checks'), h = due.map(c => c.id).join();
    if (box._h !== h) { box._h = h; box.innerHTML = due.map(c => `<label class="check"><input type="checkbox" class="ovck" data-k="${esc(c.id)}"${ticked.has(c.id) ? ' checked' : ''}> <span>${esc(c.label)}</span></label>`).join('') || '<p class="small muted">No checks listed for this gestation.</p>'; }
    const al = obgAncAlerts(A, { sbp: num('ov_sbp'), dbp: num('ov_dbp'), wt: num('ov_wt'), hb: num('ov_hb'), fh: num('ov_fh'), fhr: num('ov_fhr'), urine: val('ov_ur') });
    $('#ov_alerts').innerHTML = al.map(a => `<p class="warn">${esc(a)}</p>`).join('');
  };
  const num = id => { const x = val(id); return x === '' ? null : Number(x); };
  $('#ov_form').addEventListener('input', upd); $('#ov_form').addEventListener('change', upd); upd();
}
ACT.obgvsave = el => {
  const checks = {}, danger = {}; $$('.ovck').forEach(x => { if (x.checked) checks[x.dataset.k] = true; }); $$('.ovdg').forEach(x => { if (x.checked) danger[x.dataset.k] = true; });
  const m = obgM(), ex = obgFind(m, 'ancs', el.dataset.id);
  if (ex) for (const k of Object.keys(ex.checks)) if (!$$('.ovck').some(x => x.dataset.k === k)) checks[k] = true;   /* ticks not shown at the new date stay */
  const data = { date: val('ov_date'), contactId: val('ov_ct'), sbp: obgBad('ov_sbp'), dbp: obgBad('ov_dbp'), wt: obgBad('ov_wt'), hb: obgBad('ov_hb'), urine: val('ov_ur'), fh: obgBad('ov_fh'), fhr: obgBad('ov_fhr'), checks, danger, dangerAsked: $('#ov_asked').checked, notes: val('ov_notes') };
  const r = obgSaveAnc(D, el.dataset.id, el.dataset.g, data, obgCtx()); if (r.err) return toast(r.err, 4000);
  Store.save(); toast('Visit saved'); obgGo({ s: 'anc', g: el.dataset.g });
};
ACT.obgvdel = async el => { if (!(await uiConfirm('Delete this ANC visit?'))) return; const m = obgData(D, true); m.ancs = m.ancs.filter(x => x.id !== el.dataset.id); Store.save(); toast('Visit deleted'); obgGo({ s: 'anc', g: el.dataset.g }); };

/* ---------- Labour Care Guide ---------- */
OBGV.lcg = () => { if (ROUTE.q.l) return obgLcgView(); obgLcgList(); };
function obgLcgList() {
  const m = obgM(), L = m.lcg.slice().sort((a, b) => b.activeAt.localeCompare(a.activeAt)), act = m.pregs.filter(p => p.status === 'active'), g = obgFind(m, 'pregs', ROUTE.q.g);
  const pre = g || act[0], par = pre && pre.p != null ? (pre.p > 0 ? 'multip' : 'nullip') : '';
  $('#obgbody').innerHTML = `<div class="card form" id="ol_new" data-draft><h3>Start a labour</h3>
    ${act.length ? `<label>Pregnancy<select id="ol_preg">${optList(act.map(p => [p.id, obgPregLabel(p)]), pre ? pre.id : '')}</select></label>
    <label>Active phase started<input id="ol_at" type="datetime-local" value="${esc(obgLocalNow())}"></label>
    <fieldset><legend>Parity</legend>${chips('ol_par', [['nullip', 'Nulliparous'], ['multip', 'Multiparous']], par)}</fieldset>
    <p class="tiny muted">${esc((obgFlow().lcg || {}).src || '')}</p>
    <button class="btn" data-act="obglstart" data-id="${esc(uid())}">Start the Labour Care Guide</button>` : '<p class="small muted">Register the pregnancy first.</p><a class="btn sm" href="#/obg?s=anc&amp;e=new">+ Register a pregnancy</a>'}</div>
  <div class="card"><h3>Labours (${L.length})</h3><div class="list" id="ol_list">${L.map(l => `<a class="li" href="${esc(obgHref({ s: 'lcg', l: l.id }))}"><div><b>${esc(obgPtName(l.pid) || 'Patient')}</b><small>Active phase from ${esc(l.activeAt.replace('T', ' '))} · ${esc(l.parity === 'multip' ? 'multiparous' : 'nulliparous')} · ${l.obs.length} observation(s)</small></div></a>`).join('') || empty('None yet')}</div></div>`;
}
ACT.obglstart = el => {
  const r = obgSaveLcg(D, el.dataset.id, { pregId: val('ol_preg'), activeAt: val('ol_at'), parity: getChips('ol_par') }, obgCtx()); if (r.err) return toast(r.err, 4000);
  Store.save(); toast('Labour Care Guide started'); obgGo({ s: 'lcg', l: r.lcg.id });
};
const obgCell = (f, v) => f.type === 'select' ? obgOptLabel(f.options, v) || String(v) : String(v);
function obgLcgView() {
  const m = obgM(), L = obgFind(m, 'lcg', ROUTE.q.l); if (!L) { $('#obgbody').innerHTML = obgGone('labour', 'lcg'); return; }
  const F = obgFlow().lcg || {}, fields = F.fields || [], obs = obgSortObs(L.obs), now = obgLocalNow(), ss = obgSecondStage(F, L, obs, now), ca = obgCervixAlerts(F, obs, now, ss ? ss.start : ''), cid = obgCervixId(F);
  const fieldIn = f => f.type === 'select' ? `<label>${esc(f.label)}<select class="olin" data-k="${esc(f.id)}"><option value="">–</option>${optList(f.options || [])}</select></label>`
    : f.type === 'num' ? `<label>${esc(f.label)}${f.unit ? ' (' + esc(f.unit) + ')' : ''}<input class="olin" data-k="${esc(f.id)}" type="number" inputmode="decimal" step="any" min="0"></label>`
      : `<label>${esc(f.label)}<input class="olin" data-k="${esc(f.id)}" maxlength="200"></label>`;
  const status = [];
  if (ca.current) status.push(`<p class="${ca.current.alert ? 'warn' : 'small'}" id="ol_cx">Cervix ${esc(ca.current.cm)} cm since ${esc(ca.current.since.replace('T', ' '))}${ca.current.hours != null ? ' (' + esc(obgHm(ca.current.hours)) + ')' : ''}${ca.current.limit != null ? (ca.current.alert ? ': ALERT, at or past ' + esc(ca.current.limit) + ' h at the same dilatation' : ' · alert at ' + esc(ca.current.limit) + ' h') : ''}</p>`);
  if (ss) status.push(`<p class="${ss.alert ? 'warn' : 'small'}" id="ol_ss">Second stage from ${esc(ss.start.replace('T', ' '))}: ${esc(obgHm(ss.hours))}${ss.limit != null ? (ss.alert ? ' — ALERT, at or past ' + esc(ss.limit) + ' h (' + esc(L.parity === 'multip' ? 'multiparous' : 'nulliparous') + ')' : ' · alert at ' + esc(ss.limit) + ' h') : ''}</p>`);
  const secs = OBG_LCG_SECS.filter(([k]) => fields.some(f => f.section === k));
  const table = obs.length ? `<div class="obgtblw"><table class="obgtbl" id="ol_tbl"><thead><tr><th scope="col">Time</th>${obs.map(o => `<th scope="col">${esc(o.t.slice(11))}<br><small>${esc(fmt(o.t.slice(0, 10)).replace(/ \d{4}$/, ''))}</small></th>`).join('')}</tr></thead><tbody>
    ${secs.map(([k, l]) => `<tr class="obgsec"><td colspan="${obs.length + 1}">${esc(l)}</td></tr>` + fields.filter(f => f.section === k).map(f => `<tr><td>${esc(f.label)}${f.unit ? ' <small class="muted">' + esc(f.unit) + '</small>' : ''}</td>${obs.map(o => { const v = o.vals[f.id], has = v !== undefined && String(v) !== '', al = has && obgFieldAlert(f, v), cxa = f.id === cid && ca.rows[o.id];
      return `<td${al || cxa ? ` class="obgal" data-f="${esc(f.id)}" title="${esc(cxa || f.alertText || 'Alert')}"` : ''}>${has ? esc(obgCell(f, v)) : ''}${al || cxa ? '<span class="obgsr"> (alert)</span>' : ''}</td>`; }).join('')}</tr>`).join('')).join('')}
    <tr class="obgsec"><td colspan="${obs.length + 1}">Assessment and plan</td></tr><tr><td>Plan</td>${obs.map(o => `<td class="obgplan">${esc(o.plan)}</td>`).join('')}</tr>
    <tr><td></td>${obs.map(o => `<td><button class="btn sm ghost danger" data-act="obgodel" data-l="${esc(L.id)}" data-id="${esc(o.id)}" aria-label="Delete the ${esc(o.t.slice(11))} observation">Delete</button></td>`).join('')}</tr></tbody></table></div>` : '<p class="small muted">No observations yet.</p>';
  const alerts = obs.flatMap(o => obgRowAlerts(F, o).map(id => { const f = obgField(F, id); return o.t.slice(11) + ' ' + f.label + ': ' + (f.alertText || 'alert'); }).concat(ca.rows[o.id] ? [o.t.slice(11) + ' ' + ca.rows[o.id]] : []));
  $('#obgbody').innerHTML = `<div class="card" id="ol_head"><h3 style="overflow-wrap:anywhere">${esc(obgPtName(L.pid) || 'Patient')}</h3><p class="small">Active phase from ${esc(L.activeAt.replace('T', ' '))} · ${esc(L.parity === 'multip' ? 'multiparous' : 'nulliparous')}</p>${status.join('')}
    <div class="grid2"><label>Full dilatation at<input id="ol_full" type="datetime-local" value="${esc(L.fullAt || '')}"></label><div><button class="btn sm ghost" style="margin-top:22px" data-act="obglfull" data-id="${esc(L.id)}">Save time</button></div></div>
    <p class="tiny muted">The second-stage alert counts from this time.</p>
    <div class="obgacts"><a class="btn ghost" href="${esc(obgHref({ s: 'del', e: 'new', g: L.pregId }))}">Log the delivery</a><a class="btn ghost" href="#/obg?s=lcg">All labours</a></div></div>
  <div class="card"><h3>Cervix and time</h3>${obgPlotSvg(F, L, obs)}</div>
  <div class="card"><h3>Observations</h3>${alerts.length ? `<div id="ol_alerts">${alerts.map(a => `<p class="small err">${esc(a)}</p>`).join('')}</div>` : ''}${table}</div>
  <div class="card form" id="ol_form" data-draft><h3>Add an observation</h3>
    <label>Time<input id="ol_t" type="datetime-local" value="${esc(now)}"></label>
    ${secs.map(([k, l]) => `<fieldset><legend>${esc(l)}</legend><div class="grid2">${fields.filter(f => f.section === k).map(fieldIn).join('')}</div></fieldset>`).join('')}
    <label>Assessment and plan<textarea id="ol_plan" rows="2" maxlength="1000"></textarea></label>
    <button class="btn" data-act="obgosave" data-l="${esc(L.id)}" data-id="${esc(uid())}">Add observation</button>
    <details><summary class="small">Sources</summary>${obgSrc(F.src)}${obgSrc(F.cervixAlertSrc)}${obgSrc(F.secondStageSrc)}</details></div>`;
}
/* Plain SVG plot: x = hours since the active phase started, y = cervix (cm), alert points in red. No chart library. */
function obgPlotSvg(F, L, obs) {
  const pts = obgPlotPoints(F, L, obs); if (!pts.length) return '<p class="small muted" id="ol_plot">The plot appears after the first cervix value.</p>';
  const keys = Object.keys(F.cervixAlertHours || {}).map(Number).filter(Number.isFinite), lo = Math.min(F.activeFromCm ?? Math.min(...pts.map(p => p.y)), ...pts.map(p => p.y)), hi = Math.max(keys.length ? Math.max(...keys) + 1 : 0, ...pts.map(p => p.y), lo + 1);
  const xmax = Math.max(1, Math.ceil(Math.max(...pts.map(p => p.x || 0)))), W = 320, H = 180, l = 28, r = 8, t = 8, b = 22, X = x => l + (Math.max(0, x || 0) / xmax) * (W - l - r), Y = y => t + (hi - y) / (hi - lo) * (H - t - b);
  const yt = []; for (let y = Math.ceil(lo); y <= hi; y++) yt.push(y);
  const xt = []; const step = Math.max(1, Math.ceil(xmax / 6)); for (let x = 0; x <= xmax; x += step) xt.push(x);
  return `<svg class="obgsvg" id="ol_plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cervical dilatation over time: ${esc(pts.map(p => p.y + ' cm at ' + (p.t || '').slice(11)).join(', '))}">
    ${yt.map(y => `<line x1="${l}" x2="${W - r}" y1="${Y(y)}" y2="${Y(y)}" stroke="currentColor" stroke-opacity=".12"/><text x="${l - 4}" y="${Y(y) + 3}" text-anchor="end">${y}</text>`).join('')}
    ${xt.map(x => `<text x="${X(x)}" y="${H - 6}" text-anchor="middle">${x}h</text>`).join('')}
    <polyline fill="none" stroke="currentColor" stroke-width="2" points="${pts.map(p => X(p.x) + ',' + Y(p.y)).join(' ')}"/>
    ${pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.alert ? 5 : 3.5}" fill="${p.alert ? '#c62828' : 'currentColor'}"${p.alert ? ' class="obgpal"' : ''}/>`).join('')}</svg><p class="tiny muted">cm (y) against hours since the active phase started (x). Red = cervix alert.</p>`;
}
ACT.obgosave = el => {
  const raw = {}; $$('.olin').forEach(x => { raw[x.dataset.k] = x.validity && x.validity.badInput ? 'x' : x.value; });
  const r = obgSaveObs(D, el.dataset.l, el.dataset.id, val('ol_t'), raw, val('ol_plan'), obgFlow().lcg, obgCtx()); if (r.err) return toast(r.err, 4000);
  Store.save(); toast('Observation added'); obgDirty = false; render();
};
ACT.obgodel = async el => { if (!(await uiConfirm('Delete this observation?'))) return; const L = obgFind(obgData(D, true), 'lcg', el.dataset.l); if (!L) return render(); L.obs = L.obs.filter(o => o.id !== el.dataset.id); L.updatedAt = obgNow(); Store.save(); obgDirty = false; render(); };
ACT.obglfull = el => {
  const L = obgFind(obgData(D, true), 'lcg', el.dataset.id); if (!L) return render();
  const r = obgSaveLcg(D, L.id, { pregId: L.pregId, activeAt: L.activeAt, parity: L.parity, fullAt: val('ol_full'), notes: L.notes }, obgCtx()); if (r.err) return toast(r.err, 4000);
  Store.save(); toast('Saved'); obgDirty = false; render();
};

/* ---------- Deliveries (labour room log) ---------- */
OBGV.del = () => { if (ROUTE.q.e) return obgDelForm(); if (ROUTE.q.o) return obgDelView(); obgDelList(); };
function obgDelList() {
  const m = obgM(), all = m.dels.slice().sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time) || b.at.localeCompare(a.at)), cls = obgCls();
  $('#obgbody').innerHTML = `<a class="btn" style="width:100%" href="#/obg?s=del&amp;e=new">+ Log a delivery</a>
  <p class="tiny muted">Each delivery also writes one entry in your logbook, with your role, for the weekly sign-off.</p>
  <div class="stats" id="od_stats">${OBG_ROLES.map(r => `<div class="stat"><b>${all.filter(d => d.role === r).length}</b><small>${esc(r)}</small></div>`).join('')}</div>
  <div class="list" id="od_list">${all.map(d => `<div class="li obgli"><b>${esc(obgModeLabel(cls, d.mode) || 'Mode not recorded')}</b><small>${esc(d.date ? fmt(d.date) : 'no date')}${d.time ? ' ' + esc(d.time) : ''}${d.supervisor ? ' · ' + esc(d.supervisor) : ''}</small><small>${esc(obgPtName(d.pid) || 'No patient linked')}${d.robson ? ' · Robson ' + esc(d.robson) : ''}${d.bw != null ? ' · ' + esc(d.bw) + ' g' : ''}</small>
    <div><span class="badge ${d.role === 'Performed' ? 'green' : ''}">${esc(d.role || 'Role not recorded')}</span>${obgBwInfo(obgFlow().delivery, d.bw).lbw ? ' <span class="badge amber">LBW</span>' : ''}${obgLocked(D, d.id) ? ' <span class="badge">signed</span>' : ''}</div>
    <div class="obgacts"><a class="btn ghost" href="${esc(obgHref({ s: 'del', e: d.id }))}">Edit</a><a class="btn ghost" href="${esc(obgHref({ s: 'del', o: d.id }))}">Summary</a><a class="btn ghost" href="${esc(obgHref({ s: 'pph', d: d.id }))}">PPH</a></div></div>`).join('') || empty('No deliveries yet')}</div>`;
}
const obgClsSel = (id, kind, label, v, off) => `<label>${esc(label)}<select id="${id}" data-cls="${kind}"${off || ''}>${optList([['', 'Not recorded'], ...obgCls()[kind].items.map(i => [i.id, i.label])], v)}</select></label><p class="tiny muted" id="${id}_d"></p>`;
const obgFlowSel = (id, label, list, v) => `<label>${esc(label)}<select id="${id}">${optList([['', 'Not recorded'], ...(list || [])], v)}</select></label>`;
function obgDelForm() {
  const isNew = ROUTE.q.e === 'new', m = obgM(), ex = isNew ? null : obgFind(m, 'dels', ROUTE.q.e);
  if (!isNew && !ex) { $('#obgbody').innerHTML = obgGone('delivery', 'del'); return; }
  const F = obgFlow().delivery || {}, C = obgCalcs(), pk = obgPack(), cls = obgCls(), g0 = obgFind(m, 'pregs', ROUTE.q.g);
  const lk = !!ex && obgLocked(D, ex.id), e = lk ? obgLogOf(D, ex.id) : null, off = lk ? ' disabled' : '';
  const PL = obgDelProcs(pk.procedures).concat(ex && ex.proc && !obgDelProcs(pk.procedures).some(p => p[0] === ex.proc) ? [[ex.proc, 'Saved earlier']] : []);
  const o = ex || { date: today(), time: '', pid: g0 ? g0.pid : (P(ROUTE.q.p) ? ROUTE.q.p : ''), pregId: g0 ? g0.id : '', supervisor: D.settings.lastSup || '', role: '', proc: '', amtsl: {}, rob: g0 && g0.p != null ? { fet: '1', par: g0.p > 0 ? '1' : '0' } : {} };
  const amax = C.APGAR && C.APGAR.max != null ? C.APGAR.max : null, apg = amax == null ? [] : Array.from({ length: amax + 1 }, (_, i) => [String(i), String(i)]);
  const R = C.Robson, A5 = C.APGAR;
  $('#obgbody').innerHTML = `<div class="card form" id="od_form" data-draft><h3>${ex ? 'Edit delivery' : 'Log a delivery'}</h3>
    ${lk ? `<p class="warn" id="od_lock">The logbook entry was signed by ${esc(e.signedBy)} on ${esc(fmt(String(e.signedAt || '')))}. Patient, procedure, role, date, supervisor and mode are locked, and this delivery cannot be deleted. You can still change the other fields.</p>` : ''}
    <label>Patient (optional)<select id="od_pid"${off}>${optList([['', 'No patient linked'], ...D.patients.slice().reverse().map(p => [p.id, ptLabel(p)])], o.pid)}</select></label>
    <label>Pregnancy<select id="od_preg"></select></label>
    <div class="grid2"><label>Date of birth<input id="od_date" type="date" max="${today()}" value="${esc(o.date)}"${off}></label><label>Time<input id="od_time" type="time" value="${esc(o.time || '')}"></label></div>
    <p class="tiny muted" id="od_year"></p>
    ${obgClsSel('od_mode', 'mode', 'Mode of delivery', o.mode, off)}
    <label>Logbook procedure<select id="od_proc"${off}><option value="">Choose…</option>${[...new Set(PL.map(p => p[1]))].map(c => `<optgroup label="${esc(c)}">${optList(PL.filter(p => p[1] === c).map(p => p[0]), o.proc)}</optgroup>`).join('')}</select></label>
    <p class="small muted" id="od_hint"></p>
    <fieldset id="od_rolef"${off}${lk ? ' aria-disabled="true"' : ''}><legend>Your role</legend>${lk ? chips('od_role', OBG_ROLES, o.role).replace(/<button type="button" class="chip/g, '<button type="button" disabled aria-disabled="true" class="chip') : chips('od_role', OBG_ROLES, o.role)}</fieldset>
    <label>Supervisor<input id="od_sup" maxlength="80" autocomplete="off" value="${esc(o.supervisor)}"${off}></label>
    <div class="grid2">${obgFlowSel('od_out', 'Outcome', F.outcome, o.outcome)}${obgFlowSel('od_sex', 'Sex', F.sex, o.sex)}</div>
    <label>Birth weight (g)<input id="od_bw" type="number" inputmode="numeric" min="0" value="${esc(o.bw ?? '')}"></label><p class="small" id="od_bwi" role="status"></p>
    <div class="grid2"><label>APGAR 1 min<select id="od_a1">${optList([['', '–'], ...apg], o.apgar1 ?? '')}</select></label><label>APGAR 5 min<select id="od_a5">${optList([['', '–'], ...apg], o.apgar5 ?? '')}</select></label></div>
    ${A5 ? `<details id="od_apgw"><summary class="small">Score APGAR sign by sign</summary><label>For<select id="od_apt">${optList([['od_a1', '1 min'], ['od_a5', '5 min']])}</select></label>${A5.inputs.map(i => `<label>${esc(i.label)}<select class="odap" data-k="${esc(i.key)}"><option value="">Choose…</option>${optList(i.options)}</select></label>`).join('')}<p class="small" id="od_apr" role="status"></p><button type="button" class="btn sm ghost" data-act="obgapgar">Use this score</button>${obgSrc(A5.src)}</details>` : ''}
    <fieldset class="obgchk"><legend>Active management of the third stage</legend>${(F.amtsl || []).map(a => `<label class="check"><input type="checkbox" class="odam" data-k="${esc(a.id)}"${o.amtsl[a.id] ? ' checked' : ''}> <span>${esc(a.label)}</span></label>`).join('')}</fieldset>
    <div class="grid2">${obgFlowSel('od_plac', 'Placenta', F.placenta, o.placenta)}${obgFlowSel('od_epi', 'Episiotomy', F.episiotomy, o.episiotomy)}</div>
    ${obgClsSel('od_tear', 'tear', 'Perineal tear', o.tear)}
    ${cls.tear.suffix ? `<label class="check"><input type="checkbox" id="od_bh"${o.tearBH ? ' checked' : ''}> <span>${esc(cls.tear.suffix.label)}<br><small class="muted">${esc(cls.tear.suffix.desc)}</small></span></label>` : ''}
    <label>Blood loss (mL)<input id="od_blood" type="number" inputmode="numeric" min="0" value="${esc(o.bloodMl ?? '')}"></label>
    ${R ? `<fieldset><legend>Robson group</legend>${R.inputs.map(i => `<label>${esc(i.label)}<select class="odrb" data-k="${esc(i.key)}"><option value="">Choose…</option>${optList(i.options, (o.rob || {})[i.key] ?? '')}</select></label>`).join('')}<p class="small" id="od_rob" role="status"></p>${obgSrc(R.src)}</fieldset>` : ''}
    <label>Notes (stay in the labour room log, not copied to the logbook or the print)<textarea id="od_notes" rows="2" maxlength="2000">${esc(o.notes || '')}</textarea></label>
    <details><summary class="small">Sources</summary>${obgSrc(F.src)}${['mode', 'tear'].map(k => obgSrc(cls[k].name + ': ' + cls[k].src)).join('')}</details>
    <div class="actions"><a class="btn ghost" href="#/obg?s=del">Cancel</a><button class="btn" data-act="obgdsave" data-id="${esc(ex ? ex.id : uid())}">Save</button></div>
    ${ex && !lk ? `<button class="btn sm ghost danger" data-act="obgddel" data-id="${esc(ex.id)}">Delete delivery</button>` : ''}</div>`;
  let roleTouched = !!o.role, procTouched = !!o.proc;
  $('#od_rolef').addEventListener('click', e => { if (e.target.closest('.chip')) roleTouched = true; });
  $('#od_proc').addEventListener('change', () => { procTouched = true; });
  const pregOpts = () => { const pid = val('od_pid'), cur = $('#od_preg').value || o.pregId, L = obgM().pregs.filter(p => pid && p.pid === pid);
    $('#od_preg').innerHTML = optList([['', 'Not linked'], ...L.map(p => [p.id, 'EDD ' + (p.edd ? fmt(p.edd) : '?') + (p.status === 'active' ? '' : ' (closed)')])], L.some(p => p.id === cur) ? cur : ''); };
  const upd = () => {
    const mode = val('od_mode');
    if (!lk && !procTouched && !ex) { const pr = obgModeProc(mode, PL); if (pr) $('#od_proc').value = pr; }
    if (!lk && !roleTouched) { const r = obgRoleFor(val('od_proc'), pk.procedureMeta); if (r) { $$('#od_rolef .chip').forEach(c => c.classList.toggle('on', c.dataset.v === r)); } }
    $('#od_hint').textContent = logRoleHint(val('od_proc'));
    const d = val('od_date'); $('#od_year').textContent = medDateOk(d) ? 'Residency year on this date: ' + residencyYear(d) : '';
    $$('#od_form select[data-cls]').forEach(s => { const i = obgClsItem(cls, s.dataset.cls, s.value); $('#' + s.id + '_d').textContent = i ? i.desc : ''; });
    const bw = val('od_bw') === '' ? null : Number(val('od_bw')), bi = obgBwInfo(F, bw); $('#od_bwi').innerHTML = bw == null ? '' : (bi.lbw ? '<span class="badge amber">Low birth weight</span> ' : '') + esc(bi.band);
    if (R) { const v = {}; $$('.odrb').forEach(x => { v[x.dataset.k] = x.value; }); const g = obgRobson(C, v); $('#od_rob').textContent = g ? R.band(+g.replace(/\D/g, ''), v) : R.band(0, v); }
    if (A5) { const v = {}; $$('.odap').forEach(x => { v[x.dataset.k] = x.value; }); const t = A5.calc(v); $('#od_apr').textContent = 'APGAR ' + t + ' / ' + A5.max + ' — ' + A5.band(t, v); }
  };
  $('#od_pid').addEventListener('change', pregOpts); pregOpts();
  $('#od_form').addEventListener('change', upd); $('#od_form').addEventListener('input', upd); upd();
}
ACT.obgapgar = () => { const A5 = obgCalcs().APGAR, v = {}; $$('.odap').forEach(x => { v[x.dataset.k] = x.value; }); if (A5.inputs.some(i => v[i.key] === '')) return toast('Score all five signs'); $('#' + val('od_apt')).value = String(A5.calc(v)); obgDirty = true; toast('APGAR set'); };
const obgDelForm2Data = () => {
  const amtsl = {}, rob = {}; $$('.odam').forEach(x => { if (x.checked) amtsl[x.dataset.k] = true; }); $$('.odrb').forEach(x => { if (x.value) rob[x.dataset.k] = x.value; });
  return { pid: val('od_pid'), pregId: val('od_preg'), date: val('od_date'), time: val('od_time'), mode: val('od_mode'), proc: val('od_proc'), role: getChips('od_role'), supervisor: val('od_sup'),
    outcome: val('od_out'), sex: val('od_sex'), bw: obgBad('od_bw'), apgar1: val('od_a1'), apgar5: val('od_a5'), amtsl, placenta: val('od_plac'), episiotomy: val('od_epi'), tear: val('od_tear'), tearBH: !!($('#od_bh') && $('#od_bh').checked), bloodMl: obgBad('od_blood'), rob, notes: val('od_notes') };
};
ACT.obgdsave = el => {
  const id = el.dataset.id, ex = obgFind(obgM(), 'dels', id), lk = !!ex && obgLocked(D, id), data = obgDelForm2Data();
  /* the form was drawn locked: send back the stored values. If it was signed while open, changed values are refused by obgSaveDel */
  if (lk && $('#od_proc').disabled) for (const k of OBG_FROZEN) data[k] = ex[k];
  const r = obgSaveDel(D, id, data, obgCtx()); if (r.err) return toast(r.err, 4000);
  if (!lk && data.supervisor) D.settings.lastSup = data.supervisor;
  Store.save(); toast(lk ? 'Delivery saved (signed logbook entry unchanged)' : 'Delivery and logbook entry saved'); obgGo({ s: 'del' });
};
ACT.obgddel = async el => {
  if (obgLocked(D, el.dataset.id)) return toast('The logbook entry is signed, so this delivery cannot be deleted');
  if (!(await uiConfirm('Delete this delivery with its logbook entry? A PPH record stays, without the link.'))) return;
  const r = obgDeleteDel(D, el.dataset.id); if (r.err) return toast(r.err); Store.save(); toast('Delivery deleted'); obgGo({ s: 'del' });
};
/* Delivery summary + print */
function obgDelView() {
  const m = obgM(), d = obgFind(m, 'dels', ROUTE.q.o); if (!d) { $('#obgbody').innerHTML = obgGone('delivery', 'del'); return; }
  $('#obgbody').innerHTML = `${obgPrintCard()}<div class="card" id="ob_prev"></div><div class="obgacts"><a class="btn ghost" href="${esc(obgHref({ s: 'del', e: d.id }))}">Edit delivery</a><a class="btn ghost" href="${esc(obgHref({ s: 'pph', d: d.id }))}">PPH tracker</a><a class="btn ghost" href="#/obg?s=del">All deliveries</a></div>`;
  obgPreview();
}

/* ---------- Prints (shared by the delivery and PPH summaries) ---------- */
const obgPrintCard = () => `<div class="card form"><h3>Print</h3><label class="check"><input type="checkbox" id="ob_ident" data-act="obgident"${obgIdent ? ' checked' : ''}> <span>Include identifiers (name, UHID) for this print only</span></label>
  ${obgIdent ? OBG_IDENT_ON : OBG_IDENT_OFF}<div class="actions"><button class="btn ghost" data-act="obgprint">🖨 Print</button></div></div>`;
function obgDoc(ident) {
  const m = obgM(), cls = obgCls();
  let s, x, p, leaks = [];
  if (ROUTE.q.s === 'del') { x = obgFind(m, 'dels', ROUTE.q.o); if (!x) return null; p = P(x.pid); s = obgDelDoc(x, p, { ident, cls, flow: obgFlow().delivery, preg: x.pregId ? obgFind(m, 'pregs', x.pregId) : null }); if (!ident && p) leaks = surgLeaks([['Supervisor', x.supervisor], ['Procedure', x.proc]], p); }
  else { x = obgFind(m, 'pphs', ROUTE.q.x); if (!x) return null; p = P(x.pid); s = obgPphDoc(x, p, { ident, cls, calc: obgCalcs(), flow: obgFlow().pph }); if (!ident && p) leaks = surgLeaks([['Notes', x.notes]].concat(x.losses.map(l => ['Blood loss entries', l.how])), p); }
  const body = b => Array.isArray(b) ? `<ul>${b.map(y => `<li>${esc(y)}</li>`).join('')}</ul>` : `<p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(b)}</p>`;
  const html = `<h1>${esc(s.title)}</h1><table>${s.head.map(([k, v]) => `<tr><th>${esc(k)}</th><td style="overflow-wrap:anywhere">${esc(v)}</td></tr>`).join('')}</table>${s.secs.map(([h, b]) => `<h2>${esc(h)}</h2>${body(b)}`).join('')}
    <p style="margin-top:14px">${ident ? 'Contains patient identifiers.' : leaks.length ? 'Free text may identify the patient (' + esc([...new Set(leaks)].join(', ')) + ').' : 'De-identified copy.'} Department of Obstetrics &amp; Gynaecology. Personal training record. Prepared ${esc(fmt(today()))}.</p><div class="sig"><span>Resident</span><span>Consultant</span></div>`;
  return { html, leaks: [...new Set(leaks)] };
}
function obgPreview() {
  const d = obgDoc(obgIdent), b = $('#ob_prev'); if (!d || !b) return;
  if (obgIdent) b.dataset.ident = '1'; else delete b.dataset.ident;
  b.innerHTML = `${d.leaks.length ? `<p class="small warn" id="ob_leak">The patient's name or UHID may appear in: ${esc(d.leaks.join(', '))}. Remove it for a de-identified copy.</p>` : ''}<div class="mdprint">${d.html}</div>`;
}
ACT.obgprint = async () => {
  const ident = obgIdent, d = obgDoc(ident), key = obgIdentKey; if (!d) return render();
  if (d.leaks.length && !(await uiConfirm('The patient\'s name or UHID may appear in: ' + d.leaks.join(', ') + '. This copy may not be de-identified. Print anyway?', { ok: 'Print anyway' }))) return;
  if (!D || ROUTE.path !== 'obg' || obgIdentKey !== key) return;
  const pr = $('#print'), no = ++obgPrintNo; pr.innerHTML = d.html; pr.dataset.src = 'obg';
  addEventListener('afterprint', () => setTimeout(() => { if (no === obgPrintNo) obgClearPrint(); }, 1500), { once: true });
  window.print();
  obgIdent = false; const c = $('#ob_ident'); if (c) c.checked = false; const h = $('#ob_identhint'); if (h) h.outerHTML = OBG_IDENT_OFF; obgPreview();
};
ACT.obgident = async el => {
  const key = obgIdentKey;
  if (el.checked && !(await uiConfirm('Print the patient\'s name and UHID on this summary? Only for this print.', { ok: 'Include' }))) { el.checked = false; return; }
  if (!D || obgIdentKey !== key || !el.isConnected) return;
  obgIdent = el.checked; const h = $('#ob_identhint'); if (h) h.outerHTML = obgIdent ? OBG_IDENT_ON : OBG_IDENT_OFF; obgPreview();
};

/* ---------- PPH tracker ---------- */
OBGV.pph = () => { if (ROUTE.q.x) return obgPphView(); obgPphList(); };
function obgPphList() {
  const m = obgM(), L = m.pphs.slice().sort((a, b) => b.birthAt.localeCompare(a.birthAt)), d0 = obgFind(m, 'dels', ROUTE.q.d), F = obgFlow().pph || {};
  const dels = m.dels.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30), cls = obgCls(), bt = d0 && d0.date ? d0.date + 'T' + (d0.time || '00:00') : obgLocalNow();
  $('#obgbody').innerHTML = `<div class="card form" id="oq_new" data-draft><h3>Start the PPH tracker</h3>
    <label>From a delivery<select id="oq_del">${optList([['', 'No delivery (choose the patient)'], ...dels.map(d => [d.id, [d.date ? fmt(d.date) : '?', obgModeLabel(cls, d.mode), obgPtName(d.pid)].filter(Boolean).join(' · ')])], d0 ? d0.id : '')}</select></label>
    <label id="oq_pidw">Patient<select id="oq_pid">${optList([['', 'Choose…'], ...D.patients.slice().reverse().map(p => [p.id, ptLabel(p)])], P(ROUTE.q.p) ? ROUTE.q.p : '')}</select></label>
    <label>Time of birth<input id="oq_bt" type="datetime-local" value="${esc(bt)}"></label>
    <button class="btn" data-act="obgqstart" data-id="${esc(uid())}">Start</button>${obgSrc(F.triggerSrc)}</div>
  <div class="card"><h3>PPH records (${L.length})</h3><div class="list" id="oq_list">${L.map(x => `<a class="li" href="${esc(obgHref({ s: 'pph', x: x.id }))}"><div><b>${esc(obgPtName(x.pid) || 'No patient linked')}</b><small>Birth ${esc(x.birthAt.replace('T', ' '))} · ${obgPphLoss(x)} mL</small></div></a>`).join('') || empty('None yet')}</div></div>`;
  const tog = () => { $('#oq_pidw').hidden = !!val('oq_del'); const d = obgFind(obgM(), 'dels', val('oq_del')); if (d && d.date && !$('#oq_bt')._t) $('#oq_bt').value = d.date + 'T' + (d.time || '00:00'); };
  $('#oq_bt').addEventListener('input', e => { e.target._t = true; }); $('#oq_del').addEventListener('change', tog); tog();
}
ACT.obgqstart = el => {
  const m = obgData(D, false), d = obgFind(m, 'dels', val('oq_del')), pid = d ? d.pid : val('oq_pid'), bt = val('oq_bt');
  if (!d && !P(pid)) return toast('Choose the delivery or the patient');
  if (!obgDtOk(bt)) return toast('Enter the time of birth');
  if (bt.slice(0, 10) > today() || obgFuture(bt, obgLocalNow())) return toast('The time of birth cannot be in the future');
  const w = obgData(D, true), now = obgNow(), x = { id: el.dataset.id, pid: pid || '', pregId: d ? d.pregId : '', delId: d ? d.id : '', birthAt: bt, losses: [], vitals: [], steps: {}, notes: '', at: now, updatedAt: now };
  w.pphs.push(x); Store.save(); toast('PPH tracker started'); obgGo({ s: 'pph', x: x.id });
};
function obgPphView() {
  const m = obgM(), x = obgFind(m, 'pphs', ROUTE.q.x); if (!x) { $('#obgbody').innerHTML = obgGone('PPH record', 'pph'); return; }
  const F = obgFlow().pph || {}, C = obgCalcs(), cls = obgCls(), now = obgLocalNow(), loss = obgPphLoss(x), sev = obgPphSeverity(loss, cls, C);
  const vit = obgSortObs(x.vitals), last = vit[vit.length - 1], abn = last ? obgVitalsAbn(F, last, C) : [], trig = obgPphTrigger(F, loss, abn.length > 0);
  const steps = F.steps || [];
  $('#obgbody').innerHTML = `<div class="card" id="oq_head"><h3 style="overflow-wrap:anywhere">${esc(obgPtName(x.pid) || 'No patient linked')}</h3>
    <p class="small">Birth ${esc(x.birthAt.replace('T', ' '))}</p><p>Time since birth: <span class="obgbig" id="oq_timer"></span></p>
    <p>Cumulative blood loss: <span class="obgbig" id="oq_loss">${loss} mL</span></p>
    ${sev.item ? `<p id="oq_sev"><span class="badge red">${esc(sev.item.label)}</span> <span class="small muted">${esc(sev.item.desc)}</span></p>` : sev.band ? `<p class="small" id="oq_sev">${esc(sev.band)}</p>` : ''}
    ${trig ? `<p class="warn" id="oq_trig">PPH trigger reached: ${esc(trig)}. Start the treatment bundle.</p>` : ''}
    ${abn.length ? `<p class="warn" id="oq_abn">Abnormal vital signs (latest): ${esc(abn.join('; '))}</p>` : ''}</div>
  <div class="card form" data-draft id="oq_lossf"><h3>Blood loss</h3>
    <div class="grid2"><label>mL<input id="oq_ml" type="number" inputmode="numeric" min="1"></label><label>Time<input id="oq_lt" type="datetime-local" value="${esc(now)}"></label></div>
    <label>How measured (optional)<input id="oq_how" maxlength="80" placeholder="drape, weighed pads, estimate…"></label>
    <button class="btn" data-act="obgqloss" data-id="${esc(uid())}">Add blood loss</button>
    <div class="list" id="oq_losses">${obgSortObs(x.losses).reverse().map(l => `<div class="li"><div><b>${esc(l.ml)} mL</b><small>${esc(l.t.replace('T', ' '))}${l.how ? ' · ' + esc(l.how) : ''}</small></div><button class="btn sm ghost danger" data-act="obgqrm" data-k="losses" data-id="${esc(l.id)}" aria-label="Delete this entry">Delete</button></div>`).join('')}</div></div>
  <div class="card form" data-draft id="oq_vitf"><h3>Vitals and shock index</h3>
    <div class="grid3"><label>HR<input id="oq_hr" type="number" inputmode="numeric" min="0"></label><label>SBP<input id="oq_sbp" type="number" inputmode="numeric" min="0"></label><label>DBP<input id="oq_dbp" type="number" inputmode="numeric" min="0"></label></div>
    <p class="small" id="oq_si" role="status"></p>
    <label>Time<input id="oq_vt" type="datetime-local" value="${esc(now)}"></label>
    <button class="btn" data-act="obgqvit" data-id="${esc(uid())}">Add vitals</button>
    <div class="list" id="oq_vitals">${vit.slice().reverse().map(v => { const s = obgShock(C, v.hr, v.sbp), a = obgVitalsAbn(F, v, C); return `<div class="li"><div><b>HR ${esc(v.hr ?? '–')} · BP ${esc(v.sbp ?? '–')}/${esc(v.dbp ?? '–')}${s ? ' · SI ' + esc(obgSi2(s.si)) : ''}</b><small>${esc(v.t.replace('T', ' '))}</small>${a.length ? `<small class="err">${esc(a.join('; '))}</small>` : ''}</div><button class="btn sm ghost danger" data-act="obgqrm" data-k="vitals" data-id="${esc(v.id)}" aria-label="Delete these vitals">Delete</button></div>`; }).join('')}</div>${obgSrc(F.vitalsAlertSrc)}</div>
  <div class="card"><h3>Steps</h3><p class="small muted">Tap to mark done (the time is recorded); tap again to clear.</p><div id="oq_steps">${OBG_STEP_GROUPS.filter(([g]) => steps.some(s => s.group === g)).map(([g, l]) => `<h4>${esc(l)}</h4>` + steps.filter(s => s.group === g).map(s => { const t = obgOwn(x.steps, s.id), a = obgStepAfter(x, s.id), hint = obgStepHint(s, x, now);
    return `<div class="obgstep" data-s="${esc(s.id)}"><span>${esc(s.label)}${t ? `<br><small class="muted">Done ${esc(String(t).slice(11, 16))}${s.timed && a != null ? ' · ' + esc(a) + ' min after birth' : ''}</small>` : ''}${hint ? `<br><small>${esc(hint)}</small>` : ''}</span><button type="button" class="btn ghost" data-act="obgqstep" data-s="${esc(s.id)}" aria-pressed="${t ? 'true' : 'false'}">${t ? 'Done' : 'Mark'}</button></div>`; }).join('')).join('')}</div>${obgSrc(F.src)}</div>
  <div class="card form"><label>Notes<textarea id="oq_notes" rows="2" maxlength="2000">${esc(x.notes)}</textarea></label></div>
  ${obgPrintCard()}<div class="card" id="ob_prev"></div>
  <div class="btnrow"><a class="btn sm ghost" href="#/obg?s=pph">All PPH records</a><button class="btn sm ghost danger" data-act="obgqdel" data-id="${esc(x.id)}">Delete PPH record</button></div>`;
  const si = () => { const s = obgShock(C, Number(val('oq_hr')), Number(val('oq_sbp'))); $('#oq_si').textContent = s ? 'Shock index ' + obgSi2(s.si) + ' — ' + s.text : ''; };
  $('#oq_vitf').addEventListener('input', si);
  $('#oq_notes').addEventListener('input', e => { const y = obgFind(obgData(D, true), 'pphs', x.id); if (!y) return; y.notes = e.target.value; y.updatedAt = obgNow(); Store.save(); });
  const tick = () => { const el = $('#oq_timer'), y = obgFind(obgM(), 'pphs', x.id); if (!el || !y) return obgStopTimer(); const mm = obgPphMinutes(y, obgLocalNow()); el.textContent = mm == null ? '–' : obgHm(mm / 60); };
  tick(); obgTimer = setInterval(tick, 15000);
  obgPreview();
}
const obgPphCur = () => obgFind(obgData(D, true), 'pphs', ROUTE.q.x);
ACT.obgqloss = el => {
  const x = obgPphCur(); if (!x) return render();
  const ml = obgBad('oq_ml'), n = Number(ml), t = val('oq_lt'), err = obgLossErr(ml, t, obgLocalNow());
  if (err) return toast(err);
  x.losses.push({ id: el.dataset.id, t, ml: n, how: val('oq_how').slice(0, 80) }); x.updatedAt = obgNow(); Store.save(); toast('Blood loss added'); obgDirty = false; render();
};
ACT.obgqvit = el => {
  const x = obgPphCur(); if (!x) return render();
  const v = {}; for (const k of ['hr', 'sbp', 'dbp']) { const s = obgBad('oq_' + k); v[k] = s === '' ? null : Number(s); const e = obgTypoErr(k === 'hr' ? 'hr' : k, v[k]); if (e) return toast(e); }
  if (v.hr == null && v.sbp == null) return toast('Enter heart rate and / or BP');
  if (v.sbp != null && v.dbp != null && v.dbp >= v.sbp) return toast('Diastolic BP must be lower than systolic');
  const t = val('oq_vt'); if (!obgDtOk(t)) return toast('Enter the time');
  x.vitals.push(Object.assign({ id: el.dataset.id, t }, v)); x.updatedAt = obgNow(); Store.save(); toast('Vitals added'); obgDirty = false; render();
};
ACT.obgqrm = async el => { if (!(await uiConfirm('Delete this entry?'))) return; const x = obgPphCur(); if (!x || !['losses', 'vitals'].includes(el.dataset.k)) return render(); x[el.dataset.k] = x[el.dataset.k].filter(r => r.id !== el.dataset.id); x.updatedAt = obgNow(); Store.save(); obgDirty = false; render(); };
ACT.obgqstep = el => { const x = obgPphCur(); if (!x) return render(); obgPphTick(obgFlow().pph, x, el.dataset.s, obgLocalNow()); x.updatedAt = obgNow(); Store.save(); const y = window.scrollY; render(); window.scrollTo(0, y); };
ACT.obgqdel = async el => { if (!(await uiConfirm('Delete this PPH record?'))) return; const m = obgData(D, true); m.pphs = m.pphs.filter(x => x.id !== el.dataset.id); Store.save(); toast('PPH record deleted'); obgGo({ s: 'pph' }); };

/* ---------- Calculators (#44: EDD by date, own result lines, shock index 2 decimals, Robson subgroup; modified Bishop hidden, Q15) ---------- */
OBGV.calc = () => {
  const C = obgCalcs(), ids = Object.keys(C).filter(k => !OBG_CALC_HIDDEN.includes(k)), id = typeof ROUTE.q.c === 'string' && ids.includes(ROUTE.q.c) ? ROUTE.q.c : '';
  if (!id) { $('#obgbody').innerHTML = `<div class="card"><h3>Calculators</h3><div class="list" id="oc_list">${ids.map(k => `<a class="li" href="${esc(obgHref({ s: 'calc', c: k }))}" data-c="${esc(k)}"><div><b>${esc(C[k].full)}</b><small>${esc(String(C[k].src || '').split(/[.;]/)[0])}</small></div><span class="badge">open</span></a>`).join('')}</div></div>`; return; }
  const c = C[id];
  const ins = id === 'EDD' ? [`<label>LMP (first day of the last period)<input class="ocin" data-k="lmp" type="date" max="${today()}"></label>`, ...c.inputs.filter(i => i.key === 'cycle').map(i => `<label>${esc(i.label)}<input class="ocin" data-k="cycle" type="number" inputmode="numeric" min="0"></label>`)]
    : c.inputs.map(i => i.type === 'select' ? `<label>${esc(i.label)}<select class="ocin" data-k="${esc(i.key)}"><option value="">Choose…</option>${optList(i.options)}</select></label>` : i.type === 'bool' ? `<label class="check"><input type="checkbox" class="ocin" data-k="${esc(i.key)}"> <span>${esc(i.label)}</span></label>` : `<label>${esc(i.label)}<input class="ocin" data-k="${esc(i.key)}" type="number" inputmode="decimal" step="any" min="0"></label>`);
  $('#obgbody').innerHTML = `<div class="card form" id="oc_form"><h3>${esc(c.full)}</h3>${ins.join('')}
    <div class="calc" id="oc_res" aria-live="polite"><b id="oc_main"></b><div id="oc_sub" class="small"></div><div id="oc_band" class="small"></div></div>${obgSrc(c.src)}</div>
  <a class="btn ghost sm" href="#/obg?s=calc">← All calculators</a>`;
  const run = () => {
    const v = {}; let bad = false; $$('.ocin').forEach(x => { v[x.dataset.k] = x.type === 'checkbox' ? x.checked : x.value; if (x.validity && x.validity.badInput) bad = true; });
    const r = bad ? { err: 'Enter a number' } : obgCalcRun(id, c, v, today());
    $('#oc_main').textContent = r.err ? r.err : r.incomplete ? 'Incomplete' : r.main; $('#oc_main').className = r.err ? 'err' : '';
    $('#oc_sub').textContent = r.sub || ''; $('#oc_band').textContent = r.err ? '' : r.incomplete || r.band || '';
  };
  $('#oc_form').addEventListener('input', run); $('#oc_form').addEventListener('change', run); run();
};

/* ---------- Formulary (read-only) ---------- */
OBGV.form = () => {
  $('#obgbody').innerHTML = `<div class="card form"><div class="grid2"><label>Search<input id="of_q" type="search" placeholder="Drug or class"></label><label>Weight (kg, optional)<input id="of_w" type="number" inputmode="decimal" min="0" step="any"></label></div><p class="small err" id="of_err" role="status"></p>
    <p class="tiny muted">Doses from the OBG pack, each with its source. Read-only: check the current guideline and the patient before prescribing.</p></div><div id="of_list"></div>`;
  const f = () => { const q = val('of_q').toLowerCase(), w = medNum('kg', obgBad('of_w')); $('#of_err').textContent = w.err || '';
    $('#of_list').innerHTML = obgPack().formulary.filter(d => !q || (d.name + ' ' + d.cls).toLowerCase().includes(q)).map(d => surgDrugCard(d, w.err ? null : w.v)).join('') || empty('No drug matches'); };
  $('#of_q').oninput = f; $('#of_w').oninput = f; f();
};
