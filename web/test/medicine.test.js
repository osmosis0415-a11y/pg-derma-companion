/* General Medicine pack: data shape + calculator worked examples (hand-checked). Node only. */
const { MED_DATA } = require('../src/depts/medicine-data.js');
const { MED_CALC } = require('../src/depts/medicine-calc.js');
const a = (n, e, g) => { const ok = Math.abs(e - g) < 1e-6; console.log((ok ? 'OK ' : 'FAIL ') + n, e, g); if (!ok) process.exitCode = 1; };
const eq = (n, e, g) => { const ok = e === g; console.log((ok ? 'OK ' : 'FAIL ') + n, JSON.stringify(e), '|', JSON.stringify(g)); if (!ok) process.exitCode = 1; };
const t = (n, cond, extra) => { console.log((cond ? 'OK ' : 'FAIL ') + n + (extra ? ' ' + extra : '')); if (!cond) process.exitCode = 1; };
const C = MED_CALC;

/* ---------- Data ---------- */
const ICD_RE = /^[A-Z]\d{2}(\.[0-9A-Z]{1,4})?$/;
const dx = MED_DATA.diagnoses;
t('diagnoses ≥ 60', dx.length >= 60, String(dx.length));
const badDx = dx.filter(d => !d.name || !d.cat || !MED_DATA.dxCategories[d.cat] || typeof d.icd10 !== 'string' || !ICD_RE.test(d.icd10));
t('every diagnosis has name, known cat, valid icd10', badDx.length === 0, badDx.map(d => d.name + '=' + d.icd10).join(', '));
const names = dx.map(d => d.name.toLowerCase());
t('no duplicate diagnosis names', new Set(names).size === names.length);
t('investigations ≥ 30 with numeric days', MED_DATA.investigations.length >= 30 && MED_DATA.investigations.every(i => i.name && Number.isInteger(i.days) && i.days >= 0));
const f = MED_DATA.formulary;
t('formulary ≥ 30', f.length >= 30, String(f.length));
t('every drug has id, name, adult dose and src', f.every(d => d.id && d.name && d.adult && typeof d.src === 'string' && d.src.length > 3), f.filter(d => !d.src).map(d => d.name).join(', '));
t('formulary ids unique', new Set(f.map(d => d.id)).size === f.length);
t('weight-based drugs have kg pair + per', f.every(d => d.kg === null || (Array.isArray(d.kg) && d.kg.length === 2 && d.per)));
const LIC = ['free', 'permission needed', 'verify'];
t('every thesis scale has a licence flag + source and no bundled items', MED_DATA.thesisScales.every(s => LIC.includes(s.licence) && s.source && s.items === null));
t('templates have en text + src', MED_DATA.templates.every(x => x.id && x.en && x.src));
t('every calculator has src, inputs, calc, band', Object.values(C).every(c => c.src && Array.isArray(c.inputs) && typeof c.calc === 'function' && typeof c.band === 'function'));

/* ---------- Defensive: empty / junk input never gives NaN ---------- */
for (const [k, c] of Object.entries(C)) {
  const e = c.calc({}), j = c.calc({ bili: 'abc', inr: null, cr: undefined, na: 'x', e: 'x', i1a: 'x', age: 'old' }), u = c.calc(undefined);
  t(k + ' empty/junk input is a number', Number.isFinite(e) && Number.isFinite(j) && Number.isFinite(u), [e, j, u].join(','));
}

/* ---------- qSOFA ---------- */
a('qSOFA 0', 0, C.qSOFA.calc({}));
a('qSOFA 2', 2, C.qSOFA.calc({ rr: true, sbp: true }));
a('qSOFA 3', 3, C.qSOFA.calc({ rr: true, ams: 'yes', sbp: 1 }));
t('qSOFA band 1 negative', /Negative/.test(C.qSOFA.band(1)));
t('qSOFA band 2 positive', /Positive/.test(C.qSOFA.band(2)));

/* ---------- CURB-65 ---------- */
a('CURB65 0', 0, C.CURB65.calc({}));
a('CURB65 2', 2, C.CURB65.calc({ u: true, a: true }));
a('CURB65 5', 5, C.CURB65.calc({ c: true, u: true, r: true, b: true, a: true }));
t('CURB65 band 1 low', /Low/.test(C.CURB65.band(1)));
t('CURB65 band 2 moderate', /Moderate/.test(C.CURB65.band(2)));
t('CURB65 band 3 high', /High/.test(C.CURB65.band(3)));

/* ---------- CHA2DS2-VASc ---------- */
a('CHA2DS2VASc 0', 0, C.CHA2DS2VASc.calc({}));
a('CHA2DS2VASc max 9', 9, C.CHA2DS2VASc.calc({ chf: true, htn: true, age: '2', dm: true, stroke: true, vasc: true, female: true }));
a('CHA2DS2VASc 75y woman + HTN = 4', 4, C.CHA2DS2VASc.calc({ age: '2', female: true, htn: true }));
a('CHA2DS2VASc age select clamps', 2, C.CHA2DS2VASc.calc({ age: '7' }));
t('female only → low risk', /Low/.test(C.CHA2DS2VASc.band(1, { female: true })));
t('male 1 → intermediate', /Intermediate/.test(C.CHA2DS2VASc.band(1, {})));
t('female 3 → high', /High/.test(C.CHA2DS2VASc.band(3, { female: true })));

/* ---------- HAS-BLED ---------- */
a('HASBLED 0', 0, C.HASBLED.calc({}));
a('HASBLED 3', 3, C.HASBLED.calc({ e: true, d: true, alc: true }));
a('HASBLED max 9', 9, C.HASBLED.calc({ h: 1, renal: 1, liver: 1, s: 1, b: 1, l: 1, e: 1, d: 1, alc: 1 }));
t('HASBLED band 2 low', /Low/.test(C.HASBLED.band(2)));
t('HASBLED band 3 high', /High/.test(C.HASBLED.band(3)));

/* ---------- Child-Pugh (boundaries: bili 2/3, alb 3.5/2.8, INR 1.7/2.3) ---------- */
a('CP all normal = 5', 5, C.ChildPugh.calc({ bili: 1, alb: 4, inr: 1.1, asc: '1', he: '1' }));
a('CP missing labs = 5', 5, C.ChildPugh.calc({}));
a('CP boundaries low end = 10', 10, C.ChildPugh.calc({ bili: 2, alb: 3.5, inr: 1.7, asc: '2', he: '2' }));
a('CP boundaries high end of B-points = 10', 10, C.ChildPugh.calc({ bili: 3, alb: 2.8, inr: 2.3, asc: '2', he: '2' }));
a('CP worst = 15', 15, C.ChildPugh.calc({ bili: 3.1, alb: 2.7, inr: 2.4, asc: '3', he: '3' }));
a('CP 1.9/3.6/1.6 + mild ascites = 6', 6, C.ChildPugh.calc({ bili: 1.9, alb: 3.6, inr: 1.6, asc: '2', he: '1' }));
eq('CP band 6', 'Class A (5–6)', C.ChildPugh.band(6));
eq('CP band 7', 'Class B (7–9)', C.ChildPugh.band(7));
eq('CP band 9', 'Class B (7–9)', C.ChildPugh.band(9));
eq('CP band 10', 'Class C (10–15)', C.ChildPugh.band(10));

/* ---------- MELD (OPTN MELD(i)) ----------
   bili 4, INR 2, Cr 2: 0.957·ln2 + 0.378·ln4 + 1.12·ln2 + 0.643 = 0.66334+0.52402+0.77632+0.643 = 2.60669 → 2.6 → 26 */
a('MELD all 1 → 6', 6, C.MELD.calc({ bili: 1, inr: 1, cr: 1 }));
a('MELD values < 1 set to 1 → 6', 6, C.MELD.calc({ bili: 0.4, inr: 0.9, cr: 0.6 }));
a('MELD 4/2/2 → 26', 26, C.MELD.calc({ bili: 4, inr: 2, cr: 2 }));
/* Cr 6 capped at 4: 0.957·ln4 + 0.643 = 1.32669+0.643 = 1.96969 → 2.0 → 20 */
a('MELD Cr capped at 4 → 20', 20, C.MELD.calc({ bili: 1, inr: 1, cr: 6 }));
a('MELD dialysis sets Cr 4 → 20', 20, C.MELD.calc({ bili: 1, inr: 1, cr: 1.5, dialysis: true }));
a('MELD capped at 40', 40, C.MELD.calc({ bili: 40, inr: 8, cr: 4 }));

/* ---------- MELD-Na (Kim 2008 / OPTN 2016) ----------
   MELD(i) 26, Na 130: 26 + 1.32·7 − 0.033·26·7 = 26 + 9.24 − 6.006 = 29.234 → 29 */
a('MELDNa 26 / Na 130 → 29', 29, C.MELDNa.calc({ bili: 4, inr: 2, cr: 2, na: 130 }));
/* MELD(i) 20, Na 120 → bounded 125: 20 + 15.84 − 7.92 = 27.92 → 28 */
a('MELDNa Na floor 125 → 28', 28, C.MELDNa.calc({ bili: 1, inr: 1, cr: 6, na: 120 }));
a('MELDNa Na 140 → bounded 137 → 26', 26, C.MELDNa.calc({ bili: 4, inr: 2, cr: 2, na: 140 }));
a('MELDNa MELD(i) ≤ 11 → no Na adjustment', 6, C.MELDNa.calc({ bili: 1, inr: 1, cr: 1, na: 125 }));
a('MELDNa missing Na → no adjustment', 26, C.MELDNa.calc({ bili: 4, inr: 2, cr: 2 }));
a('MELDNa capped at 40', 40, C.MELDNa.calc({ bili: 30, inr: 4, cr: 4, na: 125 }));

/* ---------- GCS ---------- */
a('GCS 15', 15, C.GCS.calc({ e: '4', v: '5', m: '6' }));
a('GCS 3', 3, C.GCS.calc({ e: '1', v: '1', m: '1' }));
a('GCS out-of-range clamps', 15, C.GCS.calc({ e: 9, v: 9, m: 9 }));
eq('GCS band 8', 'Severe (3–8)', C.GCS.band(8));
eq('GCS band 9', 'Moderate (9–12)', C.GCS.band(9));
eq('GCS band 13', 'Mild (13–15)', C.GCS.band(13));
t('GCS band < 3 incomplete', /Incomplete/.test(C.GCS.band(0)));

/* ---------- NIHSS ---------- */
t('NIHSS has 15 items', C.NIHSS.inputs.length === 15);
const nmax = {}; C.NIHSS.inputs.forEach(i => { nmax[i.key] = i.max; });
a('NIHSS max 42', 42, C.NIHSS.calc(nmax));
a('NIHSS 0', 0, C.NIHSS.calc({}));
a('NIHSS example 7', 7, C.NIHSS.calc({ i4: '2', i5b: '3', i9: '1', i10: '1' }));
a('NIHSS item clamps to its max', 3, C.NIHSS.calc({ i1a: 10 }));
eq('NIHSS band 4', 'Minor (1–4)', C.NIHSS.band(4));
eq('NIHSS band 5', 'Moderate (5–15)', C.NIHSS.band(5));
eq('NIHSS band 21', 'Severe (21–42)', C.NIHSS.band(21));

/* ---------- Wells PE ---------- */
a('WellsPE 0', 0, C.WellsPE.calc({}));
a('WellsPE max 12.5', 12.5, C.WellsPE.calc({ dvt: 1, alt: 1, hr: 1, immob: 1, prev: 1, haemo: 1, cancer: 1 }));
a('WellsPE 4.5', 4.5, C.WellsPE.calc({ alt: true, hr: true }));
eq('WellsPE band 4', 'Moderate probability · PE unlikely (≤ 4)', C.WellsPE.band(4));
eq('WellsPE band 4.5', 'Moderate probability · PE likely (> 4)', C.WellsPE.band(4.5));
eq('WellsPE band 1.5', 'Low probability · PE unlikely (≤ 4)', C.WellsPE.band(1.5));
eq('WellsPE band 6.5', 'High probability · PE likely (> 4)', C.WellsPE.band(6.5));

/* ---------- Wells DVT ---------- */
a('WellsDVT alt dx only → −2', -2, C.WellsDVT.calc({ altdx: true }));
a('WellsDVT max 9', 9, C.WellsDVT.calc({ cancer: 1, paralysis: 1, bed: 1, tender: 1, leg: 1, calf: 1, pitting: 1, collat: 1, prev: 1 }));
a('WellsDVT 3 − 2 = 1', 1, C.WellsDVT.calc({ tender: 1, calf: 1, pitting: 1, altdx: 1 }));
eq('WellsDVT band 1', 'DVT unlikely (< 2)', C.WellsDVT.band(1));
eq('WellsDVT band 2', 'DVT likely (≥ 2)', C.WellsDVT.band(2));

if (process.exitCode) console.log('\nSome medicine checks FAILED'); else console.log('\nAll medicine checks passed');
