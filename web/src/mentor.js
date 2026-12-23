/* ===== Study mentor: finds weak topics from the resident's own answers and sets a short daily plan =====
   Plain rules, no AI and no network: it reads only D.study (vault) and never leaves the phone.
   State: D.study.mentor = { exam: 'YYYY-MM-DD' | '', plan: { d, tasks: [{ id, k, top?, n?, q?, why, done? }] }, lastWeak } */
const MENTOR_MIN = 3;   /* fewer answers than this in a topic is too little to judge */
/* rows: [{ top, n, done, ok }] -> adds pc and a level. Pure, so it can be tested in node. */
const mentorLevels = rows => rows.map(r => { const pc = r.done ? Math.round(r.ok / r.done * 100) : null; return Object.assign({}, r, { pc, lv: !r.done ? 'none' : r.done < MENTOR_MIN ? 'few' : pc < 50 ? 'weak' : pc < 70 ? 'shaky' : 'good' }); });
const mentorWeak = (rows, last) => { const w = rows.filter(r => r.lv === 'weak' || r.lv === 'shaky').sort((a, b) => a.pc - b.pc || b.done - a.done || a.top.localeCompare(b.top)); return w.length > 1 && w[0].top === last ? w[1] : w[0]; };
const mentorNext = (rows, skip) => rows.filter(r => r.done < r.n && r.top !== skip).sort((a, b) => a.done / a.n - b.done / b.n || b.n - a.n || a.top.localeCompare(b.top))[0];
/* New questions a day needed to finish the bank, keeping the last 14 days for revision. */
const mentorPace = (left, days) => (days <= 0 || !left ? 0 : Math.ceil(left / Math.max(1, days > 21 ? days - 14 : days)));
const mentorPlan = o => {
  const t = [], g = Math.max(5, o.goal || 10);
  if (o.tried < 10) t.push({ id: 'start', k: 'mix', n: Math.min(15, o.total), why: 'I need a baseline first. Answer honestly, without looking things up.' });
  else {
    if (o.wrong) t.push({ id: 'wrong', k: 'wrong', n: Math.min(o.wrong, Math.max(3, Math.ceil(g * 0.3))), why: 'Fix old mistakes before adding anything new.' });
    if (o.weak) t.push({ id: 'weak', k: 'weak', top: o.weak.top, n: Math.min(o.weak.n, Math.max(5, Math.ceil(g * 0.4))), why: `You have ${o.weak.ok} of ${o.weak.done} right here. Read the topic, then test yourself.` });
    if (o.next) t.push({ id: 'new', k: 'new', top: o.next.top, n: Math.min(o.next.n - o.next.done, Math.max(5, Math.ceil(g * 0.4))), why: o.next.done ? `${o.next.n - o.next.done} questions still untouched.` : 'You have not started this topic.' });
  }
  if (o.due) t.push({ id: 'cards', k: 'cards', n: Math.min(o.due, 30), why: 'Due today. Skipping them means learning them again.' });
  if (o.theory) t.push({ id: 'theory', k: 'theory', q: o.theory.id, top: o.theory.top, why: o.theory.m == null ? 'Write it by hand first, then mark yourself.' : `You scored ${o.theory.m}/10 last time. Write it again.` });
  return t;
};
const Mentor = {
  st() { const s = Study.st(); return s.mentor || (s.mentor = { exam: '', plan: null, lastWeak: '' }); },
  rows() { const s = Study.st(), by = {}; for (const x of QB.all()) { const r = by[x.top] = by[x.top] || { top: x.top, n: 0, done: 0, ok: 0 }; r.n++; if (s.ans[x.id] !== undefined) { r.done++; if (s.ans[x.id] === 1) r.ok++; } } return mentorLevels(Object.values(by)); },
  theoryPick() { const st = TH.st(), l = QB.theory().filter(x => !(st[x.id] && st[x.id].d === today())); const n = l.find(x => !st[x.id]); if (n) return { id: n.id, top: n.top, m: null }; const low = l.filter(x => st[x.id].m < 7).sort((a, b) => st[a.id].m - st[b.id].m)[0]; return low ? { id: low.id, top: low.top, m: st[low.id].m } : null; },
  /* One plan per day. It is kept once made, so it does not shift while the resident works through it. */
  plan(fresh) {
    const m = this.st(); if (!fresh && m.plan && m.plan.d === today()) return m.plan.tasks;
    const rows = this.rows(), weak = mentorWeak(rows, m.lastWeak), all = QB.all();
    m.plan = { d: today(), tasks: mentorPlan({ goal: Study.st().goal, total: all.length, tried: rows.reduce((a, r) => a + r.done, 0), wrong: Study.wrong().length, weak, next: mentorNext(rows, weak && weak.top), due: Study.dueCards().length, theory: this.theoryPick() }) };
    if (weak) m.lastWeak = weak.top; Store.save(); return m.plan.tasks;
  },
  isDone(t) { return !!t.done || (t.k === 'theory' && (TH.st()[t.q] || {}).d === today()); },
  finish(id) { const p = this.st().plan, t = p && p.d === today() && p.tasks.find(x => x.id === id); if (t && !t.done) { t.done = 1; Store.save(); } },
  items(t) {
    const s = Study.st(), all = QB.all(), pk = (a, n) => Study.pick(a, n);
    if (t.k === 'mix') { const tops = pk([...new Set(all.map(x => x.top))], 99), one = tops.map(tp => pk(all.filter(x => x.top === tp), 1)[0]), rest = pk(all.filter(x => !one.includes(x)), 99); return one.concat(rest).slice(0, t.n); }
    if (t.k === 'wrong') return pk(Study.wrong(), t.n);
    const inTop = all.filter(x => x.top === t.top);
    if (t.k === 'new') return pk(inTop.filter(x => s.ans[x.id] === undefined), t.n);
    /* weak topic: mistakes first, then unseen, then the rest */
    return pk(inTop, 99).sort((a, b) => (s.ans[a.id] === undefined ? 1 : s.ans[a.id] * 2) - (s.ans[b.id] === undefined ? 1 : s.ans[b.id] * 2)).slice(0, t.n);
  },
  week() { const d = Study.st().done, sum = (a, b) => { let n = 0, days = 0; for (let i = a; i < b; i++) { const v = d[addDays(today(), -i)] || 0; n += v; if (v) days++; } return { n, days }; }; return { now: sum(0, 7), prev: sum(7, 14) }; },
  /* The one thing worth saying today. */
  note(rows, tasks) {
    const tried = rows.reduce((a, r) => a + r.done, 0), left = tasks.filter(t => !this.isDone(t)).length, w = this.week(), weak = mentorWeak(rows);
    if (!tasks.length) return 'Nothing is pending today. Read one topic you find dull; that is usually where marks are lost.';
    if (!left) return 'Plan finished. Stop here, sleep well, and come back tomorrow.';
    if (tried < 10) return 'Start with the baseline test. After that I can tell you what to study.';
    if (w.now.days <= 2) return `You studied on ${w.now.days} of the last 7 days. Do one task today, even if it is only ten minutes.`;
    if (weak) return `${weak.top} is your weakest topic at ${weak.pc}%. Work on it today before anything easier.`;
    return w.now.n < w.prev.n ? `${w.now.n} items this week, down from ${w.prev.n}. Get back to your usual pace.` : 'Steady work. Now cover the topics you have not opened.';
  }
};
const MT_NAME = { mix: () => 'Baseline test', wrong: () => 'Redo mistakes', weak: t => 'Weak topic: ' + t.top, new: t => 'New: ' + t.top, cards: () => 'Flashcards due', theory: t => 'Theory: ' + t.top };
const MT_LV = { weak: 'Weak', shaky: 'Needs work', few: 'Too few to judge', none: 'Not started', good: 'Good' };
function vMentor() {
  const m = Mentor.st(), rows = Mentor.rows(), tasks = Mentor.plan(), w = Mentor.week(), left = rows.reduce((a, r) => a + r.n - r.done, 0);
  const days = m.exam ? daysBetween(today(), m.exam) : null, pace = days != null ? mentorPace(left, days) : 0, nd = tasks.filter(t => Mentor.isDone(t)).length;
  const order = ['weak', 'shaky', 'few', 'none', 'good'], sorted = rows.slice().sort((a, b) => order.indexOf(a.lv) - order.indexOf(b.lv) || (a.pc || 0) - (b.pc || 0) || a.top.localeCompare(b.top));
  setTitle('Study mentor', true);
  main().innerHTML = `<section class="card mtnote"><p>${esc(Mentor.note(rows, tasks))}</p></section>
  <section class="card"><div class="row between"><h3>Today's plan</h3><small class="muted">${nd} of ${tasks.length} done</small></div>
    <div class="mtplan">${tasks.map(t => { const d = Mentor.isDone(t); return `<div class="mtask${d ? ' done' : ''}"><div><b>${esc(MT_NAME[t.k](t))}</b><small>${t.k === 'theory' ? '10 marks, about 18 minutes' : `${t.n} ${t.k === 'cards' ? 'card' : 'question'}${t.n === 1 ? '' : 's'}`}. ${esc(t.why)}</small></div>${d ? `<span class="mtok">${ic('check')} Done</span>` : `<button class="btn sm" data-act="mtgo" data-id="${t.id}">Start</button>`}</div>`; }).join('')}</div>
    ${tasks.length && nd === tasks.length ? '<button class="btn ghost wide" data-act="mtmore">Give me more</button>' : ''}</section>
  <section class="card"><h3>Your exam</h3><label for="mt_exam" class="small muted">Exam date</label><input type="date" id="mt_exam" value="${esc(m.exam || '')}" min="${today()}">
    <p class="small">${days == null ? 'Set a date and I will work out your daily pace.' : days < 0 ? 'That date has passed. Set the next one.' : days === 0 ? 'Your exam is today. Trust your revision.' : `<b>${days} day${days === 1 ? '' : 's'} left.</b> ${left ? `${left} questions untouched: do ${pace} new one${pace === 1 ? '' : 's'} a day${days > 21 ? ' and keep the last 2 weeks for revision' : ''}.` : 'You have tried every question. Spend the time on mistakes and theory.'}`}</p></section>
  <section class="card"><h3>This week</h3><p>${w.now.n} items on ${w.now.days} day${w.now.days === 1 ? '' : 's'} <span class="muted">(week before: ${w.prev.n} on ${w.prev.days})</span></p></section>
  <section class="card"><h3>Topic check</h3><div class="topics">${sorted.map(r => `<a href="#/qmodule?t=${encodeURIComponent(r.top)}"><span>${esc(r.top)}</span><small class="mtl ${r.lv}">${MT_LV[r.lv]}${r.done ? ` · ${r.ok}/${r.done}` : ''}</small></a>`).join('')}</div></section>
  <p class="small muted center">Worked out on your phone from your own answers. Nobody else sees it. For a clinical doubt, <a class="link" href="#/compose">ask the community</a> or your consultant.</p>`;
  $('#mt_exam').addEventListener('change', e => { m.exam = e.target.value; Store.save(); const y = scrollY; vMentor(); scrollTo(0, y); });
}
ACT.mtgo = el => {
  const t = Mentor.plan().find(x => x.id === el.dataset.id); if (!t) return;
  if (t.k === 'theory') return go('#/theory-q/' + t.q);
  if (t.k === 'cards') { if (!Study.begin('cards')) { Mentor.finish(t.id); return vMentor(); } Study.sess.task = t.id; return go('#/study-run'); }
  /* e.g. the mistakes were already cleared elsewhere */
  if (!Study.start(Mentor.items(t), { mode: 'qb', task: t.id })) { Mentor.finish(t.id); toast('Already covered. Ticked off.'); return vMentor(); }
  go('#/study-run');
};
ACT.mtmore = () => { Mentor.plan(true); vMentor(); scrollTo(0, 0); };
if (typeof module !== 'undefined') module.exports = { mentorLevels, mentorWeak, mentorNext, mentorPace, mentorPlan };
