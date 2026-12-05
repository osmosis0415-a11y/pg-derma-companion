/* Thesis Studio unit tests. Reference values: SciPy 1.x norm.ppf and hand formulas (see docs/review/W1-thesis.md). */
const T = require('../src/thesis-studio.js');
let fails = 0;
const out = (ok, n, e, g) => { console.log((ok ? 'PASS ' : 'FAIL ') + n, '| expected', JSON.stringify(e), '| got', JSON.stringify(g)); if (!ok) { fails++; process.exitCode = 1; } };
const near = (n, e, g, tol) => out(Math.abs(e - g) <= tol, n, e, g);
const eq = (n, e, g) => out(JSON.stringify(e) === JSON.stringify(g), n, e, g);
const throws = (n, fn) => { let t = false; try { fn(); } catch (e) { t = true; } out(t, n, 'throws', t ? 'throws' : 'no throw'); };

/* Inverse normal vs scipy.stats.norm.ppf */
near('Z 0.975', 1.959963984540054, T.invNorm(0.975), 1e-6);
near('Z 0.8', 0.8416212335729143, T.invNorm(0.8), 1e-6);
near('Z 0.995', 2.5758293035489004, T.invNorm(0.995), 1e-6);
near('Z 0.9', 1.2815515655446004, T.invNorm(0.9), 1e-6);
near('Z 0.001 (lower tail branch)', -3.090232306167813, T.invNorm(0.001), 1e-6);
near('Z 0.5', 0, T.invNorm(0.5), 1e-9);
throws('Z p=0 rejected', () => T.invNorm(0));

/* Single proportion (Lwanga & Lemeshow): 1.96^2 x .25 / .0025 = 384.15 -> 385 */
eq('1-prop p .5 d .05', 385, T.ssSingleProportion({ p: 0.5, d: 0.05 }).n);
eq('1-prop FPC N=1000 (277.73)', 278, T.ssSingleProportion({ p: 0.5, d: 0.05, N: 1000 }).n);
eq('1-prop +10% non-response (385/0.9=427.8)', 428, T.ssSingleProportion({ p: 0.5, d: 0.05, nonResponse: 0.1 }).n);
eq('1-prop p .2 d .05 (245.86)', 246, T.ssSingleProportion({ p: 0.2, d: 0.05 }).n);
out(/Lwanga/.test(T.ssSingleProportion({ p: 0.5, d: 0.05 }).source), '1-prop cites Lwanga', true, true);
throws('1-prop p=1 rejected', () => T.ssSingleProportion({ p: 1, d: 0.05 }));

/* Single mean: 1.96^2 x 15^2 / 5^2 = 34.57 -> 35 */
eq('1-mean sd 15 d 5', 35, T.ssSingleMean({ sd: 15, d: 5 }).n);

/* Two means: 2(1.96+0.8416)^2 x 100/25 = 62.79 -> 63 per group */
const tm = T.ssTwoMeans({ sd: 10, delta: 5 });
eq('2-means per group', 63, tm.perGroup); eq('2-means total', 126, tm.total);
eq('2-means power .9 (84.06)', 85, T.ssTwoMeans({ sd: 10, delta: 5, power: 0.9 }).perGroup);

/* Two proportions 0.6 vs 0.4: Fleiss no CC 96.92 -> 97; with CC 106.69 -> 107 */
const tp = T.ssTwoProportions({ p1: 0.6, p2: 0.4 });
eq('2-props no CC', 97, tp.perGroup); eq('2-props method stated', 'without continuity correction', tp.method);
eq('2-props CC', 107, T.ssTwoProportions({ p1: 0.6, p2: 0.4, continuityCorrection: true }).perGroup);
eq('2-props symmetric', 97, T.ssTwoProportions({ p1: 0.4, p2: 0.6 }).perGroup);
throws('2-props equal p rejected', () => T.ssTwoProportions({ p1: 0.4, p2: 0.4 }));

/* Correlation r = 0.3: ((1.96+0.8416)/0.30952)^2 + 3 = 84.93 -> 85 (Hulley App. 6C) */
eq('correlation r .3', 85, T.ssCorrelation({ r: 0.3 }).n);
eq('correlation r -.3 same', 85, T.ssCorrelation({ r: -0.3 }).n);
['ssSingleProportion', 'ssTwoMeans', 'ssTwoProportions', 'ssCorrelation'].forEach(k => {
  const r = T[k]({ p: 0.5, d: 0.05, sd: 10, delta: 5, p1: 0.6, p2: 0.4, r: 0.3 });
  out(!!(r.formula && r.source && r.steps.length), k + ' returns formula/steps/source', true, !!(r.formula && r.source && r.steps.length));
});

/* Field validation */
eq('likert ok', true, T.validateField({ type: 'likert', min: 1, max: 5 }, 3).ok);
eq('likert out of range', false, T.validateField({ type: 'likert', min: 1, max: 5 }, 6).ok);
eq('mcq ok', true, T.validateField({ type: 'mcq', options: ['M', 'F'] }, 'F').ok);
eq('mcq bad', false, T.validateField({ type: 'mcq', options: ['M', 'F'] }, 'X').ok);
eq('multi dup', false, T.validateField({ type: 'multi', options: ['a', 'b'] }, ['a', 'a']).ok);
eq('numeric min', false, T.validateField({ type: 'numeric', min: 0, max: 120 }, -1).ok);
eq('numeric integer', false, T.validateField({ type: 'numeric', integer: true }, 2.5).ok);
eq('numeric text rejected', false, T.validateField({ type: 'numeric' }, 'abc').ok);
eq('date valid', true, T.validateField({ type: 'date' }, '2024-02-29').ok);
eq('date invalid day', false, T.validateField({ type: 'date' }, '2023-02-29').ok);
eq('required empty', 'required', T.validateField({ type: 'text', required: true }, '').error);
eq('optional empty ok', true, T.validateField({ type: 'numeric' }, '').ok);
eq('bodymap region', false, T.validateField({ type: 'bodymap', regions: ['face', 'trunk'] }, ['scalp']).ok);
eq('photo local ref ok', true, T.validateField({ type: 'photo' }, { ref: 'idb:abc123' }).ok);
eq('photo data URI rejected', false, T.validateField({ type: 'photo' }, { ref: 'data:image/png;base64,xx' }).ok);

/* Skip logic */
const smoker = { id: 'packs', type: 'numeric', required: true, showIf: { field: 'smoker', op: '=', value: 'yes' } };
eq('skip shown', true, T.isShown(smoker, { smoker: 'yes' }));
eq('skip hidden', false, T.isShown(smoker, { smoker: 'no' }));
eq('skip hidden when unanswered', false, T.isShown(smoker, {}));
eq('skip >', true, T.isShown({ showIf: { field: 'age', op: '>', value: 17 } }, { age: '18' }));
eq('skip <', false, T.isShown({ showIf: { field: 'age', op: '<', value: 18 } }, { age: 18 }));
eq('skip in', true, T.isShown({ showIf: { field: 'site', op: 'in', value: ['face', 'neck'] } }, { site: 'neck' }));
eq('skip != ', true, T.isShown({ showIf: { field: 'sex', op: '!=', value: 'M' } }, { sex: 'F' }));
eq('skip all/any', true, T.isShown({ showIf: { all: [{ field: 'a', op: '=', value: 1 }, { any: [{ field: 'b', op: '=', value: 2 }, { field: 'c', op: '=', value: 3 }] }] } }, { a: 1, c: 3 }));
eq('hidden required not validated', true, T.validateForm({ fields: [{ id: 'smoker', type: 'mcq', options: ['yes', 'no'] }, smoker] }, { smoker: 'no' }).ok);
eq('shown required validated', false, T.validateForm({ fields: [{ id: 'smoker', type: 'mcq', options: ['yes', 'no'] }, smoker] }, { smoker: 'yes' }).ok);

/* Scoring: reverse items, mean, missing */
const f3 = { fields: [{ id: 'q1', type: 'likert', min: 1, max: 5 }, { id: 'q2', type: 'likert', min: 1, max: 5 }, { id: 'q3', type: 'likert', min: 1, max: 5 }],
  scoring: { method: 'sum', items: ['q1', 'q2', 'q3'], reverse: ['q2'] } };
eq('sum with reverse (5 + (6-1) + 3)', 13, T.scoreForm(f3, { q1: 5, q2: 1, q3: 3 }).score);
eq('sum incomplete -> null', null, T.scoreForm(f3, { q1: 5, q3: 3 }).score);
eq('sum missing listed', ['q2'], T.scoreForm(f3, { q1: 5, q3: 3 }).missing);
eq('mean with minAnswered', 4, T.scoreForm(Object.assign({}, f3, { scoring: { method: 'mean', items: ['q1', 'q2', 'q3'], reverse: ['q2'], minAnswered: 2 } }), { q1: 5, q3: 3 }).score);
const rses = T.formFromScale('rses');
const allAgree = {}; rses.fields.forEach(f => allAgree[f.id] = 3);
eq('RSES all "strongly agree" = 15 (5 pos x3 + 5 reversed x0)', 15, T.scoreForm(rses, allAgree).score);
const best = {}; rses.fields.forEach((f, i) => best[f.id] = [2, 5, 6, 8, 9].indexOf(i + 1) >= 0 ? 0 : 3);
eq('RSES max 30', 30, T.scoreForm(rses, best).score);
const phq = T.formFromScale('phq9'); const pa = {}; phq.fields.forEach(f => pa[f.id] = 1);
const ps = T.scoreForm(phq, pa);
eq('PHQ-9 all 1 = 9 mild', [9, 'mild'], [ps.score, ps.band]);
eq('PHQ-9 item 9 flag', 1, ps.flags.length);
throws('DLQI items not bundled', () => T.formFromScale('dlqi'));
eq('every permission-needed scale has no items', true, T.SCALE_LIBRARY.filter(s => s.licence === 'permission needed').every(s => !s.items));
eq('every scale has licence + source', true, T.SCALE_LIBRARY.every(s => ['free', 'permission needed', 'public domain', 'verify licence'].indexOf(s.licence) >= 0 && s.source && s.licenceNote));

/* Versioning */
const form = { id: 'crf', version: 1, fields: [{ id: 'age', type: 'numeric' }] };
const noData = T.bumpVersion(form, false);
eq('no data: same version', 1, noData.form.version); eq('no data: nothing frozen', null, noData.frozen);
const withData = T.bumpVersion(form, true);
eq('data: v+1', 2, withData.form.version); eq('data: old frozen v1', 1, withData.frozen.version);
eq('frozen is immutable', true, Object.isFrozen(withData.frozen) && Object.isFrozen(withData.frozen.fields[0]));
const rec = T.stampRecord(form, { age: 30 });
withData.form.fields.push({ id: 'sex', type: 'mcq', options: ['M', 'F'] });
eq('old record keeps v1', 1, rec.formVersion);
eq('old record resolves to v1 fields', 1, T.formForRecord(withData.form, rec).fields.length);
eq('original object untouched', 1, form.fields.length);
const v3 = T.bumpVersion(withData.form, true).form;
eq('v3 history keeps v1 and v2', [1, 2], v3.history.map(h => h.version));

/* Templates */
eq('consent languages', ['en', 'te', 'hi'], Object.keys(T.TEMPLATES.consent));
eq('te/hi marked verify', ['native speaker / IEC', 'native speaker / IEC'], [T.TEMPLATES.consent.te.verify, T.TEMPLATES.consent.hi.verify]);
['en', 'te', 'hi'].forEach(l => eq(l + ' covers all consent elements', T.TEMPLATES.consentElements.map(e => e.id).sort(), T.TEMPLATES.consent[l].pis.map(p => p.el).sort()));
['te', 'hi'].forEach(l => eq(l + ' placeholders match English', T.missingPlaceholders('en', {}).sort(), T.missingPlaceholders(l, {}).sort()));
eq('fill leaves unfilled visible', 'Study X by [[investigatorName]]', T.fillTemplate('Study {{studyTitle}} by {{investigatorName}}', { studyTitle: 'X' }));
eq('protocol has budget + timeline', true, ['timeline', 'budget', 'hypothesis'].every(id => T.TEMPLATES.protocol.some(s => s.id === id && s.guide)));
eq('checklist items all sourced', true, T.CHECKLISTS.iec.concat(T.CHECKLISTS.ctri).every(i => i.item && i.source));

/* QA round 1 */
/* (1) chained skip logic: c depends on b which depends on a */
const chain = { fields: [{ id: 'a', type: 'mcq', options: ['y', 'n'] }, { id: 'b', type: 'mcq', options: ['y', 'n'], showIf: { field: 'a', op: '=', value: 'y' } },
  { id: 'c', type: 'text', required: true, showIf: { field: 'b', op: '=', value: 'y' } }] };
eq('chain: b hidden when a=n', false, T.isShown(chain.fields[1], { a: 'n', b: 'y' }, chain));
eq('chain: c hidden because b hidden', false, T.isShown(chain.fields[2], { a: 'n', b: 'y' }, chain));
eq('chain: validateForm ok when controller hidden', { ok: true, errors: {} }, T.validateForm(chain, { a: 'n', b: 'y' }));
eq('chain: c required when a=y,b=y', { c: 'required' }, T.validateForm(chain, { a: 'y', b: 'y' }).errors);
eq('chain: hidden answers removed', { a: 'n' }, T.resolveVisibility(chain, { a: 'n', b: 'y', c: 'x' }).answers);
const cyc = { fields: [{ id: 'x', type: 'text', showIf: { field: 'y', op: '=', value: '1' } }, { id: 'y', type: 'text', showIf: { field: 'x', op: '=', value: '1' } }] };
eq('cycle guard: no hang, both hidden', { x: false, y: false }, T.resolveVisibility(cyc, { x: '1', y: '1' }).shown);
const chainScore = { fields: [{ id: 'g', type: 'mcq', options: ['y', 'n'] }, { id: 'h', type: 'likert', showIf: { field: 'g', op: '=', value: 'y' } },
  { id: 'k', type: 'likert', showIf: { field: 'h', op: '>', value: 0 } }, { id: 'm', type: 'likert' }], scoring: { method: 'sum', items: ['h', 'k', 'm'] } };
eq('chain: scoring ignores chained-hidden items', 2, T.scoreForm(chainScore, { g: 'n', h: 3, k: 4, m: 2 }).score);

/* (2) numeric strings coerced; non-finite rejected */
eq('2-props string inputs', T.ssTwoProportions({ p1: 0.3, p2: 0.5 }).perGroup, T.ssTwoProportions({ p1: '0.3', p2: '0.5' }).perGroup);
out(Number.isFinite(T.ssTwoProportions({ p1: '0.3', p2: '0.5' }).perGroup), '2-props string result finite', true, true);
eq('2-props CC as string "true"', 107, T.ssTwoProportions({ p1: '0.6', p2: '0.4', continuityCorrection: 'true' }).perGroup);
throws('correlation r="0" rejected', () => T.ssCorrelation({ r: '0' }));
eq('correlation r="0.3"', 85, T.ssCorrelation({ r: '0.3' }).n);
eq('1-prop strings incl. N', 278, T.ssSingleProportion({ p: '0.5', d: '0.05', N: '1000' }).n);
eq('1-prop blank N ignored', 385, T.ssSingleProportion({ p: '0.5', d: '0.05', N: '' }).n);
eq('1-mean strings', 35, T.ssSingleMean({ sd: '15', d: '5' }).n);
eq('2-means strings', 63, T.ssTwoMeans({ sd: '10', delta: '5', alpha: '0.05', power: '0.8' }).perGroup);
throws('2-means sd="abc" rejected', () => T.ssTwoMeans({ sd: 'abc', delta: 5 }));
throws('2-means delta=Infinity rejected', () => T.ssTwoMeans({ sd: 10, delta: Infinity }));
throws('1-prop p=NaN rejected', () => T.ssSingleProportion({ p: NaN, d: 0.05 }));
throws('1-prop missing d rejected', () => T.ssSingleProportion({ p: 0.5 }));
throws('2-props alpha="x" rejected', () => T.ssTwoProportions({ p1: 0.6, p2: 0.4, alpha: 'x' }));
throws('correlation power=1 rejected', () => T.ssCorrelation({ r: 0.3, power: 1 }));

/* (3) history entries frozen */
const h2 = T.bumpVersion(T.bumpVersion(form, true).form, true).form;
eq('history array frozen', true, Object.isFrozen(h2.history));
eq('every history entry deep-frozen', true, h2.history.every(h => Object.isFrozen(h) && Object.isFrozen(h.fields) && Object.isFrozen(h.fields[0])));
try { h2.history[0].fields.push({ id: 'z' }); } catch (e) { /* strict-mode TypeError expected */ }
eq('history v1 cannot be edited', 1, h2.history[0].fields.length);

/* (4) single proportion precision warning */
eq('1-prop no warning p .5 d .05', 0, T.ssSingleProportion({ p: 0.5, d: 0.05 }).warnings.length);
eq('1-prop warns d >= p', 1, T.ssSingleProportion({ p: 0.03, d: 0.05 }).warnings.length);
eq('1-prop warns d >= 1-p', 1, T.ssSingleProportion({ p: 0.97, d: 0.05 }).warnings.length);
eq('1-prop warns d == p', 1, T.ssSingleProportion({ p: 0.05, d: 0.05 }).warnings.length);

console.log(fails ? `${fails} FAILED` : 'ALL PASS');
/* Fix round 1 (security 1): withdrawal data handling, encrypted storage, how to withdraw, grievance contact — all languages */
['en', 'te', 'hi'].forEach(l => { const all = T.TEMPLATES.consent[l].pis.map(p => p.text).join(' ');
  eq(l + ' consent has {{dataOnWithdrawal}} and {{grievanceContact}}', [true, true], [all.includes('{{dataOnWithdrawal}}'), all.includes('{{grievanceContact}}')]);
  eq(l + ' consent: how to withdraw uses investigator phone', true, /\{\{investigatorPhone\}\}\)/.test(T.TEMPLATES.consent[l].pis.find(p => p.el === 'withdrawal').text)); });
eq('en consent states encrypted storage on investigator device', true, /encrypted form on the investigator/.test(T.TEMPLATES.consent.en.pis.find(p => p.el === 'confidentiality').text));
eq('new placeholders listed', [true, true], ['dataOnWithdrawal', 'grievanceContact'].map(k => T.TEMPLATES.placeholders.includes(k)));
