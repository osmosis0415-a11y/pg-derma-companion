/* ===== Paediatrics workflows (W5 Session B) — behind Settings → Beta departments + Paediatrics selected =====
   Home, child profile, NICU/PICU flowsheet, WHO growth charts, immunisation schedule, milestones, neonatal
   resuscitation record (with the linked logbook entry), calculators, formulary. Data: D.paeds (paeds-core.js); clinical
   content: the Paeds pack (depts/paeds*.js) and PAEDS_FLOW (depts/paeds-flow.js). No dose, threshold, range or schedule is
   typed in this file. With Beta off or another department selected the route redirects to More and the tile is hidden.
   Prints are de-identified by default (age, not name / UHID / date of birth); "include identifiers" is for one print. */

const paedsOn = () => !!(D && D.settings && D.settings.betaDepts === true && activeDept() === 'paeds');
const paedsPack = () => getDept('paeds');
const paedsCalcs = () => paedsPack().calculators || {};
const paedsFlow = () => (typeof PAEDS_FLOW !== 'undefined' && PAEDS_FLOW ? PAEDS_FLOW : {});
const paedsNow = () => new Date().toISOString();
const paedsHourNow = () => String(new Date().getHours()).padStart(2, '0') + ':00';
/* Also used by sync (paedsAfterMerge), so it names the Paeds pack and not the active department. */
const paedsGroups = () => (typeof PAEDS_NMC !== 'undefined' && PAEDS_NMC.groups) || [];
const paedsCtx = () => ({ now: paedsNow(), today: today(), flow: paedsFlow(), procedures: paedsPack().procedures, groups: paedsGroups(), cat: proc => (paedsPack().procedures.find(p => p[0] === proc) || [, 'Other'])[1], year: residencyYear });
const PAEDS_SECS = [['home', 'Home'], ['kid', 'Child'], ['flow', 'Flowsheet'], ['growth', 'Growth'], ['imm', 'Vaccines'], ['mile', 'Milestones'], ['resus', 'Resuscitation'], ['calc', 'Calculators'], ['form', 'Formulary']];
const PAEDS_KID_SECS = ['kid', 'flow', 'growth', 'imm', 'mile'];
const PAEDS_IND = [['wfa', 'Weight-for-age'], ['lhfa', 'Length / height-for-age'], ['wflh', 'Weight-for-length / height'], ['hcfa', 'Head circumference-for-age'], ['bmi', 'BMI-for-age']];
let paedsIdent = false, paedsIdentKey = null, paedsDirty = false, paedsPrintNo = 0;
function paedsReset() { paedsIdent = false; paedsIdentKey = null; paedsDirty = false; paedsClearPrint(); }
/* A printed summary never lingers in the DOM: cleared after printing, on leaving the route and on lock. */
function paedsClearPrint() { const p = document.getElementById('print'); if (p && p.dataset.src === 'paeds') { p.innerHTML = ''; delete p.dataset.src; } }
/* Sync calls this before re-rendering with changes from the other phone. True = keep the screen (unsaved typing). */
function paedsHold() { return ROUTE.path === 'paeds' && !!$('#pdbody') && paedsDirty; }
const PAEDS_IDENT_OFF = '<p class="tiny muted" id="pd_identhint">De-identified by default: the print shows age and an internal reference, not name, UHID or date of birth.</p>';
const PAEDS_IDENT_ON = '<p class="small warn" id="pd_identhint">Identifiable: name, UHID and dates will be printed. Keep the printout within the clinical team.</p>';

const paedsHref = o => '#/paeds?' + new URLSearchParams(Object.entries(o).filter(([, v]) => v));
const paedsGo = o => { const h = paedsHref(o); paedsDirty = false; if (location.hash === h) render(); else go(h); };
const paedsM = () => paedsData(D, false);
const paedsPtName = pid => { const p = pid && P(pid); return p ? ptLabel(p) : ''; };
const paedsBad = id => { const e = document.getElementById(id); return e && e.validity && e.validity.badInput ? 'x' : val(id); };
const paedsSrc = s => s ? `<p class="tiny muted">Source: ${esc(s)}</p>` : '';
const paedsGone = (what, s) => `<div class="card"><p>This ${esc(what)} is no longer in the app.</p><a class="btn sm ghost" href="${esc(paedsHref({ s }))}">Back</a></div>`;
const paedsNoFlow = () => typeof PAEDS_FLOW === 'undefined' ? '<p class="small warn" id="pd_noflow">The Paediatrics workflow data is not loaded in this build.</p>' : '';
const paedsAgeNow = kid => paedsAge(kid, today(), paedsFlow());
const paedsAgeLine = a => !a ? 'Age not known' : 'Age ' + paedsAgeText(a.chrono) + (a.corrected ? ' · corrected age ' + paedsAgeText(a.corr) : '');
const paedsVerify = x => x && x.verify ? ' <span class="badge amber">(verify)</span>' : '';

function vPaeds() {
  if (!paedsOn()) return go('#/more');
  const s = PAEDS_SECS.some(x => x[0] === ROUTE.q.s) ? ROUTE.q.s : 'home', pid = P(ROUTE.q.p) ? ROUTE.q.p : '';
  const key = (s === 'resus' && ROUTE.q.o) || (s === 'kid' && pid) ? s + '|' + (ROUTE.q.o || pid) : null;
  if (key !== paedsIdentKey) { paedsIdent = false; paedsClearPrint(); }
  paedsIdentKey = key; paedsDirty = false;
  setTitle('Paediatrics');
  main().innerHTML = `<div id="pdwrap"><p class="small muted">MD Paediatrics <span class="badge">Beta</span></p>
  <nav class="chips scroll" aria-label="Paediatrics sections">${PAEDS_SECS.map(([k, l]) => `<a class="chip${k === s ? ' on' : ''}"${k === s ? ' aria-current="page"' : ''} href="${esc(paedsHref({ s: k, p: PAEDS_KID_SECS.includes(k) ? pid : '' }))}">${esc(l)}</a>`).join('')}</nav>${paedsNoFlow()}<div id="pdbody"></div></div>`;
  const nv = $('#pdwrap nav'), cur = $('.chip.on', nv); nv.scrollLeft = cur.offsetLeft - nv.offsetLeft - 60;
  PAEDSV[s]();
  const dirty = e => { if (e.target.closest('[data-draft]')) paedsDirty = true; };
  $('#pdwrap').addEventListener('input', dirty);
  $('#pdwrap').addEventListener('click', e => { if (e.target.closest('button.chip')) dirty(e);
    const a = e.target.closest('a[href]'); if (!a || !paedsDirty) return;
    e.preventDefault(); uiConfirm('Leave without saving? What you typed on this screen will be lost.', { ok: 'Leave' }).then(y => { if (y) { paedsDirty = false; go(a.getAttribute('href')); } }); });
  $('#pdwrap').addEventListener('change', dirty);
}
const PAEDSV = {};

/* Counts for a child: vaccines due / overdue, milestone red flags. */
function paedsCounts(m, kid) {
  const F = paedsFlow(), a = paedsAgeNow(kid), I = paedsImmStatus(paedsScheme(F, kid.scheme), kid, today(), paedsOf(m, 'imms', kid.pid)), c = paedsImmCounts(I);
  c.red = a ? paedsRedFlags(paedsMiles(F.milestones, a.months, paedsOf(m, 'miles', kid.pid))) : 0;
  return c;
}
const paedsCountBadges = c => [c.overdue ? `<span class="badge red">${c.overdue} vaccine${c.overdue === 1 ? '' : 's'} overdue</span>` : '', c.due ? `<span class="badge amber">${c.due} vaccine${c.due === 1 ? '' : 's'} due</span>` : '', c.red ? `<span class="badge red">${c.red} milestone red flag${c.red === 1 ? '' : 's'}</span>` : ''].filter(Boolean).join(' ');

/* ---------- Home ---------- */
PAEDSV.home = () => {
  const m = paedsM(), kids = m.kids.filter(k => P(k.pid)), free = D.patients.filter(p => !paedsKid(m, p.id));
  $('#pdbody').innerHTML = `<div class="obgtiles" id="ph_tiles">${PAEDS_SECS.slice(1).map(([k, l]) => `<a href="${esc(paedsHref({ s: k }))}">${esc(l)}</a>`).join('')}</div>
  <div class="card"><h3>Children (${kids.length})</h3><div class="list" id="ph_kids">${kids.map(k => { const a = paedsAgeNow(k), c = paedsCounts(m, k);
    return `<div class="li obgli" data-p="${esc(k.pid)}"><b>${esc(paedsPtName(k.pid))}</b><small>${esc(paedsAgeLine(a))} · ${k.sex === 1 ? 'Male' : 'Female'}${k.gaBirthWk != null ? ' · born at ' + esc(k.gaBirthWk) + ' wk' : ''}</small>${paedsCountBadges(c) ? `<div>${paedsCountBadges(c)}</div>` : ''}
    <div class="obgacts">${PAEDS_KID_SECS.map(s => `<a class="btn ghost" href="${esc(paedsHref({ s, p: k.pid }))}">${esc(PAEDS_SECS.find(x => x[0] === s)[1])}</a>`).join('')}</div></div>`; }).join('') || empty('No child profiles yet', 'Add one for a patient below')}</div></div>
  <div class="card form" id="ph_add" data-draft><h3>Add a child profile</h3>${free.length ? `<label>Patient<select id="ph_pid">${optList([['', 'Choose…'], ...free.slice().reverse().map(p => [p.id, ptLabel(p)])])}</select></label>
    <button class="btn" data-act="paedsaddkid">Add child profile</button>` : '<p class="small muted">Every patient already has a profile. Add the patient first (Patients → Add).</p>'}</div>`;
};
ACT.paedsaddkid = () => { const pid = val('ph_pid'); if (!P(pid)) return toast('Choose the patient'); paedsGo({ s: 'kid', p: pid, e: 'new' }); };

/* Child picker for the child-level sections when no child is chosen. */
function paedsChoose(s) {
  const m = paedsM(), kids = m.kids.filter(k => P(k.pid)), pid = P(ROUTE.q.p) ? ROUTE.q.p : '';
  if (pid && !paedsKid(m, pid)) { $('#pdbody').innerHTML = `<div class="card"><p>This patient has no child profile yet.</p><a class="btn" href="${esc(paedsHref({ s: 'kid', p: pid, e: 'new' }))}">Add child profile</a></div>`; return; }
  $('#pdbody').innerHTML = `<div class="card"><h3>Choose a child</h3><div class="list" id="pp_list">${kids.map(k => `<a class="li" href="${esc(paedsHref({ s, p: k.pid }))}"><div><b>${esc(paedsPtName(k.pid))}</b><small>${esc(paedsAgeLine(paedsAgeNow(k)))}</small></div></a>`).join('') || empty('No child profiles yet', 'Add one from Home')}</div></div>`;
}
/* The current child, or null (after drawing the picker). */
const paedsCur = s => { const m = paedsM(), pid = P(ROUTE.q.p) ? ROUTE.q.p : '', k = pid ? paedsKid(m, pid) : null; if (!k) { paedsChoose(s); return null; } return k; };
const paedsHead = (k, extra) => { const a = paedsAgeNow(k);
  return `<div class="card" id="pk_head"><h3 style="overflow-wrap:anywhere">${esc(paedsPtName(k.pid))}</h3><p><b>${esc(paedsAgeLine(a))}</b> · ${k.sex === 1 ? 'Male' : 'Female'}${k.gaBirthWk != null ? ' · born at ' + esc(k.gaBirthWk) + ' weeks' : ''}</p>
  ${a && a.corrected ? '<p class="tiny muted" id="pk_corr">Born before 37 weeks: growth and milestones use the corrected age (chronological age − (40 − gestation) weeks) until 24 months; vaccines use the chronological age.</p>' : ''}${extra || ''}</div>`; };

/* ---------- Child profile ---------- */
PAEDSV.kid = () => {
  const m = paedsM(), pid = P(ROUTE.q.p) ? ROUTE.q.p : '', k = pid ? paedsKid(m, pid) : null;
  if (!pid) return paedsChoose('kid');
  if (ROUTE.q.e || !k) return paedsKidForm(pid, k);
  const c = paedsCounts(m, k), sch = k.scheme === 'nis' ? 'National Immunisation Schedule' : 'IAP schedule';
  $('#pdbody').innerHTML = `${paedsHead(k, paedsCountBadges(c) ? `<div>${paedsCountBadges(c)}</div>` : '')}
  <div class="card"><p class="small">Birth weight: ${k.birthWtG != null ? esc(k.birthWtG) + ' g' : 'not recorded'} · Vaccines: ${esc(sch)}</p>
  <div class="obgacts">${PAEDS_KID_SECS.slice(1).map(s => `<a class="btn ghost" href="${esc(paedsHref({ s, p: pid }))}">${esc(PAEDS_SECS.find(x => x[0] === s)[1])}</a>`).join('')}<a class="btn ghost" href="${esc(paedsHref({ s: 'kid', p: pid, e: k.id }))}">Edit profile</a></div></div>
  ${paedsPrintCard()}<div class="card" id="pd_prev"></div>`;
  paedsPreview();
};
function paedsKidForm(pid, k) {
  const p = P(pid), o = k || { dob: '', sex: +paedsSexOf(p) || null, gaBirthWk: null, birthWtG: null, scheme: 'iap' };
  $('#pdbody').innerHTML = `<div class="card form" id="pk_form" data-draft><h3>${k ? 'Edit child profile' : 'Child profile'}</h3><p class="small"><b>${esc(ptLabel(p))}</b></p>
    <label>Date of birth<input id="pk_dob" type="date" max="${today()}" value="${esc(o.dob)}"></label><p class="small" id="pk_age" role="status"></p>
    <fieldset><legend>Sex (for the growth standards)</legend>${chips('pk_sex', [['1', 'Male'], ['2', 'Female']], o.sex ? String(o.sex) : '')}</fieldset>
    <div class="grid2"><label>Gestation at birth (weeks)<input id="pk_ga" type="number" inputmode="decimal" step="any" min="0" value="${esc(o.gaBirthWk ?? '')}"></label><label>Birth weight (g)<input id="pk_bw" type="number" inputmode="numeric" min="0" value="${esc(o.birthWtG ?? '')}"></label></div>
    <label>Vaccine schedule<select id="pk_sch">${optList([['iap', 'IAP schedule'], ['nis', 'National Immunisation Schedule']], o.scheme)}</select></label>
    <p class="tiny muted">Corrected age is used for growth and milestones when born before 37 weeks, until 24 months.</p>
    <div class="actions"><a class="btn ghost" href="${esc(k ? paedsHref({ s: 'kid', p: pid }) : '#/paeds')}">Cancel</a><button class="btn" data-act="paedsksave" data-id="${esc(k ? k.id : uid())}" data-p="${esc(pid)}">Save</button></div>
    ${k ? `<button class="btn sm ghost danger" data-act="paedskdel" data-p="${esc(pid)}">Delete child profile</button>` : ''}</div>`;
  const upd = () => { const t = paedsKidClean(paedsKidData(pid)), a = medDateOk(t.dob) && t.dob <= today() ? paedsAge(t, today(), paedsFlow()) : null; $('#pk_age').textContent = a ? paedsAgeLine(a) : ''; };
  $('#pk_form').addEventListener('input', upd); $('#pk_form').addEventListener('change', upd); $('#pk_form').addEventListener('click', () => setTimeout(upd)); upd();
}
const paedsKidData = pid => ({ pid, dob: val('pk_dob'), sex: getChips('pk_sex') || '', gaBirthWk: paedsBad('pk_ga'), birthWtG: paedsBad('pk_bw'), scheme: val('pk_sch') });
ACT.paedsksave = el => {
  const r = paedsSaveKid(D, el.dataset.id, paedsKidData(el.dataset.p), paedsCtx()); if (r.err) return toast(r.err, 4000);
  Store.save(); toast('Child profile saved'); paedsGo({ s: 'kid', p: el.dataset.p });
};
ACT.paedskdel = async el => {
  if (!(await uiConfirm('Delete the child profile with its flowsheet, growth, vaccine and milestone records? Resuscitation records stay.'))) return;
  const m = paedsData(D, true), pid = el.dataset.p; for (const k of ['kids', 'flows', 'growth', 'imms', 'miles']) m[k] = m[k].filter(r => r.pid !== pid);
  Store.save(); toast('Child profile deleted'); paedsGo({ s: 'home' });
};

/* ---------- NICU / PICU flowsheet ---------- */
PAEDSV.flow = () => {
  const k = paedsCur('flow'); if (!k) return;
  const F = paedsFlow(), FS = F.flowsheet || {}, fields = paedsFields(F), m = paedsM(), d = medDateOk(ROUTE.q.d) && ROUTE.q.d <= today() ? ROUTE.q.d : today();
  const rows = paedsFlowRows(m, k.pid, d), ageDays = k.dob ? paedsDays(k.dob, d) : null, band = paedsBand(F, ageDays), wt = paedsLatestKg(m, k.pid, d, F);
  /* newborn-only fields (e.g. daily weight in g, bilirubin) while the age is inside the first (newborn) vital-sign band */
  const B0 = ((F.vitals || {}).bands || []).find(b => b && b.fromDays === 0), neo = ageDays != null && B0 && ageDays < B0.toDays;
  const shown = fields.filter(f => !f.neonatalOnly || neo || rows.some(r => r.vals[f.id] != null)), inputs = shown.filter(f => !f.computed);
  const tot = paedsFlowTotals(F, rows, wt ? wt.kg : null, paedsFlowHours(d, rows, today()));
  const groups = [...new Set(shown.map(f => String(f.group || '')))], glabel = g => ({ vitals: 'Vital signs', resp: 'Respiratory support', fluids: 'Fluids', neuro: 'Neurology and pain', neonatal: 'Newborn' }[g] || g || 'Values');
  const hasMap = !!paedsFieldId(F, /^(sbp|systolic)$/i) && !!paedsFieldId(F, /^(dbp|diastolic)$/i), mapF = fields.find(f => f.computed && /^map$/i.test(f.id));
  const flags = rows.map(r => paedsRowFlags(F, band, r.vals, ageDays));
  const cell = (r, i, f) => { if (f.computed) return `<td data-map>${esc(/^map$/i.test(f.id) ? paedsMap(F, r.vals) ?? '' : '')}</td>`; const v = r.vals[f.id], t = flags[i][f.id]; return `<td${t ? ` class="obgal" data-f="${esc(f.id)}" title="${esc(t)}"` : ''}>${v != null ? esc(v) : ''}${t ? '<span aria-hidden="true"> !</span><span class="obgsr"> (outside range)</span>' : ''}</td>`; };
  const table = rows.length ? `<div class="obgtblw"><table class="obgtbl" id="pf_tbl"><thead><tr><th scope="col">Hour</th>${rows.map(r => `<th scope="col">${esc(r.time)}</th>`).join('')}</tr></thead><tbody>
    ${groups.map(g => `<tr class="obgsec"><td colspan="${rows.length + 1}">${esc(glabel(g))}</td></tr>` + shown.filter(f => String(f.group || '') === g).map(f => `<tr><td>${esc(f.label)}${f.unit ? ' <small class="muted">' + esc(f.unit) + '</small>' : ''}</td>${rows.map((r, i) => cell(r, i, f)).join('')}</tr>`).join('')).join('')}
    ${hasMap && !mapF ? `<tr><td>MAP <small class="muted">mmHg</small></td>${rows.map(r => `<td data-map>${esc(paedsMap(F, r.vals) ?? '')}</td>`).join('')}</tr>` : ''}
    <tr><td>Note</td>${rows.map(r => `<td class="obgplan">${esc(r.note)}</td>`).join('')}</tr>
    <tr><td></td>${rows.map(r => `<td><button class="btn sm ghost danger" data-act="paedsfdel" data-id="${esc(r.id)}" aria-label="Delete the ${esc(r.time)} row">Delete</button></td>`).join('')}</tr></tbody></table></div>` : '<p class="small muted">No rows for this date.</p>';
  const alerts = rows.flatMap((r, i) => Object.values(flags[i]).map(t => r.time + ' ' + t));
  const prev = paedsAddDays(d, -1), next = d < today() ? paedsAddDays(d, 1) : '';
  $('#pdbody').innerHTML = `${paedsHead(k)}
  <div class="card"><div class="btnrow"><a class="btn sm ghost" href="${esc(paedsHref({ s: 'flow', p: k.pid, d: prev }))}" aria-label="Previous day">← ${esc(fmt(prev))}</a>${next ? `<a class="btn sm ghost" href="${esc(paedsHref({ s: 'flow', p: k.pid, d: next }))}" aria-label="Next day">${esc(fmt(next))} →</a>` : ''}</div>
    <h3>Flowsheet ${esc(fmt(d))}</h3><p class="small" id="pf_band">${band ? 'Age band: ' + esc(band.label) + ' (HR ' + esc((band.hr || []).join('–')) + ', RR ' + esc((band.rr || []).join('–')) + (band.sbp ? ', SBP ' + esc(band.sbp.join('–')) : '') + (band.spo2Min != null ? ', SpO2 ≥ ' + esc(band.spo2Min) + '%' : '') + ')' : 'No age band in the data for this age: values are not checked against a range.'}</p>
    ${alerts.length ? `<div id="pf_alerts">${alerts.map(a => `<p class="small warn">Outside range: ${esc(a)}</p>`).join('')}</div>` : ''}${table}</div>
  <div class="card" id="pf_tot"><h3>Totals for the day</h3><div class="stats"><div class="stat"><b id="pf_in">${esc(tot.intake)}</b><small>intake mL</small></div><div class="stat"><b id="pf_out">${esc(tot.output)}</b><small>output mL</small></div><div class="stat"><b id="pf_bal">${tot.balance > 0 ? '+' : ''}${esc(tot.balance)}</b><small>balance mL</small></div></div>
    <p class="tiny muted" id="pf_sum">Intake = ${esc(tot.inIds.map(id => (fields.find(f => f.id === id) || {}).label || id).join(' + ') || 'none')}; output = ${esc(tot.outIds.map(id => (fields.find(f => f.id === id) || {}).label || id).join(' + ') || 'none')}.${tot.feeds ? ' Feeds charted separately: ' + esc(tot.feeds) + ' mL (not added to intake).' : ''}</p>
    <p class="small" id="pf_uo">${paedsUrineId(F) ? (wt ? 'Urine ' + esc(tot.urine) + ' mL over ' + esc(tot.hours) + ' h at ' + esc(wt.kg) + ' kg (' + (wt.from === 'birth' ? 'birth weight' : (wt.from === 'flow' ? 'flowsheet weight of ' : 'weight of ') + esc(fmt(wt.date))) + '): <b>' + esc(tot.uoKgH ?? 0) + ' mL/kg/h</b>' : 'Enter a weight to get urine output in mL/kg/h.') : ''}</p>
    ${paedsUrineId(F) && rows.length ? '<p class="tiny muted" id="pf_hours">Hours counted from the first charted row to one hour after the last row.</p>' : ''}
    ${FS.urineOutputNote ? `<p class="tiny muted">${esc(FS.urineOutputNote)}</p>` : ''}
    <div class="grid2" id="pf_wtw"><label>${wt ? 'New weight' : 'Weight'} (kg)<input id="pf_wt" type="number" inputmode="decimal" step="any" min="0"></label><div><button class="btn sm ghost" style="margin-top:22px" data-act="paedsfwt" data-id="${esc(uid())}">Save weight</button></div></div></div>
  <div class="card form" id="pf_form" data-draft><h3>Add an hourly row</h3>
    <div class="grid2"><label>Date<input id="pf_date" type="date" max="${today()}" value="${esc(d)}"></label><label>Hour<input id="pf_time" type="time" step="60" value="${esc(d === today() ? paedsHourNow() : '08:00')}"></label></div>
    ${groups.filter(g => inputs.some(f => String(f.group || '') === g)).map(g => `<fieldset><legend>${esc(glabel(g))}</legend><div class="grid2">${inputs.filter(f => String(f.group || '') === g).map(f => f.type === 'select' ? `<label>${esc(f.label)}<select class="pfin" data-k="${esc(f.id)}"><option value="">–</option>${optList(f.options || [])}</select></label>` : `<label>${esc(f.label)}${f.unit ? ' (' + esc(f.unit) + ')' : ''}<input class="pfin" data-k="${esc(f.id)}" type="number" inputmode="decimal" step="any"${Number.isFinite(f.min) ? ` min="${esc(f.min)}"` : ''}${Number.isFinite(f.max) ? ` max="${esc(f.max)}"` : ''}></label>`).join('')}</div></fieldset>`).join('') || '<p class="small muted">No flowsheet fields in the data.</p>'}
    <p class="small" id="pf_map" role="status"></p><div id="pf_live" role="status"></div>
    <label>Note<input id="pf_note" maxlength="500"></label>
    <button class="btn" data-act="paedsfsave" data-id="${esc(uid())}" data-p="${esc(k.pid)}">Add row</button>${paedsSrc(FS.src)}${paedsSrc((F.vitals || {}).src)}${(F.vitals || {}).note ? `<p class="tiny muted">${esc(F.vitals.note)}</p>` : ''}</div>`;
  const live = () => { const v = {}; $$('.pfin').forEach(x => { if (x.tagName === 'INPUT' && x.value !== '' && Number.isFinite(Number(x.value))) v[x.dataset.k] = Number(x.value); });
    const mp = paedsMap(F, v); $('#pf_map').textContent = mp != null ? 'MAP ' + mp + ' mmHg' : '';
    const dd = val('pf_date'), fl = paedsRowFlags(F, paedsBand(F, medDateOk(dd) && k.dob ? paedsDays(k.dob, dd) : null), v, medDateOk(dd) && k.dob ? paedsDays(k.dob, dd) : null);
    $('#pf_live').innerHTML = Object.values(fl).map(t => `<p class="small warn">Outside range: ${esc(t)}</p>`).join(''); };
  $('#pf_form').addEventListener('input', live); live();
};
ACT.paedsfsave = el => {
  const vals = {}; $$('.pfin').forEach(x => { vals[x.dataset.k] = x.validity && x.validity.badInput ? 'x' : x.value; });
  const r = paedsSaveFlow(D, el.dataset.id, el.dataset.p, { date: val('pf_date'), time: val('pf_time'), vals, note: val('pf_note') }, paedsCtx()); if (r.err) return toast(r.err, 4000);
  Store.save(); toast('Row added'); paedsGo({ s: 'flow', p: el.dataset.p, d: r.row.date });
};
ACT.paedsfdel = async el => { if (!(await uiConfirm('Delete this row?'))) return; const m = paedsData(D, true); m.flows = m.flows.filter(r => r.id !== el.dataset.id); Store.save(); paedsDirty = false; render(); };
ACT.paedsfwt = el => {
  const pid = ROUTE.q.p, d = medDateOk(ROUTE.q.d) ? ROUTE.q.d : today();
  const r = paedsSaveGrowth(D, el.dataset.id, pid, { date: d, weightKg: paedsBad('pf_wt') }, paedsCtx()); if (r.err) return toast(r.err, 4000);
  Store.save(); toast('Weight saved (also in Growth)'); paedsDirty = false; render();
};

/* ---------- Growth ---------- */
PAEDSV.growth = () => {
  const k = paedsCur('growth'); if (!k) return;
  const F = paedsFlow(), m = paedsM(), G = paedsOf(m, 'growth', k.pid).slice().sort((a, b) => b.date.localeCompare(a.date) || b.at.localeCompare(a.at));
  const a = paedsAgeNow(k), rows = G.map(g => ({ g, r: paedsGrowthRow(F, k, g, paedsAge(k, g.date, F)) }));
  const defM = a && a.corr < PAEDS_LEN_SWITCH_DAYS ? 'length' : 'height';
  const zc = v => v ? `${esc(paedsZText(v.z))}<br><small>${esc(paedsCentileText(v.z))}th</small>${paedsZFlag(v.z) ? `<br><small class="warn">${esc(paedsZFlag(v.z))}</small>` : ''}` : '–';
  const table = rows.length ? `<div class="obgtblw"><table class="obgtbl" id="pg_tbl"><thead><tr><th scope="col">Date</th><th scope="col">Measured</th>${PAEDS_IND.map(([, l]) => `<th scope="col">${esc(l.replace(/-for-/, ' for ').replace('Length / height', 'L/H').replace('Head circumference', 'HC').replace('Weight', 'Wt'))}<br><small>z · centile</small></th>`).join('')}<th></th></tr></thead><tbody>
    ${rows.map(({ g, r }) => `<tr><td>${esc(fmt(g.date))}<br><small>${esc(r.ageDays != null ? paedsAgeText(r.ageDays) : '')}</small></td><td style="white-space:normal">${[g.weightKg != null ? esc(g.weightKg) + ' kg' : '', g.lengthCm != null ? esc(g.lengthCm) + ' cm ' + (g.method === 'height' ? 'standing' : 'lying') : '', g.hcCm != null ? 'HC ' + esc(g.hcCm) + ' cm' : '', r.bmi != null ? 'BMI ' + esc(r.bmi.toFixed(1)) : ''].filter(Boolean).join('<br>')}${r.lenNote ? `<br><small class="muted">${esc(r.lenNote)}</small>` : ''}</td>
      ${PAEDS_IND.map(([key]) => { const v = r.ind[key], fl = v && paedsZFlag(v.z); return `<td data-ind="${key}"${fl ? ' class="obgal"' : ''}>${zc(v)}</td>`; }).join('')}
      <td><button class="btn sm ghost danger" data-act="paedsgdel" data-id="${esc(g.id)}" aria-label="Delete the ${esc(fmt(g.date))} measurement">Delete</button></td></tr>`).join('')}</tbody></table></div>
      ${rows.some(x => x.r.wflhNote) ? `<p class="small muted" id="pg_wflhnote">${esc(rows.find(x => x.r.wflhNote).r.wflhNote)}.</p>` : ''}
      ${rows.some(x => x.r.ageDays != null && x.r.ageDays < 0) ? '<p class="small warn">Measurements before term-corrected age have no WHO z-score (the standards start at term): use a preterm growth chart.</p>' : ''}` : '<p class="small muted">No measurements yet.</p>';
  $('#pdbody').innerHTML = `${paedsHead(k)}
  <div class="card form" id="pg_form" data-draft><h3>Add a measurement</h3>
    <label>Date<input id="pg_date" type="date" max="${today()}" min="${esc(k.dob)}" value="${esc(today())}"></label>
    <div class="grid2"><label>Weight (kg)<input id="pg_wt" type="number" inputmode="decimal" step="any" min="0"></label><label>Length / height (cm)<input id="pg_len" type="number" inputmode="decimal" step="any" min="0"></label></div>
    <fieldset><legend>Length measured</legend>${chips('pg_meth', [['length', 'Lying (recumbent length)'], ['height', 'Standing (height)']], defM)}</fieldset>
    <p class="tiny muted">WHO: recumbent length under 2 years, standing height from 2 years. The other method is converted by 0.7 cm.</p>
    <label>Head circumference (cm)<input id="pg_hc" type="number" inputmode="decimal" step="any" min="0"></label>
    <p class="small" id="pg_prev" role="status"></p>
    <button class="btn" data-act="paedsgsave" data-id="${esc(uid())}" data-p="${esc(k.pid)}">Save measurement</button></div>
  <div class="card"><h3>z-scores and centiles</h3>${table}</div>
  ${PAEDS_IND.map(([key, l]) => paedsChart(F, k, key, l, rows, a)).join('')}
  ${paedsSrc((F.growth || {}).src)}`;
  const prev = () => { const d = val('pg_date'), age = medDateOk(d) ? paedsAge(k, d, F) : null, r = paedsGrowthRow(F, k, paedsGrowthClean({ date: d, weightKg: val('pg_wt'), lengthCm: val('pg_len'), hcCm: val('pg_hc'), method: getChips('pg_meth') }), age);
    $('#pg_prev').textContent = PAEDS_IND.filter(([x]) => r.ind[x]).map(([x, l]) => l + ' z ' + paedsZText(r.ind[x].z) + (paedsZFlag(r.ind[x].z) ? ' (' + paedsZFlag(r.ind[x].z) + ')' : '')).join(' · '); };
  $('#pg_form').addEventListener('input', prev); $('#pg_form').addEventListener('click', () => setTimeout(prev));
};
/* Plain SVG chart: −3, −2, 0, +2, +3 SD curves from the LMS table and the child's points. No chart library. */
function paedsChart(F, k, ind, label, rows, a) {
  const age = a ? Math.max(0, a.corr) : 0, key = ind === 'wflh' ? (age < PAEDS_LEN_SWITCH_DAYS ? 'wfl' : 'wfh') : ind === 'bmi' ? paedsPick2(F, 'bfa', 'bfa07', age) : ind === 'wfa' ? paedsPick2(F, 'wfa', 'wfa07', age) : ind === 'lhfa' ? paedsPick2(F, 'lhfa', 'hfa07', age) : paedsPick2(F, 'hcfa', '', age);
  const W0 = paedsTable(F, 'wfa'); if (ind === 'wflh' && W0 && W0.max != null && age > W0.max) return `<div class="card" data-chart="wflh"><h3>${esc(label)}</h3><p class="small muted">Weight-for-height is not used after 5 years; use BMI-for-age.</p>${paedsSrc((F.growth || {}).src)}</div>`;
  const T = key && paedsTable(F, key); if (!T) return '';
  const pts = rows.map(x => x.r.ind[ind]).filter(v => v && v.key === key).map(v => [v.x, v.y, v.z]);
  const byAge = T.x === 'ageDays', rowsS = (T.rows || {})[k.sex] || []; if (!rowsS.length) return '';
  const tmin = T.min != null ? T.min : rowsS[0][0], tmax = T.max != null ? T.max : rowsS[rowsS.length - 1][0];
  let lo = tmin, hi = tmax;
  if (pts.length) { const xs = pts.map(p => p[0]), span = Math.max((Math.max(...xs) - Math.min(...xs)) * 0.5, byAge ? 180 : 10); lo = Math.max(tmin, Math.min(...xs) - span); hi = Math.min(tmax, Math.max(...xs) + span); }
  else if (byAge) { lo = Math.max(tmin, age - 365); hi = Math.min(tmax, Math.max(lo + 365, age + 365)); }
  const C = paedsCurves(F, key, k.sex, [-3, -2, 0, 2, 3], 48, lo, hi); if (!C.length) return '';
  const ys = C.flatMap(c => c.pts.map(p => p[1])).concat(pts.map(p => p[1])), ymin = Math.floor(Math.min(...ys)), ymax = Math.ceil(Math.max(...ys));
  const W = 320, H = 200, l = 30, r = 30, t = 8, b = 24, X = x => l + (x - lo) / (hi - lo || 1) * (W - l - r), Y = y => t + (ymax - y) / (ymax - ymin || 1) * (H - t - b);
  const xl = x => byAge ? (x < 731 ? Math.round(x / PAEDS_DAYS_PER_MONTH) + 'm' : (x / 365.25).toFixed(1).replace(/\.0$/, '') + 'y') : Math.round(x) + '';
  const xt = Array.from({ length: 5 }, (_, i) => lo + (hi - lo) * i / 4), ystep = Math.max(1, Math.ceil((ymax - ymin) / 6)), yt = []; for (let y = ymin; y <= ymax; y += ystep) yt.push(y);
  const lab = z => (z > 0 ? '+' : '') + z;
  return `<div class="card" data-chart="${esc(ind)}"><h3>${esc(label)}</h3><svg class="obgsvg" id="pg_ch_${esc(ind)}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}: ${esc(pts.length ? pts.map(p => p[1] + ' at ' + xl(p[0]) + ' (z ' + paedsZText(p[2]) + ')').join(', ') : 'no points')}">
    ${yt.map(y => `<line x1="${l}" x2="${W - r}" y1="${Y(y)}" y2="${Y(y)}" stroke="currentColor" stroke-opacity=".08"/><text x="${l - 4}" y="${Y(y) + 3}" text-anchor="end">${y}</text>`).join('')}
    ${xt.map(x => `<text x="${X(x)}" y="${H - 8}" text-anchor="middle">${esc(xl(x))}</text>`).join('')}
    ${C.map(c => `<polyline fill="none" stroke="currentColor" stroke-opacity="${c.z === 0 ? '.9' : Math.abs(c.z) === 2 ? '.55' : '.3'}" stroke-width="${c.z === 0 ? 1.6 : 1}"${Math.abs(c.z) === 3 ? ' stroke-dasharray="4 3"' : ''} points="${c.pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}"/><text x="${W - r + 3}" y="${c.pts.length ? Y(c.pts[c.pts.length - 1][1]) + 3 : 0}">${lab(c.z)}</text>`).join('')}
    ${pts.length > 1 ? `<polyline fill="none" stroke="var(--acc)" stroke-width="2" points="${pts.slice().sort((p, q) => p[0] - q[0]).map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}"/>` : ''}
    ${pts.map(p => `<circle class="pgpt${p[2] < -2 || p[2] > 2 ? ' obgpal' : ''}" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${p[2] < -2 || p[2] > 2 ? 5 : 4}" fill="${p[2] < -2 || p[2] > 2 ? '#c62828' : 'var(--acc)'}"/>`).join('')}</svg>
    <p class="tiny muted">${esc(T.unit || '')} (y) against ${byAge ? 'age (m = months, y = years)' : 'length / height (' + esc(T.xUnit || 'cm') + ')'} (x). Lines: −3, −2, 0 (median), +2, +3 SD. Red points are beyond ±2 SD.</p>${paedsSrc(T.src)}</div>`;
}
const paedsPick2 = (F, a, b, ageDays) => { const A = paedsTable(F, a); if (A && ageDays <= (A.max != null ? A.max : Infinity)) return a; const B = b && paedsTable(F, b); return B ? b : A ? a : ''; };
ACT.paedsgsave = el => {
  const r = paedsSaveGrowth(D, el.dataset.id, el.dataset.p, { date: val('pg_date'), weightKg: paedsBad('pg_wt'), lengthCm: paedsBad('pg_len'), hcCm: paedsBad('pg_hc'), method: paedsBad('pg_len') === '' ? '' : getChips('pg_meth') }, paedsCtx()); if (r.err) return toast(r.err, 4000);
  Store.save(); toast('Measurement saved'); paedsGo({ s: 'growth', p: el.dataset.p });
};
ACT.paedsgdel = async el => { if (!(await uiConfirm('Delete this measurement?'))) return; const m = paedsData(D, true); m.growth = m.growth.filter(r => r.id !== el.dataset.id); Store.save(); paedsDirty = false; render(); };

/* ---------- Immunisation ---------- */
const PAEDS_IMM_BADGE = { given: '<span class="badge green">given</span>', due: '<span class="badge amber">due now</span>', overdue: '<span class="badge red">overdue</span>', upcoming: '<span class="badge">upcoming</span>' };
PAEDSV.imm = () => {
  const k = paedsCur('imm'); if (!k) return;
  const F = paedsFlow(), I = F.imm || {}, m = paedsM(), list = paedsImmStatus(paedsScheme(F, k.scheme), k, today(), paedsOf(m, 'imms', k.pid)), nv = paedsNextVisit(list, today()), c = paedsImmCounts(list);
  const row = x => { const i = x.item, over = x.status === 'overdue' ? (x.late === 'upTo' ? 'past the last age it is given (' + fmt(x.lateDate) + ')' : 'more than 4 weeks past the due date (' + fmt(x.dueDate) + ')') : '';
    return `<div class="obgct" data-dose="${esc(i.id)}" data-status="${esc(x.status)}"><span><b>${esc(i.vaccine)}${i.dose ? ' ' + esc(i.dose) : ''}</b>${paedsVerify(i)}<br><small class="muted">${x.status === 'given' ? 'Given ' + esc(fmt(x.rec.date)) + (x.rec.note ? ' · ' + esc(x.rec.note) : '') : 'Due ' + esc(fmt(x.dueDate))}${i.route ? ' · ' + esc(i.route) : ''}</small>${over ? `<br><small class="warn">Overdue: ${esc(over)}</small>` : ''}${i.note ? `<br><small class="muted">${esc(i.note)}</small>` : ''}
      ${x.status === 'given' ? `<br><button class="btn sm ghost" data-act="paedsiundo" data-d="${esc(i.id)}">Clear</button>`  : `<details class="pidet"><summary class="small">Record as given</summary><div class="grid2"><label>Date given<input class="pidate" type="date" max="${today()}" min="${esc(k.dob)}" value="${esc(today())}"></label><label>Note (optional)<input class="pinote" maxlength="300"></label></div><button class="btn sm" data-act="paedsigive" data-d="${esc(i.id)}">Save</button></details>`}</span>${PAEDS_IMM_BADGE[x.status] || ''}</div>`; };
  $('#pdbody').innerHTML = `${paedsHead(k)}
  <div class="card" id="pi_sum"><h3>${esc(k.scheme === 'nis' ? 'National Immunisation Schedule' : 'IAP schedule')}</h3>
    <p class="small">${c.given} given · <b>${c.due} due</b> · <b>${c.overdue} overdue</b></p>
    <p id="pi_next">${nv ? 'Next visit: <b>' + esc(nv.date === today() ? 'today' : fmt(nv.date)) + '</b> — ' + esc(nv.doses.map(x => x.item.vaccine + (x.item.dose ? ' ' + x.item.dose : '')).join(', ')) : 'No more doses in this schedule.'}</p>
    <p class="tiny muted">Vaccines go by chronological age (not corrected for prematurity). Overdue means past the last age the pack gives for the dose, or, where it gives none, more than 4 weeks past the due date. Nothing here is sent anywhere.</p></div>
  <div class="card" id="pi_list">${paedsImmGroups(F, list, k.scheme).map(g => `<h4>${esc(g.label)}</h4>` + g.rows.map(row).join('')).join('') || '<p class="small muted">No schedule in the data.</p>'}${paedsSrc(k.scheme === 'nis' ? I.nisSrc || I.src : I.src)}</div>`;
};
ACT.paedsigive = el => {
  const box = el.closest('.pidet'), r = paedsSaveImm(D, ROUTE.q.p, el.dataset.d, { date: $('.pidate', box).value, note: $('.pinote', box).value }, Object.assign(paedsCtx(), { id: uid() })); if (r.err) return toast(r.err, 4000);
  Store.save(); toast(r.warn ? 'Dose recorded. ' + r.warn : 'Dose recorded', r.warn ? 4000 : 2200); paedsDirty = false; const y = window.scrollY; render(); window.scrollTo(0, y);
};
ACT.paedsiundo = async el => { if (!(await uiConfirm('Clear this dose?'))) return; const m = paedsData(D, true); m.imms = m.imms.filter(x => !(x.pid === ROUTE.q.p && x.doseId === el.dataset.d)); Store.save(); paedsDirty = false; const y = window.scrollY; render(); window.scrollTo(0, y); };

/* ---------- Milestones ---------- */
PAEDSV.mile = () => {
  const k = paedsCur('mile'); if (!k) return;
  const F = paedsFlow(), MS = F.milestones || {}, m = paedsM(), a = paedsAgeNow(k);
  if (!a || a.corr < 0) { $('#pdbody').innerHTML = `${paedsHead(k)}<div class="card"><p class="small muted">Milestones start from term-corrected age.</p></div>`; return; }
  const G = paedsMiles(MS, a.months, paedsOf(m, 'miles', k.pid)), rf = paedsRedFlags(G), lost = paedsLost(G);
  $('#pdbody').innerHTML = `${paedsHead(k)}
  <div class="card" id="pm_sum"><p>${rf ? `<span class="badge red">${rf} red flag${rf === 1 ? '' : 's'}</span> ` : ''}${lost ? `<span class="badge red">loss of skills recorded</span> ` : ''}Checked at ${a.corrected ? 'corrected' : ''} age ${esc(paedsAgeText(a.corr))} (${esc(Math.floor(a.months))} months).</p>
    ${MS.regression ? `<p class="small warn" id="pm_reg">${esc(MS.regression)}</p>` : ''}<p class="tiny muted">A red flag means the milestone is not yet recorded at or after the age listed for referral: assess and refer as your unit does. It is not a diagnosis.</p></div>
  <div id="pm_list">${G.filter(g => g.rows.length).map(g => `<div class="card"><h3>${esc(g.domain.name)}</h3>${g.rows.map(r => `<div class="obgstep" data-m="${esc(r.item.id)}"><span>${esc(r.item.text)}${paedsVerify(r.item)}<br><small class="muted">Usually by ${esc(r.item.typicalMonths)} mo${Number.isFinite(r.item.redFlagMonths) ? ' · refer if not by ' + esc(r.item.redFlagMonths) + ' mo' : ''}${r.expected ? '' : ' · coming next'}</small>
      ${r.achieved ? `<br><small>Achieved ${esc(fmt(r.rec.date))}</small>` : ''}${r.lost ? '<br><small class="warn">Skill lost after it was achieved (regression)</small>' : ''}${r.redFlag ? `<br><small class="warn">Red flag: not achieved by ${esc(r.item.redFlagMonths)} months</small>` : ''}</span>
      <span>${r.achieved ? `<button type="button" class="btn ghost" data-act="paedsmlost" data-m="${esc(r.item.id)}" aria-label="Mark as lost">Lost</button> <button type="button" class="btn ghost" data-act="paedsmclr" data-m="${esc(r.item.id)}" aria-label="Clear">Clear</button>` : r.lost ? `<button type="button" class="btn ghost" data-act="paedsmclr" data-m="${esc(r.item.id)}">Clear</button>` : `<button type="button" class="btn ghost" data-act="paedsmyes" data-m="${esc(r.item.id)}" aria-pressed="false">Achieved</button>`}</span></div>`).join('')}</div>`).join('') || '<div class="card"><p class="small muted">No milestones in the data.</p></div>'}</div>${paedsSrc(MS.src)}`;
};
const paedsMileAct = (itemId, data) => { const r = paedsSaveMile(D, ROUTE.q.p, itemId, data, Object.assign(paedsCtx(), { id: uid() })); if (r.err) return toast(r.err, 4000); Store.save(); const y = window.scrollY; render(); window.scrollTo(0, y); };
ACT.paedsmyes = el => paedsMileAct(el.dataset.m, { date: today() });
ACT.paedsmclr = el => paedsMileAct(el.dataset.m, { date: '' });
ACT.paedsmlost = el => { const x = paedsOf(paedsM(), 'miles', ROUTE.q.p).find(r => r.itemId === el.dataset.m); paedsMileAct(el.dataset.m, { date: x ? x.date : today(), lost: true }); };

/* ---------- Neonatal resuscitation (with the linked logbook entry) ---------- */
PAEDSV.resus = () => { if (ROUTE.q.e) return paedsResusForm(); if (ROUTE.q.o) return paedsResusView(); paedsResusList(); };
function paedsResusList() {
  const m = paedsM(), all = m.resus.slice().sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time) || b.at.localeCompare(a.at)), F = paedsFlow();
  $('#pdbody').innerHTML = `<a class="btn" style="width:100%" href="#/paeds?s=resus&amp;e=new">+ Record a resuscitation</a>
  <p class="tiny muted">Each resuscitation also writes one entry in your logbook, with your role, for the weekly sign-off.</p>
  <div class="stats" id="pr_stats">${PAEDS_ROLES.map(r => `<div class="stat"><b>${all.filter(d => d.role === r).length}</b><small>${esc(r)}</small></div>`).join('')}</div>
  <div class="list" id="pr_list">${all.map(r => `<div class="li obgli"><b>${esc(paedsOutcomeLabel(F, r.outcome) || 'Outcome not recorded')}</b><small>${esc(r.date ? fmt(r.date) : 'no date')}${r.time ? ' ' + esc(r.time) : ''}${r.supervisor ? ' · ' + esc(r.supervisor) : ''}</small><small>${esc(paedsPtName(r.pid) || 'No patient linked')}${r.apgar1 != null || r.apgar5 != null ? ' · APGAR ' + esc([r.apgar1, r.apgar5, r.apgar10].map(x => x ?? '–').join('/')) : ''}</small>
    <div><span class="badge ${r.role === 'Performed' ? 'green' : ''}">${esc(r.role || 'Role not recorded')}</span>${paedsLocked(D, r.id) ? ' <span class="badge">signed</span>' : ''}</div>
    <div class="obgacts"><a class="btn ghost" href="${esc(paedsHref({ s: 'resus', e: r.id }))}">Edit</a><a class="btn ghost" href="${esc(paedsHref({ s: 'resus', o: r.id }))}">Summary</a></div></div>`).join('') || empty('No resuscitations yet')}</div>`;
}
function paedsResusForm() {
  const isNew = ROUTE.q.e === 'new', m = paedsM(), ex = isNew ? null : paedsFind(m, 'resus', ROUTE.q.e);
  if (!isNew && !ex) { $('#pdbody').innerHTML = paedsGone('resuscitation record', 'resus'); return; }
  const F = paedsFlow(), R = F.resus || {}, pk = paedsPack(), lk = !!ex && paedsLocked(D, ex.id), e = lk ? paedsLogOf(D, ex.id) : null, off = lk ? ' disabled' : '';
  const PL = paedsResusProcs(pk.procedures, paedsGroups()).concat(ex && ex.proc && !paedsResusProcs(pk.procedures, paedsGroups()).some(p => p[0] === ex.proc) ? [[ex.proc, 'Saved earlier']] : []);
  const o = ex || { date: today(), time: '', pid: P(ROUTE.q.p) ? ROUTE.q.p : '', supervisor: D.settings.lastSup || '', role: '', proc: paedsResusDefault(pk.procedures, paedsGroups()), steps: {}, stimes: {} };
  const apg = Array.from({ length: PAEDS_APGAR_MAX + 1 }, (_, i) => [String(i), String(i)]);
  const gl = g => ((R.groups || []).find(x => x.id === g) || {}).label || g, AP = ['apgar1', 'apgar5', 'apgar10'], nums = o.nums || {};
  const groups = [...new Set((R.steps || []).map(s => String(s.group || '')))];
  const stepIn = s => s.kind === 'number' ? `<label>${esc(s.label)}<input class="prnum" data-k="${esc(s.id)}" type="number" inputmode="decimal" step="any"${Number.isFinite(s.min) ? ` min="${esc(s.min)}"` : ''}${Number.isFinite(s.max) ? ` max="${esc(s.max)}"` : ''} value="${esc(AP.includes(s.id) ? o[s.id] ?? '' : nums[s.id] ?? '')}"></label>`
    : `<div class="${s.kind === 'time' ? 'grid2' : ''}"><label class="check"><input type="checkbox" class="prst" data-k="${esc(s.id)}"${o.steps[s.id] ? ' checked' : ''}> <span>${esc(s.label)}</span></label>${s.kind === 'time' ? `<label>Time<input class="prtm" data-k="${esc(s.id)}" type="time" value="${esc(o.stimes[s.id] || '')}" aria-label="Time: ${esc(s.label)}"></label>` : ''}</div>`;
  const hasApgar = (R.steps || []).some(s => AP.includes(s.id) && s.kind === 'number');
  $('#pdbody').innerHTML = `<div class="card form" id="pr_form" data-draft><h3>${ex ? 'Edit resuscitation' : 'Neonatal resuscitation'}</h3>
    ${lk ? `<p class="warn" id="pr_lock">The logbook entry was signed by ${esc(e.signedBy)} on ${esc(fmt(String(e.signedAt || '')))}. Patient, procedure, role, date and supervisor are locked, and this record cannot be deleted. You can still change the other fields.</p>` : ''}
    <label>Baby (patient, optional)<select id="pr_pid"${off}>${optList([['', 'No patient linked'], ...D.patients.slice().reverse().map(p => [p.id, ptLabel(p)])], o.pid)}</select></label>
    <div class="grid2"><label>Date of birth<input id="pr_date" type="date" max="${today()}" value="${esc(o.date)}"${off}></label><label>Time of birth<input id="pr_time" type="time" value="${esc(o.time || '')}"></label></div>
    <div class="grid2"><label>Gestation (weeks)<input id="pr_ga" type="number" inputmode="decimal" step="any" min="0" value="${esc(o.gaWk ?? '')}"></label><label>Birth weight (g)<input id="pr_bw" type="number" inputmode="numeric" min="0" value="${esc(o.bwG ?? '')}"></label></div>
    <fieldset class="obgchk" id="pr_steps"><legend>Steps done</legend>${groups.map(g => (g ? `<h4>${esc(gl(g))}</h4>` : '') + (R.steps || []).filter(s => String(s.group || '') === g).map(stepIn).join('')).join('') || '<p class="small muted">No steps in the data.</p>'}</fieldset>
    ${hasApgar ? '' : `<div class="grid3"><label>APGAR 1 min<select id="pr_a1">${optList([['', '–'], ...apg], o.apgar1 ?? '')}</select></label><label>APGAR 5 min<select id="pr_a5">${optList([['', '–'], ...apg], o.apgar5 ?? '')}</select></label><label>APGAR 10 min<select id="pr_a10">${optList([['', '–'], ...apg], o.apgar10 ?? '')}</select></label></div>`}
    <label>Outcome<select id="pr_out">${optList([['', 'Not recorded'], ...(R.outcomes || []).map(x => [x.id, x.label])], o.outcome)}</select></label>
    <label>Logbook procedure<select id="pr_proc"${off}><option value="">Choose…</option>${optList(PL.map(p => p[0]), o.proc)}</select></label>
    <p class="small muted" id="pr_hint"></p>
    <fieldset id="pr_rolef"${off}${lk ? ' aria-disabled="true"' : ''}><legend>Your role</legend>${lk ? chips('pr_role', PAEDS_ROLES, o.role).replace(/<button type="button" class="chip/g, '<button type="button" disabled aria-disabled="true" class="chip') : chips('pr_role', PAEDS_ROLES, o.role)}</fieldset>
    <label>Supervisor<input id="pr_sup" maxlength="80" autocomplete="off" value="${esc(o.supervisor)}"${off}></label>
    <label>Notes (stay in this record, not copied to the logbook or the print)<textarea id="pr_notes" rows="2" maxlength="2000">${esc(o.notes || '')}</textarea></label>
    ${R.note ? `<p class="tiny muted">${esc(R.note)}</p>` : ''}${paedsSrc(R.src)}
    <div class="actions"><a class="btn ghost" href="#/paeds?s=resus">Cancel</a><button class="btn" data-act="paedsrsave" data-id="${esc(ex ? ex.id : uid())}">Save</button></div>
    ${ex && !lk ? `<button class="btn sm ghost danger" data-act="paedsrdel" data-id="${esc(ex.id)}">Delete record</button>` : ''}</div>`;
  let roleTouched = !!o.role;
  $('#pr_rolef').addEventListener('click', ev => { if (ev.target.closest('.chip')) roleTouched = true; });
  const upd = () => { if (!lk && !roleTouched) { const r = paedsRoleFor(val('pr_proc'), pk.procedureMeta); if (r) $$('#pr_rolef .chip').forEach(c => c.classList.toggle('on', c.dataset.v === r)); } $('#pr_hint').textContent = logRoleHint(val('pr_proc')); };
  $('#pr_form').addEventListener('change', upd); upd();
  $('#pr_steps').addEventListener('input', ev => { const t = ev.target.closest('.prtm'); if (t && t.value) { const c = $(`.prst[data-k="${CSS.escape(t.dataset.k)}"]`); if (c) c.checked = true; } });
}
const paedsResusFormData = () => {
  const steps = {}, stimes = {}, nums = {}; $$('.prst').forEach(x => { if (x.checked) steps[x.dataset.k] = true; }); $$('.prtm').forEach(x => { if (x.value) stimes[x.dataset.k] = x.value; });
  $$('.prnum').forEach(x => { nums[x.dataset.k] = x.validity && x.validity.badInput ? 'x' : x.value; });
  const ap = k => ($('#pr_a' + k.slice(5)) ? val('pr_a' + k.slice(5)) : nums[k] || '');
  return { pid: val('pr_pid'), date: val('pr_date'), time: val('pr_time'), gaWk: paedsBad('pr_ga'), bwG: paedsBad('pr_bw'), steps, stimes, nums, apgar1: ap('apgar1'), apgar5: ap('apgar5'), apgar10: ap('apgar10'), outcome: val('pr_out'), proc: val('pr_proc'), role: getChips('pr_role'), supervisor: val('pr_sup'), notes: val('pr_notes') };
};
ACT.paedsrsave = el => {
  const id = el.dataset.id, ex = paedsFind(paedsM(), 'resus', id), lk = !!ex && paedsLocked(D, id), data = paedsResusFormData();
  if (lk && $('#pr_proc').disabled) for (const k of PAEDS_FROZEN) data[k] = ex[k];
  const r = paedsSaveResus(D, id, data, paedsCtx()); if (r.err) return toast(r.err, 4000);
  if (!lk && data.supervisor) D.settings.lastSup = data.supervisor;
  Store.save(); toast(lk ? 'Record saved (signed logbook entry unchanged)' : 'Resuscitation and logbook entry saved'); paedsGo({ s: 'resus' });
};
ACT.paedsrdel = async el => {
  if (paedsLocked(D, el.dataset.id)) return toast('The logbook entry is signed, so this record cannot be deleted');
  if (!(await uiConfirm('Delete this resuscitation record with its logbook entry?'))) return;
  const r = paedsDeleteResus(D, el.dataset.id); if (r.err) return toast(r.err); Store.save(); toast('Record deleted'); paedsGo({ s: 'resus' });
};
function paedsResusView() {
  const x = paedsFind(paedsM(), 'resus', ROUTE.q.o); if (!x) { $('#pdbody').innerHTML = paedsGone('resuscitation record', 'resus'); return; }
  $('#pdbody').innerHTML = `${paedsPrintCard()}<div class="card" id="pd_prev"></div><div class="obgacts"><a class="btn ghost" href="${esc(paedsHref({ s: 'resus', e: x.id }))}">Edit</a><a class="btn ghost" href="#/paeds?s=resus">All resuscitations</a></div>`;
  paedsPreview();
}

/* ---------- Prints (resuscitation record and child summary) ---------- */
const paedsPrintCard = () => `<div class="card form"><h3>Print</h3><label class="check"><input type="checkbox" id="pd_ident" data-act="paedsident"${paedsIdent ? ' checked' : ''}> <span>Include identifiers (name, UHID, dates) for this print only</span></label>
  ${paedsIdent ? PAEDS_IDENT_ON : PAEDS_IDENT_OFF}<div class="actions"><button class="btn ghost" data-act="paedsprint">🖨 Print</button></div></div>`;
function paedsDoc(ident) {
  const m = paedsM(), F = paedsFlow(); let s, p, leaks = [];
  if (ROUTE.q.s === 'resus') { const x = paedsFind(m, 'resus', ROUTE.q.o); if (!x) return null; p = P(x.pid); s = paedsResusDoc(x, p, { ident, flow: F }); if (!ident && p) leaks = surgLeaks([['Supervisor', x.supervisor], ['Procedure', x.proc]], p); }
  else { const k = paedsKid(m, ROUTE.q.p); if (!k) return null; p = P(k.pid); s = paedsKidDoc(k, p, { ident, flow: F, today: today(), m }); if (!ident && p) leaks = surgLeaks(paedsOf(m, 'imms', k.pid).map(i => ['Vaccine notes', i.note]), p); }
  const body = b => Array.isArray(b) ? `<ul>${b.map(y => `<li>${esc(y)}</li>`).join('')}</ul>` : `<p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(b)}</p>`;
  const html = `<h1>${esc(s.title)}</h1><table>${s.head.map(([k, v]) => `<tr><th>${esc(k)}</th><td style="overflow-wrap:anywhere">${esc(v)}</td></tr>`).join('')}</table>${s.secs.map(([h, b]) => `<h2>${esc(h)}</h2>${body(b)}`).join('')}
    <p style="margin-top:14px">${ident ? 'Contains patient identifiers.' : leaks.length ? 'Free text may identify the patient (' + esc([...new Set(leaks)].join(', ')) + ').' : 'De-identified copy.'} Department of Paediatrics. Personal training record. Prepared ${esc(fmt(today()))}.</p><div class="sig"><span>Resident</span><span>Consultant</span></div>`;
  return { html, leaks: [...new Set(leaks)] };
}
function paedsPreview() {
  const d = paedsDoc(paedsIdent), b = $('#pd_prev'); if (!d || !b) return;
  b.innerHTML = `${d.leaks.length ? `<p class="small warn" id="pd_leak">The patient's name or UHID may appear in: ${esc(d.leaks.join(', '))}. Remove it for a de-identified copy.</p>` : ''}<div class="mdprint">${d.html}</div>`;
}
ACT.paedsprint = async () => {
  const ident = paedsIdent, d = paedsDoc(ident), key = paedsIdentKey; if (!d) return render();
  if (d.leaks.length && !(await uiConfirm('The patient\'s name or UHID may appear in: ' + d.leaks.join(', ') + '. This copy may not be de-identified. Print anyway?', { ok: 'Print anyway' }))) return;
  if (!D || ROUTE.path !== 'paeds' || paedsIdentKey !== key) return;
  const pr = $('#print'), no = ++paedsPrintNo; pr.innerHTML = d.html; pr.dataset.src = 'paeds';
  addEventListener('afterprint', () => setTimeout(() => { if (no === paedsPrintNo) paedsClearPrint(); }, 1500), { once: true });
  window.print();
  paedsIdent = false; const c = $('#pd_ident'); if (c) c.checked = false; const h = $('#pd_identhint'); if (h) h.outerHTML = PAEDS_IDENT_OFF; paedsPreview();
};
ACT.paedsident = async el => {
  const key = paedsIdentKey;
  if (el.checked && !(await uiConfirm('Print the patient\'s name, UHID and dates on this summary? Only for this print.', { ok: 'Include' }))) { el.checked = false; return; }
  if (!D || paedsIdentKey !== key || !el.isConnected) return;
  paedsIdent = el.checked; const h = $('#pd_identhint'); if (h) h.outerHTML = paedsIdent ? PAEDS_IDENT_ON : PAEDS_IDENT_OFF; paedsPreview();
};

/* ---------- Calculators (PAEDS_CALC, as the OBG screen renders OBG_CALC) ---------- */
PAEDSV.calc = () => {
  const C = paedsCalcs(), ids = Object.keys(C), id = typeof ROUTE.q.c === 'string' && ids.includes(ROUTE.q.c) ? ROUTE.q.c : '';
  if (!id) { $('#pdbody').innerHTML = `<div class="card"><h3>Calculators</h3><div class="list" id="pc_list">${ids.map(k => `<a class="li" href="${esc(paedsHref({ s: 'calc', c: k }))}" data-c="${esc(k)}"><div><b>${esc(C[k].full)}</b><small>${esc(String(C[k].src || '').split(/[.;]/)[0])}</small></div><span class="badge">open</span></a>`).join('')}</div></div>`; return; }
  const c = C[id];
  const ins = c.inputs.map(i => i.type === 'select' ? `<label>${esc(i.label)}<select class="pcin" data-k="${esc(i.key)}"><option value="">Choose…</option>${optList(i.options)}</select></label>` : i.type === 'bool' ? `<label class="check"><input type="checkbox" class="pcin" data-k="${esc(i.key)}"> <span>${esc(i.label)}</span></label>` : `<label>${esc(i.label)}<input class="pcin" data-k="${esc(i.key)}" type="number" inputmode="decimal" step="any" min="0"></label>`);
  $('#pdbody').innerHTML = `<div class="card form" id="pc_form"><h3>${esc(c.full)}</h3>${ins.join('')}
    <div class="calc" id="pc_res" aria-live="polite"><b id="pc_main"></b><div id="pc_band" class="small"></div></div>${paedsSrc(c.src)}</div>
  <a class="btn ghost sm" href="#/paeds?s=calc">← All calculators</a>`;
  const run = () => {
    const v = {}; let bad = false; $$('.pcin').forEach(x => { v[x.dataset.k] = x.type === 'checkbox' ? x.checked : x.value; if (x.validity && x.validity.badInput) bad = true; });
    const r = bad ? { err: 'Enter a number' } : paedsCalcRun(id, c, v);
    $('#pc_main').textContent = r.err ? r.err : r.incomplete ? 'Incomplete' : r.main; $('#pc_main').className = r.err ? 'err' : '';
    $('#pc_band').textContent = r.err ? '' : r.incomplete || r.band || '';
  };
  $('#pc_form').addEventListener('input', run); $('#pc_form').addEventListener('change', run); run();
};

/* ---------- Formulary (read-only; newborn doses as text only, never calculated) ---------- */
function paedsDrugCard(d, w) {
  const dd = w && d.kg ? surgWtDose(d, w) : null, mx = medMaxText(d);
  return `<details class="drug" data-id="${esc(d.id)}"><summary><b>${esc(d.name)}</b> <small>${esc(d.cls)}</small>${dd ? `<div class="calc">${esc(w)} kg → <b>${esc(dd.text)}</b>${dd.capped ? ' <span class="badge" style="white-space:normal">capped: ' + esc(mx) + '</span>' : ''}<br><small>Child dose (not for newborns)</small></div>` : ''}</summary>
  ${d.peds ? `<p><b>Child:</b> ${esc(d.peds)}</p>` : ''}${d.kg ? `<p class="sfkg"><b>Weight-based:</b> ${esc(medDoseText(d))}${mx ? ' (' + esc(mx) + ')' : ''}</p>` : ''}
  ${d.neonate ? `<p class="pfneo"><b>Newborn:</b> ${esc(d.neonate)} <small class="muted">(text only, not calculated)</small></p>` : ''}${d.adult ? `<p><b>Adult:</b> ${esc(d.adult)}</p>` : ''}
  ${d.notes ? `<p><b>Notes:</b> ${esc(d.notes)}</p>` : ''}${d.monitor ? `<p><b>Monitor:</b> ${esc(d.monitor)}</p>` : ''}<p class="tiny muted">Source: ${esc(d.src || '')}</p></details>`;
}
PAEDSV.form = () => {
  $('#pdbody').innerHTML = `<div class="card form"><div class="grid2"><label>Search<input id="pf_q" type="search" placeholder="Drug or class"></label><label>Child's weight (kg, optional)<input id="pfm_w" type="number" inputmode="decimal" min="0" step="any"></label></div><p class="small err" id="pfm_err" role="status"></p>
    <p class="tiny muted">Doses from the Paediatrics pack, each with its source. The weight gives the child dose only; newborn doses are shown as text and never calculated. Read-only: check the current guideline and the child before prescribing.</p></div><div id="pfm_list"></div>`;
  const f = () => { const q = val('pf_q').toLowerCase(), w = medNum('kg', paedsBad('pfm_w')); $('#pfm_err').textContent = w.err || '';
    $('#pfm_list').innerHTML = paedsPack().formulary.filter(d => !q || (d.name + ' ' + d.cls).toLowerCase().includes(q)).map(d => paedsDrugCard(d, w.err ? null : w.v)).join('') || empty('No drug matches'); };
  $('#pf_q').oninput = f; $('#pfm_w').oninput = f; f();
};
