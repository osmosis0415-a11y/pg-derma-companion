/* ===== Clinical design: Learn, Cases, Thesis and Profile screens + the 5-tab bottom bar =====
   From Sriram's final app design (Dec 2026). Shown with the Clinical theme, which is everyone's default look.
   Other themes keep their own bottom bar and the older Study / Patients / Profile screens.
   Every screen reads the app's own data (Study, patients, visits, photos, thesis, Thesis Studio, SR screening);
   nothing here ships sample content. */
const isClinical = () => typeof AppCfg !== 'undefined' && AppCfg.theme === 'clinical';

/* ---------- Bottom bar: which tab a route belongs to ---------- */
const CL_TAB = {
  home: 'home',
  learn: 'learn', study: 'learn', 'study-run': 'learn', 'study-set': 'learn', feed: 'learn', journal: 'learn',
  cases: 'cases', patients: 'cases', patient: 'cases', add: 'cases', visit: 'cases', score: 'cases', map: 'cases', wa: 'cases',
  cam: 'cases', vault: 'cases', photo: 'cases', deid: 'cases', compare: 'cases', inv: 'cases', cal: 'cases', logbook: 'cases', logadd: 'cases',
  'thesis-hub': 'thesis', thesis: 'thesis', 'thesis-setup': 'thesis', studio: 'thesis', screen: 'thesis'
};
function clNavMark(path) {
  const k = CL_TAB[path] || 'more';
  $$('.nav.cl a').forEach(a => { const on = a.dataset.cl === k; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
const clHead = (h, sub, right = '') => `<div class="cl-head"><div><h2>${h}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${right}</div>`;
const clRow = (href, label, value = '', act = '') => `<a class="cl-row" href="${href}"${act}><span>${label}</span>${value ? `<b>${value}</b>` : ''}<i aria-hidden="true">›</i></a>`;

/* ================= LEARN: flashcard player + MCQ mode ================= */
const LearnUI = { top: '', mode: 'cards', card: null, flip: false, q: null, pick: null, qi: 0, right: 0, last: '' };
const LEARN_SET = 10;
function learnPool(t) { return Study.all().filter(x => x.t === t && (!LearnUI.top || x.top === LearnUI.top)); }
function learnNextCard() {
  const s = Study.st(), t = today(), pool = learnPool('card');
  const due = pool.filter(x => s.srs[x.id] && s.srs[x.id].due <= t), fresh = pool.filter(x => !s.srs[x.id]);
  let list = due.length ? due : fresh; if (list.length > 1) list = list.filter(x => x.id !== LearnUI.last);
  return list.length ? Study.pick(list, 1)[0] : null;
}
function learnNextQ() {
  const s = Study.st(), pool = learnPool('mcq').filter(x => x.id !== LearnUI.last);
  const unseen = pool.filter(x => !s.seen[x.id]), wrong = pool.filter(x => s.ans[x.id] === 0);
  const list = unseen.length ? unseen : wrong.length ? wrong : pool;
  return list.length ? Study.pick(list, 1)[0] : null;
}
function learnCounts() {
  const s = Study.st(), t = today(), cards = learnPool('card');
  return { due: cards.filter(x => s.srs[x.id] && s.srs[x.id].due <= t).length, fresh: cards.filter(x => !s.srs[x.id]).length, mcq: learnPool('mcq').length };
}
function vLearn() {
  const s = Study.st(), n = Study.doneToday(), goal = Math.max(1, s.goal || 10), all = Study.all();
  const tops = [...new Set(all.filter(x => x.t === 'card' || x.t === 'mcq').map(x => x.top))].sort();
  if (LearnUI.top && !tops.includes(LearnUI.top)) LearnUI.top = '';
  if (LearnUI.mode === 'cards' && (!LearnUI.card || !Study.byId(LearnUI.card.id))) { LearnUI.card = learnNextCard(); LearnUI.flip = false; }
  if (LearnUI.mode === 'mcq' && !LearnUI.q && LearnUI.qi < LEARN_SET) { LearnUI.q = learnNextQ(); LearnUI.pick = null; if (LearnUI.q) LearnUI.qi++; }
  setTitle('Learn', false, `<a class="icon" href="#/study-set" aria-label="Daily goal and reminder">${ic('settings')}</a>`);
  const c = learnCounts(), chip = (v, l) => `<button type="button" class="cl-chip${LearnUI.top === v ? ' on' : ''}" data-act="learntop" data-v="${esc(v)}" aria-pressed="${LearnUI.top === v}">${esc(l)}</button>`;
  main().innerHTML = `<div class="cl">
  ${clHead('Learn', 'Spaced repetition and MD DVL MCQs', `<a class="cl-pill" href="#/study" aria-label="${n} of ${goal} done today">${n}/${goal} today</a>`)}
  <div class="cl-chips" role="group" aria-label="Topics">${chip('', 'All topics')}${tops.map(t => chip(t, t)).join('')}</div>
  <div class="cl-seg" role="tablist" aria-label="Study mode">
    <button type="button" role="tab" aria-selected="${LearnUI.mode === 'cards'}" class="${LearnUI.mode === 'cards' ? 'on' : ''}" data-act="learnmode" data-v="cards">Flashcard player</button>
    <button type="button" role="tab" aria-selected="${LearnUI.mode === 'mcq'}" class="${LearnUI.mode === 'mcq' ? 'on' : ''}" data-act="learnmode" data-v="mcq">MCQ mode</button></div>
  <div id="learnpanel">${LearnUI.mode === 'cards' ? learnCardHTML(c) : learnMcqHTML()}</div>
  <a class="cl-row cl-card" href="#/study"><span>More ways to study<small>Spot diagnosis, one-liners, mistakes, saved, study feed</small></span><i aria-hidden="true">›</i></a>
  <p class="tiny muted center">Content reviewed from standard texts (Rook, Fitzpatrick, IADVL). Always verify before clinical use.</p></div>`;
  const fc = $('#fcbox'); if (fc) fc.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ACT.learnflip(); } });
  Study.pull();
}
function learnCardHTML(c) {
  const x = LearnUI.card, where = LearnUI.top ? esc(LearnUI.top) : 'all topics';
  if (!x) return `<div class="card cl-empty">${ic('cards')}<b>No flashcards due in ${where}</b><small class="muted">Come back tomorrow, or switch to MCQ mode.</small></div>`;
  const f = LearnUI.flip, st = (Study.st().srs[x.id] || {});
  return `<article class="card cl-flash${f ? ' back' : ''}" id="fcbox" role="button" tabindex="0" data-act="learnflip" aria-label="${f ? 'Answer side. Tap to see the question' : 'Question side. Tap to see the answer'}">
    <div class="cl-fctop"><span class="cl-badge">${f ? 'Back · Answer' : 'Front · Question'}</span><small class="muted">${esc(x.top)}</small></div>
    <h3>${esc(x.f)}</h3>
    ${f ? `<p class="cl-read pre">${esc(x.b)}</p>` : ''}
    <small class="cl-tap">${f ? 'Tap the card to see the question' : 'Tap the card to flip'}</small></article>
  <div class="cl-grades">
    <button type="button" class="btn ghost cl-again" data-act="learngrade" data-q="0"${f ? '' : ' disabled'}>Again</button>
    <button type="button" class="btn ghost" data-act="learngrade" data-q="4"${f ? '' : ' disabled'}>Good</button>
    <button type="button" class="btn" data-act="learngrade" data-q="5"${f ? '' : ' disabled'}>Easy</button></div>
  <p class="small muted center">${c.due} due · ${c.fresh} new${st.due ? ` · this card was due ${fmt(st.due)}` : ''}</p>`;
}
function learnMcqHTML() {
  if (LearnUI.qi >= LEARN_SET && !LearnUI.q) return `<div class="card cl-empty">${ic('check')}<b>${LearnUI.right} of ${LEARN_SET} correct</b><small class="muted">Wrong answers come back in your next set.</small><button class="btn" data-act="learnmcqnew">Start another ${LEARN_SET}</button></div>`;
  const x = LearnUI.q; if (!x) return `<div class="card cl-empty">${ic('check')}<b>No MCQs in ${LearnUI.top ? esc(LearnUI.top) : 'this topic'} yet</b><small class="muted">Pick another topic, or try the flashcards.</small></div>`;
  const p = LearnUI.pick, done = p != null;
  return `<div class="cl-qtop"><span class="muted small">Question ${LearnUI.qi} of ${LEARN_SET}</span><span class="cl-badge">${esc(x.top)}</span></div>
  <article class="card cl-mcq"><p class="cl-read">${esc(x.q)}</p>
    <div class="cl-opts">${x.o.map((o, i) => `<button type="button" class="cl-opt${done && i === x.a ? ' ok' : ''}${done && i === p && i !== x.a ? ' no' : ''}" data-act="learnpick" data-i="${i}"${done ? ' disabled' : ''}>${'ABCDEF'[i]}. ${esc(o)}</button>`).join('')}</div>
    ${done ? `<div class="cl-exp" role="status"><b>${p === x.a ? 'Correct' : 'Answer: ' + 'ABCDEF'[x.a]}</b>${x.x ? `<p class="cl-read">${esc(x.x)}</p>` : ''}${x.r ? `<small class="muted">${esc(x.r)}</small>` : ''}</div>
      <button class="btn wide" data-act="learnnext">${LearnUI.qi >= LEARN_SET ? 'See your score' : 'Next question'}</button>` : ''}</article>`;
}
ACT.learntop = el => { LearnUI.top = el.dataset.v || ''; LearnUI.card = null; LearnUI.q = null; LearnUI.qi = 0; LearnUI.right = 0; vLearn(); };
ACT.learnmode = el => { LearnUI.mode = el.dataset.v === 'mcq' ? 'mcq' : 'cards'; vLearn(); };
ACT.learnflip = () => { if (!LearnUI.card) return; LearnUI.flip = !LearnUI.flip; vLearn(); const b = $('#fcbox'); if (b) b.focus(); };
ACT.learngrade = el => {
  const x = LearnUI.card; if (!x || !LearnUI.flip) return;
  const hit = Study.grade(x, +el.dataset.q); LearnUI.last = x.id; LearnUI.card = null; vLearn();
  if (hit && typeof studyCelebrate === 'function') studyCelebrate();
};
ACT.learnpick = el => {
  const x = LearnUI.q; if (!x || LearnUI.pick != null) return;
  LearnUI.pick = +el.dataset.i; const ok = LearnUI.pick === x.a; if (ok) LearnUI.right++;
  const hit = Study.touch(x, ok); vLearn(); if (hit && typeof studyCelebrate === 'function') studyCelebrate();
};
ACT.learnnext = () => { if (LearnUI.q) LearnUI.last = LearnUI.q.id; LearnUI.q = null; LearnUI.pick = null; vLearn(); };
ACT.learnmcqnew = () => { LearnUI.qi = 0; LearnUI.right = 0; LearnUI.q = null; vLearn(); };

/* ================= CASES: de-identified case list + quick capture ================= */
const CasesUI = { add: false, q: '', more: 0 };
const CASES_PAGE = 40;
function caseLabel(p) { const dx = p.dx || []; return (dx[0] || 'No diagnosis yet') + (dx.length > 1 ? ' +' + (dx.length - 1) : ''); }
const caseAgeSex = p => [p.age ? p.age : '', p.sex || ''].join('');
function caseListHTML() {
  const s = CasesUI.q.trim().toLowerCase(), last = {}, lastV = {}, pic = {};
  for (const v of D.visits) if (!last[v.pid] || v.date > last[v.pid]) { last[v.pid] = v.date; lastV[v.pid] = v; }
  for (const ph of D.photos) if (ph.pid && (!pic[ph.pid] || (ph.at || '') > (pic[ph.pid].at || ''))) pic[ph.pid] = ph;
  /* the list shows only diagnosis, age/sex and date; search still finds a UHID or name typed on this phone */
  const list = D.patients.filter(p => !s || [p.uhid, p.name, (p.dx || []).join(' '), (p.buckets || []).join(' '), (lastV[p.id] || {}).notes].join(' ').toLowerCase().includes(s))
    .sort((a, b) => (last[b.id] || b.created || '').localeCompare(last[a.id] || a.created || ''));
  if (!list.length) return D.patients.length ? empty('No cases match', 'Try a diagnosis, morphology word or bucket') : `<div class="card cl-empty">${ic('steth')}<b>No cases yet</b><small class="muted">Tap Log case to capture your first OPD case in a few seconds.</small></div>`;
  const shown = list.slice(0, CASES_PAGE * (CasesUI.more + 1));
  return shown.map(p => {
    const ph = pic[p.id], tag = (p.buckets || []).find(b => b !== 'Routine'), as = caseAgeSex(p);
    return `<a class="card cl-case" href="#/patient/${esc(p.id)}">${ph ? `<img data-pid="${esc(ph.id)}" data-thumb="1" alt="">` : `<span class="cl-ph" aria-hidden="true">${esc(initials(caseLabel(p)))}</span>`}
      <div><b>${esc(caseLabel(p))}${as ? ` (${esc(as)})` : ''}</b><small>${last[p.id] ? esc(fmt(last[p.id])) : 'No visit yet'}${p.arm ? ' · Thesis ' + esc(p.arm) : ''}</small></div>
      ${tag ? `<span class="cl-badge">${esc(tag)}</span>` : ''}</a>`;
  }).join('') + (list.length > shown.length ? `<button class="btn ghost wide" data-act="casesmore">Show ${Math.min(CASES_PAGE, list.length - shown.length)} more of ${list.length - shown.length}</button>` : '');
}
function vCases() {
  setTitle('Cases', false, `<a class="icon" href="#/add" aria-label="Full quick add">${ic('plussq')}</a>`);
  const allDx = [...DX.D, ...DX.V, ...DX.L, ...DX.A];
  main().innerHTML = `<div class="cl">
  ${clHead(`Cases <span class="cl-badge">${ic('shield')}De-identified</span>`, `${D.patients.length} patient${D.patients.length === 1 ? '' : 's'} · ${D.visits.length} visit${D.visits.length === 1 ? '' : 's'}`,
    `<button type="button" class="btn sm" data-act="casetoggle" aria-expanded="${CasesUI.add}" aria-controls="caseform">${ic('plus')} Log case</button>`)}
  <div class="cl-links"><a href="#/logbook">${ic('book')}Logbook</a><a href="#/vault">${ic('image')}Photos</a><a href="#/cal">${ic('calendar')}Follow-ups</a><a href="#/inv">${ic('flask')}Reports</a></div>
  <label class="cl-search">${ic('search')}<input id="csearch" type="search" placeholder="Search diagnosis or notes…" value="${esc(CasesUI.q)}" aria-label="Search cases"></label>
  ${CasesUI.add ? `<form class="card form cl-qc" id="caseform" autocomplete="off"><div class="row between"><h3>Quick OPD capture</h3><span class="cl-badge">De-identified</span></div>
    <div class="grid2"><label>Age<input id="cq_age" type="number" inputmode="numeric" min="0" max="120"></label><label>Sex${chips('cq_sex', ['M', 'F', 'O'], '')}</label></div>
    <label>Provisional diagnosis *<input id="cq_dx" list="cqdx" placeholder="Search or type a diagnosis"><datalist id="cqdx">${allDx.map(d => `<option value="${esc(d)}">`).join('')}</datalist></label>
    <label>UHID / OPD no. <small class="muted">(optional, stays on this phone)</small><input id="cq_uhid"></label>
    <div class="btnrow"><button type="button" class="btn" data-act="casesave">Save case</button><a class="btn ghost" href="#/add">Full form</a></div>
    <p class="tiny muted">No name or phone is asked here. Add photos, scores and follow-ups from the case page.</p></form>` : ''}
  <div class="cl-list" id="clist">${caseListHTML()}</div></div>`;
  $('#csearch').addEventListener('input', e => { CasesUI.q = e.target.value; CasesUI.more = 0; $('#clist').innerHTML = caseListHTML(); hydrateImgs($('#clist')); });
  if (CasesUI.add) $('#cq_dx').focus();
  hydrateImgs($('#clist'));
}
ACT.casetoggle = () => { CasesUI.add = !CasesUI.add; vCases(); };
ACT.casesmore = () => { CasesUI.more++; $('#clist').innerHTML = caseListHTML(); hydrateImgs($('#clist')); };
ACT.casesave = () => {
  const dx = val('cq_dx').trim(); if (!dx) { toast('Add a provisional diagnosis'); $('#cq_dx').focus(); return; }
  const age = +val('cq_age') || '', sex = getChips('cq_sex') || '', typed = val('cq_uhid').trim();
  let p = typed && D.patients.find(x => x.uhid.toLowerCase() === typed.toLowerCase());
  if (!p) {
    /* no UHID typed: a local case number keeps the record unique without asking for an identifier */
    const uhid = typed || 'Q-' + today().replace(/-/g, '') + '-' + uid().slice(-4).toUpperCase();
    p = { id: uid(), uhid, created: new Date().toISOString(), buckets: ['Routine'], age, sex, dx: [dx], quick: true }; D.patients.push(p);
  } else { if (age && !p.age) p.age = age; if (sex && !p.sex) p.sex = sex; p.dx = [...new Set([...(p.dx || []), dx])]; }
  const sched = typeof thesisSchedule === 'function' ? thesisSchedule(p) : [], nextS = sched.find(s => !s.visit), nVis = visitsOf(p.id).length;
  D.visits.push({ id: uid(), pid: p.id, date: today(), created: new Date().toISOString(), label: nextS ? nextS.label : (nVis ? 'Visit ' + (nVis + 1) : 'First visit'), dx: [dx], notes: '', crf: {}, ae: [] });
  Store.save(); CasesUI.add = false; CasesUI.q = ''; toast('Case saved'); vCases();
};

/* ================= THESIS: progress, research tools, abstract screening ================= */
function vThesisHub() {
  const T = D.thesis, st = typeof studioOn === 'function' && studioOn(), S = st && typeof SD === 'function' ? SD() : null;
  setTitle('Thesis', false, T ? `<a class="icon" href="#/thesis-setup" aria-label="Thesis setup">${ic('settings')}</a>` : '');
  const pts = D.patients.filter(p => p.arm), active = pts.filter(p => !p.dropout).length;
  const target = (+D.settings.sampleCase || 0) + (+D.settings.sampleControl || 0), pc = target ? Math.min(100, Math.round(active / target * 100)) : 0;
  const overdue = T ? pts.filter(p => !p.dropout).flatMap(p => thesisSchedule(p).filter(s => !s.visit && s.due < today())).length : 0;
  const top = T ? `<section class="card cl-thesis"><span class="cl-kick">MD DVL thesis · Data collection</span><h2>${esc(T.title || 'Untitled thesis')}</h2>
      <div class="cl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${target}" aria-valuenow="${active}" aria-label="Patients enrolled"><i style="width:${pc}%"></i></div>
      <p class="small muted">Data collection: ${active}/${target} patients enrolled${overdue ? ` · <a class="link" href="#/thesis">${overdue} follow-up${overdue === 1 ? '' : 's'} overdue</a>` : ''}</p></section>`
    : `<section class="card cl-thesis"><span class="cl-kick">MD DVL thesis</span><h2>Set up your thesis</h2><p class="small muted">Add your title, groups, primary scale and visit schedule. Patients you tag Thesis Case or Thesis Control then show up here.</p><a class="btn" href="#/thesis-setup">Set up thesis</a></section>`;
  const rows = [];
  if (T) rows.push(clRow('#/thesis', 'Thesis tracker', `${pts.length} enrolled`));
  rows.push(clRow('#/thesis-setup', 'CRF and visit schedule', T ? esc(T.scale || 'No primary scale') : 'Not set up'));
  if (S) {
    rows.push(clRow('#/studio?t=forms', 'Thesis Studio forms', `${S.forms.length} form${S.forms.length === 1 ? '' : 's'}`));
    rows.push(clRow('#/studio?t=refs', 'Reference manager', `${S.refs.length} citation${S.refs.length === 1 ? '' : 's'}`));
    rows.push(clRow('#/studio?t=timeline', 'Timeline and deadlines'));
  }
  main().innerHTML = `<div class="cl">${top}
  <section><h3 class="cl-h">Research tools</h3><div class="card cl-rows">${rows.join('')}</div>
    ${S ? '' : '<p class="tiny muted">Thesis Studio (forms, references, results draft) turns on in Settings → Beta departments.</p>'}</section>
  ${thesisScreenHTML()}</div>`;
}
/* Abstract screening lives in the SR screening module (PR #32, admin-only while it's tested).
   This card only appears once that module is in the app and switched on for this account, and opens it. */
function thesisScreenHTML() {
  if (typeof screenOn !== 'function' || !screenOn() || typeof ScreenCore === 'undefined') return '';
  const ps = (D.screen && Array.isArray(D.screen.projects)) ? D.screen.projects : [];
  if (!ps.length) return `<article class="card cl-screen"><div class="row between"><h3>Abstract screening</h3></div><p class="small muted">Screen titles and abstracts for a systematic review, with AI as a second reader. You make every decision.</p><a class="btn" href="#/screen">Start a review</a></article>`;
  const p = ps[0]; let s = { screened: 0, pending: 0 }; try { s = ScreenCore.prisma(p); } catch (e) {}
  const done = s.screened - s.pending, pc = s.screened ? Math.round(done / s.screened * 100) : 0;
  return `<article class="card cl-screen"><div class="row between"><h3>Abstract screening</h3><span class="small muted">${done} of ${s.screened} decided</span></div>
    <p class="cl-read">${esc(p.title || 'Untitled review')}</p><div class="cl-bar" aria-hidden="true"><i style="width:${pc}%"></i></div>
    <div class="btnrow"><a class="btn" href="#/screen/${esc(p.id)}?t=review">${s.pending ? 'Continue screening' : 'Open review'}</a>${ps.length > 1 ? '<a class="btn ghost" href="#/screen">All reviews</a>' : ''}</div></article>`;
}

/* ================= PROFILE ================= */
function vProfileClinical() {
  const s = D.settings, g = (typeof Gate !== 'undefined' && Gate.cached) || {}, st = Study.st(), r = st.remind || {};
  setTitle('Profile', false, `<button class="icon" data-act="lock" aria-label="Lock app">${ic('lock')}</button><a class="icon" href="#/settings" aria-label="Settings">${ic('settings')}</a>`);
  const perf = D.logbook.filter(l => l.role === 'Performed').length, hl = h => (h % 12 || 12) + ':00 ' + (h < 12 ? 'AM' : 'PM');
  const syncTxt = typeof Sync !== 'undefined' && Sync.on() && typeof syncLabel === 'function' ? syncLabel() : 'Cloud sync off';
  const t = [['#/community', 'users', 'Community'], ['#/batch', 'users', 'Batch hub'], ['#/vault', 'image', 'Photo vault'], ['#/logbook', 'book', 'Logbook'], ['#/journal', 'news', 'Journal'],
    ['#/analytics', 'chart', 'Analytics'], ['#/formulary', 'pill', 'Formulary'], ['#/checklists', 'check', 'OT lists'], ['#/settings', 'settings', 'Settings']];
  if (s.betaDepts === true) t.splice(4, 0, ['#/nmc', 'check', ((getDept(activeDept()) || {}).regulator || 'NMC') + ' core']);
  if (typeof medOn === 'function' && medOn()) t.splice(5, 0, ['#/med', 'steth', 'Medicine']);
  if (typeof screenOn === 'function' && screenOn()) t.splice(5, 0, ['#/screen', 'search', 'SR screening']);
  const ph = [...D.photos].sort((a, b) => (b.at || '').localeCompare(a.at || '')).slice(0, 30);
  main().innerHTML = `${inviteCardHTML()}<div class="cl">
  <section class="card cl-me"><div class="cl-mehead">${g.photo ? `<img class="cl-av" src="${esc(g.photo)}" alt="" referrerpolicy="no-referrer">` : `<span class="cl-av">${esc(initials(s.name || 'PG'))}</span>`}
      <div><h2>${esc(s.name ? 'Dr. ' + s.name.replace(/^Dr\.?\s+/i, '') : 'Add your name')}</h2>${s.inst || s.unit ? `<p class="muted">${esc([s.inst, s.unit].filter(Boolean).join(' · '))}</p>` : ''}<span class="cl-kick">MD DVL · ${esc(residencyYear(new Date()))}</span></div></div>
    <div class="cl-stats"><a href="#/cases"><b>${D.patients.length}</b><small>cases</small></a><a href="#/vault"><b>${D.photos.length}</b><small>photos</small></a><a href="#/logbook"><b>${perf}</b><small>procedures</small></a></div>
    <div class="cl-mefoot"><a class="cl-sync" href="#/settings">${ic('cloud')}<span id="syncstat">${esc(syncTxt)}</span></a><button class="link small" data-act="lock">Lock</button></div></section>
  <div class="card cl-rows">${clRow('#/study-set', 'Daily reminder', r.on ? hl(r.hour || 20) : 'Off')}${clRow('#/study-set', 'Daily goal', (st.goal || 10) + ' cards / day')}${clRow('#/settings', 'Edit profile')}</div>
  ${amAdmin() ? `<a class="card cl-row cl-admin" href="#/admin"><span><b>Admin console</b><small>Access requests · Designs · Bots</small></span><i aria-hidden="true">›</i></a>` : ''}
  <section><h3 class="cl-h">Your tools</h3><div class="cl-tools">${t.map(([h, i, l]) => `<a href="${h}"><span>${ic(i)}</span>${esc(l)}</a>`).join('')}</div></section>
  ${ph.length ? `<section><div class="row between"><h3 class="cl-h">Photos</h3><a class="link small" href="#/vault">All ›</a></div><div class="pgrid">${ph.map(x => `<a href="#/photo/${esc(x.id)}"><img data-pid="${esc(x.id)}" data-thumb="1" alt=""></a>`).join('')}</div></section>` : ''}
  </div>`;
  hydrateImgs();
}
