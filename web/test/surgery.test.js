/* General Surgery pack: data shape + calculator worked examples (hand-checked). Node only. */
const { SURG_DATA } = require('../src/depts/surgery-data.js');
const { SURG_CALC } = require('../src/depts/surgery-calc.js');
const a = (n, e, g) => { const ok = typeof g === 'number' && Math.abs(e - g) < 1e-6; console.log((ok ? 'OK ' : 'FAIL ') + n, e, g); if (!ok) process.exitCode = 1; };
const eq = (n, e, g) => { const ok = e === g; console.log((ok ? 'OK ' : 'FAIL ') + n, JSON.stringify(e), '|', JSON.stringify(g)); if (!ok) process.exitCode = 1; };
const t = (n, cond, extra) => { console.log((cond ? 'OK ' : 'FAIL ') + n + (extra ? ' ' + extra : '')); if (!cond) process.exitCode = 1; };
const C = SURG_CALC;

/* ---------- Data ---------- */
const ICD_RE = /^[A-Z]\d{2}(\.[0-9A-Z]{1,4})?$/;
const dx = SURG_DATA.diagnoses;
t('diagnoses 70–90', dx.length >= 70 && dx.length <= 90, String(dx.length));
const badDx = dx.filter(d => !d.name || !d.cat || !SURG_DATA.dxCategories[d.cat] || typeof d.icd10 !== 'string' || !ICD_RE.test(d.icd10));
t('every diagnosis has name, known cat, valid icd10', badDx.length === 0, badDx.map(d => d.name + '=' + d.icd10).join(', '));
const names = dx.map(d => d.name.toLowerCase());
t('no duplicate diagnosis names', new Set(names).size === names.length);
t('every category used', Object.keys(SURG_DATA.dxCategories).every(c => dx.some(d => d.cat === c)));
t('investigations ≥ 30 with integer days', SURG_DATA.investigations.length >= 30 && SURG_DATA.investigations.every(i => i.name && Number.isInteger(i.days) && i.days >= 0));
t('no duplicate investigations', new Set(SURG_DATA.investigations.map(i => i.name)).size === SURG_DATA.investigations.length);
const f = SURG_DATA.formulary;
t('formulary ≥ 30', f.length >= 30, String(f.length));
t('every drug has id, name, adult dose and src', f.every(d => d.id && d.name && d.adult && typeof d.src === 'string' && d.src.length > 3), f.filter(d => !d.src).map(d => d.name).join(', '));
t('formulary ids unique', new Set(f.map(d => d.id)).size === f.length);
t('weight-based drugs have kg pair + per', f.every(d => d.kg === null || (Array.isArray(d.kg) && d.kg.length === 2 && d.kg[0] <= d.kg[1] && d.per)));
const MAXPER = ['day', 'dose', 'total'];
t('every max has maxPer day|dose|total; no maxPer without max', f.every(d => (d.max == null ? d.maxPer == null : MAXPER.includes(d.maxPer) && d.max > 0)),
  f.filter(d => (d.max == null) !== (d.maxPer == null)).map(d => d.name).join(', '));
const byId = Object.fromEntries(f.map(d => [d.id, d]));
t('local anaesthetics carry mg/kg + total cap', ['s_lig', 's_ligadr', 's_bupi'].every(id => byId[id] && byId[id].kg && byId[id].maxPer === 'total'));
eq('lignocaine plain cap 200', 200, byId.s_lig.max); eq('lignocaine + adrenaline cap 500', 500, byId.s_ligadr.max); eq('bupivacaine cap 150', 150, byId.s_bupi.max);
t('cefazolin present with Bratzler source', /23327981/.test(byId.s_cfz.src));
const LIC = ['free', 'permission needed', 'verify'];
t('every thesis scale has a licence flag + source and no bundled items', SURG_DATA.thesisScales.every(s => LIC.includes(s.licence) && s.source && s.items === null));
t('EQ-5D and SF-36 marked permission needed', ['eq5d', 'sf36s'].every(id => (SURG_DATA.thesisScales.find(s => s.id === id) || {}).licence === 'permission needed'));
t('templates have en text + src', SURG_DATA.templates.length >= 3 && SURG_DATA.templates.every(x => x.id && x.en && x.src));
const CL = SURG_DATA.classifications;
t('classifications present with src + items', ['asa', 'wound', 'clavien', 'ncepod'].every(k => CL[k] && CL[k].src && Array.isArray(CL[k].items) && CL[k].items.every(i => i.id && i.label && i.desc)));
eq('ASA ids', 'I,II,III,IV,V,VI', CL.asa.items.map(i => i.id).join(','));
eq('ASA suffix E', 'E', CL.asa.suffix.id);
eq('wound class ids', 'I,II,III,IV', CL.wound.items.map(i => i.id).join(','));
eq('Clavien-Dindo ids', 'I,II,IIIa,IIIb,IVa,IVb,V', CL.clavien.items.map(i => i.id).join(','));
eq('Clavien-Dindo suffix d', 'd', CL.clavien.suffix.id);
eq('NCEPOD ids', '1,2,3,4', CL.ncepod.items.map(i => i.id).join(','));
t('every calculator has src with PMID, inputs, calc, band', Object.values(C).every(c => /PMID \d+/.test(c.src) && Array.isArray(c.inputs) && typeof c.calc === 'function' && typeof c.band === 'function'));

/* ---------- Defensive: empty / junk input never gives NaN ---------- */
for (const [k, c] of Object.entries(C)) {
  const junk = { urea: 'abc', hb: null, sbp: undefined, uunit: 'zzz', sex: 7, cls: 'x', wt: 'heavy', tbsa: 'lots', elapsed: 'x', head: 'x', front: -50 };
  const e = c.calc({}), j = c.calc(junk), u = c.calc(undefined);
  const be = c.band(e, {}), bj = c.band(j, junk), bu = c.band(u);
  t(k + ' empty/junk input is a number', Number.isFinite(e) && Number.isFinite(j) && Number.isFinite(u), [e, j, u].join(','));
  t(k + ' band never shows NaN', [be, bj, bu].every(s => typeof s === 'string' && !/NaN|undefined/.test(s)));
}

/* ---------- Alvarado (M1 A1 N1 T2 R1 E1 L2 S1 = 10) ---------- */
a('Alvarado empty 0', 0, C.Alvarado.calc({}));
a('Alvarado all 10', 10, C.Alvarado.calc({ m: 1, a: 1, n: 1, t: 1, r: 1, e: 1, l: 1, s: 1 }));
a('Alvarado tenderness + leucocytosis = 4', 4, C.Alvarado.calc({ t: true, l: true }));
a('Alvarado M+A+N+T = 5', 5, C.Alvarado.calc({ m: true, a: true, n: true, t: true }));
a('Alvarado M+A+N+T+L = 7', 7, C.Alvarado.calc({ m: 1, a: 1, n: 1, t: 1, l: 1 }));
t('Alvarado band 4 unlikely', /unlikely/.test(C.Alvarado.band(4)));
t('Alvarado band 5 compatible', /Compatible/.test(C.Alvarado.band(5)));
t('Alvarado band 6 compatible', /Compatible/.test(C.Alvarado.band(6)));
t('Alvarado band 7 probable', /^Probable/.test(C.Alvarado.band(7)));
t('Alvarado band 9 very probable', /Very probable/.test(C.Alvarado.band(9)));

/* ---------- ASA ---------- */
a('ASA III', 3, C.ASA.calc({ cls: '3' }));
eq('ASA III-E band', 'ASA III: severe systemic disease — E (emergency)', C.ASA.band(3, { cls: '3', e: true }));
eq('ASA I band', 'ASA I: normal healthy patient', C.ASA.band(1, { cls: '1' }));
a('ASA out of range clamps to VI', 6, C.ASA.calc({ cls: '9' }));
t('ASA nothing selected', /Not selected/.test(C.ASA.band(C.ASA.calc({}))));
t('ASA flagged as classification', C.ASA.isClassification === true);

/* ---------- BISAP ---------- */
a('BISAP 0', 0, C.BISAP.calc({}));
a('BISAP 2', 2, C.BISAP.calc({ age: true, sirs: true }));
a('BISAP 3', 3, C.BISAP.calc({ bun: true, age: true, pe: true }));
a('BISAP 5', 5, C.BISAP.calc({ bun: 1, ms: 1, sirs: 1, age: 1, pe: 1 }));
t('BISAP band 2 lower', /Lower/.test(C.BISAP.band(2)));
t('BISAP band 3 higher', /Higher/.test(C.BISAP.band(3)));

/* ---------- Modified Glasgow (Imrie) ---------- */
a('Glasgow-Imrie 8', 8, C.GlasgowImrie.calc({ pao2: 1, age: 1, wbc: 1, ca: 1, urea: 1, ldh: 1, alb: 1, glu: 1 }));
a('Glasgow-Imrie 2', 2, C.GlasgowImrie.calc({ age: 1, wbc: 1 }));
a('Glasgow-Imrie 3', 3, C.GlasgowImrie.calc({ age: 1, wbc: 1, ca: 1 }));
t('Glasgow-Imrie band 2 mild', /mild/.test(C.GlasgowImrie.band(2)));
t('Glasgow-Imrie band 3 severe', /severe/.test(C.GlasgowImrie.band(3)));

/* ---------- Glasgow-Blatchford ----------
   Male, urea 9 mmol/L (3), Hb 11 (3), SBP 95 (2), pulse ≥ 100 (1), melaena (1) = 10 */
const g1 = { urea: 9, uunit: 'mmol', hb: 11, sex: 'm', sbp: 95, hr: true, mel: true };
a('GBS worked example = 10', 10, C.GBS.calc(g1));
a('GBS same patient, blood urea 54 mg/dL = 10', 10, C.GBS.calc(Object.assign({}, g1, { urea: 54, uunit: 'mgdl' })));
a('GBS same patient, BUN 25.2 mg/dL = 10', 10, C.GBS.calc(Object.assign({}, g1, { urea: 25.2, uunit: 'bun' })));
/* Female, urea 5, Hb 12.5, SBP 120, nothing else = 0 */
a('GBS all normal female = 0', 0, C.GBS.calc({ urea: 5, hb: 12.5, sex: 'f', sbp: 120 }));
/* Boundaries */
const base = { urea: 5, hb: 14, sex: 'm', sbp: 120 };
const gp = o => C.GBS.pts(Object.assign({}, base, o));
a('urea 6.4 → 0', 0, gp({ urea: 6.4 }).urea); a('urea 6.5 → 2', 2, gp({ urea: 6.5 }).urea);
a('urea 8 → 3', 3, gp({ urea: 8 }).urea); a('urea 10 → 4', 4, gp({ urea: 10 }).urea); a('urea 25 → 6', 6, gp({ urea: 25 }).urea);
a('blood urea 38 mg/dL → 0', 0, gp({ urea: 38, uunit: 'mgdl' }).urea); a('blood urea 39 mg/dL → 2', 2, gp({ urea: 39, uunit: 'mgdl' }).urea);
a('blood urea 150 mg/dL → 6', 6, gp({ urea: 150, uunit: 'mgdl' }).urea);
a('BUN 18.1 → 0', 0, gp({ urea: 18.1, uunit: 'bun' }).urea); a('BUN 28 → 4', 4, gp({ urea: 28, uunit: 'bun' }).urea);
a('male Hb 13 → 0', 0, gp({ hb: 13 }).hb); a('male Hb 12.9 → 1', 1, gp({ hb: 12.9 }).hb); a('male Hb 12 → 1', 1, gp({ hb: 12 }).hb);
a('male Hb 11.9 → 3', 3, gp({ hb: 11.9 }).hb); a('male Hb 10 → 3', 3, gp({ hb: 10 }).hb); a('male Hb 9.9 → 6', 6, gp({ hb: 9.9 }).hb);
a('female Hb 12 → 0', 0, gp({ hb: 12, sex: 'f' }).hb); a('female Hb 11.9 → 1', 1, gp({ hb: 11.9, sex: 'f' }).hb); a('female Hb 9.9 → 6', 6, gp({ hb: 9.9, sex: 'f' }).hb);
a('SBP 110 → 0', 0, gp({ sbp: 110 }).sbp); a('SBP 109 → 1', 1, gp({ sbp: 109 }).sbp); a('SBP 100 → 1', 1, gp({ sbp: 100 }).sbp);
a('SBP 99 → 2', 2, gp({ sbp: 99 }).sbp); a('SBP 90 → 2', 2, gp({ sbp: 90 }).sbp); a('SBP 89 → 3', 3, gp({ sbp: 89 }).sbp);
a('GBS max 23', 23, C.GBS.calc({ urea: 30, hb: 8, sex: 'm', sbp: 80, hr: 1, mel: 1, syn: 1, liver: 1, cf: 1 }));
a('GBS unknown unit treated as mmol/L', 3, gp({ urea: 9, uunit: 'zzz' }).urea);
t('GBS band 1 very low', /Very low/.test(C.GBS.band(1, { urea: 6, hb: 13, sbp: 105 })));
t('GBS band 2 not low', /Not low/.test(C.GBS.band(2, { urea: 6.5, hb: 14, sbp: 120 })));
t('GBS band empty → incomplete', /Incomplete/.test(C.GBS.band(C.GBS.calc({}), {})));

/* ---------- Burns %TBSA (Rule of Nines) ---------- */
a('TBSA empty 0', 0, C.BurnsTBSA.calc({}));
a('TBSA head + front trunk + half left arm = 31.5', 31.5, C.BurnsTBSA.calc({ head: 100, front: 100, armL: 50 }));
a('TBSA one whole leg = 18', 18, C.BurnsTBSA.calc({ legR: 100 }));
a('TBSA everything = 100', 100, C.BurnsTBSA.calc({ head: 100, armL: 100, armR: 100, front: 100, back: 100, legL: 100, legR: 100, peri: 100 }));
a('TBSA region % clamps to 0–100', 18, C.BurnsTBSA.calc({ front: 250, back: -40 }));
t('TBSA regions add to 100', C.BurnsTBSA.inputs.reduce((s, i) => s + i.weight, 0) === 100);
t('TBSA band 20 major', /Major/.test(C.BurnsTBSA.band(20)));
t('TBSA band 19.9 15–19', /15–19/.test(C.BurnsTBSA.band(19.9)));
t('TBSA band 14 below 15', /Below 15/.test(C.BurnsTBSA.band(14)));

/* ---------- Parkland: 70 kg, 30% → 8400 mL / 24 h; 4200 mL in first 8 h = 525 mL/h; then 262.5 mL/h ---------- */
const p = { wt: 70, tbsa: 30 };
a('Parkland 70 kg 30% = 8400', 8400, C.Parkland.calc(p));
const sp = C.Parkland.split(p);
a('Parkland first 8 h = 4200', 4200, sp.first8);
a('Parkland rate first 8 h = 525 mL/h', 525, sp.rate1);
a('Parkland rate next 16 h = 262.5 mL/h', 262.5, sp.rate2);
t('Parkland band text', /8400 mL in 24 h/.test(C.Parkland.band(8400, p)) && /525 mL\/h/.test(C.Parkland.band(8400, p)) && /262.5 mL\/h/.test(C.Parkland.band(8400, p)));
/* Arrives 2 h after the burn: 4200 mL over the remaining 6 h = 700 mL/h */
a('Parkland 2 h delay → 700 mL/h', 700, C.Parkland.split({ wt: 70, tbsa: 30, elapsed: 2 }).rate1);
/* 80 kg, 50%: 16000 mL; 8000 in 8 h = 1000 mL/h; 500 mL/h */
a('Parkland 80 kg 50% = 16000', 16000, C.Parkland.calc({ wt: 80, tbsa: 50 }));
a('Parkland 80 kg 50% next 16 h = 500 mL/h', 500, C.Parkland.split({ wt: 80, tbsa: 50 }).rate2);
t('Parkland > 8 h since burn → overdue message', C.Parkland.split({ wt: 70, tbsa: 30, elapsed: 9 }).rate1 === null && /overdue/.test(C.Parkland.band(8400, { wt: 70, tbsa: 30, elapsed: 9 })));
a('Parkland TBSA capped at 100', 28000, C.Parkland.calc({ wt: 70, tbsa: 140 }));
t('Parkland empty band asks for input', /Enter weight/.test(C.Parkland.band(0, {})));

if (process.exitCode) console.log('\nSome surgery checks FAILED'); else console.log('\nAll surgery checks passed');
