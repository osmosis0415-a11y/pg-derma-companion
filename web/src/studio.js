/* ===== Thesis Studio (beta) screens — shown only when D.settings.betaDepts === true =====
   Data: D.studio = {forms, records, refs, chapters, deadlines, analyses, meta, consent} (created lazily).
   Everything stays in the encrypted vault; exports are de-identified unless the user ticks "include identifiers".
   The app structures, calculates and assembles; chapter prose comes from the resident. */
const studioOn = () => !!(D && D.settings && D.settings.betaDepts === true);
const SD = () => (D.studio = ThesisDocs.normStudio(D.studio));
const ST_TABS = [['forms', 'Forms'], ['entry', 'Data entry'], ['paper', 'Paper form'], ['chart', 'Master chart'], ['analysis', 'Analysis'], ['draft', 'Results draft'], ['refs', 'References'], ['assembly', 'Assembly'], ['timeline', 'Timeline']];
const ST_REGIONS = ['Scalp', 'Face', 'Neck', 'Chest', 'Abdomen', 'Back', 'Upper limbs', 'Hands', 'Lower limbs', 'Feet', 'Genitals', 'Nails', 'Mucosa'];
const ST_TYPES = [['mcq', 'Single choice'], ['multi', 'Multiple choice'], ['numeric', 'Number'], ['likert', 'Likert / rating'], ['date', 'Date'], ['text', 'Text'], ['bodymap', 'Body regions'], ['photo', 'Photo (vault reference)']];
const stForm = id => SD().forms.find(f => f.id === id);
const stCurForm = () => { const S = SD(); return stForm(ROUTE.q.f) || stForm(S.meta.curForm) || S.forms[0] || null; };
const stRecs = f => SD().records.filter(r => r.formId === f.id);
const stHasData = f => SD().records.some(r => r.formId === f.id && r.formVersion === (f.version || 1));
const stLic = l => `<span class="badge ${l === 'permission needed' ? 'red' : 'green'}">${esc(l || 'own form')}</span>`;
const stFormPick = (cur, t) => { const S = SD(); return S.forms.length > 1 ? `<div class="chips scroll">${S.forms.map(f => `<a class="chip${cur && f.id === cur.id ? ' on' : ''}" href="#/studio?t=${t}&f=${encodeURIComponent(f.id)}">${esc(f.name || f.id)}</a>`).join('')}</div>` : ''; };
const stNoForm = () => `<div class="card">${empty('No form yet', 'Create one in the Forms tab')}<a class="btn" href="#/studio?t=forms">Go to Forms</a></div>`;

function vStudio() {
  if (!studioOn()) return go('#/more');
  const S = SD(), t = ST_TABS.some(x => x[0] === ROUTE.q.t) ? ROUTE.q.t : 'forms';
  setTitle('Thesis Studio (beta)');
  const cur = stCurForm(); if (cur && S.meta.curForm !== cur.id) { S.meta.curForm = cur.id; Store.save(); }
  /* "include identifiers" never carries over: reset on leaving the chart tab or switching form */
  if (t !== 'chart' || !cur || cur.id !== stIdentForm) stReset();
  if (cur) stIdentForm = cur.id;
  main().innerHTML = `<nav class="chips scroll sttabs" aria-label="Thesis Studio sections">${ST_TABS.map(([k, l]) => `<a class="chip${k === t ? ' on' : ''}" href="#/studio?t=${k}" data-st="${k}">${l}</a>`).join('')}</nav><div id="stbody"></div>`;
  STV[t](cur);
}
const STV = {};

/* ---------- Forms ---------- */
STV.forms = cur => {
  const S = SD();
  $('#stbody').innerHTML = `<div class="card"><h3>Your forms</h3>${S.forms.map(f => { const n = stRecs(f).length, lic = f.scaleId ? (TS_SCALE(f.scaleId) || {}).licence : null; return `<div class="li"><div><b>${esc(f.name || f.id)}</b> ${stLic(lic)} <span class="tag">v${esc(f.version || 1)}</span>${stHasData(f) ? ' <span class="badge amber">locked: data entered</span>' : ''}<small>${(f.fields || []).length} fields · ${n} record${n === 1 ? '' : 's'}</small></div><div class="btnrow"><button class="btn xs ghost" data-act="stfedit" data-id="${esc(f.id)}">Fields</button>${n ? '' : `<button class="btn xs ghost danger" data-act="stfdel" data-id="${esc(f.id)}">Delete</button>`}</div></div>`; }).join('') || empty('No forms yet', 'Start from a scale below or a blank form')}
    <div class="btnrow"><button class="btn sm" data-act="stfnew">+ Blank form</button></div>
    <p class="small muted">Tip: add a single-choice field such as "Group" (Case / Control) so the Analysis tab can compare groups. Once a record is entered, the version is locked; later edits create a new version and old records keep theirs.</p></div>
  <div class="card"><h3>Scale library</h3><p class="small muted">Scales marked "permission needed" are listed for reference only. Their items are not included; get the licence and official translation first.</p>
    ${ThesisStudio.SCALE_LIBRARY.map(s => `<div class="li"><div><b>${esc(s.name)}</b> ${stLic(s.licence)}<small>${esc(s.licenceNote || '')}</small></div>${s.licence === 'permission needed' ? '' : `<button class="btn xs" data-act="stfscale" data-id="${esc(s.id)}">Add</button>`}</div>`).join('')}</div>`;
};
const TS_SCALE = id => ThesisStudio.SCALE_LIBRARY.find(s => s.id === id);
const stUniqueId = base => { const S = SD(); let id = ThesisDocs.safeCode(base).toLowerCase(), k = 1; while (S.forms.some(f => f.id === id)) id = ThesisDocs.safeCode(base).toLowerCase() + '_' + (++k); return id; };
ACT.stfnew = async () => { const name = await uiPrompt('Form name (e.g. Baseline proforma)'); if (!name || !name.trim()) return; const S = SD(), f = { id: stUniqueId(name.trim().slice(0, 20)), name: name.trim().slice(0, 120), version: 1, fields: [] }; S.forms.push(f); S.meta.curForm = f.id; Store.save(); render(); ACT.stfedit({ dataset: { id: f.id } }); };
ACT.stfscale = async el => {
  const s = TS_SCALE(el.dataset.id); let f;
  try { f = ThesisStudio.formFromScale(s.id); } catch (e) { return toast(e.message, 4000); }
  if (f.fields.some(x => /\{\{anchorQuestion\}\}/.test(x.label))) { const q = await uiPrompt('Question wording for this rating (e.g. "How bad was your itch in the last 24 hours?")'); if (!q) return; f.fields.forEach(x => x.label = x.label.replace('{{anchorQuestion}}', q.trim())); }
  const S = SD(); f.id = stUniqueId(s.id); f.scaleId = s.id; f.source = s.source; S.forms.push(f); S.meta.curForm = f.id; Store.save(); toast('Added ' + s.name); render();
};
ACT.stfdel = async el => { const S = SD(), f = stForm(el.dataset.id); if (!f || stRecs(f).length) return; if (!(await uiConfirm('Delete form "' + (f.name || f.id) + '"?'))) return; S.forms = S.forms.filter(x => x !== f); Store.save(); render(); };
function stFieldRow(f) { return `<div class="li"><div><b>${esc(f.id)}</b> <span class="tag">${esc(f.type)}</span>${f.required ? ' <span class="tag">required</span>' : ''}${f.showIf ? ` <span class="tag">if ${esc(f.showIf.field)} = ${esc(f.showIf.value)}</span>` : ''}<small>${esc(f.label || '')}${f.options ? ' · ' + esc(f.options.map(o => typeof o === 'object' ? o.label : o).join(' / ')) : ''}</small></div><button class="btn xs ghost danger" data-act="stfdrop" data-form="${esc(f._form)}" data-id="${esc(f.id)}">Remove</button></div>`; }
ACT.stfedit = el => {
  const f = stForm(el.dataset.id); if (!f) return;
  openSheet(`<h3>${esc(f.name || f.id)} <span class="tag">v${esc(f.version || 1)}</span></h3>${stHasData(f) ? '<p class="info small">Records exist for this version. Changes create version ' + esc((Number(f.version) || 1) + 1) + '; existing records stay on their version.</p>' : ''}
    <div class="list">${(f.fields || []).map(x => stFieldRow(Object.assign({ _form: f.id }, x))).join('') || empty('No fields')}</div>
    <div class="form" id="stfadd"><h4 style="margin-top:12px">Add field</h4>
      <div class="grid2"><label>Code (SPSS name)<input id="sf_code" maxlength="32" placeholder="e.g. age"></label><label>Type<select id="sf_type">${optList(ST_TYPES, 'mcq')}</select></label></div>
      <label>Question / label<input id="sf_label" maxlength="300"></label>
      <label>Options (comma-separated, for choice / Likert labels)<input id="sf_opts" placeholder="Case, Control"></label>
      <div class="grid2"><label>Min<input id="sf_min" inputmode="decimal"></label><label>Max<input id="sf_max" inputmode="decimal"></label></div>
      <div class="grid2"><label>Show only if field<select id="sf_if"><option value="">(always shown)</option>${(f.fields || []).map(x => `<option value="${esc(x.id)}">${esc(x.id)}</option>`).join('')}</select></label><label>equals<input id="sf_ifv"></label></div>
      <label class="row"><input type="checkbox" id="sf_req"> Required</label>
      <label class="row"><input type="checkbox" id="sf_ident"> Identifies the participant (left out of exports by default)</label>
      <p class="stwarn" id="sf_idhint" hidden>This looks like an identifier (name, UHID, phone, address, Aadhaar, date of birth). It is marked "identifies the participant" so exports leave it out. Prefer collecting age instead of date of birth.</p>
      <p class="err" id="sf_err"></p>
      <div class="btnrow"><button class="btn" data-act="stfaddsave" data-id="${esc(f.id)}">Add field</button><button class="btn ghost" data-act="stclose">Done</button></div></div>`);
  stIdentHint();
};
const ST_IDENT_RE = /name|uhid|phone|mobile|address|aadhaar|dob/i;
function stIdentHint() {
  let was = false; const chk = () => { const hit = ST_IDENT_RE.test(val('sf_code') + ' ' + val('sf_label')); if (hit && !was) $('#sf_ident').checked = true; $('#sf_idhint').hidden = !hit; was = hit; };
  ['sf_code', 'sf_label'].forEach(id => $('#' + id).addEventListener('input', chk));
}
ACT.stclose = () => { closeSheet(); render(); };
/* Apply an edit to a form, bumping the version when data exists for the current one. */
function stEditForm(f, mutate) {
  const S = SD(), r = ThesisStudio.bumpVersion(f, stHasData(f)), nf = r.form; mutate(nf);
  S.forms[S.forms.indexOf(f)] = nf; Store.save(); if (r.frozen) toast('Version ' + r.frozen.version + ' locked; edits saved as version ' + nf.version, 3500); return nf;
}
ACT.stfaddsave = el => {
  const f = stForm(el.dataset.id); if (!f) return;
  const type = val('sf_type'), label = val('sf_label'), code = ThesisDocs.safeCode(val('sf_code') || label.split(/\s+/).slice(0, 2).join('_')).toLowerCase();
  const err = m => { $('#sf_err').textContent = m; };
  if (!label) return err('Enter a question / label');
  if ((f.fields || []).some(x => x.id === code)) return err('Code "' + code + '" is already used in this form');
  const fld = { id: code, type, label: label.slice(0, 300) };
  const opts = val('sf_opts').split(',').map(s => s.trim()).filter(Boolean);
  if (type === 'mcq' || type === 'multi') { if (opts.length < 2) return err('Give at least 2 options'); fld.options = opts; }
  const mn = val('sf_min'), mx = val('sf_max');
  if (type === 'numeric') { if (mn !== '') fld.min = +mn; if (mx !== '') fld.max = +mx; if ((mn !== '' && !isFinite(+mn)) || (mx !== '' && !isFinite(+mx))) return err('Min / max must be numbers'); }
  if (type === 'likert') { fld.min = mn !== '' ? +mn : 1; fld.max = mx !== '' ? +mx : (opts.length ? fld.min + opts.length - 1 : 5); fld.integer = true; if (!(fld.max > fld.min) || fld.max - fld.min > 20) return err('Likert range must be 2–21 points'); if (opts.length) { if (opts.length !== fld.max - fld.min + 1) return err('Number of labels must match the range'); fld.options = opts.map((l, i) => ({ value: fld.min + i, label: l })); } }
  if (type === 'bodymap') fld.regions = ST_REGIONS.slice();
  if (val('sf_if')) fld.showIf = { field: val('sf_if'), op: '=', value: val('sf_ifv') };
  if ($('#sf_req').checked) fld.required = true;
  if ($('#sf_ident').checked) fld.identifier = true;
  const nf = stEditForm(f, x => { x.fields = (x.fields || []).concat([fld]); });
  ACT.stfedit({ dataset: { id: nf.id } });
};
ACT.stfdrop = async el => { const f = stForm(el.dataset.form); if (!f) return; if (!(await uiConfirm('Remove field ' + el.dataset.id + '? Old records keep it on their version.'))) return; const nf = stEditForm(f, x => { x.fields = x.fields.filter(y => y.id !== el.dataset.id); if (x.scoring) x.scoring.items = (x.scoring.items || []).filter(i => i !== el.dataset.id); }); ACT.stfedit({ dataset: { id: nf.id } }); };

/* ---------- Data entry (offline, on the phone) ---------- */
function stOpts(f) { if (f.options) return f.options.map(o => typeof o === 'object' ? [String(o.value), o.label + (f.type === 'likert' ? ' (' + o.value + ')' : '')] : [String(o), String(o)]); if (f.type === 'likert') { const a = []; for (let v = f.min != null ? f.min : 1; v <= (f.max != null ? f.max : 5); v++) a.push([String(v), String(v)]); return a; } return []; }
function stInput(f) {
  const g = 'sf_' + f.id;
  switch (f.type) {
    case 'likert': case 'mcq': return chips(g, stOpts(f), null);
    case 'multi': return chips(g, stOpts(f), [], true);
    case 'bodymap': return chips(g, (f.regions || ST_REGIONS).map(r => [r, r]), [], true);
    case 'photo': { const ph = [...D.photos].sort((a, b) => (b.at || '').localeCompare(a.at || '')).slice(0, 24); return ph.length ? chips(g, ph.map(p => [p.id, fmt(p.at) + (p.site ? ' · ' + p.site : '') + ' · ' + p.id.slice(0, 4)]), [], true) + '<small class="muted">Only a reference to the encrypted photo is stored; images are never put in exports.</small>' : '<small class="muted">No photos in the vault yet. Take one from a patient page first.</small>'; }
    case 'numeric': return `<input id="${g}" type="text" inputmode="decimal" autocomplete="off">`;
    case 'date': return `<input id="${g}" type="date">`;
    default: return `<input id="${g}" type="text" maxlength="${f.maxLength || 500}" autocomplete="off">`;
  }
}
function stCollect(form) {
  const a = {};
  (form.fields || []).forEach(f => {
    const g = 'sf_' + f.id;
    if (['likert', 'mcq'].includes(f.type)) { const v = getChips(g); if (v === '' || v == null) return; if (f.type === 'likert') { a[f.id] = Number(v); return; } const o = (f.options || []).find(o => String(typeof o === 'object' ? o.value : o) === v); a[f.id] = o === undefined ? v : (typeof o === 'object' ? o.value : o); return; }
    if (f.type === 'multi') { const v = getChips(g) || []; a[f.id] = v.map(s => { const o = (f.options || []).find(o => String(typeof o === 'object' ? o.value : o) === s); return o === undefined ? s : (typeof o === 'object' ? o.value : o); }); return; }
    if (f.type === 'bodymap') { const v = getChips(g) || []; if (v.length) a[f.id] = v; return; }
    if (f.type === 'photo') { const v = getChips(g) || []; if (v.length) a[f.id] = v.map(ref => ({ ref })); return; }
    const v = val(g); if (v === '') return; a[f.id] = f.type === 'numeric' ? (isFinite(Number(v)) ? Number(v) : v) : v;
  });
  return a;
}
function stLive(form) {
  const ans = stCollect(form), vis = ThesisStudio.resolveVisibility(form, ans);
  (form.fields || []).forEach(f => { const w = $(`.stf[data-fid="${CSS.escape(f.id)}"]`); if (w) w.hidden = vis.shown[f.id] === false; });
  const sc = ThesisStudio.scoreForm(form, ans), box = $('#st_score');
  if (box) box.innerHTML = sc ? `<b>Score: ${sc.score == null ? '—' : esc(Math.round(sc.score * 100) / 100)}</b>${sc.band ? ' · ' + esc(sc.band) : ''} <small class="muted">(${sc.answered} answered${sc.missing.length ? ', ' + sc.missing.length + ' missing' : ''})</small>${sc.flags.map(x => `<div class="flag">${esc(x)}</div>`).join('')}` : '';
  return ans;
}
STV.entry = form => {
  if (!form) return $('#stbody').innerHTML = stNoForm();
  const recs = stRecs(form).sort((a, b) => (b.at || '').localeCompare(a.at || ''));
  $('#stbody').innerHTML = `${stFormPick(form, 'entry')}<div class="card form" id="stentry"><h3>${esc(form.name || form.id)} <span class="tag">v${esc(form.version || 1)}</span></h3>
    ${(form.fields || []).length ? '' : '<p class="info small">This form has no fields yet. Add them in the Forms tab.</p>'}
    <div class="grid2"><label>Study ID *<input id="st_sid" autocomplete="off" placeholder="e.g. S01"></label><label>Date<input id="st_date" type="date" value="${today()}"></label></div>
    <details><summary class="small">Identifiers (optional, kept encrypted on this phone, left out of exports)</summary><div class="grid2"><label>Name<input id="st_name" autocomplete="off"></label><label>UHID<input id="st_uhid" autocomplete="off"></label></div><label>Phone<input id="st_phone" inputmode="tel" autocomplete="off"></label></details>
    ${(form.fields || []).map(f => `<div class="stf" data-fid="${esc(f.id)}"><label>${esc(f.label || f.id)}${f.required ? ' *' : ''} <span class="tag">${esc(f.id)}</span></label>${stInput(f)}<p class="err" data-err="${esc(f.id)}"></p></div>`).join('')}
    <div id="st_score" class="stscore"></div><p class="err" id="st_err"></p>
    <div class="btnrow"><button class="btn" data-act="strecsave">Save record</button></div></div>
  <div class="card"><h3>Entered (${recs.length})</h3>${recs.map(r => `<div class="li"><div><b>${esc(r.studyId)}</b> <span class="tag">v${esc(r.formVersion)}</span><small>${esc(fmt(r.date))}</small></div><button class="btn xs ghost danger" data-act="strecdel" data-id="${esc(r.id)}">Delete</button></div>`).join('') || empty('No records yet')}</div>`;
  const box = $('#stentry'), upd = () => setTimeout(() => stLive(form), 0);
  box.addEventListener('click', upd); box.addEventListener('input', upd); stLive(form);
};
ACT.strecsave = () => {
  const form = stCurForm(); if (!form) return;
  const ans = stLive(form), v = ThesisStudio.validateForm(form, ans), sid = val('st_sid');
  $$('[data-err]').forEach(e => { e.textContent = v.errors[e.dataset.err] || ''; });
  $('#st_err').textContent = '';
  if (!sid) return $('#st_err').textContent = 'Enter a Study ID';
  if (stRecs(form).some(r => r.studyId.toLowerCase() === sid.toLowerCase())) return $('#st_err').textContent = 'Study ID ' + sid + ' already has a record in this form';
  if (!v.ok) return $('#st_err').textContent = 'Fix ' + Object.keys(v.errors).length + ' field(s) above';
  const ident = { name: val('st_name'), uhid: val('st_uhid'), phone: val('st_phone') };
  const rec = Object.assign({ id: uid(), studyId: sid.slice(0, 40), date: val('st_date') || today(), at: new Date().toISOString() }, ThesisStudio.stampRecord(form, ThesisStudio.resolveVisibility(form, ans).answers));
  if (ident.name || ident.uhid || ident.phone) rec.ident = ident;
  SD().records.push(rec); Store.save(); toast('Saved ' + rec.studyId); render();
};
ACT.strecdel = async el => { if (!(await uiConfirm('Delete this record?'))) return; const S = SD(); S.records = S.records.filter(r => r.id !== el.dataset.id); Store.save(); render(); };

/* ---------- Paper form (codes match the master chart) ---------- */
function stPaperHTML(form) {
  const box = '☐';
  return `<h1>${esc(form.name || form.id)}</h1><p>Form version ${esc(form.version || 1)} · Study ID: ________ · Date: ____/____/______</p><table><thead><tr><th>Code</th><th>Question</th><th>Answer</th></tr></thead><tbody>${(form.fields || []).filter(f => !f.identifier).map(f => {
    let a;
    if (f.type === 'mcq' || f.type === 'likert') a = ThesisDocs.optCodes(f).length ? ThesisDocs.optCodes(f).map(o => `${box} ${esc(o.code)} = ${esc(o.label)}`).join('<br>') : stOpts(f).map(o => box + ' ' + esc(o[0])).join('  ');
    else if (f.type === 'multi') a = ThesisDocs.optCodes(f).map(o => `${box} ${esc(o.label)} <small>(${esc(ThesisDocs.safeCode(f.id + '_' + o.code))})</small>`).join('<br>');
    else if (f.type === 'bodymap') a = (f.regions || ST_REGIONS).map(r => box + ' ' + esc(r)).join('  ');
    else if (f.type === 'photo') a = 'Photo taken: ' + box + ' Yes ' + box + ' No (number: ___)';
    else if (f.type === 'date') a = '____/____/______';
    else a = '______________' + (f.unit ? ' ' + esc(f.unit) : '') + (f.min != null || f.max != null ? ` <small>(${esc(f.min != null ? f.min : '')}–${esc(f.max != null ? f.max : '')})</small>` : '');
    return `<tr><td>${esc(f.id)}</td><td>${esc(f.label || '')}${f.showIf ? `<br><small>Only if ${esc(f.showIf.field)} = ${esc(f.showIf.value)}</small>` : ''}</td><td>${a}</td></tr>`;
  }).join('')}</tbody></table>`;
}
STV.paper = form => {
  if (!form) return $('#stbody').innerHTML = stNoForm();
  $('#stbody').innerHTML = `${stFormPick(form, 'paper')}<div class="card"><div class="btnrow"><button class="btn" data-act="stpaperprint">Print paper form</button></div><div class="stpaper stscroll">${stPaperHTML(form)}</div></div>`;
};
ACT.stpaperprint = () => { const f = stCurForm(); if (!f) return; $('#print').innerHTML = stPaperHTML(f); window.print(); };

/* ---------- Master chart ---------- */
let stIdent = false, stIdentForm = null;
/* Called on leaving the master chart / switching form (vStudio) and on lock (app.js lockApp). */
function stReset() { stIdent = false; stLast = null; }
STV.chart = form => {
  if (!form) return $('#stbody').innerHTML = stNoForm();
  const mc = ThesisDocs.masterChart(form, SD().records, { includeIdentifiers: stIdent });
  $('#stbody').innerHTML = `${stFormPick(form, 'chart')}<div class="card"><h3>Master chart — ${esc(form.name || form.id)}</h3><p class="small muted">${mc.rows.length} participant(s) · ${mc.headers.length} columns · one row per participant, coded for SPSS.</p>
    <label class="row small"><input type="checkbox" id="st_ident" data-act="stident"${stIdent ? ' checked' : ''}> include identifiers (name, UHID, phone)</label>
    ${stIdent ? '<p class="stwarn red">Identifiable data: do not share or upload this file.</p>' : ''}
    <div class="btnrow"><button class="btn sm" data-act="stcsv">⬇ CSV + codebook</button><button class="btn sm ghost" data-act="stxlsx">⬇ SPSS-ready Excel</button></div>
    <div class="stscroll"><table class="atable sttable" id="st_mc"><thead><tr>${mc.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${mc.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h3>Codebook</h3><div class="stscroll"><table class="atable sttable"><tbody>${mc.codebook.map((r, i) => `<tr>${r.map(c => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
};
ACT.stident = async el => { if (el.checked && !(await uiConfirm('Include names, UHID and phone numbers in the master chart? The file will identify patients. Keep it on this device only.', { ok: 'Include' }))) { el.checked = false; return; } stIdent = el.checked; render(); };
const stFileBase = f => 'master-chart-' + ThesisDocs.safeCode(f.id) + '-' + today() + (stIdent ? '-IDENTIFIABLE' : '');
ACT.stcsv = () => { const f = stCurForm(); if (!f) return; download(new Blob([ThesisDocs.masterChartCSV(ThesisDocs.masterChart(f, SD().records, { includeIdentifiers: stIdent }))], { type: 'text/csv;charset=utf-8' }), stFileBase(f) + '.csv'); };
ACT.stxlsx = () => { const f = stCurForm(); if (!f) return; const mc = ThesisDocs.masterChart(f, SD().records, { includeIdentifiers: stIdent }); download(makeXLSX([['Master chart', [mc.headers].concat(mc.rows)], ['Codebook', mc.codebook]]), stFileBase(f) + '.xlsx'); };

/* ---------- Analysis ---------- */
const ST_TESTS = [['describe', 'Descriptive (numeric)'], ['freq', 'Frequencies'], ['chi', 'Chi-square'], ['fisher', 'Fisher exact 2×2'], ['ttest', 't-test (Student)'], ['welch', 't-test (Welch)'], ['mwu', 'Mann-Whitney U'], ['anova', 'One-way ANOVA'], ['kruskal', 'Kruskal-Wallis'], ['paired', 'Paired t-test'], ['wilcoxon', 'Wilcoxon signed-rank'], ['pearson', 'Pearson r'], ['spearman', 'Spearman ρ']];
const ST_NEED = { describe: ['num'], freq: ['cat'], chi: ['cat', 'cat'], fisher: ['cat', 'cat'], ttest: ['num', 'cat'], welch: ['num', 'cat'], mwu: ['num', 'cat'], anova: ['num', 'cat'], kruskal: ['num', 'cat'], paired: ['num', 'num'], wilcoxon: ['num', 'num'], pearson: ['num', 'num'], spearman: ['num', 'num'] };
const ST_ROLE = { describe: ['Variable'], freq: ['Variable'], chi: ['Outcome', 'Group'], fisher: ['Outcome', 'Group'], ttest: ['Outcome', 'Group (2 levels)'], welch: ['Outcome', 'Group (2 levels)'], mwu: ['Outcome', 'Group (2 levels)'], anova: ['Outcome', 'Group'], kruskal: ['Outcome', 'Group'], paired: ['First measurement', 'Second measurement'], wilcoxon: ['First measurement', 'Second measurement'], pearson: ['Variable 1', 'Variable 2'], spearman: ['Variable 1', 'Variable 2'] };
let stLast = null;
const stColsOf = (mc, kind) => mc.columns.filter(c => !c.ident && (kind === 'num' ? c.type === 'numeric' && c.code !== 'Form_version' : (c.type === 'categorical' || (c.type === 'numeric' && c.levels))));
const stLvl = (col, v) => col && col.levels && col.levels[v] != null ? col.levels[v] : String(v);
const stF1 = x => x == null || !isFinite(x) ? '—' : (Math.round(x * 10) / 10).toFixed(1);
const stMSD = d => `${stF1(d.mean)} ± ${stF1(d.sd)}`;
const stMIQR = d => `${stF1(d.median)} (${stF1(d.q1)}–${stF1(d.q3)})`;
/* Run one analysis on master-chart columns. Pure apart from reading mc. Returns {result, kind, table, chart, draft, title}. */
function stAnalyze(mc, kind, v1, v2, alpha) {
  const S2 = ThesisStats, col = c => mc.columns.find(x => x.code === c), x = ThesisDocs.column(mc, v1), y = v2 ? ThesisDocs.column(mc, v2) : null;
  const c1 = col(v1), c2 = v2 ? col(v2) : null, L1 = c1 ? c1.label : v1, L2 = c2 ? c2.label : v2;
  const blank = v => v === '' || v == null;
  if (kind === 'describe') { const d = S2.describe(x); if (!d.n) throw new Error('No numeric values in ' + v1); return { kind, title: 'Descriptive statistics: ' + L1, result: Object.assign({ test: 'Descriptive statistics', statName: '', formula: d.formula, source: d.source, warnings: [] }, d), table: [['Variable', 'n', 'Mean ± SD', 'Median (IQR)', 'Min–Max'], [L1, d.n, stMSD(d), stMIQR(d), stF1(d.min) + '–' + stF1(d.max)]], chart: { type: 'num', groups: [{ label: L1, values: x.filter(v => !blank(v)).map(Number) }] }, draft: S2.draftResults({ kind, desc: d, label: L1, alpha }) }; }
  if (kind === 'freq') { const lv = c1 && c1.levels ? c1.levels : null, fr = S2.frequencies(x, lv); if (!fr.n) throw new Error('No values in ' + v1); return { kind, title: 'Frequency: ' + L1, result: { test: 'Frequencies', statName: '', formula: 'percent = count / n × 100 (n excludes blanks)', source: ThesisStats.SRC.altman, warnings: fr.missing ? [fr.missing + ' blank value(s) excluded'] : [] }, table: [[L1, 'n', '%']].concat(fr.rows.map(r => [r.label, r.count, stF1(r.percent)])).concat([['Total', fr.n, '100.0']]), chart: { type: 'cat', series: [{ label: L1, bars: fr.rows.map(r => ({ label: r.label, value: r.percent, n: r.count })) }] }, draft: S2.draftResults({ kind, freq: fr, alpha }) }; }
  if (kind === 'chi' || kind === 'fisher') {
    const ct = S2.crosstab(y, x); if (ct.rowLevels.length < 2 || ct.colLevels.length < 2) throw new Error('Need at least 2 groups and 2 outcome categories with data');
    const r = kind === 'fisher' ? S2.fisherExact(ct.table) : S2.chiSquare(ct.table);
    const G = ct.rowLevels.map(v => stLvl(c2, v)), O = ct.colLevels.map(v => stLvl(c1, v));
    const table = [[L2 + ' \\ ' + L1].concat(O).concat(['Total'])].concat(ct.table.map((row, i) => [G[i]].concat(row.map(k => `${k} (${stF1(k / ThesisDocs_sum(row) * 100)}%)`)).concat([ThesisDocs_sum(row)])));
    table.push([r.test, kind === 'fisher' ? ThesisStats.fmtP(r.p, alpha) : `χ²(${r.df}) = ${r.statistic.toFixed(2)}, ${ThesisStats.fmtP(r.p, alpha)}`].concat(O.map(() => '')));
    return { kind, title: L1 + ' by ' + L2, result: r, table, chart: { type: 'cat', series: ct.table.map((row, i) => ({ label: G[i], bars: row.map((k, j) => ({ label: O[j], value: k / ThesisDocs_sum(row) * 100, n: k })) })) }, draft: S2.draftResults({ kind, result: r, groupLabels: G, outcomeLevel: L1 + ' = ' + O[0], alpha }) };
  }
  if (['ttest', 'welch', 'mwu', 'anova', 'kruskal'].includes(kind)) {
    const lv = [...new Set(y.filter(v => !blank(v)).map(String))].sort((a, b) => isFinite(a) && isFinite(b) ? a - b : a.localeCompare(b));
    if (lv.length < 2) throw new Error('The group variable needs at least 2 groups with data');
    if (['ttest', 'welch', 'mwu'].includes(kind) && lv.length !== 2) throw new Error('This test compares exactly 2 groups; ' + L2 + ' has ' + lv.length + '. Use ANOVA or Kruskal-Wallis.');
    const groups = lv.map(g => x.filter((v, i) => String(y[i]) === g && !blank(v)).map(Number)), G = lv.map(g => stLvl(c2, g));
    const r = kind === 'ttest' ? S2.tTestIndependent(groups[0], groups[1]) : kind === 'welch' ? S2.tTestIndependent(groups[0], groups[1], { welch: true }) : kind === 'mwu' ? S2.mannWhitney(groups[0], groups[1]) : kind === 'anova' ? S2.anova(groups) : S2.kruskal(groups);
    const ds = groups.map(g => S2.describe(g));
    const table = [[L2, 'n', 'Mean ± SD', 'Median (IQR)']].concat(ds.map((d, i) => [G[i], d.n, stMSD(d), stMIQR(d)])).concat([[r.test, stStatLine(r, alpha), '', '']]);
    return { kind, title: L1 + ' by ' + L2, result: r, table, chart: { type: 'num', groups: groups.map((g, i) => ({ label: G[i], values: g })) }, draft: S2.draftResults({ kind, result: r, label: L1, groupLabels: G, alpha }) };
  }
  if (['paired', 'wilcoxon', 'pearson', 'spearman'].includes(kind)) {
    const r = kind === 'paired' ? S2.tTestPaired(x, y) : kind === 'wilcoxon' ? S2.wilcoxon(x, y) : kind === 'pearson' ? S2.pearson(x, y) : S2.spearman(x, y);
    const both = x.map((v, i) => [v, y[i]]).filter(p => !blank(p[0]) && !blank(p[1])).map(p => [Number(p[0]), Number(p[1])]);
    if (kind === 'pearson' || kind === 'spearman') return { kind, title: L1 + ' vs ' + L2, result: r, table: [['Variables', 'n', r.statName, 'p'], [L1 + ' × ' + L2, r.n, r.statistic.toFixed(2), ThesisStats.fmtP(r.p, alpha)]], chart: { type: 'xy', points: both, xl: L1, yl: L2 }, draft: S2.draftResults({ kind, result: r, label: L1, label2: L2, alpha }) };
    const d1 = S2.describe(both.map(p => p[0])), d2 = S2.describe(both.map(p => p[1]));
    return { kind, title: L1 + ' vs ' + L2 + ' (paired)', result: r, table: [['Measurement', 'n', 'Mean ± SD', 'Median (IQR)'], [L1, d1.n, stMSD(d1), stMIQR(d1)], [L2, d2.n, stMSD(d2), stMIQR(d2)], [r.test, stStatLine(r, alpha), '', '']], chart: { type: 'num', groups: [{ label: L1, values: both.map(p => p[0]) }, { label: L2, values: both.map(p => p[1]) }] }, draft: S2.draftResults({ kind, result: r, label: L1 + ' (first − second)', alpha }) };
  }
  throw new Error('Unknown test');
}
const ThesisDocs_sum = a => a.reduce((s, v) => s + v, 0);
function stStatLine(r, alpha) { const df = r.df == null ? '' : Array.isArray(r.df) ? '(' + r.df.join(', ') + ')' : '(' + (Number.isInteger(r.df) ? r.df : r.df.toFixed(2)) + ')'; return (r.statName ? `${r.statName}${df} = ${isFinite(r.statistic) ? r.statistic.toFixed(2) : '∞'}, ` : '') + ThesisStats.fmtP(r.p, alpha); }
/* SVG charts (no library). Colours come from theme tokens via CSS classes. */
function stChart(c) {
  const W = 320, H = 190, pad = 34;
  if (c.type === 'cat') {
    const series = c.series, cats = series[0].bars.map(b => b.label), nb = series.length * cats.length, bw = Math.max(6, Math.min(36, (W - pad - 10) / (nb + cats.length)));
    let x = pad + 4, bars = '';
    cats.forEach((cat, j) => { series.forEach((s, i) => { const b = s.bars[j], h = (H - 50) * (b.value / 100); bars += `<rect class="stbar s${i % 4}" x="${x}" y="${H - 30 - h}" width="${bw - 2}" height="${h}"><title>${esc(s.label)} · ${esc(b.label)}: ${esc(b.n)} (${stF1(b.value)}%)</title></rect><text class="stv" x="${x + bw / 2 - 1}" y="${H - 34 - h}">${stF1(b.value)}</text>`; x += bw; }); bars += `<text class="stx" x="${x - bw * series.length / 2 - 1}" y="${H - 16}">${esc(String(cat).slice(0, 14))}</text>`; x += bw; });
    const legend = series.length > 1 ? `<div class="stlegend">${series.map((s, i) => `<span><i class="s${i % 4}"></i>${esc(s.label)}</span>`).join('')}</div>` : '';
    return `<svg class="stchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart of percentages"><line class="stax" x1="${pad}" y1="${H - 30}" x2="${W - 4}" y2="${H - 30}"/><text class="sty" x="4" y="14">%</text>${bars}</svg>${legend}`;
  }
  if (c.type === 'num') {
    const all = c.groups.flatMap(g => g.values); if (!all.length) return '';
    let lo = Math.min(...all), hi = Math.max(...all); if (lo === hi) { lo -= 1; hi += 1; } const span = hi - lo; lo -= span * 0.08; hi += span * 0.08;
    const Y = v => 12 + (H - 46) * (1 - (v - lo) / (hi - lo)), gw = (W - pad - 8) / c.groups.length;
    let g = ''; c.groups.forEach((gr, i) => { const cx = pad + gw * (i + 0.5), d = ThesisStats.describe(gr.values);
      gr.values.forEach((v, k) => { g += `<circle class="stdot" cx="${cx - 14 + ((k * 7) % 28)}" cy="${Y(v)}" r="2.6"/>`; });
      if (d.n > 1) g += `<line class="stsd" x1="${cx + 20}" x2="${cx + 20}" y1="${Y(d.mean + d.sd)}" y2="${Y(d.mean - d.sd)}"/><line class="stsd" x1="${cx + 15}" x2="${cx + 25}" y1="${Y(d.mean + d.sd)}" y2="${Y(d.mean + d.sd)}"/><line class="stsd" x1="${cx + 15}" x2="${cx + 25}" y1="${Y(d.mean - d.sd)}" y2="${Y(d.mean - d.sd)}"/>`;
      g += `<circle class="stmean" cx="${cx + 20}" cy="${Y(d.mean)}" r="4"><title>${esc(gr.label)}: mean ${stF1(d.mean)} ± ${stF1(d.sd)} (n = ${d.n})</title></circle><text class="stx" x="${cx}" y="${H - 16}">${esc(String(gr.label).slice(0, 18))}</text>`; });
    return `<svg class="stchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dot plot with mean and SD"><line class="stax" x1="${pad}" y1="${H - 30}" x2="${W - 4}" y2="${H - 30}"/><text class="sty" x="2" y="${Y(hi) + 8}">${stF1(hi)}</text><text class="sty" x="2" y="${Y(lo)}">${stF1(lo)}</text>${g}</svg><p class="tiny muted">Dots: participants. Filled circle and bar: mean ± SD.</p>`;
  }
  if (c.type === 'xy') {
    const xs = c.points.map(p => p[0]), ys = c.points.map(p => p[1]); if (!xs.length) return '';
    const rng = a => { let l = Math.min(...a), h = Math.max(...a); if (l === h) { l -= 1; h += 1; } return [l, h]; }, [xl, xh] = rng(xs), [yl, yh] = rng(ys);
    const X = v => pad + (W - pad - 10) * (v - xl) / (xh - xl), Y = v => 10 + (H - 46) * (1 - (v - yl) / (yh - yl));
    return `<svg class="stchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter plot"><line class="stax" x1="${pad}" y1="${H - 30}" x2="${W - 4}" y2="${H - 30}"/><line class="stax" x1="${pad}" y1="6" x2="${pad}" y2="${H - 30}"/>${c.points.map(p => `<circle class="stdot" cx="${X(p[0])}" cy="${Y(p[1])}" r="3"/>`).join('')}<text class="stx" x="${W / 2}" y="${H - 12}">${esc(String(c.xl).slice(0, 30))}</text><text class="sty" x="2" y="12">${esc(String(c.yl).slice(0, 20))}</text></svg>`;
  }
  return '';
}
STV.analysis = form => {
  if (!form) return $('#stbody').innerHTML = stNoForm();
  const mc = ThesisDocs.masterChart(form, SD().records), k = ROUTE.q.k && ST_NEED[ROUTE.q.k] ? ROUTE.q.k : 'chi', need = ST_NEED[k];
  const sel = (id, kind, role) => { const cs = stColsOf(mc, kind); return `<label>${esc(role)}<select id="${id}">${cs.map(c => `<option value="${esc(c.code)}">${esc(c.code)} — ${esc(c.label.slice(0, 50))}</option>`).join('')}</select></label>${cs.length ? '' : `<p class="small err">No ${kind === 'num' ? 'numeric' : 'categorical'} variables in this form.</p>`}`; };
  $('#stbody').innerHTML = `${stFormPick(form, 'analysis')}<div class="card form"><h3>Analysis — ${esc(form.name || form.id)}</h3><p class="small muted">${mc.rows.length} participant(s). Pick a test, then the variables.</p>
    <div class="chips" id="st_tests">${ST_TESTS.map(([v, l]) => `<a class="chip${v === k ? ' on' : ''}" data-k="${v}" href="#/studio?t=analysis&f=${encodeURIComponent(form.id)}&k=${v}">${esc(l)}</a>`).join('')}</div>
    ${sel('st_v1', need[0], ST_ROLE[k][0])}${need[1] ? sel('st_v2', need[1], ST_ROLE[k][1]) : ''}
    <div class="grid2"><label>Significance level α<input id="st_alpha" value="0.05" inputmode="decimal"></label><div></div></div>
    <div class="btnrow"><button class="btn" data-act="strun" data-k="${k}">Run</button></div><p class="err" id="st_aerr"></p></div><div id="st_res"></div>`;
};
ACT.strun = el => {
  const form = stCurForm(); if (!form) return; const k = el.dataset.k, alpha = Number(val('st_alpha'));
  $('#st_aerr').textContent = ''; $('#st_res').innerHTML = '';
  if (!(alpha > 0 && alpha < 0.5)) return $('#st_aerr').textContent = 'α must be between 0 and 0.5';
  let a; try { a = stAnalyze(ThesisDocs.masterChart(form, SD().records), k, val('st_v1'), ST_NEED[k][1] ? val('st_v2') : null, alpha); } catch (e) { return $('#st_aerr').textContent = e.message; }
  a.formId = form.id; a.alpha = alpha; stLast = a; const r = a.result;
  $('#st_res').innerHTML = `<div class="card stresult"><h3>${esc(a.title)}</h3><p><b>${esc(r.test)}</b>${r.p != null ? `<br><span class="big">${esc(stStatLine(r, alpha))}</span> ${r.p < alpha ? `<span class="badge green">significant at α = ${esc(alpha)}</span>` : `<span class="badge">not significant at α = ${esc(alpha)}</span>`}` : ''}</p>
    ${(r.warnings || []).map(w => `<p class="stwarn">${esc(w)}</p>`).join('')}
    ${stChart(a.chart)}
    <div class="stscroll"><table class="atable sttable stwrap">${a.table.map((row, i) => `<tr>${row.map(c => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>
    <p class="small"><b>Formula:</b> ${esc(r.formula || '')}</p><p class="tiny muted"><b>Source:</b> ${esc(r.source || '')}</p>
    <div class="btnrow"><button class="btn sm" data-act="stasave">Save to Results draft</button></div></div>`;
};
ACT.stasave = () => {
  const a = stLast; if (!a) return; const r = a.result;
  SD().analyses.push({ id: uid(), at: new Date().toISOString(), formId: a.formId, kind: a.kind, title: a.title, test: r.test, statLine: r.p != null ? stStatLine(r, a.alpha) : '', p: r.p, alpha: a.alpha, formula: r.formula || '', source: r.source || '', table: a.table, draft: a.draft.text, include: true });
  Store.save(); toast('Saved to Results draft'); go('#/studio?t=draft');
};

/* ---------- Results draft ---------- */
STV.draft = () => {
  const S = SD();
  $('#stbody').innerHTML = `<div class="card"><h3>Results draft</h3><p class="info small"><b>Draft — edit in your own words.</b> These sentences only restate the numbers and whether p is below your α. Interpretation and discussion are yours to write.</p></div>
    ${S.analyses.map((a, i) => `<div class="card"><h3>Table ${i + 1}: ${esc(a.title)}</h3><p class="small muted">${esc(a.test)} · ${esc(a.statLine)}</p><p class="stdraft" id="std_${esc(a.id)}"><span class="badge amber">Draft — edit in your own words</span> ${esc(a.draft)}</p>
      <label class="row small"><input type="checkbox" data-act="stainc" data-id="${esc(a.id)}"${a.include !== false ? ' checked' : ''}> include this table in the Results chapter</label>
      <div class="btnrow"><button class="btn xs ghost" data-act="stacopy" data-id="${esc(a.id)}">Copy draft</button><button class="btn xs ghost danger" data-act="stadel" data-id="${esc(a.id)}">Delete</button></div></div>`).join('') || `<div class="card">${empty('No saved analyses', 'Run one in the Analysis tab and tap "Save to Results draft"')}</div>`}`;
};
ACT.stainc = el => { const a = SD().analyses.find(x => x.id === el.dataset.id); if (a) { a.include = el.checked; Store.save(); } };
ACT.stacopy = async el => { const a = SD().analyses.find(x => x.id === el.dataset.id); if (!a) return; try { await navigator.clipboard.writeText(a.draft); toast('Copied — rewrite it in your own words'); } catch (e) { toast('Copy not allowed here'); } };
ACT.stadel = async el => { if (!(await uiConfirm('Delete this saved analysis?'))) return; const S = SD(); S.analyses = S.analyses.filter(x => x.id !== el.dataset.id); Store.save(); render(); };

/* ---------- References (manual entry, Vancouver) ---------- */
STV.refs = () => {
  const S = SD();
  $('#stbody').innerHTML = `<div class="card form"><h3>Add reference</h3>
    <label>Authors (one per line or separated by ; — "Surname Initials")<textarea id="rf_authors" rows="3" placeholder="Kroenke K&#10;Spitzer RL"></textarea></label>
    <label>Title<input id="rf_title"></label><label>Journal (NLM abbreviation)<input id="rf_journal" placeholder="J Gen Intern Med"></label>
    <div class="grid3"><label>Year<input id="rf_year" inputmode="numeric" maxlength="4"></label><label>Volume<input id="rf_volume"></label><label>Issue<input id="rf_issue"></label></div>
    <div class="grid3"><label>Pages<input id="rf_pages" placeholder="606-613"></label><label>PMID<input id="rf_pmid" inputmode="numeric"></label><label>DOI<input id="rf_doi"></label></div>
    <p class="err" id="rf_err"></p><div class="btnrow"><button class="btn" data-act="strefadd">Add</button></div>
    <p class="tiny muted">Formatted in Vancouver style (ICMJE / NLM): up to 6 authors, then "et al." Look-up by PMID is not available offline yet; type the details from PubMed.</p></div>
  <div class="card"><h3>Bibliography (${S.refs.length})</h3><p class="small muted">Numbered in the order listed. Vancouver numbers references in order of first citation: arrange them to match the order you cite them in your chapters.</p>
    ${S.refs.map((r, i) => `<div class="li"><div><small>${i + 1}.</small> <span class="stref">${esc(ThesisDocs.formatVancouver(r))}</span></div><div class="btnrow"><button class="btn xs ghost" data-act="strefmv" data-i="${i}" data-d="-1" aria-label="Move up"${i ? '' : ' disabled'}>↑</button><button class="btn xs ghost" data-act="strefmv" data-i="${i}" data-d="1" aria-label="Move down"${i < S.refs.length - 1 ? '' : ' disabled'}>↓</button><button class="btn xs ghost danger" data-act="strefdel" data-i="${i}">✕</button></div></div>`).join('') || empty('No references yet')}</div>`;
};
ACT.strefadd = () => {
  const r = { id: uid() }; ['authors', 'title', 'journal', 'year', 'volume', 'issue', 'pages', 'pmid', 'doi'].forEach(k => r[k] = k === 'authors' ? $('#rf_authors').value.trim() : val('rf_' + k));
  const e = ThesisDocs.validateRef(r); if (e.length) return $('#rf_err').textContent = 'Check: ' + e.join(', ');
  SD().refs.push(r); Store.save(); render();
};
ACT.strefmv = el => { const S = SD(), i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= S.refs.length) return; [S.refs[i], S.refs[j]] = [S.refs[j], S.refs[i]]; Store.save(); render(); };
ACT.strefdel = async el => { if (!(await uiConfirm('Delete this reference?'))) return; SD().refs.splice(+el.dataset.i, 1); Store.save(); render(); };

/* ---------- Thesis assembly ---------- */
const ST_META = [['title', 'Thesis title'], ['degree', 'Degree (e.g. MD Dermatology, Venereology and Leprosy)'], ['guide', 'Guide'], ['department', 'Department'], ['institution', 'Institution'], ['university', 'University'], ['year', 'Year of submission']];
let stLangs = ['en'];
STV.assembly = () => {
  const S = SD(), nTab = S.analyses.filter(a => a.include !== false && a.table).length;
  $('#stbody').innerHTML = `<div class="card form"><h3>Title page</h3>${ST_META.map(([k, l]) => `<label>${esc(l)}<input data-meta="${k}" value="${esc(S.meta[k] || '')}"></label>`).join('')}</div>
    <div class="card"><h3>Chapters</h3><p class="small muted">Write each chapter in your own words. The app adds results tables, the bibliography and the annexures. Saved as you type.</p>
    ${ThesisDocs.CHAPTERS.map((c, i) => c.auto ? `<div class="li"><div><b>${i + 1}. ${esc(c.title)}</b><small>${c.id === 'bibliography' ? S.refs.length + ' reference(s), Vancouver' : 'Consent / PIS, CRF proforma, master chart key'}</small></div><span class="tag">auto</span></div>`
      : `<details class="stch"${(S.chapters[c.id] || '').trim() ? '' : ''}><summary><b>${i + 1}. ${esc(c.title)}</b> <small class="muted">${((S.chapters[c.id] || '').trim().split(/\s+/).filter(Boolean).length)} words${c.id === 'results' ? ' · ' + nTab + ' table(s) will be inserted' : ''}</small></summary><textarea data-ch="${c.id}" rows="8">${esc(S.chapters[c.id] || '')}</textarea></details>`).join('')}</div>
    <div class="card"><h3>Annexures</h3><p class="small">Consent / PIS languages</p>${chips('st_langs', [['en', 'English'], ['te', 'Telugu'], ['hi', 'Hindi']], stLangs, true)}<p class="tiny muted">Telugu and Hindi templates must be verified by a native speaker / your IEC before use.</p>
      <details><summary class="small">Fill consent placeholders</summary><div class="form">${ThesisStudio.TEMPLATES.placeholders.map(k => `<label>${esc(k)}<input data-cons="${k}" value="${esc(S.consent[k] || '')}"></label>`).join('')}</div></details>
      <label class="row small"><input type="checkbox" id="st_inmc"> include the de-identified master chart as an annexure</label></div>
    <div class="btnrow"><button class="btn" data-act="stdocx">⬇ Export .docx</button><button class="btn ghost" data-act="stpdf">Print / save PDF</button></div><p class="err" id="st_xerr"></p>`;
  let t; const save = () => { clearTimeout(t); t = setTimeout(() => Store.save(), 400); };
  $$('[data-meta]').forEach(e => e.addEventListener('input', () => { S.meta[e.dataset.meta] = e.value.slice(0, 400); save(); }));
  $$('[data-cons]').forEach(e => e.addEventListener('input', () => { S.consent[e.dataset.cons] = e.value.slice(0, 1000); save(); }));
  $$('[data-ch]').forEach(e => e.addEventListener('input', () => { S.chapters[e.dataset.ch] = e.value; save(); }));
};
function stBlocks() { const l = getChips('st_langs'); if (l) stLangs = l.length ? l : ['en']; return ThesisDocs.assembleThesis(SD(), { name: D.settings.name, inst: D.settings.inst, consentLangs: stLangs, includeMasterChart: !!($('#st_inmc') || {}).checked }); }
ACT.stdocx = async () => {
  try { const S = SD(), u8 = ThesisDocs.buildDocx(stBlocks(), { title: S.meta.title, author: D.settings.name }); window.__stDocx = u8.length; await download(new Blob([u8], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), 'thesis-' + today() + '.docx'); }
  catch (e) { $('#st_xerr').textContent = 'Could not build .docx: ' + e.message; }
};
ACT.stpdf = () => {
  const html = stBlocks().map(b => b.t === 'title' ? `<h1 class="ttl">${esc(b.text)}</h1>` : b.t === 'h1' ? `<h1${b.pb ? ' class="pb"' : ''}>${esc(b.text)}</h1>` : b.t === 'h2' ? `<h2>${esc(b.text)}</h2>` : b.t === 'center' ? `<p class="c">${esc(b.text)}</p>` : b.t === 'note' ? `<p><i>${esc(b.text)}</i></p>` : b.t === 'pb' ? '<div class="pb"></div>' : b.t === 'table' ? `<table>${b.rows.map((r, i) => `<tr>${r.map(c => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table>` : String(b.text || '').split(/\n/).map(l => `<p>${esc(l).replace(/\t/g, ' ')}</p>`).join('')).join('');
  $('#print').innerHTML = `<div class="thesisprint">${html}</div>`; window.print();
};

/* ---------- Timeline ---------- */
STV.timeline = () => {
  const S = SD(); if (!S.deadlines.length) { S.deadlines = ThesisDocs.DEFAULT_DEADLINES.map(([k, l]) => ({ id: k, label: l, date: '', done: false })); Store.save(); }
  const td = today();
  $('#stbody').innerHTML = `<div class="card"><h3>University deadlines</h3><p class="small muted">Enter the dates your university / IEC gave you.</p>
    ${S.deadlines.map(d => { const s = ThesisDocs.deadlineStatus(d, td); return `<div class="stdl form"><div class="grid2"><label>Milestone<input data-dl="${esc(d.id)}" data-k="label" value="${esc(d.label)}"></label><label>Date<input type="date" data-dl="${esc(d.id)}" data-k="date" value="${esc(d.date)}"></label></div>
      <div class="row between"><label class="row small"><input type="checkbox" data-act="stdldone" data-id="${esc(d.id)}"${d.done ? ' checked' : ''}> done</label>${s.done ? '<span class="badge green">done</span>' : s.daysLeft == null ? '<span class="badge">no date</span>' : s.overdue ? `<span class="badge red">overdue by ${-s.daysLeft} day${s.daysLeft === -1 ? '' : 's'}</span>` : `<span class="badge${s.soon ? ' amber' : ''}">${s.daysLeft} day${s.daysLeft === 1 ? '' : 's'} left</span>`}<button class="btn xs ghost danger" data-act="stdldel" data-id="${esc(d.id)}">Remove</button></div></div>`; }).join('')}
    <div class="btnrow"><button class="btn sm ghost" data-act="stdladd">+ Add milestone</button></div></div>`;
  $$('[data-dl]').forEach(e => e.addEventListener('change', () => { const d = S.deadlines.find(x => x.id === e.dataset.dl); if (!d) return; d[e.dataset.k] = e.value.slice(0, 120); Store.save(); render(); }));
};
ACT.stdldone = el => { const d = SD().deadlines.find(x => x.id === el.dataset.id); if (d) { d.done = el.checked; Store.save(); render(); } };
ACT.stdladd = () => { SD().deadlines.push({ id: uid(), label: 'New milestone', date: '', done: false }); Store.save(); render(); };
ACT.stdldel = async el => { if (!(await uiConfirm('Remove this milestone?'))) return; const S = SD(); S.deadlines = S.deadlines.filter(x => x.id !== el.dataset.id); Store.save(); render(); };
