/* Statistics engine tests. Reference values: SciPy (see thesis-stats-ref.py; JSON records the SciPy version).
   Tolerance: relative 1e-6 on p and statistic (≥ 4 significant figures required; we get ~6+).
   Normal-approximation tests (Mann-Whitney asymptotic, Wilcoxon approx) are compared with SciPy's SAME method
   settings (method='asymptotic'/'approx', same continuity and zero handling), so the same tight tolerance applies. */
const S = require('../src/thesis-stats.js');
const REF = require('./thesis-stats-ref.json');
const D = REF.data, R = REF.ref, TB = REF.tables;
let fails = 0, n = 0; const table = [];
const out = (ok, name, e, g) => { n++; console.log((ok ? 'PASS ' : 'FAIL ') + name, '| scipy', e, '| ours', g); if (!ok) { fails++; process.exitCode = 1; } };
const eq3 = (name, e, g) => out(JSON.stringify(e) === JSON.stringify(g), name, JSON.stringify(e), JSON.stringify(g));
const close = (a, b, rel) => Math.abs(a - b) <= rel * Math.max(Math.abs(b), 1e-300) + 1e-14;
function cmp(name, key, r, opt) {
  opt = opt || {}; const ref = R[key], rel = opt.rel || 1e-6;
  out(close(r.p, ref.p, rel), name + ' p', ref.p, r.p);
  const stat = opt.stat ? opt.stat(r) : r.statistic;
  if (opt.skipStat !== true) out(close(stat, ref.stat, rel), name + ' statistic', ref.stat, stat);
  if (ref.df != null && opt.df !== false) { const df = Array.isArray(r.df) ? r.df : r.df; out(JSON.stringify(Array.isArray(df) ? df.map(x => +x.toFixed(6)) : +df.toFixed(6)) === JSON.stringify(Array.isArray(ref.df) ? ref.df.map(x => +x.toFixed(6)) : +ref.df.toFixed(6)), name + ' df', ref.df, df); }
  table.push([name, ref.p, r.p]);
  if (!r.formula || !r.source) out(false, name + ' has formula+source', true, false);
}

/* Distributions */
const dist = REF.dist;
out(close(S.tTwoSided(2.5, 10), dist['t2_2.5_10'], 1e-8), 't two-sided 2.5/10', dist['t2_2.5_10'], S.tTwoSided(2.5, 10));
out(close(S.tTwoSided(1.1, 3.3), dist['t2_1.1_3.3'], 1e-8), 't two-sided fractional df', dist['t2_1.1_3.3'], S.tTwoSided(1.1, 3.3));
out(close(S.tTwoSided(4, 120), dist['t2_4_120'], 1e-7), 't two-sided 4/120', dist['t2_4_120'], S.tTwoSided(4, 120));
out(close(S.fSf(3.2, 2, 27), dist['f_3.2_2_27'], 1e-8), 'F sf 3.2 (2,27)', dist['f_3.2_2_27'], S.fSf(3.2, 2, 27));
out(close(S.fSf(0.7, 4, 9), dist['f_0.7_4_9'], 1e-8), 'F sf 0.7 (4,9)', dist['f_0.7_4_9'], S.fSf(0.7, 4, 9));
out(close(S.chi2Sf(3.84, 1), dist['chi2_3.84_1'], 1e-8), 'chi2 sf 3.84/1', dist['chi2_3.84_1'], S.chi2Sf(3.84, 1));
out(close(S.chi2Sf(11.07, 5), dist['chi2_11.07_5'], 1e-8), 'chi2 sf 11.07/5', dist['chi2_11.07_5'], S.chi2Sf(11.07, 5));
out(close(S.chi2Sf(40, 20), dist['chi2_40_20'], 1e-8), 'chi2 sf 40/20', dist['chi2_40_20'], S.chi2Sf(40, 20));
out(close(S.normSf(1.96), dist['norm_1.96'], 1e-8), 'normal sf 1.96', dist['norm_1.96'], S.normSf(1.96));
out(close(S.normSf(-0.5), dist['norm_-0.5'], 1e-8), 'normal sf -0.5', dist['norm_-0.5'], S.normSf(-0.5));
out(close(S.normSf(4.2), dist['norm_4.2'], 1e-7), 'normal sf 4.2', dist['norm_4.2'], S.normSf(4.2));

/* Descriptive vs numpy (ddof=1, percentile linear) */
const d = S.describe(D.g1.concat(['', null]));
['mean', 'sd', 'median', 'q1', 'q3'].forEach(k => out(close(d[k], REF.desc_g1[k], 1e-12), 'describe ' + k, REF.desc_g1[k], d[k]));
out(d.n === 12 && d.missing === 2, 'describe n / missing', '12/2', d.n + '/' + d.missing);
const fr = S.frequencies(['1', '2', '2', '', '1', '2'], { 1: 'Male', 2: 'Female' });
out(fr.n === 5 && fr.rows[1].count === 3 && Math.abs(fr.rows[1].percent - 60) < 1e-12 && fr.rows[0].label === 'Male' && fr.missing === 1, 'frequencies', '2/3 of 5, 60%', JSON.stringify(fr.rows));
const ct = S.crosstab(['A', 'A', 'B', 'B', 'B', ''], ['y', 'n', 'y', 'y', 'n', 'y']);
out(JSON.stringify(ct.table) === '[[1,1],[1,2]]' && ct.n === 5, 'crosstab', '[[1,1],[1,2]]', JSON.stringify(ct.table));

/* t-tests and Mann-Whitney */
for (const [a, b] of [['g1', 'g2'], ['tieA', 'tieB'], ['smallA', 'smallB']]) {
  cmp(`Student t ${a} vs ${b}`, `student_${a}_${b}`, S.tTestIndependent(D[a], D[b]));
  cmp(`Welch t ${a} vs ${b}`, `welch_${a}_${b}`, S.tTestIndependent(D[a], D[b], { welch: true }));
  cmp(`Mann-Whitney ${a} vs ${b} (asymptotic, no CC)`, `mwu_${a}_${b}`, S.mannWhitney(D[a], D[b], { method: 'asymptotic' }));
  cmp(`Mann-Whitney ${a} vs ${b} (asymptotic, CC)`, `mwucc_${a}_${b}`, S.mannWhitney(D[a], D[b], { method: 'asymptotic', continuity: true }));
}
cmp('Mann-Whitney smallA vs smallB (exact)', 'mwuexact_smallA_smallB', S.mannWhitney(D.smallA, D.smallB, { method: 'exact' }));
cmp('Mann-Whitney nt1 vs nt2 (exact, n 11/10)', 'mwuexact_nt1_nt2', S.mannWhitney(D.nt1, D.nt2, { method: 'exact' }));
out(/normal approximation/.test(S.mannWhitney(D.g1, D.g3, { method: 'exact' }).warnings.join(' ')), 'MWU exact g1/g3 has ties -> asymptotic with warning (SciPy exact ignores ties)', true, true);
out(/normal approximation/.test(S.mannWhitney(D.tieA, D.tieB, { method: 'exact' }).warnings.join(' ')), 'MWU exact with ties falls back with warning', true, true);

/* Paired */
cmp('Paired t pre vs post', 'paired_pre_post', S.tTestPaired(D.pre, D.post));
cmp('Paired t x vs y', 'paired_x_y', S.tTestPaired(D.x, D.y));
for (const zm of ['wilcox', 'pratt']) for (const cc of [0, 1])
  cmp(`Wilcoxon pre vs post (${zm}, CC ${cc})`, `wilcoxon_${zm}_${cc}_pre_post`, S.wilcoxon(D.pre, D.post, { zeroMethod: zm, continuity: !!cc, method: 'asymptotic' }));
cmp('Wilcoxon x vs y (wilcox, no CC)', 'wilcoxon_wilcox_0_x_y', S.wilcoxon(D.x, D.y, { method: 'asymptotic' }));

/* Default method choice = SciPy method='auto' (fix round 1, D2) */
const d2 = S.mannWhitney(D.d2a, D.d2b);
cmp('Mann-Whitney 3 vs 3 auto → exact (D2 example)', 'mwuauto_d2a_d2b', d2, { stat: r => Math.min(r.U1, r.U2) });
out(d2.method === 'exact' && S.fmtP(d2.p) === 'p = 0.100' && /exact/.test(d2.test), 'D2: 10, 12.5, 11 vs 14, 13.5, 16.2 → exact p = 0.100', 'exact, p = 0.100', d2.method + ', ' + S.fmtP(d2.p));
out(/Mann-Whitney U = 0\.0 \(exact\), p = 0\.100\. The difference was not statistically significant/.test(S.draftResults({ kind: 'mwu', result: d2, label: 'x', groupLabels: ['A', 'B'] }).text), 'D2: draft names the exact method', 'U = 0.0 (exact), p = 0.100', S.draftResults({ kind: 'mwu', result: d2, label: 'x', groupLabels: ['A', 'B'] }).text);
cmp('Mann-Whitney smallA vs smallB auto → exact', 'mwuauto_smallA_smallB', S.mannWhitney(D.smallA, D.smallB), { stat: r => Math.min(r.U1, r.U2) });
const mw58 = S.mannWhitney(D.smallA, D.g1);
cmp('Mann-Whitney 5 vs 12 auto → exact (one group ≤ 8)', 'mwuauto_smallA_g1', mw58, { stat: r => r.U1 });
out(S.mannWhitney(D.tieA, D.tieB).method === 'asymptotic' && /normal approximation/.test(S.mannWhitney(D.tieA, D.tieB).test), 'Mann-Whitney auto with ties → normal approximation, labelled', 'asymptotic', S.mannWhitney(D.tieA, D.tieB).test);
const w1 = S.wilcoxon(D.w1, D.w2);
cmp('Wilcoxon n=10 no ties auto → exact', 'wilcoxonauto_w1_w2', w1);
out(w1.method === 'exact' && w1.z === null, 'Wilcoxon exact labelled, no z', 'exact', w1.method);
cmp('Wilcoxon n=12 tied ranks auto → exact enumeration (SciPy permutation)', 'wilcoxonauto_x_y', S.wilcoxon(D.x, D.y));
cmp('Wilcoxon n=30 no ties auto → exact', 'wilcoxonauto_w30', S.wilcoxon(D.w30a, D.w30b));
out(S.wilcoxon(D.pre, D.post).method === 'asymptotic', 'Wilcoxon n=22 with ties/zeros → normal approximation', 'asymptotic', S.wilcoxon(D.pre, D.post).method);

/* fmtP near alpha (D3) */
eq3('fmtP keeps side of alpha', ['p = 0.0495', 'p = 0.050', 'p = 0.04996', 'p = 0.051', 'p = 0.00995', 'p < 0.001', 'p = 0.100'], [S.fmtP(0.0495), S.fmtP(0.0501), S.fmtP(0.04996), S.fmtP(0.0505), S.fmtP(0.00995, 0.01), S.fmtP(0.0004), S.fmtP(0.1)]);
out(/p = 0\.0495\. The difference was statistically significant/.test(S.draftResults({ kind: 'ttest', result: Object.assign(S.tTestIndependent(D.g1, D.g2), { p: 0.0495 }), groupLabels: ['A', 'B'] }).text), 'draft: p = 0.0495 is shown with 4 decimals and called significant', 'p = 0.0495 … significant', '');

/* ANOVA / Kruskal-Wallis */
cmp('ANOVA g1/g2/g3', 'anova_g123', S.anova([D.g1, D.g2, D.g3]));
cmp('ANOVA tieA/tieB', 'anova_ties', S.anova([D.tieA, D.tieB]));
cmp('Kruskal-Wallis g1/g2/g3', 'kruskal_g123', S.kruskal([D.g1, D.g2, D.g3]));
cmp('Kruskal-Wallis with ties', 'kruskal_ties', S.kruskal([D.tieA, D.tieB, D.y2]));

/* Correlation */
for (const [a, b] of [['x', 'y'], ['x', 'y2'], ['pre', 'post']]) {
  cmp(`Pearson ${a}~${b}`, `pearson_${a}_${b}`, S.pearson(D[a], D[b]));
  cmp(`Spearman ${a}~${b}`, `spearman_${a}_${b}`, S.spearman(D[a], D[b]));
}

/* Chi-square / Fisher */
for (const k of ['t2x2', 't2x3', 't3x3', 'tsmall', 'tlow']) {
  cmp(`Chi-square ${k}`, `chi_${k}`, S.chiSquare(TB[k]));
  if (TB[k].length === 2 && TB[k][0].length === 2) {
    cmp(`Chi-square Yates ${k}`, `yates_${k}`, S.chiSquare(TB[k], { yates: true }));
    cmp(`Fisher ${k}`, `fisher_${k}`, S.fisherExact(TB[k]));
  }
}
for (const k of ['fisherA', 'fisherB', 'fisherC']) cmp(`Fisher ${k}`, `fisher_${k}`, S.fisherExact(TB[k]), { skipStat: k === 'fisherB' });
out(S.chiSquare(TB.tsmall).warnings.some(w => /Fisher/.test(w)), 'chi-square warns >20% expected <5', true, true);
out(S.chiSquare(TB.t2x2).warnings.length === 0, 'chi-square no warning when expected counts fine', 0, S.chiSquare(TB.t2x2).warnings.length);
let threw = false; try { S.chiSquare([[0, 0], [1, 2]]); } catch (e) { threw = true; } out(threw, 'chi-square rejects empty row', true, threw);

/* Results draft (numbers only) */
const chi = S.chiSquare([[12, 18], [6, 24]]);
const dr = S.draftResults({ kind: 'chi', result: chi, groupLabels: ['Group A', 'Group B'], outcomeLevel: 'relapse' });
out(dr.label === 'Draft — edit in your own words' && /Group A \(12\/30, 40\.0%\)/.test(dr.text) && /χ²\(1\) = 2\.86/.test(dr.text) && /not statistically significant at α = 0\.05/.test(dr.text), 'draft: chi-square sentence', 'Group A (12/30, 40.0%) … χ²(1) = 2.86', dr.text);
const dd = S.draftResults({ kind: 'describe', desc: S.describe([30, 40, 50]), label: 'age', unit: 'years' });
out(/^Mean age was 40\.0 ± 10\.0 years \(n = 3\)/.test(dd.text), 'draft: descriptive sentence', 'Mean age was 40.0 ± 10.0 years (n = 3)', dd.text);
const dt = S.draftResults({ kind: 'ttest', result: S.tTestIndependent(D.g1, D.g3), label: 'score', groupLabels: ['A', 'B'] });
out(/t\(18\) = -?\d+\.\d\d, p (=|<) 0\.\d+/.test(dt.text) && /statistically significant/.test(dt.text), 'draft: t-test sentence', 't(18) = …', dt.text);
out(S.fmtP(0.0004) === 'p < 0.001' && S.fmtP(0.0456) === 'p = 0.046', 'fmtP', 'p < 0.001 / p = 0.046', S.fmtP(0.0004) + ' / ' + S.fmtP(0.0456));

console.log('\nSummary (test | SciPy p | ours):'); table.forEach(r => console.log('  ' + r[0].padEnd(46), String(r[1].toPrecision(8)).padEnd(14), r[2].toPrecision(8)));
console.log(`\n${n - fails}/${n} passed (SciPy ${REF.scipy})`);
