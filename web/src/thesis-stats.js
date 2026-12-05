/* Thesis Studio statistics engine (part 2). Plain JS, no DOM, no network, no libraries.
   Every test returns {test, statName, statistic, df, p, formula, source, warnings, ...detail}.
   p-values are checked against SciPy in web/test/thesis-stats.test.js. The app calculates; it does not interpret
   beyond "significant / not significant at the chosen alpha". */

const ThesisStats = (function () {
'use strict';
const SRC = {
  altman: 'Altman DG. Practical Statistics for Medical Research. London: Chapman & Hall; 1991.',
  armitage: 'Armitage P, Berry G, Matthews JNS. Statistical Methods in Medical Research. 4th ed. Oxford: Blackwell Science; 2002.',
  siegel: 'Siegel S, Castellan NJ Jr. Nonparametric Statistics for the Behavioral Sciences. 2nd ed. New York: McGraw-Hill; 1988.',
  welch: 'Welch BL. The generalization of "Student\'s" problem when several different population variances are involved. Biometrika. 1947;34(1-2):28-35.',
  agresti: 'Agresti A. Categorical Data Analysis. 3rd ed. Hoboken (NJ): Wiley; 2013. Section 3.5 (Fisher exact test).',
  cochran: 'Cochran WG. Some methods for strengthening the common χ² tests. Biometrics. 1954;10(4):417-51.',
  nr: 'Press WH, Teukolsky SA, Vetterling WT, Flannery BP. Numerical Recipes: The Art of Scientific Computing. 3rd ed. Cambridge University Press; 2007. Ch. 6 (incomplete gamma and beta functions).',
  hyndman: 'Hyndman RJ, Fan Y. Sample quantiles in statistical packages. Am Stat. 1996;50(4):361-5 (type 7, the R and Excel QUARTILE.INC default).'
};

/* ---------- Special functions ---------- */
const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1; let a = LANCZOS[0]; const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += LANCZOS[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
const EPS = 1e-15, FPMIN = 1e-300;
/* Regularized lower incomplete gamma P(a,x) and upper Q(a,x) (Numerical Recipes 6.2). */
function gammaP(a, x) { if (x <= 0) return 0; return x < a + 1 ? gser(a, x) : 1 - gcf(a, x); }
function gammaQ(a, x) { if (x <= 0) return 1; return x < a + 1 ? 1 - gser(a, x) : gcf(a, x); }
function gser(a, x) {
  let ap = a, sum = 1 / a, del = sum;
  for (let n = 0; n < 10000; n++) { ap += 1; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * EPS) break; }
  return sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
}
function gcf(a, x) {
  let b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
  for (let i = 1; i < 10000; i++) {
    const an = -i * (i - a); b += 2;
    d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < EPS) break;
  }
  return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
}
/* Regularized incomplete beta I_x(a,b) (Numerical Recipes 6.4, Lentz continued fraction). */
function betaI(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(x, a, b) / a : 1 - bt * betacf(1 - x, b, a) / b;
}
function betacf(x, a, b) {
  const qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < FPMIN) d = FPMIN; d = 1 / d; let h = d;
  for (let m = 1; m < 10000; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}
/* Distributions (upper tails, which is what p-values need) */
const normSf = z => z < 0 ? 1 - normSf(-z) : 0.5 * gammaQ(0.5, z * z / 2);   /* erfc(z/√2)/2 */
const normCdf = z => 1 - normSf(z);
const tTwoSided = (t, df) => betaI(df / (df + t * t), df / 2, 0.5);
const fSf = (F, d1, d2) => F <= 0 ? 1 : betaI(d2 / (d2 + d1 * F), d2 / 2, d1 / 2);
const chi2Sf = (x, df) => x <= 0 ? 1 : gammaQ(df / 2, x / 2);

/* ---------- Helpers ---------- */
const num = v => (v === '' || v === null || v === undefined || (typeof v === 'string' && v.trim() === '')) ? NaN : Number(v);
const clean = xs => (xs || []).map(num).filter(Number.isFinite);
const sum = xs => xs.reduce((a, b) => a + b, 0);
const mean = xs => sum(xs) / xs.length;
function variance(xs) { const m = mean(xs); return sum(xs.map(x => (x - m) * (x - m))) / (xs.length - 1); }
const sd = xs => Math.sqrt(variance(xs));
function quantile7(sorted, q) { const h = (sorted.length - 1) * q, lo = Math.floor(h); return sorted[lo] + (h - lo) * ((sorted[Math.min(lo + 1, sorted.length - 1)]) - sorted[lo]); }
/* Average ranks (1-based) with tie groups. */
function rank(xs) {
  const idx = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = new Array(xs.length), ties = [];
  for (let i = 0; i < idx.length;) {
    let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
    const avg = (i + j + 2) / 2; for (let k = i; k <= j; k++) r[idx[k][1]] = avg;
    if (j > i) ties.push(j - i + 1); i = j + 1;
  }
  return { ranks: r, ties };
}
const tieSum = ties => sum(ties.map(t => t * t * t - t));
const need = (ok, msg) => { if (!ok) throw new RangeError(msg); };
const result = o => Object.assign({ df: null, warnings: [] }, o);

/* ---------- Descriptive ---------- */
function describe(values) {
  const xs = clean(values).sort((a, b) => a - b), n = xs.length, missing = (values || []).length - n;
  if (!n) return { n: 0, missing, mean: null, sd: null, median: null, q1: null, q3: null, iqr: null, min: null, max: null };
  const q1 = quantile7(xs, 0.25), q3 = quantile7(xs, 0.75);
  return { n, missing, mean: mean(xs), sd: n > 1 ? sd(xs) : null, se: n > 1 ? sd(xs) / Math.sqrt(n) : null, median: quantile7(xs, 0.5), q1, q3, iqr: q3 - q1, min: xs[0], max: xs[n - 1],
    formula: 'Mean = Σx / n; SD = √(Σ(x − x̄)² / (n − 1)); quartiles by linear interpolation (Hyndman–Fan type 7)', source: SRC.altman + ' ' + SRC.hyndman };
}
/* Frequencies of a categorical variable. labels: optional {code: label}. Blank values counted as missing. */
function frequencies(values, labels) {
  const counts = new Map(); let missing = 0;
  (values || []).forEach(v => { if (v === '' || v === null || v === undefined) { missing++; return; } const k = String(v); counts.set(k, (counts.get(k) || 0) + 1); });
  const n = sum([...counts.values()]);
  const keys = [...counts.keys()].sort((a, b) => (isFinite(a) && isFinite(b)) ? a - b : a.localeCompare(b));
  return { n, missing, rows: keys.map(k => ({ value: k, label: labels && labels[k] != null ? labels[k] : k, count: counts.get(k), percent: n ? counts.get(k) / n * 100 : 0 })) };
}
/* Cross-tab: two parallel arrays → {rowLevels, colLevels, table} (rows = first variable). Pairs with any blank dropped. */
function crosstab(a, b) {
  const pairs = []; for (let i = 0; i < Math.min(a.length, b.length); i++) { if (a[i] === '' || a[i] == null || b[i] === '' || b[i] == null) continue; pairs.push([String(a[i]), String(b[i])]); }
  const srt = arr => [...new Set(arr)].sort((x, y) => (isFinite(x) && isFinite(y)) ? x - y : x.localeCompare(y));
  const R = srt(pairs.map(p => p[0])), C = srt(pairs.map(p => p[1]));
  const table = R.map(() => C.map(() => 0)); pairs.forEach(([r, c]) => table[R.indexOf(r)][C.indexOf(c)]++);
  return { rowLevels: R, colLevels: C, table, n: pairs.length };
}

/* ---------- Chi-square (Pearson) ---------- */
function chiSquare(table, opts) {
  opts = opts || {};
  need(Array.isArray(table) && table.length >= 2 && table[0].length >= 2, 'chi-square needs at least a 2 × 2 table');
  const R = table.length, C = table[0].length, rs = table.map(sum), cs = table[0].map((_, j) => sum(table.map(r => r[j]))), N = sum(rs);
  need(N > 0 && rs.every(x => x > 0) && cs.every(x => x > 0), 'every row and column needs at least one observation');
  const expected = table.map((r, i) => r.map((_, j) => rs[i] * cs[j] / N));
  const yates = R === 2 && C === 2 && !!opts.yates;
  let x2 = 0;
  table.forEach((r, i) => r.forEach((o, j) => { const e = expected[i][j]; let d = Math.abs(o - e); if (yates) d = Math.max(0, d - 0.5); x2 += d * d / e; }));
  const df = (R - 1) * (C - 1), cells = R * C, low = expected.flat().filter(e => e < 5).length, warnings = [];
  if (low / cells > 0.2) warnings.push(`${low} of ${cells} expected counts (${Math.round(low / cells * 100)}%) are below 5 — chi-square may be unreliable${R === 2 && C === 2 ? '; use Fisher exact test' : '; consider merging categories or an exact test'}.`);
  if (expected.flat().some(e => e < 1)) warnings.push('At least one expected count is below 1.');
  return result({ test: yates ? 'Chi-square test with Yates continuity correction' : 'Pearson chi-square test', statName: 'χ²', statistic: x2, df, p: chi2Sf(x2, df), expected, observed: table, N, warnings,
    formula: yates ? 'χ² = Σ (|O − E| − 0.5)² / E, E = row total × column total / N; df = 1' : 'χ² = Σ (O − E)² / E, E = row total × column total / N; df = (r − 1)(c − 1)',
    source: SRC.altman + ' Ch. 10. ' + SRC.cochran });
}

/* ---------- Fisher exact 2 × 2, two-sided (sum of tables no more likely than observed) ---------- */
function fisherExact(table) {
  need(table && table.length === 2 && table[0].length === 2 && table[1].length === 2, 'Fisher exact test here needs a 2 × 2 table');
  const [[a, b], [c, d]] = table, r1 = a + b, r2 = c + d, c1 = a + c, N = r1 + r2;
  need(N > 0, 'empty table');
  const lf = k => lgamma(k + 1), base = lf(r1) + lf(r2) + lf(c1) + lf(N - c1) - lf(N);
  const pmf = x => Math.exp(base - lf(x) - lf(r1 - x) - lf(c1 - x) - lf(r2 - c1 + x));
  const lo = Math.max(0, c1 - r2), hi = Math.min(r1, c1), pObs = pmf(a);
  let p = 0; for (let x = lo; x <= hi; x++) { const px = pmf(x); if (px <= pObs * (1 + 1e-7)) p += px; }
  const or = (b * c) === 0 ? (a * d === 0 ? NaN : Infinity) : (a * d) / (b * c);
  return result({ test: 'Fisher exact test (two-sided)', statName: 'OR', statistic: or, p: Math.min(1, p), observed: table, N,
    formula: 'P(table) = (r1! r2! c1! c2!) / (N! a! b! c! d!); two-sided p = Σ P over tables with P ≤ P(observed)', source: SRC.agresti + ' ' + SRC.armitage });
}

/* ---------- t-tests ---------- */
function tTestIndependent(x, y, opts) {
  opts = opts || {}; const a = clean(x), b = clean(y), welch = !!opts.welch;
  need(a.length >= 2 && b.length >= 2, 'each group needs at least 2 values');
  const n1 = a.length, n2 = b.length, m1 = mean(a), m2 = mean(b), v1 = variance(a), v2 = variance(b);
  let t, df, se;
  if (welch) { se = Math.sqrt(v1 / n1 + v2 / n2); t = (m1 - m2) / se; df = Math.pow(v1 / n1 + v2 / n2, 2) / (Math.pow(v1 / n1, 2) / (n1 - 1) + Math.pow(v2 / n2, 2) / (n2 - 1)); }
  else { const sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2); se = Math.sqrt(sp2 * (1 / n1 + 1 / n2)); t = (m1 - m2) / se; df = n1 + n2 - 2; }
  need(se > 0, 'both groups have zero variance');
  return result({ test: welch ? "Welch's t-test (unequal variances)" : "Student's independent t-test (equal variances)", statName: 't', statistic: t, df, p: tTwoSided(t, df),
    groups: [{ n: n1, mean: m1, sd: Math.sqrt(v1) }, { n: n2, mean: m2, sd: Math.sqrt(v2) }], meanDiff: m1 - m2,
    formula: welch ? 't = (x̄1 − x̄2) / √(s1²/n1 + s2²/n2); df (Welch–Satterthwaite) = (s1²/n1 + s2²/n2)² / [(s1²/n1)²/(n1−1) + (s2²/n2)²/(n2−1)]'
      : 't = (x̄1 − x̄2) / (sp √(1/n1 + 1/n2)), sp² = [(n1−1)s1² + (n2−1)s2²] / (n1 + n2 − 2); df = n1 + n2 − 2',
    source: welch ? SRC.welch + ' ' + SRC.armitage : SRC.altman + ' Ch. 9.' });
}
function tTestPaired(x, y) {
  need(x.length === y.length, 'paired test needs two columns of equal length');
  const d = []; for (let i = 0; i < x.length; i++) { const a = num(x[i]), b = num(y[i]); if (Number.isFinite(a) && Number.isFinite(b)) d.push(a - b); }
  need(d.length >= 2, 'need at least 2 complete pairs');
  const n = d.length, md = mean(d), sdd = sd(d); need(sdd > 0, 'all differences are identical');
  const t = md / (sdd / Math.sqrt(n)), df = n - 1;
  return result({ test: 'Paired t-test', statName: 't', statistic: t, df, p: tTwoSided(t, df), n, meanDiff: md, sdDiff: sdd,
    formula: 't = d̄ / (s_d / √n), d = first − second for each pair; df = n − 1', source: SRC.altman + ' Ch. 9.' });
}

/* ---------- Mann-Whitney U ---------- */
/* Exact null distribution (no ties): count of arrangements with U = u, by recursion on (m, n). */
/* Exact null distribution of U (no ties): coefficients of the Gaussian binomial [m+n choose m]_q. */
function mwuCounts(m, n) {
  if (m > n) { const t = m; m = n; n = t; }
  const c = new Float64Array(m * n + m + 1); c[0] = 1; let deg = 0;
  for (let i = 1; i <= m; i++) {
    const a = n + i, top = deg + a;
    for (let k = top; k >= a; k--) c[k] -= c[k - a];   /* multiply by (1 − q^(n+i)) */
    for (let k = i; k <= top; k++) c[k] += c[k - i];   /* divide by (1 − q^i): Q[k] = P[k] + Q[k − i] */
    deg = top - i;
  }
  return c.subarray(0, m * n + 1);
}
/* Method rule = SciPy mannwhitneyu(method='auto'): exact when there are no ties and at least one group has ≤ 8 values. */
const mwuAuto = (n1, n2, ties) => (n1 > 8 && n2 > 8) || ties ? 'asymptotic' : 'exact';
function mannWhitney(x, y, opts) {
  opts = opts || {}; const a = clean(x), b = clean(y), n1 = a.length, n2 = b.length;
  need(n1 >= 1 && n2 >= 1, 'each group needs at least 1 value');
  const { ranks, ties } = rank(a.concat(b)), R1 = sum(ranks.slice(0, n1)), U1 = R1 - n1 * (n1 + 1) / 2, U2 = n1 * n2 - U1, N = n1 + n2;
  const mu = n1 * n2 / 2, sigma = Math.sqrt(n1 * n2 / 12 * ((N + 1) - tieSum(ties) / (N * (N - 1))));
  const warnings = [];
  let method = opts.method || 'auto', p, z = null;
  if (method === 'auto') method = mwuAuto(n1, n2, ties.length > 0);
  if (method === 'exact' && (ties.length || n1 * n2 > 250000)) { warnings.push('Exact p not available (' + (ties.length ? 'tied values' : 'groups too large') + '); normal approximation used.'); method = 'asymptotic'; }
  if (method === 'exact') {
    const c = mwuCounts(n1, n2), U = Math.max(U1, U2); let tot = 0, ge = 0;
    for (let k = 0; k < c.length; k++) { tot += c[k]; if (k >= U - 1e-9) ge += c[k]; }
    p = Math.min(1, 2 * ge / tot);
  } else {
    need(sigma > 0, 'all values are identical');
    const U = Math.max(U1, U2), cc = opts.continuity ? 0.5 : 0;
    z = (U - mu - cc) / sigma; p = Math.min(1, 2 * normSf(z));
    if (n1 < 10 || n2 < 10) warnings.push('Small groups with tied values: the normal approximation is rough.');
  }
  const methodLabel = method === 'exact' ? 'exact' : 'normal approximation' + (ties.length ? ', tie-corrected' : '') + (opts.continuity ? ', continuity-corrected' : '');
  return result({ test: 'Mann-Whitney U test (' + methodLabel + ')', statName: 'U', statistic: U1, U1, U2, z, p, n1, n2, method, methodLabel, warnings,
    medians: [describe(a).median, describe(b).median],
    formula: method === 'exact' ? 'U1 = R1 − n1(n1+1)/2; exact two-sided p = 2 × P(U ≥ max(U1, U2)) from the permutation distribution of U (no ties)'
      : 'U1 = R1 − n1(n1+1)/2; z = (U − n1n2/2' + (opts.continuity ? ' − 0.5' : '') + ') / √[(n1n2/12)((N+1) − Σ(t³−t)/(N(N−1)))]',
    source: SRC.siegel + ' ' + SRC.altman + ' Ch. 9.' });
}

/* ---------- Wilcoxon signed-rank ---------- */
/* Two-sided p from the full sign-flip distribution of W+ over the given ranks (exact; handles tied ranks). */
function wilcoxonEnumP(rk, wplus) {
  const n = rk.length, scale = 2;  /* ranks are multiples of 0.5 */
  const R = rk.map(r => Math.round(r * scale)), max = R.reduce((a, b) => a + b, 0), c = new Float64Array(max + 1); c[0] = 1;
  let hi = 0; R.forEach(r => { for (let k = hi; k >= 0; k--) if (c[k]) c[k + r] += c[k]; hi += r; });
  const w = Math.round(wplus * scale), tot = Math.pow(2, n); let le = 0, ge = 0;
  for (let k = 0; k <= max; k++) { if (k <= w) le += c[k]; if (k >= w) ge += c[k]; }
  return Math.min(1, 2 * Math.min(le, ge) / tot);
}
/* Method rule = SciPy wilcoxon(method='auto'): exact when n ≤ 50 with no ties and no zero differences;
   with ties (no zeros) and n ≤ 13 the full sign-flip distribution is enumerated (SciPy uses an exhaustive permutation test);
   otherwise the normal approximation. */
function wilcoxon(x, y, opts) {
  opts = opts || {}; const zero = opts.zeroMethod || 'wilcox';
  need(x.length === y.length, 'paired test needs two columns of equal length');
  let d = []; for (let i = 0; i < x.length; i++) { const a = num(x[i]), b = num(y[i]); if (Number.isFinite(a) && Number.isFinite(b)) d.push(a - b); }
  const nAll = d.length, zeros = d.filter(v => v === 0).length;
  if (zero === 'wilcox') d = d.filter(v => v !== 0);
  need(d.filter(v => v !== 0).length >= 1, 'all differences are zero');
  const { ranks } = rank(d.map(Math.abs)), n = d.length;
  let Wp = 0, Wm = 0; d.forEach((v, i) => { if (v > 0) Wp += ranks[i]; else if (v < 0) Wm += ranks[i]; });
  let mu = n * (n + 1) / 4, v2 = n * (n + 1) * (2 * n + 1) / 24;
  const n0 = zero === 'pratt' ? zeros : 0;
  if (n0) { mu -= n0 * (n0 + 1) / 4; v2 -= n0 * (n0 + 1) * (2 * n0 + 1) / 24; }
  const nzRanks = ranks.filter((_, i) => d[i] !== 0), cnt = new Map(); nzRanks.forEach(r => cnt.set(r, (cnt.get(r) || 0) + 1));
  const ties = [...cnt.values()].filter(t => t > 1);
  v2 -= tieSum(ties) / 48;
  let method = opts.method || 'auto';
  if (method === 'auto') method = nAll > 50 ? 'asymptotic' : (!ties.length && !zeros) ? 'exact' : (!zeros && nAll <= 13) ? 'enumerated' : 'asymptotic';
  if ((method === 'exact' || method === 'enumerated') && (zeros || n > 25 && ties.length)) method = 'asymptotic';
  const T = Math.min(Wp, Wm), warnings = []; let p, z = null;
  if (method === 'exact' || method === 'enumerated') { p = wilcoxonEnumP(nzRanks, Wp); if (ties.length) method = 'enumerated'; }
  else {
    const cc = opts.continuity ? 0.5 * Math.sign(T - mu) : 0; z = (T - mu - cc) / Math.sqrt(v2); p = Math.min(1, 2 * normSf(Math.abs(z)));
    if (n < 20) warnings.push('Fewer than 20 non-zero differences with ties or zeros: the normal approximation is rough.');
  }
  if (zeros) warnings.push(`${zeros} zero difference(s) ${zero === 'wilcox' ? 'dropped (Wilcoxon method)' : 'kept and ranked (Pratt method)'}.`);
  const methodLabel = method === 'exact' ? 'exact' : method === 'enumerated' ? 'exact, all sign permutations (tied ranks)' : 'normal approximation' + (ties.length ? ', tie-corrected' : '') + (opts.continuity ? ', continuity-corrected' : '');
  return result({ test: 'Wilcoxon signed-rank test (' + methodLabel + ')', statName: 'W', statistic: T, Wplus: Wp, Wminus: Wm, z, p, n, nPairs: nAll, zeros, method, methodLabel, warnings,
    formula: method === 'asymptotic' ? 'W = smaller of W+ and W−; z = (W − n(n+1)/4) / √[n(n+1)(2n+1)/24 − Σ(t³−t)/48]' : 'W = smaller of W+ and W−; exact two-sided p = 2 × min(P(W+ ≤ w), P(W+ ≥ w)) over all 2ⁿ sign assignments of the ranks',
    source: SRC.siegel + ' ' + SRC.altman + ' Ch. 9.' });
}

/* ---------- One-way ANOVA ---------- */
function anova(groups) {
  const gs = groups.map(clean).filter(g => g.length); need(gs.length >= 2, 'ANOVA needs at least 2 groups with data');
  const N = sum(gs.map(g => g.length)), k = gs.length, grand = sum(gs.map(sum)) / N;
  const ssb = sum(gs.map(g => g.length * Math.pow(mean(g) - grand, 2))), ssw = sum(gs.map(g => { const m = mean(g); return sum(g.map(x => (x - m) * (x - m))); }));
  const df1 = k - 1, df2 = N - k; need(df2 > 0 && ssw > 0, 'not enough within-group variation');
  const F = (ssb / df1) / (ssw / df2);
  return result({ test: 'One-way ANOVA', statName: 'F', statistic: F, df: [df1, df2], p: fSf(F, df1, df2), ssBetween: ssb, ssWithin: ssw,
    groups: gs.map(g => ({ n: g.length, mean: mean(g), sd: g.length > 1 ? sd(g) : null })),
    formula: 'F = [SS_between / (k − 1)] / [SS_within / (N − k)]', source: SRC.altman + ' Ch. 9. ' + SRC.armitage });
}

/* ---------- Kruskal-Wallis ---------- */
function kruskal(groups) {
  const gs = groups.map(clean).filter(g => g.length); need(gs.length >= 2, 'Kruskal-Wallis needs at least 2 groups with data');
  const all = gs.flat(), N = all.length, { ranks, ties } = rank(all);
  let off = 0, H = 0; gs.forEach(g => { const R = sum(ranks.slice(off, off + g.length)); H += R * R / g.length; off += g.length; });
  H = 12 / (N * (N + 1)) * H - 3 * (N + 1);
  const corr = 1 - tieSum(ties) / (N * N * N - N); need(corr > 0, 'all values are identical');
  H /= corr; const df = gs.length - 1;
  return result({ test: 'Kruskal-Wallis test' + (ties.length ? ' (tie-corrected)' : ''), statName: 'H', statistic: H, df, p: chi2Sf(H, df), medians: gs.map(g => describe(g).median),
    formula: 'H = [12 / (N(N+1)) Σ Ri²/ni − 3(N+1)] / [1 − Σ(t³−t)/(N³−N)]; df = k − 1', source: SRC.siegel });
}

/* ---------- Correlation ---------- */
function pairs(x, y) { const a = [], b = []; for (let i = 0; i < Math.min(x.length, y.length); i++) { const u = num(x[i]), v = num(y[i]); if (Number.isFinite(u) && Number.isFinite(v)) { a.push(u); b.push(v); } } return [a, b]; }
function rOf(a, b) { const ma = mean(a), mb = mean(b); let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < a.length; i++) { sxy += (a[i] - ma) * (b[i] - mb); sxx += (a[i] - ma) ** 2; syy += (b[i] - mb) ** 2; } need(sxx > 0 && syy > 0, 'a variable is constant'); return Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy))); }
function corrP(r, n) { if (Math.abs(r) === 1) return 0; const t = r * Math.sqrt((n - 2) / (1 - r * r)); return tTwoSided(t, n - 2); }
function pearson(x, y) {
  const [a, b] = pairs(x, y), n = a.length; need(n >= 3, 'need at least 3 complete pairs');
  const r = rOf(a, b);
  return result({ test: 'Pearson correlation', statName: 'r', statistic: r, df: n - 2, n, p: corrP(r, n),
    formula: 'r = Σ(x − x̄)(y − ȳ) / √[Σ(x − x̄)² Σ(y − ȳ)²]; t = r √((n − 2)/(1 − r²)), df = n − 2', source: SRC.altman + ' Ch. 11.' });
}
function spearman(x, y) {
  const [a, b] = pairs(x, y), n = a.length; need(n >= 3, 'need at least 3 complete pairs');
  const rho = rOf(rank(a).ranks, rank(b).ranks), warnings = n < 10 ? ['Fewer than 10 pairs: the t approximation for the p-value is rough.'] : [];
  return result({ test: 'Spearman rank correlation', statName: 'ρ', statistic: rho, df: n - 2, n, p: corrP(rho, n), warnings,
    formula: 'ρ = Pearson r of the ranks (ties get average ranks); t = ρ √((n − 2)/(1 − ρ²)), df = n − 2', source: SRC.altman + ' Ch. 11. ' + SRC.siegel });
}

/* ---------- Formatting + plain-sentence results draft ---------- */
/* p to 3 decimals; if rounding would put p on the other side of alpha (e.g. 0.0495 → "0.050"), add significant digits. */
function fmtP(p, alpha) {
  if (p == null || !isFinite(p)) return 'p = n/a'; if (p < 0.001) return 'p < 0.001';
  const a = alpha || 0.05; let t = p.toFixed(3);
  for (let sd = 3; sd <= 8 && (Number(t) < a) !== (p < a); sd++) t = String(Number(p.toPrecision(sd)));
  if ((Number(t) < a) !== (p < a)) t = String(p);
  return 'p = ' + t;
}
const f1 = x => (x == null || !isFinite(x)) ? 'n/a' : (Math.round(x * 10) / 10).toFixed(1);
const f2 = x => (x == null || !isFinite(x)) ? 'n/a' : (Math.round(x * 100) / 100).toFixed(2);
const pct = (k, n) => n ? f1(k / n * 100) + '%' : 'n/a';
function dfText(r) { if (r.df == null) return ''; if (Array.isArray(r.df)) return '(' + r.df.join(', ') + ')'; return '(' + (Number.isInteger(r.df) ? r.df : f2(r.df)) + ')'; }
function statLine(r, a) { return `${r.statName}${dfText(r)} = ${r.statName === 'OR' && !isFinite(r.statistic) ? '∞' : f2(r.statistic)}, ${fmtP(r.p, a)}`; }
function sigText(p, alpha) { return p < alpha ? `statistically significant at α = ${alpha}` : `not statistically significant at α = ${alpha}`; }
/* spec: {kind, alpha, label, unit, groupLabels:[], outcomeLevel, result, desc, freq}. Returns {label, sentences:[]}. Numbers only. */
function draftResults(spec) {
  const a = spec.alpha || 0.05, L = spec.label || 'the variable', u = spec.unit ? ' ' + spec.unit : '', G = spec.groupLabels || ['group 1', 'group 2'], r = spec.result, S = [];
  switch (spec.kind) {
    case 'describe': { const d = spec.desc; S.push(`Mean ${L} was ${f1(d.mean)} ± ${f1(d.sd)}${u} (n = ${d.n}); median ${f1(d.median)} (IQR ${f1(d.q1)}–${f1(d.q3)}), range ${f1(d.min)}–${f1(d.max)}.`); break; }
    case 'freq': { const fr = spec.freq; S.push(`Of ${fr.n} participants, ` + fr.rows.map(x => `${x.count} (${f1(x.percent)}%) were ${x.label}`).join(', ') + '.'); break; }
    case 'chi': case 'fisher': {
      const t = r.observed, lvl = spec.outcomeLevel || 'the outcome';
      const rowsTxt = t.map((row, i) => `${G[i] || 'group ' + (i + 1)} (${row[0]}/${sum(row)}, ${pct(row[0], sum(row))})`);
      S.push(`The proportion with ${lvl} was ${rowsTxt.join(' and ')}; ${r.test.replace(/ \(two-sided\)/, '')}${r.statName === 'χ²' ? ': ' + statLine(r, a) : ': ' + fmtP(r.p, a)}.`);
      S.push(`The difference was ${sigText(r.p, a)}.`); break;
    }
    case 'ttest': case 'welch': {
      const g = r.groups; S.push(`Mean ${L} was ${f1(g[0].mean)} ± ${f1(g[0].sd)}${u} in ${G[0]} (n = ${g[0].n}) and ${f1(g[1].mean)} ± ${f1(g[1].sd)}${u} in ${G[1]} (n = ${g[1].n}); ${r.test}: ${statLine(r, a)}.`);
      S.push(`The difference was ${sigText(r.p, a)}.`); break;
    }
    case 'paired': S.push(`The mean paired difference in ${L} was ${f1(r.meanDiff)} ± ${f1(r.sdDiff)}${u} (n = ${r.n} pairs); paired t-test: ${statLine(r, a)}. The change was ${sigText(r.p, a)}.`); break;
    case 'mwu': S.push(`Median ${L} was ${f1(r.medians[0])}${u} in ${G[0]} (n = ${r.n1}) and ${f1(r.medians[1])}${u} in ${G[1]} (n = ${r.n2}); Mann-Whitney U = ${f1(r.statistic)} (${r.methodLabel || 'normal approximation'}), ${fmtP(r.p, a)}. The difference was ${sigText(r.p, a)}.`); break;
    case 'wilcoxon': S.push(`Wilcoxon signed-rank test for ${L} (n = ${r.n} non-zero pairs): W = ${f1(r.statistic)}${r.z == null ? '' : ', z = ' + f2(r.z)} (${r.methodLabel || 'normal approximation'}), ${fmtP(r.p, a)}. The change was ${sigText(r.p, a)}.`); break;
    case 'anova': S.push(`Mean ${L} was ` + r.groups.map((g, i) => `${f1(g.mean)} ± ${f1(g.sd)}${u} in ${G[i] || 'group ' + (i + 1)} (n = ${g.n})`).join(', ') + `; one-way ANOVA: ${statLine(r, a)}. The difference across groups was ${sigText(r.p, a)}.`); break;
    case 'kruskal': S.push(`Median ${L} was ` + r.medians.map((m, i) => `${f1(m)}${u} in ${G[i] || 'group ' + (i + 1)}`).join(', ') + `; Kruskal-Wallis ${statLine(r, a)}. The difference across groups was ${sigText(r.p, a)}.`); break;
    case 'pearson': case 'spearman': S.push(`${r.test} between ${L} and ${spec.label2 || 'the second variable'} (n = ${r.n}): ${r.statName} = ${f2(r.statistic)}, ${fmtP(r.p, a)}; ${sigText(r.p, a)}.`); break;
    default: throw new RangeError('unknown analysis kind ' + spec.kind);
  }
  return { label: 'Draft — edit in your own words', sentences: S, text: S.join(' ') };
}

return { SRC, lgamma, gammaP, gammaQ, betaI, normSf, normCdf, tTwoSided, fSf, chi2Sf, rank, describe, frequencies, crosstab, chiSquare, fisherExact,
  tTestIndependent, tTestPaired, mannWhitney, wilcoxon, anova, kruskal, pearson, spearman, fmtP, draftResults };
})();
if (typeof module !== 'undefined') module.exports = ThesisStats;
