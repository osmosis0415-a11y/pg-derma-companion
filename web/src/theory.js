/* ===== Theory papers: write your answer, reveal the model answer, mark yourself =====
   Questions come from THEORY (theorybank.js) and show only after admin approval (QB.theory()).
   Self-marks are kept in the vault: D.study.th[id] = { m: marks out of 10, d: date, k: ticked points }. */
const TH = { st() { const s = Study.st(); return s.th || (s.th = {}); }, open: null, k: {} };
const thKey = (i, j) => i + '.' + j;
/* Marks for a heading are shared equally between its points; the total is rounded to the nearest half mark. */
const thScore = (x, k) => Math.round(x.s.reduce((a, s, i) => a + s.m * s.b.filter((_, j) => k[thKey(i, j)]).length / s.b.length, 0) * 2) / 2;
const thAnswer = (x, k) => `<div class="thans">${x.s.map((s, i) => `<section><h4>${esc(s.h)} <small>${s.m} mark${s.m === 1 ? '' : 's'}</small></h4>${k ? s.b.map((b, j) => `<label class="thp"><input type="checkbox" data-thk="${thKey(i, j)}" ${k[thKey(i, j)] ? 'checked' : ''}><span>${esc(b)}</span></label>`).join('') : `<ul>${s.b.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`}</section>`).join('')}<p class="small muted">Reference: ${esc(x.r)}</p></div>`;
function vTheory() {
  const live = QB.theory(), p = +ROUTE.q.p || 1, st = TH.st(), list = live.filter(x => x.p === p), done = list.filter(x => st[x.id]);
  setTitle('Theory papers', true);
  main().innerHTML = `<div class="chips">${Object.keys(TH_PAPERS).map(k => `<a class="chip${+k === p ? ' on' : ''}" href="#/theory?p=${k}" style="text-decoration:none">${TH_PAPERS[k][0]}</a>`).join('')}</div>
  <section class="card"><h3>${TH_PAPERS[p][0]}: ${TH_PAPERS[p][1]}</h3><p class="small muted">${list.length ? `${list.length} question${list.length > 1 ? 's' : ''}, 10 marks each. ${done.length} answered${done.length ? `, average ${(done.reduce((a, x) => a + st[x.id].m, 0) / done.length).toFixed(1)}/10` : ''}.` : 'Questions are being reviewed and will appear here soon.'}</p>
  <div class="thlist">${list.map((x, i) => `<a href="#/theory-q/${x.id}"><b>${i + 1}</b><span>${esc(x.q)}</span><small>${st[x.id] ? st[x.id].m + '/10' : ''}</small></a>`).join('')}</div></section>
  ${amAdmin() && list.length < THEORY.filter(x => x.p === p).length ? `<a class="card hint" href="#/qreview">${ic('check')} <span><b>Review theory answers</b><small class="muted"> Residents see only the ones you approve</small></span></a>` : ''}
  <p class="small muted center">Practice questions in the common 10 x 10 mark pattern. Your university's pattern may differ.</p>`;
  QB.pull();
}
function vTheoryQ() {
  const x = QB.theory().find(y => y.id === ROUTE.id); if (!x) return go('#/theory');
  if (TH.open !== x.id) { TH.open = x.id; TH.show = false; TH.k = Object.assign({}, (TH.st()[x.id] || {}).k); }
  setTitle(TH_PAPERS[x.p][0], true);
  main().innerHTML = `<div class="qtag"><span>${esc(x.top)}</span><span>10 marks</span><span>about 18 minutes</span></div><h2 class="qq">${esc(x.q)}</h2>
  ${TH.show ? `<p class="small muted">Tick each point you wrote. Your marks add up at the bottom.</p>${thAnswer(x, TH.k)}<div class="thbar"><b id="thsum">${thScore(x, TH.k)} / 10</b><button class="btn" data-act="thsave">Save my marks</button></div>`
    : `<div class="card"><p>Write your answer on paper first, with headings and a labelled diagram or table where it helps.</p><p class="small muted">Then open the model answer and mark yourself against it.</p><button class="btn wide" data-act="thshow">Show model answer</button></div>`}`;
  $$('[data-thk]').forEach(c => c.addEventListener('change', () => { TH.k[c.dataset.thk] = c.checked ? 1 : 0; $('#thsum').textContent = thScore(x, TH.k) + ' / 10'; }));
}
ACT.thshow = () => { TH.show = true; vTheoryQ(); scrollTo(0, 0); };
ACT.thsave = () => { const x = THEORY.find(y => y.id === TH.open), m = thScore(x, TH.k), k = {}; for (const i in TH.k) if (TH.k[i]) k[i] = 1; TH.st()[x.id] = { m, d: today(), k }; TH.open = null; Store.save(); toast(`Saved: ${m}/10`); go('#/theory?p=' + x.p); };
