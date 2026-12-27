/* ===== QBank: topic modules, custom modules, bookmarks, redo mistakes, and the admin review queue =====
   Questions: every MCQ in Study.all() ("Core") + QBANK_MD ("MD level").
   An MD question reaches residents only after the admin approves that version of it. The decisions live in
   Firestore config/qbank { st: { md001: 1 (approved version) | 0 (needs a fix) }, nt: { md001: 'note' } } — readable by
   signed-in users, writable only by the admin (existing /config rule) — and are cached on the phone for offline use.
   Answers, bookmarks and mistakes stay in the encrypted vault (D.study) like the rest of Study. */
const QB = {
  st: {}, nt: {}, exists: false, ready: false,
  cacheLoad() { try { const c = JSON.parse(localStorage.getItem('pgd_qbank') || 'null'); if (c && c.st) this.set(c); } catch (e) {} },
  set(x) { const o = v => (v && typeof v === 'object' ? v : {}); this.st = o(x.st); this.nt = o(x.nt); },
  live() { return QBANK_MD.filter(x => this.st[x.id] === x.v); },
  theory() { return THEORY.filter(x => this.st[x.id] === x.v); },
  items() { return QBANK_MD.concat(THEORY, SPOT_IMGS); },
  state(x) { const s = this.st[x.id]; return s === x.v ? 'ok' : s === 0 ? 'fix' : 'new'; },
  async pull() {
    if (!Cloud.cfg() || !Cloud.user || !Cloud.f) return;
    try {
      const d = await Cloud.f.getDoc(Cloud.f.doc(Cloud.db, 'config', 'qbank')), x = d.exists() ? d.data() : {}, was = JSON.stringify(this.st);
      this.exists = d.exists(); this.ready = true; this.set(x); localStorage.setItem('pgd_qbank', JSON.stringify({ st: this.st, nt: this.nt }));
      if (was !== JSON.stringify(this.st) && ['study', 'qbank', 'theory'].includes(ROUTE.path)) render();
    } catch (e) { /* offline: the cached decisions still apply */ }
  },
  /* One field per question, so two devices reviewing at once don't overwrite each other. */
  async decide(id, v, note) {
    const f = Cloud.f, ref = f.doc(Cloud.db, 'config', 'qbank');
    if (!this.exists) { const d = await f.getDoc(ref); if (!d.exists()) await f.setDoc(ref, { st: {}, nt: {} }, { merge: true }); this.exists = true; }
    await f.updateDoc(ref, { ['st.' + id]: v, ['nt.' + id]: note || '', updatedAt: f.serverTimestamp() });
    this.st[id] = v; this.nt[id] = note || ''; localStorage.setItem('pgd_qbank', JSON.stringify({ st: this.st, nt: this.nt }));
  },
  /* ---------- picking questions ---------- */
  all() { return Study.all().filter(x => x.t === 'mcq'); },
  lvl: x => (x.lv === 'md' ? 'md' : 'core'),
  match(o) {
    const s = Study.st(), tops = o.tops || [];
    return this.all().filter(x => (!tops.length || tops.includes(x.top)) && (!o.lv || o.lv === 'all' || this.lvl(x) === o.lv)
      && (!o.show || o.show === 'all' || (o.show === 'new' ? s.ans[x.id] === undefined : o.show === 'wrong' ? Study.isWrong(x) : !!s.saved[x.id])));
  },
  stat(list) { const s = Study.st(), done = list.filter(x => s.ans[x.id] !== undefined), ok = done.filter(x => s.ans[x.id] === 1).length; return { n: list.length, done: done.length, ok, pc: done.length ? Math.round(ok / done.length * 100) : null }; }
};
QB.cacheLoad();

/* ---------- QBank home ---------- */
function vQBank() {
  const all = QB.all(), t = QB.stat(all), s = Study.st(), wrong = all.filter(x => Study.isWrong(x)).length, saved = all.filter(x => s.saved[x.id]).length;
  const tops = [...new Set(all.map(x => x.top))].sort(), todo = amAdmin() ? QB.items().filter(x => QB.state(x) === 'new').length : 0;
  setTitle('QBank', true);
  main().innerHTML = `${amAdmin() ? `<a class="card hint" href="#/qreview">${ic('check')} <span><b>Review questions</b><small class="muted"> ${todo ? todo + ' waiting for you. Residents cannot see them yet.' : 'Everything is reviewed'}</small></span></a>` : ''}
  <section class="card"><div class="row between"><h3>Your progress</h3><small class="muted">${t.done} of ${t.n} solved</small></div>
    <div class="bar big"><i style="width:${t.n ? Math.round(t.done / t.n * 100) : 0}%"></i></div>
    <p class="small muted" style="margin:8px 0 12px">${t.pc == null ? 'Pick a topic below to start.' : `${t.pc}% correct on your latest attempts`}</p>
    <a class="btn wide" href="#/qmodule">Make a custom module</a></section>
  <div class="modes"><a data-act="qbgo" data-show="wrong">${ic('refresh')}<b>Redo mistakes</b><small>${wrong} to retry</small></a><a data-act="qbgo" data-show="saved">${ic('heart')}<b>Bookmarks</b><small>${saved} saved</small></a></div>
  <a class="card studyhome" href="#/theory">${ic('edit')}<span class="sh"><b>Theory papers</b><small class="muted">Papers I to IV with model answers and marking scheme</small></span>›</a>
  <section class="card"><h3>Topics</h3><div class="topics">${tops.map(tp => { const q = QB.stat(all.filter(x => x.top === tp)); return `<a href="#/qmodule?t=${encodeURIComponent(tp)}"><span>${esc(tp)}</span><small>${q.done}/${q.n}${q.pc == null ? '' : ` · ${q.pc}%`}</small><span class="bar"><i style="width:${Math.round(q.done / q.n * 100)}%"></i></span></a>`; }).join('')}</div></section>
  <p class="small muted center">For exam preparation. Check doses and guidelines before clinical use.</p>`;
  QB.pull();
}
ACT.qbgo = el => { const show = el.dataset.show, items = Study.pick(QB.match({ show }), 20); if (!Study.start(items, { mode: 'qb' })) return toast(show === 'wrong' ? 'No mistakes to redo' : 'No bookmarks yet. Tap the heart on a question.'); go('#/study-run'); };

/* ---------- Module builder: one topic (from the list) or a custom mix ---------- */
let qmSel = null;
const QM_LV = [['all', 'All levels'], ['md', 'MD level'], ['core', 'Core']], QM_SHOW = [['new', 'Not attempted'], ['all', 'All'], ['wrong', 'Got wrong'], ['saved', 'Bookmarked']], QM_N = [['10', '10'], ['20', '20'], ['30', '30'], ['999', 'All']];
function vQModule() {
  const one = ROUTE.q.t || '', key = one || '*', all = QB.all(), tops = [...new Set(all.map(x => x.top))].sort();
  if (one && !tops.includes(one)) return go('#/qbank');
  if (!qmSel || qmSel.key !== key) { qmSel = { key, tops: one ? [one] : [], lv: 'all', show: 'new', n: '10' }; if (one && !QB.match(qmSel).length) qmSel.show = 'all'; }
  const c = qmSel, cnt = o => QB.match(Object.assign({}, c, o)).length, n = cnt({}), take = Math.min(n, +c.n), hasMd = all.some(x => x.lv === 'md');
  const chip = (k, v, l, extra) => { const on = k === 'tops' ? c.tops.includes(v) : c[k] === v; return `<button class="chip${on ? ' on' : ''}" aria-pressed="${on}" data-act="qmset" data-k="${k}" data-v="${esc(v)}">${esc(l)}${extra == null ? '' : ` <small>${extra}</small>`}</button>`; };
  setTitle(one || 'Custom module', true);
  main().innerHTML = `<div class="card form">${one ? '' : `<h3>Topics</h3><p class="small muted">Leave empty to mix everything.</p><div class="chips">${tops.map(t => chip('tops', t, t)).join('')}</div>`}
    ${hasMd ? `<h3>Level</h3><div class="chips">${QM_LV.map(([v, l]) => chip('lv', v, l)).join('')}</div>` : ''}
    <h3>Questions</h3><div class="chips">${QM_SHOW.map(([v, l]) => chip('show', v, l, cnt({ show: v }))).join('')}</div>
    <h3>How many</h3><div class="chips">${QM_N.map(([v, l]) => chip('n', v, l)).join('')}</div>
    <button class="btn wide" data-act="qmstart" ${take ? '' : 'disabled'}>${take ? `Start ${take} question${take > 1 ? 's' : ''}` : 'No questions match'}</button></div>`;
}
ACT.qmset = el => { const { k, v } = el.dataset; if (k === 'tops') qmSel.tops = qmSel.tops.includes(v) ? qmSel.tops.filter(x => x !== v) : qmSel.tops.concat(v); else qmSel[k] = v; const y = scrollY; vQModule(); scrollTo(0, y); };
ACT.qmstart = () => { if (Study.start(Study.pick(QB.match(qmSel), +qmSel.n), { mode: 'qb' })) go('#/study-run'); };

/* ---------- Admin: review queue ---------- */
let qrTab = 'new', qrKind = 'mcq';
const qrItems = () => (qrKind === 'theory' ? THEORY : qrKind === 'img' ? SPOT_IMGS : QBANK_MD);
const qrBtns = x => `<div class="btnrow">${qrTab !== 'ok' ? `<button class="btn" data-act="qrset" data-id="${x.id}" data-s="ok">Approve</button>` : ''}${qrTab !== 'fix' ? `<button class="btn ghost" data-act="qrset" data-id="${x.id}" data-s="fix">${qrTab === 'ok' ? 'Withdraw' : x.t === 'img' ? 'Reject' : 'Needs a fix'}</button>` : ''}</div>`;
const qrPhoto = x => { const c = STUDY_BANK.find(y => y.id === x.sid); return `<section class="card qrev" data-id="${x.id}"><div class="qtag"><span>${esc(x.top)}</span><span>${x.sid}</span></div><img class="spotimg" src="${esc(x.url)}" alt="${esc(x.alt)}" referrerpolicy="no-referrer"><h2 class="qq">${esc(c.dx)}</h2><p class="small">${esc(c.v)}</p><p>${Study.credit(x)}</p>${qrBtns(x)}</section>`; };
function vQReview() {
  if (!amAdmin()) { main().innerHTML = empty('Admins only'); return; }
  setTitle('Review questions', true);
  const by = k => qrItems().filter(x => QB.state(x) === k), list = by(qrTab);
  main().innerHTML = `<div class="chips">${[['mcq', 'MCQs', QBANK_MD], ['theory', 'Theory', THEORY], ['img', 'Photos', SPOT_IMGS]].map(([v, l, a]) => `<button class="chip${qrKind === v ? ' on' : ''}" data-act="qrkind" data-v="${v}">${l} <small>${a.length}</small></button>`).join('')}</div><div class="chips scroll">${[['new', 'Waiting'], ['ok', 'Approved'], ['fix', 'Needs a fix']].map(([v, l]) => `<button class="chip${qrTab === v ? ' on' : ''}" data-act="qrtab" data-v="${v}">${l} <small>${by(v).length}</small></button>`).join('')}</div>
  ${qrTab === 'new' && list.length ? `<p class="small muted">${qrKind === 'img' ? 'Openly licensed photos from Wikimedia Commons. Check that each one really shows the diagnosis. Residents see a photo only after you approve it.' : 'Written by AI. Check each answer against your textbook. Residents see a question only after you approve it.'}</p>` : ''}
  ${list.map(x => x.t === 'img' ? qrPhoto(x) : `<section class="card qrev" data-id="${x.id}"><div class="qtag"><span>${esc(x.top)}</span>${x.t === 'theory' ? `<span>${TH_PAPERS[x.p][0]}</span>` : ''}<span>${x.id}</span></div><h2 class="qq">${esc(x.q)}</h2>
    ${x.t === 'theory' ? thAnswer(x) : `<div class="opts">${x.o.map((o, i) => `<div class="opt${i === x.a ? ' right' : ''}"><b>${'ABCD'[i]}</b><span>${esc(o)}<small>${esc(x.w[i])}</small></span></div>`).join('')}</div>
    <div class="expl"><b>Take-home</b><p>${esc(x.x)}</p><small>Suggested reference: ${esc(x.r)}</small></div>`}
    ${QB.nt[x.id] && qrTab === 'fix' ? `<p class="small"><b>Your note:</b> ${esc(QB.nt[x.id])}</p>` : ''}
    ${qrTab !== 'fix' ? `<input id="qn_${x.id}" maxlength="300" placeholder="What needs fixing? (only for Needs a fix)" aria-label="Note on what needs fixing">` : ''}
    ${qrBtns(x)}</section>`).join('') || empty(qrTab === 'new' ? 'Nothing waiting' : 'Nothing here yet')}`;
  if (!QB.ready) Cloud.init().then(() => QB.pull()).then(() => { if (QB.ready && ROUTE.path === 'qreview') vQReview(); }).catch(() => {});
}
ACT.qrkind = el => { qrKind = el.dataset.v; vQReview(); scrollTo(0, 0); };
ACT.qrtab = el => { qrTab = el.dataset.v; vQReview(); scrollTo(0, 0); };
ACT.qrset = async el => {
  const x = QB.items().find(q => q.id === el.dataset.id), ok = el.dataset.s === 'ok'; if (!x || !amAdmin()) return;
  const note = ok ? '' : (($('#qn_' + x.id) || {}).value || '').trim(); el.disabled = true;
  try {
    await Cloud.init(); await QB.decide(x.id, ok ? x.v : 0, note);
    /* Drop just this card, so notes typed on other cards and the scroll position are kept. */
    $(`.qrev[data-id="${x.id}"]`)?.remove(); toast(ok ? 'Approved. Residents can see it now.' : 'Hidden from residents');
    const n = { new: 0, ok: 0, fix: 0 }; qrItems().forEach(q => n[QB.state(q)]++); $$('[data-act=qrtab]').forEach(b => { b.querySelector('small').textContent = n[b.dataset.v]; });
    if (!$('.qrev')) vQReview();
  } catch (e) { el.disabled = false; toast('Could not save: ' + (e.code || e.message)); }
};
