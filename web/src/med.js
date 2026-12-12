/* ===== General Medicine workflows (W2 Session B) — behind Settings → Beta departments + Medicine selected =====
   Calculators, formulary, ward round (SOAP), ICU flowsheet, drug chart, discharge summary.
   Data: D.med (med-core.js). With Beta off or Derma selected the route redirects to More and the tile is hidden.
   Discharge print is de-identified by default; "include identifiers" is for one print and resets on leaving. */

const medOn = () => !!(D && D.settings && D.settings.betaDepts === true && activeDept() === 'medicine');
const MD = () => medData(D, true);
const medPack = () => getDept('medicine');
const MED_SECS = [['calc', 'Calculators'], ['form', 'Formulary'], ['round', 'Ward round'], ['flow', 'ICU flowsheet'], ['chart', 'Drug chart'], ['dis', 'Discharge']];
const MED_ROUTES = ['PO', 'IV', 'IM', 'SC', 'SL', 'PR', 'Nebulised', 'Inhaled', 'Topical', 'Other'];
const MED_FREQS = ['OD', 'BD', 'TDS', 'QID', 'q4h', 'q6h', 'q8h', 'q12h', 'HS', 'SOS', 'STAT', 'Infusion', 'Other'];
let medIdent = false, medIdentKey = null, medDxSel = [];
function medReset() { medIdent = false; medIdentKey = null; medClearPrint(); }
/* A discharge print never lingers in the DOM: cleared after printing, on leaving the route and on lock. */
function medClearPrint() { const p = typeof document !== 'undefined' ? document.getElementById('print') : null; if (p && p.dataset.src === 'med') { p.innerHTML = ''; delete p.dataset.src; } }
const MED_IDENT_OFF = '<p class="tiny muted" id="md_identhint">De-identified by default: the print shows age/sex and an internal reference, not name or UHID.</p>';
const MED_IDENT_ON = '<p class="small warn" id="md_identhint">Identifiable: name and UHID will be printed. Keep the printout within the clinical team.</p>';
/* "include identifiers" is for one print only: switched off again after each print and after saving. */
function medIdentOff() { medIdent = false; const c = document.getElementById('md_ident'); if (c) c.checked = false; const h = document.getElementById('md_identhint'); if (h) h.outerHTML = MED_IDENT_OFF; }

const medPid = () => (ROUTE.q.p && P(ROUTE.q.p) ? ROUTE.q.p : '');
const medHref = o => '#/med?' + new URLSearchParams(Object.fromEntries(Object.entries(Object.assign({ s: ROUTE.q.s || 'calc', p: medPid() }, o)).filter(([, v]) => v)));
/* navigate, or re-render when the hash would not change */
const medGo = o => { const h = medHref(o); if (location.hash === h) render(); else go(h); };
const medNow = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const medPtPick = (id = 'm_pid') => `<label>Patient<select id="${id}">${optList([['', 'Choose a patient…'], ...D.patients.slice().reverse().map(p => [p.id, ptLabel(p)])], medPid())}</select></label>
  ${D.patients.length ? '' : '<p class="small muted">No patients yet. <a class="link" href="#/add">Add a patient</a> first.</p>'}`;
const medDxOpts = () => { const pk = medPack(), cats = pk.dxCategories || {}; return Object.keys(cats).map(c => `<optgroup label="${esc(cats[c])}">${pk.diagnoses.map((d, i) => [d, i]).filter(([d]) => d.cat === c).map(([d, i]) => `<option value="${i}">${esc(d.name)}${d.icd10 ? ' (' + esc(d.icd10) + ')' : ''}</option>`).join('')}</optgroup>`).join(''); };
const medDxChips = () => medDxSel.length ? medDxSel.map((d, i) => `<span class="tag">${esc(d.name)}${d.icd10 ? ' · ICD-10 ' + esc(d.icd10) : ''} <button type="button" class="link" data-act="meddxrm" data-i="${i}" aria-label="Remove">×</button></span>`).join('') : '<span class="small muted">None added</span>';
const medDxPicker = () => `<label>Diagnosis (ICD-10)<select id="m_dxs"><option value="">Choose…</option>${medDxOpts()}</select></label>
  <div class="btnrow"><button type="button" class="btn sm ghost" data-act="meddxadd">+ Add diagnosis</button></div><div id="m_dxl" class="meddx">${medDxChips()}</div>`;
const medDxText = dx => medDxList(dx).map(d => esc(d.name) + (d.icd10 ? ' <span class="tag">' + esc(d.icd10) + '</span>' : '')).join(', ');
ACT.meddxadd = () => { const i = val('m_dxs'); if (i === '') return toast('Choose a diagnosis'); const d = medPack().diagnoses[+i]; if (!d) return; if (!medDxSel.some(x => x.name === d.name)) medDxSel.push({ name: d.name, icd10: d.icd10 || '' }); $('#m_dxl').innerHTML = medDxChips(); $('#m_dxs').value = ''; };
ACT.meddxrm = el => { medDxSel.splice(+el.dataset.i, 1); $('#m_dxl').innerHTML = medDxChips(); };

function vMed() {
  if (!medOn()) return go('#/more');
  const s = MED_SECS.some(x => x[0] === ROUTE.q.s) ? ROUTE.q.s : 'calc';
  const key = s === 'dis' ? medPid() + '|' + (ROUTE.q.e || 'new') : null;
  if (key !== medIdentKey) medReset();
  medIdentKey = key;
  setTitle('Medicine');
  main().innerHTML = `<div id="medwrap"><p class="small muted">MD General Medicine <span class="badge">Beta</span></p>
  <nav class="chips scroll" aria-label="Medicine sections">${MED_SECS.map(([k, l]) => `<a class="chip${k === s ? ' on' : ''}" href="#/med?s=${k}${medPid() && k !== 'calc' && k !== 'form' ? '&p=' + encodeURIComponent(medPid()) : ''}">${esc(l)}</a>`).join('')}</nav><div id="medbody"></div></div>`;
  MEDV[s]();
  $('#medwrap').addEventListener('change', e => { if (e.target.id === 'm_pid') go(medHref({ p: e.target.value, e: '', d: ROUTE.q.d || '' })); if (e.target.id === 'm_fdate') go(medHref({ d: e.target.value })); });
}
const MEDV = {};

/* ---------- 1. Calculators ---------- */
MEDV.calc = () => {
  const C = medPack().calculators || {}, id = typeof ROUTE.q.c === 'string' && Object.prototype.hasOwnProperty.call(C, ROUTE.q.c) ? ROUTE.q.c : '';
  if (!id) {
    $('#medbody').innerHTML = `<div class="card"><h3>Calculators</h3><div class="list">${Object.entries(C).map(([k, c]) => `<a class="li" href="#/med?s=calc&c=${encodeURIComponent(k)}"><div><b>${esc(c.full)}</b><small>${esc(String(c.src || '').split(/[.;]/)[0])}</small></div><span class="badge">open</span></a>`).join('')}</div></div>`;
    return;
  }
  const c = C[id], gcs = id === 'GCS';
  const field = i => i.type === 'bool' ? `<label class="check"><input type="checkbox" class="mcin" data-k="${esc(i.key)}"> <span>${esc(i.label)}${i.points != null && i.points !== 1 ? ' <small class="muted">(' + esc(i.points > 0 ? '+' + i.points : i.points) + ')</small>' : ''}</span></label>`
    : i.type === 'select' ? `<label>${esc(i.label)}<select class="mcin" data-k="${esc(i.key)}">${gcs ? '<option value="">Not scored</option>' : ''}${optList(i.options)}</select></label>`
    : `<label>${esc(i.label)}<input class="mcin" data-k="${esc(i.key)}" type="number" inputmode="decimal" step="any" min="0"></label>`;
  $('#medbody').innerHTML = `<div class="card form" id="mcform"><h3>${esc(c.full)}</h3>
    ${gcs ? '<label class="check"><input type="checkbox" id="mc_intub"> <span><b>Intubated (V = T)</b>: verbal not scored</span></label>' : ''}
    ${c.inputs.map(field).join('')}
    <div class="calc" id="mc_res" aria-live="polite"></div>
    <p class="tiny muted">Source: ${esc(c.src || '')}</p></div>
  <div class="card form"><h3>Attach to a ward-round note</h3><p class="small muted">Adds this result to the patient's ward-round note for today (a new note is started if there is none).</p>
    ${medPtPick('m_apid')}<button class="btn sm" data-act="medcalcattach" data-c="${esc(id)}">Attach result</button></div>
  <a class="btn ghost sm" href="#/med?s=calc">← All calculators</a>`;
  const f = () => { const chk = $$('.mcin[type=number]').map(e => medLabCheck(e.dataset.k, e.value)), bad = chk.find(x => x.err), warn = chk.filter(x => x.warn).map(x => x.warn);
    if (bad) { $('#mc_res').innerHTML = `<b id="mc_score" class="err">${esc(bad.err)}</b>`; return; }
    const r = medCalcResult(id); $('#mc_res').innerHTML = `${warn.length ? `<p class="small warn" id="mc_warn">${warn.map(esc).join('<br>')}</p>` : ''}<b id="mc_score">${esc(r.main)}</b>${r.band ? `<br><span id="mc_band">${esc(r.band)}</span>` : ''}`;
    if (gcs) { const vs = $('.mcin[data-k="v"]'); vs.disabled = $('#mc_intub').checked; } };
  $('#mcform').addEventListener('input', f); $('#mcform').addEventListener('change', f); f();
};
function medCalcResult(id) {
  const c = medPack().calculators[id], v = {};
  $$('.mcin').forEach(e => { v[e.dataset.k] = e.type === 'checkbox' ? e.checked : e.value; });
  if (id === 'GCS') { const g = medGcs(v, !!($('#mc_intub') || {}).checked); return { main: 'GCS ' + g.text, band: g.band, line: 'GCS ' + g.text + (g.band ? ' (' + g.band + ')' : '') }; }
  const r = medCalcRun(c, v), sc = Math.round(r.score * 10) / 10;
  return { main: sc + ' / ' + c.max, band: r.band, line: c.full + ': ' + sc + (r.band ? ' (' + r.band + ')' : '') };
}
ACT.medcalcattach = el => {
  const pid = val('m_apid'); if (!pid || !P(pid)) return toast('Choose a patient');
  const bad = $$('.mcin[type=number]').map(e => medLabCheck(e.dataset.k, e.value)).find(x => x.err); if (bad) return toast(bad.err);
  const r = medCalcResult(el.dataset.c);
  if (/Incomplete/.test(r.main)) return toast('Complete the score first');
  const m = MD(), t = today();
  let n = m.rounds.filter(x => x.pid === pid && x.date === t).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0];
  if (!n) { n = { id: uid(), pid, date: t, at: new Date().toISOString(), s: '', o: {}, ox: '', dx: [], a: '', p: '', scores: [] }; m.rounds.push(n); }
  n.scores = (Array.isArray(n.scores) ? n.scores : []).concat(r.line);
  Store.save(); toast('Attached to today\'s ward-round note');
};

/* ---------- 2. Formulary (read-only) ---------- */
MEDV.form = () => {
  $('#medbody').innerHTML = `<div class="card form"><div class="grid2"><label>Search<input id="mf_q" type="search" placeholder="Drug or class"></label><label>Weight (kg, optional)<input id="mf_w" type="number" inputmode="decimal" min="0" step="any"></label></div>
    <p class="tiny muted">Adult doses from the Medicine pack, each with its source. Read-only: check the current guideline and the patient before prescribing.</p></div><div id="mf_list"></div>`;
  const f = () => { const q = val('mf_q').toLowerCase(), w = +val('mf_w'); $('#mf_list').innerHTML = medPack().formulary.filter(d => !q || (d.name + ' ' + d.cls).toLowerCase().includes(q)).map(d => medDrugCard(d, w)).join('') || empty('No drug matches'); };
  $('#mf_q').oninput = f; $('#mf_w').oninput = f; f();
};
function medDrugCard(d, w) {
  const dd = medWtDose(d, w), mx = medMaxText(d);
  let calc = dd ? `<div class="calc">${esc(w)} kg → <b>${esc(dd.text)}</b>${dd.capped ? ' <span class="badge">capped: ' + esc(mx) + '</span>' : ''}</div>` : '';
  if (w > 0 && d.bands) { const b = d.bands.find(([a, z]) => w >= a && w < z); if (b) calc = `<div class="calc">${esc(w)} kg → <b>${esc(b[2])}</b></div>`; }
  return `<details class="drug" data-id="${esc(d.id)}"><summary><b>${esc(d.name)}</b> <small>${esc(d.cls)}</small>${calc}</summary>
  <p><b>Adult:</b> ${esc(d.adult)}</p>${d.kg ? `<p class="mfkg"><b>Weight-based:</b> ${esc(medDoseText(d))}${mx ? ' (' + esc(mx) + ')' : ''}</p>` : mx ? `<p class="mfkg"><b>Ceiling:</b> ${esc(mx)}</p>` : ''}
  ${d.notes ? `<p><b>Notes:</b> ${esc(d.notes)}</p>` : ''}${d.monitor ? `<p><b>Monitor:</b> ${esc(d.monitor)}</p>` : ''}<p class="tiny muted">Source: ${esc(d.src || '')}</p></details>`;
}

/* ---------- 3. Ward round (SOAP) ---------- */
const MED_RV = [['hr', 'HR /min'], ['sbp', 'SBP'], ['dbp', 'DBP'], ['rr', 'RR /min'], ['spo2', 'SpO2 %'], ['temp', 'Temp °C'], ['gcs', 'GCS (optional)']];
MEDV.round = () => {
  const pid = medPid(), m = medData(D, false);
  if (!pid) { $('#medbody').innerHTML = `<div class="card form">${medPtPick()}</div>`; return; }
  const ex = ROUTE.q.e ? m.rounds.find(r => r.id === ROUTE.q.e && r.pid === pid) : null, o = (ex && ex.o) || {};
  medDxSel = ex ? medDxList(ex.dx) : [];
  const notes = m.rounds.filter(r => r.pid === pid).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.at).localeCompare(String(a.at)));
  const vit = r => { const v = r.o || {}, mp = medMAP(v.sbp, v.dbp); return [v.hr != null && 'HR ' + v.hr, v.sbp != null && 'BP ' + v.sbp + '/' + v.dbp + (mp ? ' (MAP ' + mp + ')' : ''), v.rr != null && 'RR ' + v.rr, v.spo2 != null && 'SpO2 ' + v.spo2 + '%', v.temp != null && 'T ' + v.temp + '°C', v.gcs != null && 'GCS ' + v.gcs].filter(Boolean).join(' · '); };
  $('#medbody').innerHTML = `<div class="card form">${medPtPick()}</div>
  <div class="card form" id="mr_form"><h3>${ex ? 'Edit note' : 'New ward-round note'}</h3>
    <label>Date<input id="mr_date" type="date" max="${today()}" value="${esc((ex && ex.date) || today())}"></label>
    <label>S: Subjective<textarea id="mr_s" rows="2">${esc((ex && ex.s) || '')}</textarea></label>
    <fieldset><legend>O: Objective</legend><div class="grid3">${MED_RV.map(([k, l]) => `<label>${esc(l)}<input id="mr_${k}" type="number" inputmode="decimal" step="any" min="0" value="${esc(o[k] ?? '')}"></label>`).join('')}</div>
    <label>Examination findings<textarea id="mr_ox" rows="2">${esc((ex && ex.ox) || '')}</textarea></label></fieldset>
    <fieldset><legend>A: Assessment</legend>${medDxPicker()}<label>Assessment (free text)<textarea id="mr_a" rows="2">${esc((ex && ex.a) || '')}</textarea></label></fieldset>
    <label>P: Plan<textarea id="mr_p" rows="3">${esc((ex && ex.p) || '')}</textarea></label>
    ${ex && Array.isArray(ex.scores) && ex.scores.length ? `<p class="small"><b>Scores:</b> ${ex.scores.map(esc).join('; ')}</p>` : ''}
    <div class="actions">${ex ? `<a class="btn ghost" href="${esc(medHref({ e: '' }))}">Cancel</a>` : ''}<button class="btn" data-act="medrsave" data-id="${esc((ex && ex.id) || '')}">Save note</button></div></div>
  <div class="card"><h3>Notes (newest first)</h3><div class="list" id="mr_list">${notes.map(r => `<div class="li" data-id="${esc(r.id)}"><div><b>${esc(fmt(r.date))}</b>${medDxList(r.dx).length ? ' · ' + medDxText(r.dx) : ''}
    <small>${esc(vit(r))}</small>${r.s ? `<small>S: ${esc(r.s)}</small>` : ''}${r.a ? `<small>A: ${esc(r.a)}</small>` : ''}${r.p ? `<small>P: ${esc(r.p)}</small>` : ''}${Array.isArray(r.scores) && r.scores.length ? `<small>Scores: ${r.scores.map(esc).join('; ')}</small>` : ''}</div>
    <div class="btnrow"><a class="btn xs ghost" href="${esc(medHref({ e: r.id }))}">Edit</a><button class="btn xs ghost danger" data-act="medrdel" data-id="${esc(r.id)}">Delete</button></div></div>`).join('') || empty('No notes yet')}</div></div>`;
};
ACT.medrsave = el => {
  const pid = medPid(); if (!pid) return toast('Choose a patient');
  const date = val('mr_date'); if (!medDateOk(date)) return toast('Enter a valid date'); if (date > today()) return toast('Date cannot be in the future');
  const raw = {}; MED_RV.forEach(([k]) => raw[k] = val('mr_' + k));
  const { vals, err } = medVitals(raw, MED_RV.map(x => x[0])); if (err) return toast(err);
  const o = {}; for (const k in vals) if (vals[k] != null) o[k] = vals[k];
  const data = { pid, date, s: $('#mr_s').value.trim(), o, ox: $('#mr_ox').value.trim(), dx: medDxSel.slice(), a: $('#mr_a').value.trim(), p: $('#mr_p').value.trim() };
  if (!data.s && !data.ox && !data.a && !data.p && !data.dx.length && !Object.keys(o).length) return toast('The note is empty');
  const m = MD(), ex = el.dataset.id ? m.rounds.find(r => r.id === el.dataset.id) : null;
  if (ex) Object.assign(ex, data, { edited: new Date().toISOString() }); else m.rounds.push(Object.assign({ id: uid(), at: new Date().toISOString(), scores: [] }, data));
  Store.save(); toast('Note saved'); medGo({ e: '' });
};
ACT.medrdel = async el => { if (!(await uiConfirm('Delete this note?'))) return; const m = MD(); m.rounds = m.rounds.filter(r => r.id !== el.dataset.id); Store.save(); medGo({ e: '' }); };

/* ---------- 4. ICU flowsheet ---------- */
const MED_FV = [['hr', 'HR'], ['sbp', 'SBP'], ['dbp', 'DBP'], ['rr', 'RR'], ['spo2', 'SpO2 %'], ['fio2', 'FiO2 %'], ['temp', 'Temp °C'], ['gcs', 'GCS'], ['uo', 'Urine ml'], ['intake', 'Intake ml'], ['peep', 'PEEP']];
MEDV.flow = () => {
  const pid = medPid(), m = medData(D, false);
  if (!pid) { $('#medbody').innerHTML = `<div class="card form">${medPtPick()}</div>`; return; }
  const date = medDateOk(ROUTE.q.d) && ROUTE.q.d <= today() ? ROUTE.q.d : today();
  const rows = medFlowRows(m, pid, date), wr = m.weights.find(w => w.pid === pid && w.date === date) || m.weights.filter(w => w.pid === pid && w.date <= date).sort((a, b) => b.date.localeCompare(a.date))[0];
  const kg = wr ? wr.kg : null, S = medFlowSummary(rows, kg, medFlowHours(date, rows, today()));
  const cell = v => v == null || v === '' ? '' : esc(v);
  const rg = k => S.range[k] ? (S.range[k].min === S.range[k].max ? esc(S.range[k].min) : esc(S.range[k].min) + '–' + esc(S.range[k].max)) : '—';
  $('#medbody').innerHTML = `<div class="card form">${medPtPick()}<div class="grid2"><label>Day<input id="m_fdate" type="date" max="${today()}" value="${esc(date)}"></label>
    <label>Weight kg${wr && wr.date !== date ? ' <small class="muted">(from ' + esc(fmt(wr.date)) + ')</small>' : ''}<span class="row"><input id="mf_kg" type="number" inputmode="decimal" step="any" min="0" value="${esc(kg ?? '')}"><button class="btn xs ghost" data-act="medkg">Save</button></span></label></div></div>
  <div class="card form" id="mf_form"><h3>Add a row</h3><div class="grid3"><label>Time<input id="mf_time" type="time" value="${medNow()}"></label>${MED_FV.map(([k, l]) => `<label>${esc(l)}<input id="mf_${k}" type="number" inputmode="decimal" step="any" min="0"></label>`).join('')}
    <label>Vent mode<input id="mf_vent" maxlength="30" placeholder="optional"></label></div>
    <p class="small">MAP: <b id="mf_map">—</b></p><button class="btn" data-act="medfadd">Add row</button></div>
  <div class="card"><h3>${esc(fmt(date))}: ${rows.length} row${rows.length === 1 ? '' : 's'}</h3>
    <div class="medscroll"><table class="tbl medtbl" id="mf_tbl"><thead><tr><th>Time</th><th>HR</th><th>BP</th><th>MAP</th><th>RR</th><th>SpO2</th><th>FiO2</th><th>T</th><th>GCS</th><th>Urine</th><th>Intake</th><th>Vent / PEEP</th><th></th></tr></thead>
    <tbody>${rows.map(r => `<tr><td>${cell(r.time)}</td><td>${cell(r.hr)}</td><td>${r.sbp != null ? esc(r.sbp) + '/' + esc(r.dbp) : ''}</td><td>${cell(medMAP(r.sbp, r.dbp))}</td><td>${cell(r.rr)}</td><td>${cell(r.spo2)}</td><td>${cell(r.fio2)}</td><td>${cell(r.temp)}</td><td>${cell(r.gcs)}</td><td>${cell(r.uo)}</td><td>${cell(r.intake)}</td><td>${esc([r.vent, r.peep != null ? 'PEEP ' + r.peep : ''].filter(Boolean).join(' '))}</td><td><button class="btn xs ghost danger" data-act="medfdel" data-id="${esc(r.id)}" aria-label="Delete row">×</button></td></tr>`).join('') || '<tr><td colspan="13" class="muted">No rows yet</td></tr>'}</tbody></table></div></div>
  <div class="card" id="mf_sum"><h3>Summary (${esc(S.hours)} h)</h3><table class="tbl"><tbody>
    <tr><td>Intake</td><td><b id="mf_in">${esc(S.intake)} ml</b></td></tr><tr><td>Urine output</td><td><b id="mf_out">${esc(S.output)} ml</b></td></tr>
    <tr><td>Fluid balance (intake − output)</td><td><b id="mf_bal">${S.balance > 0 ? '+' : ''}${esc(S.balance)} ml</b></td></tr>
    <tr><td>Urine output</td><td><b id="mf_uokg">${S.uoKgH == null ? 'enter weight' : esc(S.uoKgH) + ' ml/kg/h'}</b></td></tr>
    ${MED_FLOW_VITALS.map(([k, l]) => `<tr><td>${esc(l)} min–max</td><td>${rg(k)}</td></tr>`).join('')}</tbody></table>
    <p class="tiny muted">Balance counts only the intake and urine output charted here (no insensible losses, drains or stool).</p></div>`;
  const mp = () => { const v = medMAP(val('mf_sbp') || null, val('mf_dbp') || null); $('#mf_map').textContent = v == null ? '—' : v + ' mmHg'; };
  $('#mf_sbp').oninput = mp; $('#mf_dbp').oninput = mp;
};
ACT.medfadd = () => {
  const pid = medPid(); if (!pid) return toast('Choose a patient');
  const date = val('m_fdate'), time = val('mf_time');
  if (!medDateOk(date) || date > today()) return toast('Choose a valid day (not in the future)');
  if (!medTimeOk(time)) return toast('Enter the time');
  const raw = {}; MED_FV.forEach(([k]) => raw[k] = val('mf_' + k));
  const { vals, err } = medVitals(raw, MED_FV.map(x => x[0])); if (err) return toast(err);
  const r = { id: uid(), pid, date, time, at: new Date().toISOString() };
  for (const k in vals) if (vals[k] != null) r[k] = vals[k];
  const vent = val('mf_vent'); if (vent) r.vent = vent;
  if (Object.keys(r).length <= 5) return toast('Enter at least one value');
  MD().flows.push(r); Store.save(); toast('Row added'); render();
};
ACT.medfdel = async el => { if (!(await uiConfirm('Delete this row?'))) return; const m = MD(); m.flows = m.flows.filter(r => r.id !== el.dataset.id); Store.save(); render(); };
ACT.medkg = () => {
  const pid = medPid(), date = val('m_fdate'); if (!pid || !medDateOk(date)) return;
  const r = medNum('kg', val('mf_kg')); if (r.err) return toast(r.err); if (r.v == null) return toast('Enter the weight');
  const m = MD(), ex = m.weights.find(w => w.pid === pid && w.date === date);
  if (ex) ex.kg = r.v; else m.weights.push({ id: uid(), pid, date, kg: r.v });
  Store.save(); toast('Weight saved'); render();
};

/* ---------- 5. Drug chart ---------- */
MEDV.chart = () => {
  const pid = medPid(), m = medData(D, false), t = today();
  if (!pid) { $('#medbody').innerHTML = `<div class="card form">${medPtPick()}</div>`; return; }
  const all = m.charts.filter(o => o.pid === pid).sort((a, b) => String(b.start).localeCompare(String(a.start)));
  const st = o => medOrderState(o, t), act = all.filter(o => st(o) === 'active'), sch = all.filter(o => st(o) === 'scheduled'), stop = all.filter(o => st(o) === 'stopped');
  const given = o => ((o.given && typeof o.given === 'object' && Array.isArray(o.given[t])) ? o.given[t] : []);
  const li = (o, on) => `<div class="li" data-id="${esc(o.id)}"><div><b>${esc(medOrderLine(o))}</b><small>From ${esc(fmt(o.start))}${o.stop ? ' to ' + esc(fmt(o.stop)) : ''}${o.note ? ' · ' + esc(o.note) : ''}</small>
    ${on === true ? `<small class="mgiven">Given today: ${given(o).length ? given(o).map(esc).join(', ') : 'none yet'}</small>` : ''}</div>
    <div class="btnrow">${on === 'sch' ? `<button class="btn xs ghost" data-act="medostop" data-id="${esc(o.id)}">Cancel</button>` : ''}${on === true ? `<button class="btn xs" data-act="medgive" data-id="${esc(o.id)}">✓ Given</button><button class="btn xs ghost" data-act="medostop" data-id="${esc(o.id)}">Stop</button>` : ''}<button class="btn xs ghost danger" data-act="medodel" data-id="${esc(o.id)}" aria-label="Delete order">×</button></div></div>`;
  $('#medbody').innerHTML = `<div class="card form">${medPtPick()}</div>
  <div class="card form"><h3>New order</h3><label>Drug (Medicine formulary)<select id="mo_f"><option value="">Other (type below)</option>${optList(medPack().formulary.map(d => [d.id, d.name]))}</select></label>
    <input id="mo_drug" placeholder="Drug name (if not in the list)" maxlength="80">
    <div class="grid2"><label>Dose<input id="mo_dose" maxlength="40" placeholder="e.g. 1 g"></label><label>Route<select id="mo_route">${optList(MED_ROUTES)}</select></label></div>
    <div class="grid2"><label>Frequency<select id="mo_freq">${optList(MED_FREQS)}</select></label><label>Start<input id="mo_start" type="date" value="${t}"></label></div>
    <div class="grid2"><label>Stop (optional)<input id="mo_stop" type="date"></label><label>Note<input id="mo_note" maxlength="80" placeholder="optional"></label></div>
    <button class="btn" data-act="medoadd">Add order</button></div>
  <div class="card"><h3>Active (${act.length})</h3><div class="list" id="mo_active">${act.map(o => li(o, true)).join('') || empty('No active orders')}</div></div>
  ${sch.length ? `<div class="card"><h3>Scheduled (${sch.length})</h3><div class="list" id="mo_sched">${sch.map(o => li(o, 'sch')).join('')}</div></div>` : ''}
  <div class="card"><h3>Stopped (${stop.length})</h3><div class="list" id="mo_stopped">${stop.map(o => li(o, false)).join('') || empty('None')}</div></div>`;
};
ACT.medoadd = () => {
  const pid = medPid(); if (!pid) return toast('Choose a patient');
  const f = medPack().formulary.find(d => d.id === val('mo_f'));
  const o = { pid, fid: f ? f.id : '', drug: f ? f.name : val('mo_drug'), dose: val('mo_dose'), route: val('mo_route'), freq: val('mo_freq'), start: val('mo_start'), stop: val('mo_stop'), note: val('mo_note') };
  const err = medOrderErr(o, today()); if (err) return toast(err);
  MD().charts.push(Object.assign({ id: uid(), at: new Date().toISOString(), status: 'active', given: {} }, o)); Store.save(); toast('Order added'); render();
};
const medOrder = id => MD().charts.find(o => o.id === id);
ACT.medgive = el => { const o = medOrder(el.dataset.id); if (!o) return; const t = today(); if (medOrderState(o, t) !== 'active') return toast(medOrderState(o, t) === 'scheduled' ? 'This order has not started yet' : 'This order is stopped'); if (!o.given || typeof o.given !== 'object' || Array.isArray(o.given)) o.given = {}; o.given[t] = (Array.isArray(o.given[t]) ? o.given[t] : []).concat(medNow()); Store.save(); render(); };
ACT.medostop = el => { const o = medOrder(el.dataset.id); if (!o) return; o.status = 'stopped'; if (!o.stop || o.stop > today()) o.stop = today() < o.start ? o.start : today(); Store.save(); toast('Order stopped'); render(); };
ACT.medodel = async el => { if (!(await uiConfirm('Delete this order?'))) return; const m = MD(); m.charts = m.charts.filter(o => o.id !== el.dataset.id); Store.save(); render(); };

/* ---------- 6. Discharge summary ---------- */
MEDV.dis = () => {
  const pid = medPid(), m = medData(D, false), t = today();
  if (!pid) { $('#medbody').innerHTML = `<div class="card form">${medPtPick()}</div>`; return; }
  const saved = m.discharges.filter(r => r.pid === pid).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const ex = ROUTE.q.e ? saved.find(r => r.id === ROUTE.q.e) : null;
  const rounds = m.rounds.filter(r => r.pid === pid).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.at).localeCompare(String(a.at)));
  const lastDx = medDxList((rounds.find(r => medDxList(r.dx).length) || {}).dx);
  medDxSel = ex ? medDxList(ex.dx) : lastDx;
  const meds = ex ? ex.meds || '' : m.charts.filter(o => o.pid === pid && medOrderActive(o, t)).map(medOrderLine).join('\n');
  const picks = rounds.filter(r => r.a).slice(0, 6);
  $('#medbody').innerHTML = `<div class="card form">${medPtPick()}</div>
  ${saved.length ? `<div class="card"><h3>Saved summaries</h3><div class="list">${saved.map(r => `<a class="li" href="${esc(medHref({ e: r.id }))}"><div><b>${esc(medRef(r))}</b><small>${esc(fmt(r.adm))} to ${esc(fmt(r.dis))}</small></div>${ex && ex.id === r.id ? '<span class="badge">open</span>' : ''}</a>`).join('')}</div>${ex ? `<a class="btn sm ghost" href="${esc(medHref({ e: '' }))}">+ New summary</a>` : ''}</div>` : ''}
  <div class="card form" id="md_form"><h3>${ex ? 'Edit ' + esc(medRef(ex)) : 'New discharge summary'}</h3>
    <div class="grid2"><label>Admission date<input id="md_adm" type="date" max="${t}" value="${esc((ex && ex.adm) || '')}"></label><label>Discharge date<input id="md_dis" type="date" max="${t}" value="${esc((ex && ex.dis) || t)}"></label></div>
    <fieldset><legend>Final diagnosis</legend>${medDxPicker()}</fieldset>
    <label>Course in hospital (write it yourself)<textarea id="md_course" rows="5">${esc((ex && ex.course) || '')}</textarea></label>
    ${picks.length ? `<p class="small muted">Insert a ward-round assessment:</p><div class="chips">${picks.map(r => `<button type="button" class="chip" data-act="medpick" data-id="${esc(r.id)}">${esc(fmt(r.date))}: ${esc(String(r.a).slice(0, 40))}${String(r.a).length > 40 ? '…' : ''}</button>`).join('')}</div>` : ''}
    <label>Key investigations<textarea id="md_inv" rows="3">${esc((ex && ex.inv) || '')}</textarea></label>
    <label>Discharge medications (one per line; from active drug-chart orders)<textarea id="md_meds" rows="4">${esc(meds)}</textarea></label>
    <label>Advice<textarea id="md_adv" rows="2">${esc((ex && ex.advice) || '')}</textarea></label>
    <label>Follow-up<input id="md_fu" maxlength="200" value="${esc((ex && ex.followup) || '')}"></label>
    <label class="check"><input type="checkbox" id="md_ident" data-act="medident"${medIdent ? ' checked' : ''}> <span>Include identifiers (name, UHID) in this print only</span></label>
    ${medIdent ? MED_IDENT_ON : MED_IDENT_OFF}
    <div class="actions"><button class="btn ghost" data-act="mdprev">Preview</button><button class="btn ghost" data-act="mdprint">🖨 Print</button><button class="btn" data-act="mdsave" data-id="${esc((ex && ex.id) || '')}">Save</button></div>
    ${ex ? `<button class="btn xs ghost danger" data-act="mddel" data-id="${esc(ex.id)}">Delete summary</button>` : ''}</div>
  <div class="card" id="md_prev" hidden></div>`;
};
const medDisForm = id => ({ id: id || '', pid: medPid(), adm: val('md_adm'), dis: val('md_dis'), dx: medDxSel.slice(), course: $('#md_course').value.trim(), inv: $('#md_inv').value.trim(), meds: $('#md_meds').value.trim(), advice: $('#md_adv').value.trim(), followup: val('md_fu') });
function medDisHTML(r, leaks) {
  const s = medDischarge(r, P(r.pid), { ident: medIdent, dept: 'General Medicine' });
  const body = b => Array.isArray(b) ? `<ul>${b.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p style="white-space:pre-wrap">${esc(b)}</p>`;
  return `<h1>${esc(s.title)}</h1><table>${s.head.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>
    ${s.secs.map(([h, b]) => `<h2>${esc(h)}</h2>${body(b)}`).join('')}
    <p style="margin-top:14px">${s.ident ? 'Contains patient identifiers.' : leaks && leaks.length ? 'Reference ' + esc(medRef(r)) + '. Free text may identify the patient (' + esc(leaks.join(', ')) + ').' : 'De-identified copy (reference ' + esc(medRef(r)) + ').'} Prepared ${esc(fmt(today()))}.</p><div class="sig"><span>Resident</span><span>Unit Head</span><span>Consultant</span></div>`;
}
const medDisCheck = r => { const e = medDischargeErr(r, today()); if (e) { toast(e); return false; } return true; };
const medLeakWarn = r => { const l = medIdentLeaks(r, P(r.pid)); return !medIdent && l.length ? `<p class="small warn" id="md_leak">The patient's name or UHID appears in: ${esc(l.join(', '))}. Remove it for a de-identified copy.</p>` : ''; };
ACT.mdprev = () => { const r = medDisForm(ROUTE.q.e); if (!medDisCheck(r)) return; const b = $('#md_prev'); b.hidden = false; b.innerHTML = `${medLeakWarn(r)}<div class="mdprint">${medDisHTML(r, medIdent ? [] : medIdentLeaks(r, P(r.pid)))}</div>`; b.scrollIntoView({ block: 'start' }); };
ACT.mdprint = async () => {
  const r = medDisForm(ROUTE.q.e); if (!medDisCheck(r)) return;
  const leaks = medIdent ? [] : medIdentLeaks(r, P(r.pid));
  if (leaks.length && !(await uiConfirm('The patient\'s name or UHID appears in: ' + leaks.join(', ') + '. This copy will not be de-identified. Print anyway?', { ok: 'Print anyway' }))) return;
  const pr = $('#print'); pr.innerHTML = medDisHTML(r, leaks); pr.dataset.src = 'med';
  /* delayed: some mobile browsers fire afterprint before the print dialog has captured the page */
  addEventListener('afterprint', () => setTimeout(medClearPrint, 1500), { once: true });
  window.print();
  medIdentOff();
};
ACT.mdsave = el => {
  const r = medDisForm(el.dataset.id); if (!r.pid) return toast('Choose a patient'); if (!medDisCheck(r)) return;
  const m = MD(), ex = el.dataset.id ? m.discharges.find(x => x.id === el.dataset.id) : null;
  delete r.id;
  if (ex) { Object.assign(ex, r, { edited: new Date().toISOString() }); medIdentOff(); }
  else { const n = Object.assign({ id: uid(), at: new Date().toISOString() }, r); m.discharges.push(n); Store.save(); toast('Discharge summary saved'); return go(medHref({ e: n.id })); }
  Store.save(); toast('Discharge summary saved');
};
ACT.mddel = async el => { if (!(await uiConfirm('Delete this discharge summary?'))) return; const m = MD(); m.discharges = m.discharges.filter(x => x.id !== el.dataset.id); Store.save(); medGo({ e: '' }); };
ACT.medpick = el => { const r = MD().rounds.find(x => x.id === el.dataset.id); if (!r) return; const ta = $('#md_course'); ta.value = (ta.value ? ta.value.replace(/\s*$/, '') + '\n' : '') + fmt(r.date) + ': ' + r.a; ta.focus(); };
ACT.medident = async el => {
  if (el.checked && !(await uiConfirm('Print the patient\'s name and UHID on this discharge summary? Only for this print.', { ok: 'Include' }))) { el.checked = false; return; }
  medIdent = el.checked;
  const box = $('#md_identhint'); if (box) box.outerHTML = medIdent ? MED_IDENT_ON : MED_IDENT_OFF;
  if (!$('#md_prev').hidden) ACT.mdprev();
};
