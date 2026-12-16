/* Independent QA checks for SURG_CALC / SURG_DATA (W3 surgery pack).
   Expected values computed by hand from the original publications, not from the review doc.
   Run: node web/test/surgery-qa.test.js */
const { SURG_CALC: C } = require('../src/depts/surgery-calc.js');
const { SURG_DATA: D } = require('../src/depts/surgery-data.js');
let fails = 0;
const eq = (n, got, exp) => { const ok = Object.is(got, exp) || got === exp; if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' | expected ' + JSON.stringify(exp) + ' | got ' + JSON.stringify(got))); };
const ok = (n, c, x) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const all = inputs => Object.fromEntries(inputs.filter(i => i.type === 'bool').map(i => [i.key, true]));

/* Alvarado */
const A = C.Alvarado;
eq('Alvarado max = 10', A.calc(all(A.inputs)), 10);
eq('Alvarado empty = 0', A.calc({}), 0);
eq('Alvarado undefined = 0', A.calc(undefined), 0);
eq('Alvarado T+L only = 4', A.calc({ t: 1, l: 'yes' }), 4);
ok('Alvarado 4 unlikely', /unlikely/.test(A.band(4)));
ok('Alvarado 5 compatible', /Compatible/.test(A.band(5)));
ok('Alvarado 6 compatible', /Compatible/.test(A.band(6)));
ok('Alvarado 7 probable', /^Probable/.test(A.band(7)));
ok('Alvarado 8 probable', /^Probable/.test(A.band(8)));
ok('Alvarado 9 very probable', /Very probable/.test(A.band(9)));
eq('Alvarado junk strings count as absent', A.calc({ m: 'no', a: 'false', n: 0, t: null }), 0);

/* ASA */
const S = C.ASA;
for (let i = 1; i <= 6; i++) eq('ASA class ' + i, S.calc({ cls: String(i) }), i);
ok('ASA III-E text', /ASA III: severe systemic disease — E/.test(S.band(3, { cls: '3', e: true })));
ok('ASA VI text', /brain-dead/.test(S.band(6, { cls: '6' })));
ok('ASA empty -> not selected', /Not selected/.test(S.band(S.calc({}), {})));
eq('ASA junk 99 clamps to 6', S.calc({ cls: 99 }), 6);
eq('ASA negative clamps to 0', S.calc({ cls: -3 }), 0);

/* BISAP */
eq('BISAP max = 5', C.BISAP.calc(all(C.BISAP.inputs)), 5);
ok('BISAP 2 lower', /Lower/.test(C.BISAP.band(2)));
ok('BISAP 3 higher', /Higher/.test(C.BISAP.band(3)));

/* Modified Glasgow-Imrie */
eq('Imrie max = 8', C.GlasgowImrie.calc(all(C.GlasgowImrie.inputs)), 8);
eq('Imrie has 8 items', C.GlasgowImrie.inputs.length, 8);
ok('Imrie 2 mild', /mild/.test(C.GlasgowImrie.band(2)));
ok('Imrie 3 severe', /severe/.test(C.GlasgowImrie.band(3)));

/* Glasgow-Blatchford: Blatchford 2000 table */
const G = C.GBS;
const gbs = v => G.calc(Object.assign({ uunit: 'mmol', hb: 15, sex: 'm', sbp: 120 }, v));
// urea boundaries mmol/L
[[6.4, 0], [6.5, 2], [7.99, 2], [8, 3], [9.99, 3], [10, 4], [24.9, 4], [25, 6], [40, 6]].forEach(([u, p]) => eq('GBS urea ' + u + ' mmol -> ' + p, gbs({ urea: u }), p));
// blood urea mg/dL (x6.006) and BUN (x2.801)
[[38, 0], [39.1, 2], [48.1, 3], [60.1, 4], [150.2, 6]].forEach(([u, p]) => eq('GBS blood urea ' + u + ' mg/dL -> ' + p, gbs({ urea: u, uunit: 'mgdl' }), p));
[[18.1, 0], [18.3, 2], [22.5, 3], [28.1, 4], [70.1, 6]].forEach(([u, p]) => eq('GBS BUN ' + u + ' -> ' + p, gbs({ urea: u, uunit: 'bun' }), p));
// Hb men
[[13, 0], [12.9, 1], [12, 1], [11.9, 3], [10, 3], [9.9, 6]].forEach(([h, p]) => eq('GBS Hb male ' + h + ' -> ' + p, gbs({ urea: 1, hb: h }), p));
// Hb women
[[12, 0], [11.9, 1], [10, 1], [9.9, 6]].forEach(([h, p]) => eq('GBS Hb female ' + h + ' -> ' + p, gbs({ urea: 1, hb: h, sex: 'f' }), p));
// SBP
[[110, 0], [109, 1], [100, 1], [99, 2], [90, 2], [89, 3], [60, 3]].forEach(([s, p]) => eq('GBS SBP ' + s + ' -> ' + p, gbs({ urea: 1, sbp: s }), p));
eq('GBS other: pulse+melaena+syncope+liver+CF = 8', gbs({ urea: 1, hr: true, mel: true, syn: true, liver: true, cf: true }), 8);
eq('GBS max = 23', G.calc({ urea: 30, uunit: 'mmol', hb: 8, sex: 'm', sbp: 80, hr: 1, mel: 1, syn: 1, liver: 1, cf: 1 }), 23);
eq('GBS max (female) = 23', G.calc({ urea: 30, uunit: 'mmol', hb: 8, sex: 'f', sbp: 80, hr: 1, mel: 1, syn: 1, liver: 1, cf: 1 }), 23);
// Worked example from review doc
eq('GBS doc example (mmol) = 10', G.calc({ urea: 9, uunit: 'mmol', hb: 11, sex: 'm', sbp: 95, hr: true, mel: true }), 10);
eq('GBS doc example (blood urea 54) = 10', G.calc({ urea: 54, uunit: 'mgdl', hb: 11, sex: 'm', sbp: 95, hr: true, mel: true }), 10);
eq('GBS doc example (BUN 25.2) = 10', G.calc({ urea: 25.2, uunit: 'bun', hb: 11, sex: 'm', sbp: 95, hr: true, mel: true }), 10);
// Independent: woman, urea 7, Hb 11, SBP 105, syncope -> 2+1+1+2 = 6
eq('GBS woman urea 7, Hb 11, SBP 105, syncope = 6', G.calc({ urea: 7, uunit: 'mmol', hb: 11, sex: 'f', sbp: 105, syn: true }), 6);
ok('GBS 1 very low', /Very low/.test(G.band(1, { urea: 5, hb: 14, sbp: 120 })));
ok('GBS 2 not low', /Not low/.test(G.band(2, { urea: 7, hb: 14, sbp: 120 })));
ok('GBS incomplete band', /Incomplete/.test(G.band(G.calc({}), {})));
eq('GBS empty = 0 (no NaN)', G.calc({}), 0);
eq('GBS junk = 0', G.calc({ urea: 'abc', hb: 'x', sbp: '' }), 0);
eq('GBS negatives = 0', G.calc({ urea: -5, hb: -1, sbp: -100 }), 0);
eq('GBS unknown unit falls back to mmol', G.calc({ urea: 9, uunit: 'zzz', hb: 15, sbp: 120 }), 3);

/* Burns Rule of Nines */
const B = C.BurnsTBSA;
eq('Nines weights sum to 100', B.inputs.reduce((t, i) => t + i.weight, 0), 100);
eq('Nines all regions 100% = 100', B.calc(Object.fromEntries(B.inputs.map(i => [i.key, 100]))), 100);
eq('Nines all regions 500% capped to 100', B.calc(Object.fromEntries(B.inputs.map(i => [i.key, 500]))), 100);
eq('Nines doc example 31.5', B.calc({ head: 100, front: 100, armL: 50 }), 31.5);
eq('Nines both legs + back = 54', B.calc({ legL: 100, legR: 100, back: 100 }), 54);
eq('Nines perineum = 1', B.calc({ peri: 100 }), 1);
eq('Nines negative ignored', B.calc({ head: -50 }), 0);
eq('Nines junk = 0', B.calc({ head: 'abc' }), 0);
ok('Nines 14.9 < 15 band', /Below 15/.test(B.band(14.9)));
ok('Nines 15 band', /15–19/.test(B.band(15)));
ok('Nines 20 major', /Major/.test(B.band(20)));
ok('Nines UI says partial + full thickness only (superficial excluded)', B.inputs.some(i => /thickness|superficial/i.test(i.label)) || /superficial/i.test(B.src) || /thickness/i.test(B.full), B.src);

/* Parkland */
const P = C.Parkland;
eq('Parkland 70 kg 30% = 8400', P.calc({ wt: 70, tbsa: 30 }), 8400);
let s = P.split({ wt: 70, tbsa: 30 });
eq('Parkland first8 = 4200', s.first8, 4200); eq('Parkland rate1 = 525', s.rate1, 525); eq('Parkland rate2 = 262.5', s.rate2, 262.5);
s = P.split({ wt: 70, tbsa: 30, elapsed: 2 });
eq('Parkland 2 h late rate1 = 700', s.rate1, 700);
s = P.split({ wt: 60, tbsa: 25, elapsed: 3 }); // 6000; 3000 over 5 h = 600; 3000/16 = 187.5
eq('Parkland 60 kg 25% total', s.total, 6000); eq('Parkland 60 kg 25% 3 h late rate1 = 600', s.rate1, 600); eq('Parkland rate2 = 187.5', s.rate2, 187.5);
s = P.split({ wt: 70, tbsa: 30, elapsed: 8 });
eq('Parkland elapsed 8 -> rate1 null', s.rate1, null);
ok('Parkland elapsed 8 band says overdue', /overdue/.test(P.band(P.calc({ wt: 70, tbsa: 30 }), { wt: 70, tbsa: 30, elapsed: 8 })));
eq('Parkland TBSA capped at 100', P.calc({ wt: 70, tbsa: 250 }), 28000);
eq('Parkland negative weight = 0', P.calc({ wt: -70, tbsa: 30 }), 0);
eq('Parkland negative TBSA = 0', P.calc({ wt: 70, tbsa: -30 }), 0);
eq('Parkland empty = 0', P.calc({}), 0);
ok('Parkland empty band prompt', /Enter weight/.test(P.band(0, {})));
s = P.split({ wt: 70, tbsa: 30, elapsed: -5 });
eq('Parkland negative elapsed treated as 0', s.rate1, 525);
const huge = P.calc({ wt: 1e308, tbsa: 100 });
ok('Parkland huge weight finite', Number.isFinite(huge), huge);
const hb = P.band(huge, { wt: 1e308, tbsa: 100 });
ok('Parkland huge weight band has no NaN/Infinity', !/NaN|Infinity/.test(hb), hb);
ok('Parkland band no NaN for junk', !/NaN/.test(P.band(P.calc({ wt: 'x', tbsa: 'y' }), { wt: 'x', tbsa: 'y' })));
for (const k of Object.keys(C)) for (const v of [{}, undefined, { a: 'junk' }]) { const t = C[k].calc(v); ok(k + ' calc never NaN', Number.isFinite(t), t); ok(k + ' band no NaN', !/NaN/.test(String(C[k].band(t, v)))); }

/* Formulary */
for (const d of D.formulary) {
  ok('maxPer set when max set: ' + d.id, d.max == null ? d.maxPer == null : ['dose', 'day', 'total'].includes(d.maxPer), d);
  ok('src present: ' + d.id, !!d.src);
}
const f = id => D.formulary.find(d => d.id === id);
ok('cefazolin 2 g, 3 g >=120 kg', /2 g/.test(f('s_cfz').adult) && /3 g if weight ≥ 120 kg/.test(f('s_cfz').adult));
ok('lignocaine plain 3 mg/kg max 200', f('s_lig').kg[0] === 3 && f('s_lig').max === 200);
ok('lignocaine adr 7 mg/kg max 500', f('s_ligadr').kg[0] === 7 && f('s_ligadr').max === 500);
ok('bupivacaine 2 mg/kg max 150', f('s_bupi').kg[0] === 2 && f('s_bupi').max === 150);
ok('paracetamol 4 g/day', f('s_pcm').max === 4000 && f('s_pcm').maxPer === 'day');
ok('enoxaparin 40 mg OD prophylaxis', /40 mg SC once daily/.test(f('s_enox').adult));
ok('metronidazole 500 mg q8h', /500 mg IV every 8 h/.test(f('s_metro').adult));
ok('pip-taz 4.5 g q8h', /4\.5 g IV every 8 h/.test(f('s_piptaz').adult));

console.log(fails ? fails + ' FAILED' : 'ALL PASS');
process.exit(fails ? 1 : 0);
