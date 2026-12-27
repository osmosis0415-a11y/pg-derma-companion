// Study rules: what counts towards the goal, review schedule, Mistakes, upgrade of old progress, two-phone merge, and the
// objective / source / syllabus / photo data behind every item.
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*$/gm, '');
const chk = (n, c) => { console.log((c ? 'OK ' : 'FAIL ') + n); if (!c) process.exitCode = 1; };
const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const make = study => {
  const g = { D: { settings: {}, study }, ACT: {}, day: '2027-01-01', addDays, xp: 0, Store: { save() {} }, Cloud: { cfg: () => false }, ROUTE: { q: {} }, esc: String, fmt: String };
  g.today = () => g.day; g.Comm = { addXP() { g.xp++; } }; vm.createContext(g);
  const sync = src('sync.js');
  vm.runInContext(['depts/compliance.js', 'studybank.js', 'studybank-md.js', 'theorybank.js', 'studymeta.js', 'study.js'].map(src).join('\n') + '\n' + sync.slice(sync.indexOf('const SYNC_COLLS'), sync.indexOf('const syncPayload')) +
    '\nObject.assign(globalThis, { Study, STUDY_BANK, QBANK_MD, THEORY, STUDY_META, SPOT_IMGS, LIC, COMPETENCIES, studyComp, mergeStudy });', g);
  return g;
};
let g = make(null), S = g.Study; const all = S.all(), of = t => all.filter(x => x.t === t);

of('pearl').slice(0, 20).forEach(x => S.touch(x, true));
chk('20 one-liners: no goal progress, streak or XP', S.doneToday() === 0 && S.streakNow() === 0 && g.xp === 0);
chk('one-liners are still marked as seen', Object.keys(S.st().seen).length === 20);
of('mcq').slice(0, 10).forEach(x => S.touch(x, true));
chk('10 answered questions meet the goal and start the streak', S.doneToday() === 10 && S.streakNow() === 1 && g.xp === 10);

g = make(null); S = g.Study; let q = of('mcq')[0]; const days = [];
for (let i = 0; i < 6; i++) { S.touch(q, true); const d = S.st().srs[q.id].due; days.push((Date.parse(d) - Date.parse(g.day)) / 864e5); g.day = d; }
chk('correct MCQ returns after 1, 3, 8, 20, 50, 125 days: ' + days, days.join() === '1,3,8,20,50,125');
g = make(null); S = g.Study; q = of('mcq')[0]; for (let i = 0; i < 5; i++) S.touch(q, true);
chk('five right answers on one day count as one review', S.st().srs[q.id].due === '2027-01-02' && S.st().srs[q.id].n === 1);

for (const t of ['mcq', 'spot']) {
  g = make(null); S = g.Study; q = of(t)[0]; S.touch(q, false);
  chk(t + ': a miss goes to Mistakes and comes back tomorrow', S.isWrong(q) && S.st().srs[q.id].due === '2027-01-02');
  S.touch(q, true); chk(t + ': right on the same day hides it for today only', !S.isWrong(q));
  g.day = '2027-01-02'; chk(t + ': next day it is back', S.isWrong(q) && S.dueItems().some(x => x.id === q.id));
  S.touch(q, true); g.day = '2027-01-03'; chk(t + ': one later correct day is not enough', S.isWrong(q));
  S.touch(q, true); g.day = '2027-01-04'; chk(t + ': two later correct days clear it', !S.isWrong(q));
  S.touch(q, false); chk(t + ': a new miss brings it back', S.isWrong(q));
}
g = make(null); S = g.Study; const c = of('card')[0]; S.grade(c, 0);
chk('flashcards keep their schedule: again = today, never in Mistakes', S.st().srs[c.id].due === g.day && !S.isWrong(c));

g = make(null); S = g.Study; let set = S.dailySet();
chk('daily set: goal met by recall items, at most 2 one-liners, last', set.filter(S.recall).length === 10 && set.length === 12 && set.slice(-2).every(x => x.t === 'pearl') && new Set(set).size === 12);
of('mcq').slice(0, 8).forEach(x => S.touch(x, true)); g.day = '2027-01-02'; set = S.dailySet();
chk('daily set takes up to half from due reviews', set.filter(x => S.st().srs[x.id]).length === 5);

const old = { goal: 10, streak: 3, best: 5, last: '2026-12-31', done: {}, ans: {}, srs: { c001: { n: 2, iv: 3, ef: 2.5, due: '2027-01-02' } }, seen: {}, saved: {} };
of('mcq').forEach((x, i) => { old.ans[x.id] = i % 4 ? 1 : 0; });
g = make(JSON.parse(JSON.stringify(old))); S = g.Study; const st = S.st(), right = of('mcq').filter(x => old.ans[x.id] === 1);
chk('old progress: streak and flashcard dates untouched', st.streak === 3 && st.srs.c001.due === '2027-01-02');
chk('old correct answers get dates spread over 14 days', right.every(x => st.srs[x.id].due > g.day && st.srs[x.id].due <= '2027-01-15') && new Set(right.map(x => st.srs[x.id].due)).size > 6);
chk('old mistakes stay in Mistakes', S.wrong().length === Object.values(old.ans).filter(v => v === 0).length);
chk('no flood on the first day: ' + S.dueItems().length + ' due', S.dueItems().length <= 5);

/* two phones */
const M = g.mergeStudy, J = x => JSON.parse(JSON.stringify(x)), card = (d, due, n = 1) => ({ n, iv: 1, ef: 2.5, d, due });
const base = { goal: 10, v: 2, streak: 2, best: 4, last: '2026-12-31', done: { '2027-01-01': 2 }, ans: { a: 1 }, srs: { a: card('2026-12-30', '2027-01-01') }, seen: { a: 1 }, saved: {} };
const A = J(base), B = J(base);
A.ans.b = 1; A.srs.b = card('2027-01-01', '2027-01-02'); A.done['2027-01-01'] = 7; A.saved.b = 1;
B.ans.c = 0; B.srs.c = card('2027-01-01', '2027-01-02', 0); B.done['2027-01-01'] = 5; B.streak = 3; B.last = '2027-01-01'; B.goal = 20;
let m = M(base, A, B);
chk('answers from both phones survive a sync', m.ans.b === 1 && m.ans.c === 0 && !!m.srs.b && !!m.srs.c && m.saved.b === 1);
chk('items done today are added up, not overwritten', m.done['2027-01-01'] === 10);
chk('streak follows the phone that met its goal; changed setting kept', m.streak === 3 && m.last === '2027-01-01' && m.goal === 20 && m.best === 4);
A.ans.a = 0; A.srs.a = card('2027-01-01', '2027-01-02', 0); B.srs.a = card('2027-01-03', '2027-01-06', 3);
m = M(base, A, B); chk('same question on both phones: the later answer wins, with its date', m.srs.a.d === '2027-01-03' && m.ans.a === 1);
chk('order of phones does not matter', M(base, B, A).srs.a.d === '2027-01-03');
chk('first sync without a base keeps both', (x => x.ans.b === 1 && x.ans.c === 0 && x.done['2027-01-01'] === 7)(M(null, A, B)));
chk('bad remote data keeps local progress', M(base, A, 'x') === A && M(base, A, null) === A && M(base, undefined, B) === B);
chk('prototype keys dropped', !Object.prototype.hasOwnProperty.call(M(base, A, JSON.parse('{"__proto__":{"x":1},"ans":{"constructor":1},"srs":{},"done":{}}')).ans, 'constructor'));

/* data */
const items = g.STUDY_BANK.concat(g.QBANK_MD), comps = new Set(g.COMPETENCIES.derma.map(x => x.id));
chk(items.length + ' items: each has an objective and a source', items.every(x => x.lo && x.r));
chk('no leftover rows, objectives unique enough and short', Object.keys(g.STUDY_META).length === items.length && items.every(x => x.lo.length <= 90 && !/[.]$/.test(x.lo) && /^[a-z]/.test(x.lo)));
const noComp = ['th407', 'th409'];   // dermoscopy and AI: the NMC list has no matching competency
chk('every item and theory question maps to a real NMC competency (2 known exceptions)', items.concat(g.THEORY).every(x => noComp.includes(x.id) ? g.studyComp(x) === null : comps.has(g.studyComp(x))));
chk('bot topics map too', ['Pemphigus group', 'Cutaneous lymphoma and mastocytosis', 'Scabies', 'Atopic dermatitis', 'Syphilis'].every(top => comps.has(g.studyComp({ id: 'x_1', top }))));
chk('unknown topic maps to nothing', g.studyComp({ id: 'x_2', top: 'General' }) === null);
chk('photos: spot exists, credit, open licence, Commons page; alt text does not name the diagnosis', g.SPOT_IMGS.every(p => { const s = g.STUDY_BANK.find(x => x.id === p.sid); return s && s.t === 'spot' && s.top === p.top && p.by && (g.LIC[p.lic] || p.lic === 'Public domain') && p.page.startsWith('https://commons.wikimedia.org/wiki/File:') && !s.dx.toLowerCase().split(/\W+/).some(w => w.length > 6 && p.alt.toLowerCase().includes(w)); }));
