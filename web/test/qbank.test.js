// QBank + theory content shape, and the marking arithmetic.
const fs = require('fs'), path = require('path'), src = f => path.join(__dirname, '../src', f);
const { QBANK_MD } = require(src('studybank-md.js')), { THEORY, TH_PAPERS } = require(src('theorybank.js'));
const chk = (n, c) => { console.log((c ? 'OK ' : 'FAIL ') + n); if (!c) process.exitCode = 1; };
const ids = QBANK_MD.concat(THEORY).map(x => x.id);
chk('ids unique', new Set(ids).size === ids.length);
chk('60 MCQs, each with 4 distinct explained options, take-home and reference', QBANK_MD.length === 60 && QBANK_MD.every(x => x.o.length === 4 && new Set(x.o).size === 4 && x.w.length === 4 && x.w.every(Boolean) && x.x && x.r && x.v >= 1));
const pos = [0, 0, 0, 0]; QBANK_MD.forEach(x => pos[x.a]++);
chk('right answers spread over A-D ' + pos, pos.every(n => n >= 10 && n <= 20));
const longest = QBANK_MD.filter(x => x.o.every((o, i) => i === x.a || o.length < x.o[x.a].length)).length;
chk('length does not give the answer away (' + longest + '/60)', longest <= 20);
const raw = fs.readFileSync(src('studybank-md.js'), 'utf8');
chk('option moves together with its explanation', QBANK_MD.every(x => { const q = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'"); return x.o.every((o, i) => raw.includes(`['${q(o)}', '${q(x.w[i])}']`)); }));
chk('4 theory papers of 10 questions', Object.keys(TH_PAPERS).every(p => THEORY.filter(x => x.p === +p).length === 10));
chk('every theory question adds up to 10 marks', THEORY.every(x => x.s.reduce((a, s) => a + s.m, 0) === 10 && x.s.every(s => s.b.length)));
const line = fs.readFileSync(src('theory.js'), 'utf8').split('\n').filter(l => /^const (thKey|thScore)/.test(l)).join('\n');
const thScore = new Function(line + ';return thScore')();
chk('all points ticked = 10', THEORY.every(x => { const k = {}; x.s.forEach((s, i) => s.b.forEach((_, j) => { k[i + '.' + j] = 1; })); return thScore(x, k) === 10; }));
chk('nothing ticked = 0', THEORY.every(x => thScore(x, {}) === 0));
