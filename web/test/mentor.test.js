// Study mentor rules: levels, weakest topic, next topic, exam pace and the daily plan.
global.ACT = {};
const { mentorLevels, mentorWeak, mentorNext, mentorPace, mentorPlan } = require('../src/mentor.js');
const chk = (n, c) => { console.log((c ? 'OK ' : 'FAIL ') + n); if (!c) process.exitCode = 1; };
const R = mentorLevels([{ top: 'A', n: 10, done: 2, ok: 0 }, { top: 'B', n: 10, done: 5, ok: 2 }, { top: 'C', n: 8, done: 4, ok: 2 }, { top: 'D', n: 6, done: 0, ok: 0 }, { top: 'E', n: 5, done: 5, ok: 4 }]);
chk('levels', R.map(r => r.lv).join() === 'few,weak,shaky,none,good');
chk('two answers never make a topic weak', mentorWeak(R).top === 'B');
chk('does not repeat yesterday\'s weak topic when another exists', mentorWeak(R, 'B').top === 'C');
chk('repeats it when it is the only one', mentorWeak(R.filter(r => r.top !== 'C'), 'B').top === 'B');
chk('next topic is the least covered and skips the weak one', mentorNext(R, 'B').top === 'D' && mentorNext(R, 'D').top === 'A');
chk('no next topic when all is covered', mentorNext([{ top: 'E', n: 5, done: 5 }]) === undefined);
chk('pace keeps 14 days for revision', mentorPace(100, 114) === 1 && mentorPace(100, 34) === 5);
chk('pace near the exam uses every day', mentorPace(20, 10) === 2 && mentorPace(20, 1) === 20);
chk('no pace on or after the exam, or when finished', mentorPace(20, 0) === 0 && mentorPace(20, -3) === 0 && mentorPace(0, 30) === 0);
chk('new user gets only the baseline test', mentorPlan({ goal: 10, total: 42, tried: 0, wrong: 0 }).map(t => t.k).join() === 'mix');
const full = mentorPlan({ goal: 10, total: 42, tried: 30, wrong: 2, weak: R[1], next: R[3], due: 4, theory: { id: 'th101', top: 'BMZ', m: null } });
chk('full plan in order', full.map(t => t.k).join() === 'wrong,weak,new,cards,theory');
chk('never asks for more than exists', full[0].n === 2 && full[2].n <= 6);
chk('everything done gives an empty plan', mentorPlan({ goal: 10, total: 42, tried: 42, wrong: 0, due: 0, theory: null }).length === 0);
