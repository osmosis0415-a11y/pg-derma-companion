# Reference values for web/test/thesis-stats.test.js, computed with SciPy.
# Re-run: python3 web/test/thesis-stats-ref.py > web/test/thesis-stats-ref.json
import json, numpy as np, scipy
from scipy import stats as S

D = {
  # Age-like and score-like data (made up, no patients)
  'g1': [34, 29, 41, 38, 25, 31, 44, 36, 28, 39, 33, 42],
  'g2': [27, 30, 24, 35, 22, 29, 26, 31, 28, 23],
  'g3': [40, 45, 38, 50, 42, 47, 39, 44],
  'tieA': [1, 2, 2, 3, 3, 3, 4, 5, 5, 6, 7, 7],
  'tieB': [2, 3, 4, 4, 5, 5, 6, 6, 6, 7, 8, 9, 9],
  'smallA': [1.1, 2.3, 3.8, 4.2, 5.9],
  'smallB': [2.0, 4.5, 6.1, 7.3, 8.8, 9.4],
  'pre':  [12, 15, 11, 18, 14, 16, 13, 17, 19, 10, 15, 14, 12, 16, 18, 13, 11, 17, 15, 14, 20, 9],
  'post': [10, 12, 11, 14, 15, 12, 10, 13, 15, 10, 12, 13, 9, 14, 13, 12, 12, 13, 11, 14, 15, 8],
  'x':  [1.2, 2.4, 3.1, 4.8, 5.0, 6.3, 7.7, 8.1, 9.6, 10.2, 11.5, 12.9],
  'y':  [2.1, 2.9, 3.0, 5.5, 4.9, 7.2, 6.8, 9.9, 9.1, 12.0, 11.1, 14.2],
  'y2': [5, 3, 6, 2, 7, 4, 4, 8, 3, 5, 6, 2],
  'd2a': [10, 12.5, 11], 'd2b': [14, 13.5, 16.2],
  'w1': [8.1, 7.4, 9.9, 6.2, 8.75, 7.7, 10.3, 9.1, 6.9, 8.4],
  'w2': [7.2, 7.95, 8.1, 6.85, 7.0, 7.12, 8.6, 8.05, 6.27, 7.45],
  'w30a': [round(10 + ((i * 37) % 23) / 3.7, 3) for i in range(30)],
  'w30b': [round(10 + ((i * 53) % 29) / 4.1 - 0.37 * i / 7 + 0.0011 * i, 4) for i in range(30)],
  'nt1': [12.1, 14.3, 9.8, 15.2, 11.7, 13.9, 10.4, 16.8, 12.9, 14.9, 11.2],
  'nt2': [13.4, 15.9, 17.2, 14.1, 16.4, 18.3, 15.1, 17.9, 13.1, 16.0],
}
R = {'scipy': scipy.__version__, 'data': D, 'ref': {}}
ref = R['ref']
def put(k, stat, p, df=None): ref[k] = {'stat': float(stat), 'p': float(p), 'df': (None if df is None else (list(map(float, df)) if isinstance(df, (list, tuple)) else float(df)))}

for a, b in [('g1', 'g2'), ('tieA', 'tieB'), ('smallA', 'smallB')]:
    r = S.ttest_ind(D[a], D[b]); put(f'student_{a}_{b}', r.statistic, r.pvalue, len(D[a]) + len(D[b]) - 2)
    r = S.ttest_ind(D[a], D[b], equal_var=False); put(f'welch_{a}_{b}', r.statistic, r.pvalue, r.df)
    r = S.mannwhitneyu(D[a], D[b], method='asymptotic', use_continuity=False); put(f'mwu_{a}_{b}', r.statistic, r.pvalue)
    r = S.mannwhitneyu(D[a], D[b], method='asymptotic', use_continuity=True); put(f'mwucc_{a}_{b}', r.statistic, r.pvalue)
r = S.mannwhitneyu(D['smallA'], D['smallB'], method='exact'); put('mwuexact_smallA_smallB', r.statistic, r.pvalue)
r = S.mannwhitneyu(D['nt1'], D['nt2'], method='exact'); put('mwuexact_nt1_nt2', r.statistic, r.pvalue)

# SciPy default method='auto' (method choice must match ours)
r = S.mannwhitneyu(D['d2a'], D['d2b']); put('mwuauto_d2a_d2b', r.statistic, r.pvalue)
r = S.mannwhitneyu(D['smallA'], D['smallB']); put('mwuauto_smallA_smallB', r.statistic, r.pvalue)
r = S.mannwhitneyu(D['smallA'], D['g1']); put('mwuauto_smallA_g1', r.statistic, r.pvalue)
r = S.wilcoxon(D['w1'], D['w2']); put('wilcoxonauto_w1_w2', r.statistic, r.pvalue)
r = S.wilcoxon(D['x'], D['y']); put('wilcoxonauto_x_y', r.statistic, r.pvalue)
r = S.wilcoxon(D['w30a'], D['w30b']); put('wilcoxonauto_w30', r.statistic, r.pvalue)
r = S.ttest_rel(D['pre'], D['post']); put('paired_pre_post', r.statistic, r.pvalue, len(D['pre']) - 1)
r = S.ttest_rel(D['x'], D['y']); put('paired_x_y', r.statistic, r.pvalue, len(D['x']) - 1)
for zm in ['wilcox', 'pratt']:
    for cc in [False, True]:
        r = S.wilcoxon(D['pre'], D['post'], zero_method=zm, correction=cc, method='approx'); put(f'wilcoxon_{zm}_{int(cc)}_pre_post', r.statistic, r.pvalue)
r = S.wilcoxon(D['x'], D['y'], zero_method='wilcox', correction=False, method='approx'); put('wilcoxon_wilcox_0_x_y', r.statistic, r.pvalue)

r = S.f_oneway(D['g1'], D['g2'], D['g3']); put('anova_g123', r.statistic, r.pvalue, [2, len(D['g1']) + len(D['g2']) + len(D['g3']) - 3])
r = S.f_oneway(D['tieA'], D['tieB']); put('anova_ties', r.statistic, r.pvalue, [1, len(D['tieA']) + len(D['tieB']) - 2])
r = S.kruskal(D['g1'], D['g2'], D['g3']); put('kruskal_g123', r.statistic, r.pvalue, 2)
r = S.kruskal(D['tieA'], D['tieB'], D['y2']); put('kruskal_ties', r.statistic, r.pvalue, 2)

for a, b in [('x', 'y'), ('x', 'y2'), ('pre', 'post')]:
    r = S.pearsonr(D[a], D[b]); put(f'pearson_{a}_{b}', r.statistic, r.pvalue, len(D[a]) - 2)
    r = S.spearmanr(D[a], D[b]); put(f'spearman_{a}_{b}', r.statistic, r.pvalue, len(D[a]) - 2)

T = {'t2x2': [[12, 18], [6, 24]], 't2x3': [[10, 15, 25], [20, 15, 15]], 't3x3': [[8, 12, 10], [15, 9, 6], [5, 10, 15]], 'tsmall': [[3, 1], [1, 3]], 'tlow': [[2, 7], [8, 3]]}
R['tables'] = T
for k, t in T.items():
    c, p, df, e = S.chi2_contingency(t, correction=False); put(f'chi_{k}', c, p, df)
    if len(t) == 2 and len(t[0]) == 2:
        c, p, df, e = S.chi2_contingency(t, correction=True); put(f'yates_{k}', c, p, df)
        r = S.fisher_exact(t); put(f'fisher_{k}', r.statistic, r.pvalue)
for k, t in {'fisherA': [[1, 9], [11, 3]], 'fisherB': [[0, 5], [5, 0]], 'fisherC': [[7, 3], [2, 8]]}.items():
    R['tables'][k] = t
    r = S.fisher_exact(t); put(f'fisher_{k}', r.statistic, r.pvalue)

# Distribution spot checks
R['dist'] = {
  't2_2.5_10': float(2 * S.t.sf(2.5, 10)), 't2_1.1_3.3': float(2 * S.t.sf(1.1, 3.3)), 't2_4_120': float(2 * S.t.sf(4, 120)),
  'f_3.2_2_27': float(S.f.sf(3.2, 2, 27)), 'f_0.7_4_9': float(S.f.sf(0.7, 4, 9)),
  'chi2_3.84_1': float(S.chi2.sf(3.84, 1)), 'chi2_11.07_5': float(S.chi2.sf(11.07, 5)), 'chi2_40_20': float(S.chi2.sf(40, 20)),
  'norm_1.96': float(S.norm.sf(1.96)), 'norm_-0.5': float(S.norm.sf(-0.5)), 'norm_4.2': float(S.norm.sf(4.2)),
}
d = np.array(D['g1'], float)
R['desc_g1'] = {'mean': float(d.mean()), 'sd': float(d.std(ddof=1)), 'median': float(np.median(d)), 'q1': float(np.percentile(d, 25)), 'q3': float(np.percentile(d, 75))}
print(json.dumps(R, indent=1))
