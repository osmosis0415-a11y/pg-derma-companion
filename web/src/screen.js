/* ===== Systematic review: title-and-abstract screening (beta) =====
   Engine: screen-core.js. Data lives in the encrypted vault (D.screen) and syncs like the rest.
   Network: PubMed E-utilities (search) and the Gemini API (screening), both only on a button tap, and both
   receive ONLY public bibliographic text (title + abstract). The API key stays on this device (D.screenKey is LOCAL_ONLY: never in Drive sync). */
/* Admin-only while Sriram tests it on his phone. Set to false to open SR screening to every resident. */
const SCREEN_ADMIN_ONLY = true;
const screenOn = () => !SCREEN_ADMIN_ONLY || (typeof amAdmin === 'function' && amAdmin());
const SC = () => { if (!D.screen || !Array.isArray(D.screen.projects)) D.screen = { projects: [] }; return D.screen; };
const scP = id => SC().projects.find(p => p.id === id);
const SC_TABS = [['setup', 'Setup'], ['records', 'Records'], ['ai', 'AI screen'], ['review', 'Review'], ['conflicts', 'Two reviewers'], ['prisma', 'PRISMA'], ['accuracy', 'Accuracy']];
const SC_DL = { include: 'Include', exclude: 'Exclude', unsure: 'Unsure' };
const scBadge = d => d ? `<span class="badge sc-${esc(d)}">${esc(SC_DL[d] || d)}</span>` : '<span class="badge sc-none">—</span>';
const SC_QV = { ok: ['Quote found', 'sc-include'], close: ['Quote close', 'sc-unsure'], fail: ['Quote NOT in abstract', 'sc-exclude'], none: ['No quote', 'sc-none'] };
const scQv = q => q && SC_QV[q] ? `<span class="badge ${SC_QV[q][1]}">${SC_QV[q][0]}</span>` : '';
const scPct = x => x == null ? '—' : Math.round(x * 100) + '%';
const scNum = x => x == null ? '—' : (Math.round(x * 100) / 100).toFixed(2);
let SC_RUN = null; /* {pid, pv, stop, done, total, errs} */

function vScreen() {
  if (!screenOn()) return go('#/more');
  const id = ROUTE.id;
  if (!id) return scList();
  const pj = scP(id); if (!pj) return go('#/screen');
  const t = SC_TABS.some(x => x[0] === ROUTE.q.t) ? ROUTE.q.t : (pj.records.length ? 'review' : 'setup');
  setTitle(pj.title || 'Screening');
  main().innerHTML = `<nav class="chips scroll sttabs" aria-label="Screening sections">${SC_TABS.map(([k, l]) => `<a class="chip${k === t ? ' on' : ''}" href="#/screen/${esc(pj.id)}?t=${k}">${l}</a>`).join('')}</nav><div id="scbody"></div>`;
  SCV[t](pj);
}
const SCV = {};

/* ---------- Project list ---------- */
function scList() {
  setTitle('Review screening (beta)');
  const ps = SC().projects;
  main().innerHTML = `<p class="small muted">Title-and-abstract screening for a systematic review. AI is the second reader: it checks each criterion and quotes its evidence, and you decide. Built for the DERMACON 2027 AI Hackathon.</p>
    <div class="card"><h3>Your reviews</h3>${ps.map(p => { const s = ScreenCore.prisma(p); return `<a class="li" href="#/screen/${esc(p.id)}"><div><b>${esc(p.title)}</b><small>${s.screened} records · ${s.screened - s.pending} decided · ${s.aiDone} AI-screened</small></div>›</a>`; }).join('') || empty('No reviews yet', 'Start from a template below')}</div>
    <div class="card"><h3>Start a review</h3>${ScreenCore.TEMPLATES.map(t => `<div class="li"><div><b>${esc(t.title)}</b><small>${esc(t.q)}</small></div><button class="btn xs" data-act="scnew" data-tpl="${esc(t.id)}">Use</button></div>`).join('')}
      <div class="btnrow"><button class="btn sm ghost" data-act="scnew">+ Blank review</button><button class="btn sm ghost" data-act="scpractice">Practice set (10 invented abstracts)</button><label class="btn sm ghost">Open shared review<input type="file" accept=".json,application/json" data-scfile="project" hidden></label></div>
      <p class="tiny muted">Templates are starting points. Edit every criterion to match your registered protocol (PROSPERO).</p></div>`;
}
ACT.scnew = el => {
  const t = ScreenCore.TEMPLATES.find(x => x.id === el.dataset.tpl), pj = ScreenCore.project(t || { title: 'New review' });
  SC().projects.unshift(pj); Store.save(); go('#/screen/' + pj.id + '?t=setup');
};
ACT.scpractice = () => {
  const pj = ScreenCore.project(Object.assign({}, ScreenCore.TEMPLATES[0], { title: 'Practice: JAK inhibitors in vitiligo' }));
  pj.records = ScreenCore.practiceRecords(); pj.searches.push({ src: 'practice', term: 'Practice set (invented abstracts with an answer key)', n: pj.records.length, at: new Date().toISOString() });
  SC().projects.unshift(pj); Store.save(); toast('Practice set added'); go('#/screen/' + pj.id + '?t=records');
};
document.addEventListener('change', async e => {
  const inp = e.target.closest('input[type=file][data-scfile]'); if (!inp || !inp.files || !inp.files[0]) return;
  const f = inp.files[0]; inp.value = '';
  if (f.size > 25e6) return toast('File is larger than 25 MB', 3500);
  try {
    const text = await f.text(), kind = inp.dataset.scfile, pj = scP(ROUTE.id);
    if (kind === 'project') {
      const np = ScreenCore.importProject(JSON.parse(text));
      if (scP(np.id)) np.id = np.id + '_' + Math.random().toString(36).slice(2, 6);
      SC().projects.unshift(np); Store.save(); toast('Review opened: ' + np.records.length + ' records'); go('#/screen/' + np.id + '?t=review'); return;
    }
    if (!pj) return;
    if (kind === 'records') {
      const recs = ScreenCore.parseAny(text, f.name); if (!recs.length) return toast('No records found in that file', 3500);
      pj.records.push(...recs); const dups = ScreenCore.dedupe(pj.records);
      pj.searches.push({ src: recs[0].src, term: 'File: ' + f.name.slice(0, 80), n: recs.length, at: new Date().toISOString() });
      Store.save(); toast(`Added ${recs.length} records · ${dups} duplicates marked`, 3500); render();
    } else if (kind === 'decisions') {
      const n = ScreenCore.importDecisions(pj, JSON.parse(text)); Store.save(); toast(`Loaded ${n} decisions from ${pj.other.name}`, 3500); render();
    }
  } catch (err) { toast(err.message || 'Could not read that file', 4000); }
});

/* ---------- Setup ---------- */
SCV.setup = pj => {
  const f = (k, l, ph, area) => `<label>${l}${area ? `<textarea data-scf="${k}" rows="${area}" placeholder="${esc(ph)}">${esc(pj[k] || '')}</textarea>` : `<input data-scf="${k}" value="${esc(pj[k] || '')}" placeholder="${esc(ph)}">`}</label>`;
  $('#scbody').innerHTML = `<div class="card"><h3>Review question</h3>${f('title', 'Short title', 'JAK inhibitors in vitiligo')}${f('q', 'Question', 'In people with …, does … compared with … improve …?', 3)}</div>
    <div class="card"><h3>Eligibility criteria</h3><p class="small muted">The AI checks each of these separately and answers yes, no or unclear.</p>
      ${f('p', 'P · Population', '', 2)}${f('i', 'I · Intervention', '', 2)}${f('c', 'C · Comparator', '', 2)}${f('o', 'O · Outcomes', '', 2)}${f('designs', 'Study designs', 'Randomised controlled trials')}
      ${f('incl', 'Other inclusion (one per line)', '', 2)}${f('excl', 'Exclusion (one per line)', '', 3)}</div>
    <div class="card"><h3>AI prompt version</h3>${Object.entries(ScreenCore.PROMPTS).map(([k, v]) => `<label class="sc-radio"><input type="radio" name="scpv" value="${k}"${pj.pv === k ? ' checked' : ''}><span><b>${esc(v.label)}</b><small>${esc(v.note)}</small></span></label>`).join('')}
      <label class="sc-radio"><input type="checkbox" id="scblind"${pj.blind !== false ? ' checked' : ''}><span><b>Blind me to the AI</b><small>Hide the AI's answer until you have decided, so it cannot sway you. Recommended.</small></span></label>
      <div class="btnrow"><button class="btn sm" data-act="scsave">Save</button><button class="btn sm ghost" data-act="scprompt">See the exact prompt</button></div></div>
    <div class="card"><h3>AI connection</h3><p class="small muted">Uses Google Gemini with your own key (free from aistudio.google.com). The key stays on this phone: it is never sent to Drive sync (only inside your PIN-encrypted backup file). Only each record's title and abstract are sent, never patient data.</p>
      <label>Gemini API key<input id="sckey" type="password" autocomplete="off" value="${esc(D.screenKey || '')}" placeholder="AIza…"></label>
      <label>Model<input id="scmodel" value="${esc((D.screenModel || 'gemini-2.5-flash'))}"></label>
      <div class="btnrow"><button class="btn sm" data-act="sckeysave">Save key</button><button class="btn sm ghost" data-act="sckeytest">Test</button>${D.screenKey ? '<button class="btn sm ghost danger" data-act="sckeydel">Remove key</button>' : ''}</div></div>
    <div class="card"><button class="btn sm ghost danger" data-act="scdel">Delete this review</button></div>`;
};
ACT.scsave = () => {
  const pj = scP(ROUTE.id); if (!pj) return;
  $$('[data-scf]').forEach(el => { const n = { title: 160, q: 600, designs: 300, incl: 800, excl: 800 }[el.dataset.scf] || 400; pj[el.dataset.scf] = el.value.trim().slice(0, n); });
  if (!pj.title) pj.title = 'Untitled review';
  const pv = ($('input[name=scpv]:checked') || {}).value; if (ScreenCore.hasPv(pv)) pj.pv = pv;
  pj.blind = !!($('#scblind') || {}).checked; Store.save(); toast('Saved'); render();
};
ACT.scprompt = () => {
  const pj = scP(ROUTE.id); if (!pj) return;
  const r = ScreenCore.active(pj.records)[0] || ScreenCore.record({ title: '(first record title appears here)', abs: '(abstract appears here)' });
  openSheet(`<h3>Prompt ${esc(pj.pv)} sent for each record</h3><p class="small muted">This is the full text the AI receives. Nothing else is sent.</p><pre class="sc-pre">${esc(ScreenCore.buildPrompt(pj, r, pj.pv))}</pre><button class="btn sm ghost" data-act="sccopyprompt">Copy</button>`);
};
ACT.sccopyprompt = () => { const t = ($('.sc-pre') || {}).textContent || ''; navigator.clipboard?.writeText(t).then(() => toast('Copied'), () => toast('Copy failed')); };
ACT.sckeysave = () => { D.screenKey = ($('#sckey').value || '').trim().slice(0, 200); D.screenModel = ($('#scmodel').value || '').trim().replace(/[^\w.\-]/g, '').slice(0, 60) || 'gemini-2.5-flash'; Store.save(); toast('Key saved on this phone'); render(); };
ACT.sckeydel = () => { delete D.screenKey; Store.save(); toast('Key removed'); render(); };
ACT.sckeytest = async el => {
  const key = ($('#sckey').value || '').trim(), model = ($('#scmodel').value || '').trim() || 'gemini-2.5-flash'; el.disabled = true; el.textContent = 'Testing…';
  try { const t = await ScreenCore.geminiCall(key, model, 'Reply with JSON {"ok":true}', (u, o) => fetch(u, o)); toast(/ok/.test(t) ? 'Connected ✓' : 'Connected, unexpected reply', 3000); }
  catch (e) { toast(e.message, 4500); } finally { el.disabled = false; el.textContent = 'Test'; }
};
ACT.scdel = async () => { if (!(await uiConfirm('Delete this review and all its decisions? This cannot be undone.'))) return; const S = SC(); S.projects = S.projects.filter(p => p.id !== ROUTE.id); Store.save(); go('#/screen'); };

/* ---------- Records ---------- */
SCV.records = pj => {
  const act = ScreenCore.active(pj.records), q = (ROUTE.q.f || '').toLowerCase(), lim = +(ROUTE.q.n || 50);
  const list = (q ? pj.records.filter(r => (r.title + ' ' + r.abs).toLowerCase().includes(q)) : pj.records);
  $('#scbody').innerHTML = `<div class="card"><h3>Search PubMed</h3><p class="small muted">Use your full search string from the protocol. Field tags like [tiab] and [mh] work.</p>
      <label>Search string<textarea id="scterm" rows="3" placeholder='vitiligo[tiab] AND (ruxolitinib OR ritlecitinib OR "JAK inhibitor*")'></textarea></label>
      <label>Maximum records<input id="scmax" type="number" min="1" max="500" value="200"></label><div class="btnrow"><button class="btn sm" data-act="scsearch">Search and add</button></div>
      <h3>Or add a file</h3><p class="small muted">RIS from Embase, Scopus, Web of Science, Zotero or Rayyan; PubMed XML; or CSV with a Title column.</p>
      <label class="btn sm ghost">Choose file<input type="file" accept=".ris,.txt,.csv,.xml" data-scfile="records" hidden></label></div>
    <div class="card"><h3>Searches</h3>${pj.searches.map(s => `<div class="li"><div><b>${esc(s.term)}</b><small>${esc(s.src)} · ${s.count != null ? esc(s.count) + ' hits · ' : ''}${esc(s.n)} added · ${esc(fmt(s.at))}</small></div></div>`).join('') || '<p class="muted small">None yet.</p>'}</div>
    <div class="card"><h3>${pj.records.length} records · ${pj.records.length - act.length} duplicates · ${act.length} to screen</h3>
      <input id="scfilter" placeholder="Filter titles and abstracts" value="${esc(ROUTE.q.f || '')}">
      ${list.slice(0, lim).map(r => `<div class="li sc-rec${r.dup ? ' dup' : ''}"><div><b>${esc(r.title)}</b><small>${esc([r.au, r.j, r.yr].filter(Boolean).join(' · '))}${r.pmid ? ' · PMID ' + esc(r.pmid) : ''}${r.abs ? '' : ' · no abstract'}</small></div>${r.dup ? '<span class="badge sc-none">Duplicate</span>' : scBadge(ScreenCore.finalOf(r, pj))}</div>`).join('') || '<p class="muted small">No records.</p>'}
      ${list.length > lim ? `<a class="btn sm ghost" href="#/screen/${esc(pj.id)}?t=records&n=${lim + 100}${q ? '&f=' + encodeURIComponent(q) : ''}">Show more (${list.length - lim})</a>` : ''}</div>`;
  const fi = $('#scfilter'); fi.addEventListener('change', () => go(`#/screen/${pj.id}?t=records${fi.value ? '&f=' + encodeURIComponent(fi.value) : ''}`));
};
ACT.scsearch = async el => {
  const pj = scP(ROUTE.id), term = ($('#scterm').value || '').trim(), max = Math.max(1, Math.min(500, +$('#scmax').value || 200)); if (!pj || !term) return toast('Type a search string');
  if (!navigator.onLine) return toast('You are offline');
  el.disabled = true; el.textContent = 'Searching PubMed…';
  try {
    const res = await ScreenCore.pubmedSearch(term.slice(0, 2000), max, u => fetch(u));
    pj.records.push(...res.records); const dups = ScreenCore.dedupe(pj.records);
    pj.searches.push({ src: 'pubmed', term: term.slice(0, 500), count: res.count, n: res.records.length, at: new Date().toISOString() });
    Store.save(); toast(`${res.count} hits · ${res.records.length} added · ${dups} duplicates marked`, 4000); render();
  } catch (e) { toast(e.message || 'PubMed search failed', 4500); el.disabled = false; el.textContent = 'Search and add'; }
};

/* ---------- AI screening run ---------- */
SCV.ai = pj => {
  const pv = ScreenCore.hasPv(ROUTE.q.pv) ? ROUTE.q.pv : pj.pv, act = ScreenCore.active(pj.records);
  const done = act.filter(r => ScreenCore.aiOf(r, pv)), err = act.filter(r => r.ai && r.ai[pv] && r.ai[pv].err), todo = act.length - done.length;
  const run = SC_RUN && SC_RUN.pid === pj.id ? SC_RUN : null;
  const cnt = d => done.filter(r => r.ai[pv].d === d).length;
  $('#scbody').innerHTML = `<div class="card"><h3>AI screening · ${esc(ScreenCore.PROMPTS[pv].label)}</h3>
      <div class="chips">${Object.keys(ScreenCore.PROMPTS).map(k => `<a class="chip${k === pv ? ' on' : ''}" href="#/screen/${esc(pj.id)}?t=ai&pv=${k}">${k}${k === pj.pv ? ' (active)' : ''}</a>`).join('')}</div>
      <p class="small muted">${esc(ScreenCore.PROMPTS[pv].note)} Run more than one version on the same records to compare them in Accuracy.</p>
      <div class="sc-stats"><span><b>${done.length}</b>screened</span><span><b>${cnt('include')}</b>include</span><span><b>${cnt('unsure')}</b>unsure</span><span><b>${cnt('exclude')}</b>exclude</span></div>
      <div id="scprog">${run ? scProgHTML(run) : ''}</div>
      <div class="btnrow">${run ? '<button class="btn sm ghost danger" data-act="scstop">Stop</button>' : `${todo ? `<button class="btn sm" data-act="scrun" data-pv="${pv}">Screen ${todo} record${todo === 1 ? '' : 's'}</button>` : '<span class="small muted">All records screened with this version.</span>'}`}</div>
      ${!D.screenKey ? `<p class="small err">Add your Gemini key in <a href="#/screen/${esc(pj.id)}?t=setup">Setup</a> first.</p>` : ''}
      ${err.length ? `<p class="small err">${err.length} record${err.length === 1 ? '' : 's'} failed (they will be retried on the next run).</p>` : ''}</div>
    <div class="card"><h3>Results</h3>${done.slice(0, 100).map(r => { const a = r.ai[pv]; return `<a class="li" href="#/screen/${esc(pj.id)}?t=review&r=${esc(r.id)}"><div><b>${esc(r.title)}</b><small>${esc(a.reason || '')}</small><div>${scQv(a.qv)}${a.rule ? ' <span class="badge sc-unsure">Rule check changed it</span>' : ''}${a.conf != null ? ` <span class="tag">${esc(a.conf)}% sure</span>` : ''}</div></div>${scBadge(a.d)}</a>`; }).join('') || '<p class="muted small">Nothing screened yet.</p>'}</div>`;
};
const scProgHTML = r => `<div class="sc-prog"><div class="bar"><i style="width:${r.total ? Math.round(r.done / r.total * 100) : 0}%"></i></div><small>${r.done} / ${r.total}${r.errs ? ' · ' + r.errs + ' failed' : ''}${r.wait ? ' · ' + esc(r.wait) : ''}</small></div>`;
const scSleep = ms => new Promise(res => setTimeout(res, ms));
ACT.scstop = () => { if (SC_RUN) { SC_RUN.stop = true; toast('Stopping after the current record…'); } };
ACT.scrun = async el => {
  const pj = scP(ROUTE.id), pv = ScreenCore.hasPv(el.dataset.pv) ? el.dataset.pv : pj.pv;
  if (!pj || SC_RUN) return; if (!D.screenKey) return toast('Add your Gemini key in Setup'); if (!navigator.onLine) return toast('You are offline');
  const queue = ScreenCore.active(pj.records).filter(r => !ScreenCore.aiOf(r, pv));
  const model = D.screenModel || 'gemini-2.5-flash', key = D.screenKey;
  SC_RUN = { pid: pj.id, pv, stop: false, done: 0, total: queue.length, errs: 0, wait: '' };
  const paint = () => { const p = $('#scprog'); if (p && SC_RUN) p.innerHTML = scProgHTML(SC_RUN); };
  render();
  const call = prompt => ScreenCore.geminiCall(key, model, prompt, (u, o) => fetch(u, o));
  let fatal = '';
  const worker = async () => {
    while (queue.length && !SC_RUN.stop) {
      const r = queue.shift(); let a, tries = 0;
      for (;;) {
        a = await ScreenCore.screenOne(pj, r, { call, pv, model });
        if (a.d || ![429, 500, 503].includes(a.status) || tries >= 3 || SC_RUN.stop) break;
        tries++; SC_RUN.wait = 'busy, waiting ' + (tries * 15) + ' s'; paint(); await scSleep(tries * 15000); SC_RUN.wait = '';
      }
      if (!r.ai || typeof r.ai !== 'object') r.ai = {};
      r.ai[pv] = a; SC_RUN.done++; if (!a.d) { SC_RUN.errs++; if ([400, 401, 403].includes(a.status)) { fatal = a.err; SC_RUN.stop = true; } }
      if (SC_RUN.done % 5 === 0) Store.save(); paint();
    }
  };
  try { await Promise.all([worker(), worker()]); }
  finally {
    const r = SC_RUN; SC_RUN = null; Store.save();
    toast(fatal ? 'Stopped: ' + fatal : `AI screened ${r.done - r.errs} record${r.done - r.errs === 1 ? '' : 's'}${r.errs ? ' · ' + r.errs + ' failed' : ''}`, 4500);
    if (ROUTE.path === 'screen') render();
  }
};

/* ---------- Human review (blinded) ---------- */
function scHighlight(text, quote) {
  const t = String(text || ''), q = String(quote || '').trim(); if (!q || q.length < 12) return esc(t);
  const i = t.toLowerCase().indexOf(q.toLowerCase().replace(/[.\s]+$/, ''));
  if (i < 0) return esc(t);
  const n = q.replace(/[.\s]+$/, '').length; return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + n)) + '</mark>' + esc(t.slice(i + n));
}
function scAIPanel(pj, r) {
  const a = ScreenCore.aiOf(r, pj.pv);
  if (!a) return `<div class="sc-ai muted small">No AI answer for this record yet (${esc(pj.pv)}).</div>`;
  return `<div class="sc-ai"><div class="sc-aih"><b>AI (${esc(a.pv)})</b> ${scBadge(a.d)} ${scQv(a.qv)}${a.conf != null ? ` <span class="tag">${esc(a.conf)}% sure</span>` : ''}</div>
    ${a.crit ? `<div class="sc-crit">${ScreenCore.CRIT.map(([k, l]) => `<span class="sc-c sc-${esc(a.crit[k])}">${esc(l)}: ${esc(a.crit[k])}</span>`).join('')}</div>` : ''}
    <p class="small">${esc(a.reason || '')}</p>${a.quote ? `<blockquote class="small">“${esc(a.quote)}”</blockquote>` : ''}
    ${a.qv === 'fail' ? '<p class="small err">This quote is not in the abstract. Treat the AI answer as unreliable for this record.</p>' : ''}
    ${a.rule ? `<p class="small sc-note">Rule check: ${esc(a.rule)}.</p>` : ''}<small class="muted">${esc(a.model || '')}</small></div>`;
}
SCV.review = pj => {
  const act = ScreenCore.active(pj.records), decided = act.filter(r => r.me && r.me.d).length;
  let r = ROUTE.q.r ? act.find(x => x.id === ROUTE.q.r) : act.find(x => !(x.me && x.me.d));
  if (!act.length) { $('#scbody').innerHTML = `<div class="card">${empty('No records yet', 'Add records in the Records tab')}</div>`; return; }
  if (!r) { $('#scbody').innerHTML = `<div class="card">${empty('All ' + act.length + ' records screened ✓', 'Next: Two reviewers, PRISMA and Accuracy')}</div>`; return; }
  const mine = r.me && r.me.d, show = mine || pj.blind === false, a = ScreenCore.aiOf(r, pj.pv);
  $('#scbody').innerHTML = `<div class="sc-top"><div class="bar"><i style="width:${Math.round(decided / act.length * 100)}%"></i></div><small>${decided} / ${act.length} screened by you</small></div>
    <article class="card sc-card"><h3>${esc(r.title)}</h3><small class="muted">${esc([r.au, r.j, r.yr].filter(Boolean).join(' · '))}${r.pmid ? ` · <a href="https://pubmed.ncbi.nlm.nih.gov/${esc(r.pmid)}/" target="_blank" rel="noopener">PMID ${esc(r.pmid)}</a>` : ''}</small>
      <p class="sc-abs">${r.abs ? (show && a ? scHighlight(r.abs, a.quote) : esc(r.abs)) : '<i class="muted">No abstract. Decide from the title, or choose Unsure to check the full text.</i>'}</p>
      ${mine ? `<p class="small">Your decision: ${scBadge(r.me.d)}${r.me.why ? ' · ' + esc(r.me.why) : ''} <button class="link small" data-act="scredo" data-id="${esc(r.id)}">Change</button></p>`
        : `<div class="sc-btns"><button class="btn sc-bi" data-act="scdec" data-d="include" data-id="${esc(r.id)}">Include</button><button class="btn sc-bu" data-act="scdec" data-d="unsure" data-id="${esc(r.id)}">Unsure</button><button class="btn sc-be" data-act="scdec" data-d="exclude" data-id="${esc(r.id)}">Exclude</button></div>
          <div id="scwhy" hidden><p class="small">Main reason for excluding:</p><div class="chips">${ScreenCore.WHY.map(w => `<button class="chip" data-act="scwhy" data-why="${esc(w)}" data-id="${esc(r.id)}">${esc(w)}</button>`).join('')}</div></div>`}
      ${show ? scAIPanel(pj, r) : (a ? '<p class="tiny muted">AI answer hidden until you decide (blinded).</p>' : '')}
      ${mine ? `<div class="btnrow"><a class="btn sm" href="#/screen/${esc(pj.id)}?t=review">Next ›</a></div>` : ''}</article>`;
};
function scDecide(id, d, why) {
  const pj = scP(ROUTE.id), r = pj && pj.records.find(x => x.id === id); if (!r) return;
  r.me = { d, why: d === 'exclude' ? String(why || '').slice(0, 40) : '', at: new Date().toISOString() }; Store.save();
  go(`#/screen/${pj.id}?t=review&r=${r.id}`); if (ROUTE.q.r === r.id) render();
}
ACT.scdec = el => { if (el.dataset.d === 'exclude') { const w = $('#scwhy'); if (w) w.hidden = false; return; } scDecide(el.dataset.id, el.dataset.d); };
ACT.scwhy = el => scDecide(el.dataset.id, 'exclude', el.dataset.why);
ACT.scredo = el => { const pj = scP(ROUTE.id), r = pj && pj.records.find(x => x.id === el.dataset.id); if (!r) return; r.me = null; Store.save(); render(); };

/* ---------- Two reviewers: share, exchange decisions, resolve conflicts ---------- */
SCV.conflicts = pj => {
  const conf = ScreenCore.active(pj.records).filter(ScreenCore.isConflict), ha = ScreenCore.humanAgreement(pj);
  $('#scbody').innerHTML = `<div class="card"><h3>Second reviewer</h3><p class="small muted">Each reviewer screens on their own phone, blinded to the other. 1) Send the review file so you both screen the same records. 2) When done, each sends their decisions file. 3) Open the other's decisions here and resolve the disagreements.</p>
      <div class="btnrow"><button class="btn sm ghost" data-act="scshare">1 · Send review file</button><button class="btn sm ghost" data-act="scmine">2 · Send my decisions</button><label class="btn sm ghost">3 · Open their decisions<input type="file" accept=".json,application/json" data-scfile="decisions" hidden></label></div>
      ${pj.other ? `<p class="small">Second reviewer: <b>${esc(pj.other.name)}</b> · ${ha.n} records decided by both · agreement ${scPct(ha.agree)} · Cohen's κ ${scNum(ha.kappa)}</p>` : '<p class="small muted">No second reviewer loaded yet.</p>'}</div>
    <div class="card"><h3>Disagreements (${conf.length})</h3>${conf.map(r => `<div class="sc-conf"><b>${esc(r.title)}</b><div class="small">You: ${scBadge(r.me.d)} · ${esc(pj.other.name)}: ${scBadge(r.other.d)} · AI: ${scBadge((ScreenCore.aiOf(r, pj.pv) || {}).d)}</div>
      <div class="btnrow"><a class="btn xs ghost" href="#/screen/${esc(pj.id)}?t=review&r=${esc(r.id)}">Read</a>${['include', 'unsure', 'exclude'].map(d => `<button class="btn xs${d === 'exclude' ? ' ghost' : ''}" data-act="scresolve" data-d="${d}" data-id="${esc(r.id)}">Agree: ${SC_DL[d]}</button>`).join('')}</div></div>`).join('') || '<p class="muted small">No disagreements.</p>'}</div>`;
};
const scSlug = s => String(s || 'review').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'review';
ACT.scshare = () => { const pj = scP(ROUTE.id); download(new Blob([JSON.stringify(ScreenCore.shareProject(pj))], { type: 'application/json' }), scSlug(pj.title) + '-review.json'); };
ACT.scmine = () => { const pj = scP(ROUTE.id); download(new Blob([JSON.stringify(ScreenCore.exportDecisions(pj, D.settings.name ? 'Dr. ' + D.settings.name : 'Reviewer'))], { type: 'application/json' }), scSlug(pj.title) + '-decisions-' + scSlug(D.settings.name || 'me') + '.json'); };
ACT.scresolve = el => { const pj = scP(ROUTE.id), r = pj && pj.records.find(x => x.id === el.dataset.id); if (!r) return; r.final = { d: el.dataset.d, why: el.dataset.d === 'exclude' ? (r.me.d === 'exclude' ? r.me.why : r.other.why) || '' : '', at: new Date().toISOString() }; Store.save(); render(); };

/* ---------- PRISMA ---------- */
SCV.prisma = pj => {
  const p = ScreenCore.prisma(pj), box = (t, n, cls) => `<div class="sc-box${cls ? ' ' + cls : ''}"><span>${t}</span><b>${n}</b></div>`;
  $('#scbody').innerHTML = `<div class="card"><h3>PRISMA 2020 flow (title-and-abstract stage)</h3>
      <div class="sc-flow">${box('Records identified' + (Object.keys(p.bySrc).length ? '<small>' + Object.entries(p.bySrc).map(([k, v]) => esc(k) + ': ' + v).join(' · ') + '</small>' : ''), p.identified)}
        <div class="sc-row">${box('Duplicates removed', p.duplicates, 'side')}</div>${box('Records screened', p.screened)}
        <div class="sc-row">${box('Records excluded' + (Object.keys(p.why).length ? '<small>' + Object.entries(p.why).map(([k, v]) => esc(k) + ': ' + v).join(' · ') + '</small>' : ''), p.excluded, 'side')}</div>
        ${box('Reports sought for full text', p.toFullText, 'end')}</div>
      ${p.pending ? `<p class="small err">${p.pending} record${p.pending === 1 ? '' : 's'} still need a decision${p.conflicts ? ` (${p.conflicts} disagreement${p.conflicts === 1 ? '' : 's'})` : ''}. Numbers will change.</p>` : '<p class="small">All records decided ✓</p>'}
      <div class="btnrow"><button class="btn sm" data-act="scprismacsv">PRISMA numbers (CSV)</button><button class="btn sm ghost" data-act="scdeccsv">All decisions (CSV)</button></div>
      <p class="tiny muted">The decisions file lists every record with the AI answer, quote, prompt version and each reviewer's decision: an audit trail for your methods section.</p></div>`;
};
ACT.scprismacsv = () => { const pj = scP(ROUTE.id); download(new Blob(['﻿' + ScreenCore.prismaCSV(pj)], { type: 'text/csv' }), scSlug(pj.title) + '-prisma.csv'); };
ACT.scdeccsv = () => { const pj = scP(ROUTE.id); download(new Blob(['﻿' + ScreenCore.decisionsCSV(pj)], { type: 'text/csv' }), scSlug(pj.title) + '-decisions.csv'); };

/* ---------- Accuracy: AI vs humans, per prompt version ---------- */
SCV.accuracy = pj => {
  const m = ScreenCore.accuracy(pj, pj.pv), bv = ScreenCore.byVersion(pj), ref = ScreenCore.active(pj.records).some(r => r.gold) ? 'the practice answer key or your final decisions' : 'your final human decisions';
  const missed = m.missed.map(id => pj.records.find(r => r.id === id)).filter(Boolean);
  const ci = c => c && c[0] != null ? ` <small class="muted">(95% CI ${scPct(c[0])}–${scPct(c[1])})</small>` : '';
  $('#scbody').innerHTML = `<div class="card"><h3>AI vs humans · ${esc(pj.pv)}</h3><p class="small muted">Compared with ${ref}, on ${m.n} record${m.n === 1 ? '' : 's'} that have both. "Positive" means it goes on to full-text review (include or unsure). In screening, sensitivity matters most: a missed study cannot be recovered later.</p>
      ${m.n ? `<div class="sc-stats"><span><b>${scPct(m.sens)}</b>sensitivity${ci(m.sensCI)}</span><span><b>${scPct(m.spec)}</b>specificity${ci(m.specCI)}</span><span><b>${scNum(m.kappa)}</b>Cohen's κ</span><span><b>${scPct(m.agree)}</b>agreement</span></div>
      <table class="sc-tab"><tr><th></th><th>Human: full text</th><th>Human: exclude</th></tr><tr><th>AI: full text</th><td>${m.tp}</td><td>${m.fp}</td></tr><tr><th>AI: exclude</th><td class="${m.fn ? 'bad' : ''}">${m.fn}</td><td>${m.tn}</td></tr></table>
      <p class="small">Hallucinated quotes caught: <b>${m.quoteFail}</b> · decisions fixed by the rule check: <b>${m.ruleFix}</b> · AI-screened: <b>${m.aiN}</b></p>` : '<p class="muted small">Screen some records with the AI and decide them yourself (or use the practice set) to see accuracy.</p>'}</div>
    ${missed.length ? `<div class="card"><h3>Studies the AI would have missed (${missed.length})</h3>${missed.map(r => `<a class="li" href="#/screen/${esc(pj.id)}?t=review&r=${esc(r.id)}"><div><b>${esc(r.title)}</b><small>${esc((ScreenCore.aiOf(r, pj.pv) || {}).reason || '')}</small></div>›</a>`).join('')}<p class="small muted">Read these to improve the prompt: they are your best evidence for the next version.</p></div>` : ''}
    <div class="card"><h3>Prompt versions compared</h3>${bv.length ? `<table class="sc-tab"><tr><th>Version</th><th>n</th><th>Sens.</th><th>Spec.</th><th>κ</th><th>Bad quotes</th></tr>${bv.map(x => `<tr><td title="${esc(x.label)}">${esc(x.pv)}</td><td>${x.n}</td><td>${scPct(x.sens)}</td><td>${scPct(x.spec)}</td><td>${scNum(x.kappa)}</td><td>${x.quoteFail}</td></tr>`).join('')}</table>` : '<p class="muted small">Run the AI with v1, v2 and v3 on the same records (AI screen tab) to compare them.</p>'}</div>`;
};
