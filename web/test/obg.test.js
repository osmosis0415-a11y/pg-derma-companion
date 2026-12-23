/* OBG pack (W4): data shape + calculator worked examples (hand-checked). Node only.
   Loads the files with vm in one shared scope (like build.py concatenation) together with the other
   department data/calc files, so a top-level name clash would throw here.
   Run: node web/test/obg.test.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src', 'depts');
const OWN = ['obg-data.js', 'obg-calc.js'];
const OTHERS = ['surgery-data.js', 'surgery-calc.js', 'medicine-data.js', 'medicine-calc.js'].filter(f => fs.existsSync(path.join(SRC, f)));
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\).*$/m, '');
const ctx = vm.createContext({ console });
vm.runInContext(OTHERS.concat(OWN).map(f => strip(fs.readFileSync(path.join(SRC, f), 'utf8'))).join('\n;\n') + '\n;globalThis.__OBG = { D: OBG_DATA, C: OBG_CALC };', ctx, { filename: 'obg-bundle.js' });
const { D, C } = ctx.__OBG;

let fails = 0;
const ok = (n, c, x) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const eq = (n, got, exp) => { const c = Object.is(got, exp) || got === exp; if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' | expected ' + JSON.stringify(exp) + ' | got ' + JSON.stringify(got))); };
const near = (n, got, exp) => { const c = typeof got === 'number' && Math.abs(got - exp) < 1e-6; if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' | expected ' + exp + ' | got ' + got)); };

/* ---------- Scope hygiene: every top-level name is OBG_ / obg prefixed ---------- */
for (const f of OWN) {
  const src = fs.readFileSync(path.join(SRC, f), 'utf8');
  const names = [...src.matchAll(/^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  ok(f + ' top-level names prefixed OBG_/obg', names.length > 0 && names.every(n => /^(OBG_|obg)/.test(n)), names);
  ok(f + ' no DOM / network', !/\b(document|window)\.\w|\bfetch\s*\(|XMLHttpRequest|localStorage/.test(src));
}

/* ---------- Data ---------- */
const ICD_RE = /^[A-Z]\d\d(\.\d{1,4})?$/;
const dx = D.diagnoses;
ok('diagnoses 80–100', dx.length >= 80 && dx.length <= 100, dx.length);
const badDx = dx.filter(d => !d.name || !d.cat || !D.dxCategories[d.cat] || typeof d.icd10 !== 'string' || !ICD_RE.test(d.icd10));
ok('every diagnosis has name, known cat, valid icd10', badDx.length === 0, badDx.map(d => d.name + '=' + d.icd10));
const names = dx.map(d => d.name.toLowerCase());
ok('no duplicate diagnosis names', new Set(names).size === names.length);
ok('every category used', Object.keys(D.dxCategories).every(c => dx.some(d => d.cat === c)));
const icd = n => (dx.find(d => d.name === n) || {}).icd10;
eq('GDM O24.4', icd('Gestational diabetes mellitus (GDM)'), 'O24.4');
eq('Gestational hypertension O13', icd('Gestational hypertension'), 'O13');
eq('Severe pre-eclampsia O14.1', icd('Pre-eclampsia with severe features'), 'O14.1');
eq('HELLP O14.2', icd('HELLP syndrome'), 'O14.2');
eq('Atonic PPH O72.1', icd('Atonic postpartum haemorrhage'), 'O72.1');
eq('Third-degree tear O70.2', icd('Perineal tear, third degree (OASI)'), 'O70.2');
eq('Fibroid D25.9', icd('Uterine fibroid (leiomyoma)'), 'D25.9');
eq('PCOS E28.2', icd('Polycystic ovary syndrome (PCOS)'), 'E28.2');
eq('Carcinoma cervix C53.9', icd('Carcinoma cervix'), 'C53.9');
ok('investigations ≥ 35 with integer days', D.investigations.length >= 35 && D.investigations.every(i => i.name && Number.isInteger(i.days) && i.days >= 0), D.investigations.length);
ok('no duplicate investigations', new Set(D.investigations.map(i => i.name)).size === D.investigations.length);

const f = D.formulary;
ok('formulary ≥ 35', f.length >= 35, f.length);
ok('every drug has id, name, cls, adult dose and src', f.every(d => d.id && d.name && d.cls && d.adult && typeof d.src === 'string' && d.src.length > 3), f.filter(d => !d.src).map(d => d.name));
ok('formulary ids unique and o_ prefixed', new Set(f.map(d => d.id)).size === f.length && f.every(d => /^o_/.test(d.id)));
ok('weight-based drugs have kg pair + per', f.every(d => d.kg === null || (Array.isArray(d.kg) && d.kg.length === 2 && d.kg[0] <= d.kg[1] && d.per)));
const MAXPER = ['day', 'dose', 'total'];
ok('every max has maxPer day|dose|total; no maxPer without max', f.every(d => (d.max == null ? d.maxPer == null : MAXPER.includes(d.maxPer) && d.max > 0)), f.filter(d => (d.max == null) !== (d.maxPer == null)).map(d => d.name));
const byId = Object.fromEntries(f.map(d => [d.id, d]));
['o_mgso4', 'o_oxy', 'o_miso', 'o_txapph', 'o_mtx', 'o_antid', 'o_beta', 'o_dexa', 'o_cfz', 'o_asp', 'o_lab', 'o_nif', 'o_hyd', 'o_carb', 'o_15m', 'o_mer', 'o_letro', 'o_cc', 'o_dmpa', 'o_lngec'].forEach(id => ok('drug present: ' + id, !!byId[id]));
ok('MgSO4 has Pritchard and Zuspan', /PRITCHARD/.test(byId.o_mgso4.adult) && /ZUSPAN/.test(byId.o_mgso4.adult) && /4 g/.test(byId.o_mgso4.adult) && /10 g/.test(byId.o_mgso4.adult) && /1 g\/h/.test(byId.o_mgso4.adult));
ok('MgSO4 safety checks (RR 16, reflexes, urine 30 mL/h)', /16/.test(byId.o_mgso4.notes) && /reflex/.test(byId.o_mgso4.notes) && /30 mL\/h/.test(byId.o_mgso4.notes));
ok('Misoprostol doses by indication (600 / 800 / 25)', /600 micrograms orally/.test(byId.o_miso.adult) && /800 micrograms sublingually/.test(byId.o_miso.adult) && /25 micrograms orally every 2 h/.test(byId.o_miso.adult));
ok('TXA PPH 1 g within 3 h, WOMAN PMID', /1 g/.test(byId.o_txapph.adult) && /3 h/.test(byId.o_txapph.adult) && /28456509/.test(byId.o_txapph.src));
ok('Methotrexate 50 mg/m²', /50 mg\/m²/.test(byId.o_mtx.adult) && /27813249/.test(byId.o_mtx.src));
ok('Betamethasone 12 mg x2 / dexamethasone 6 mg x4', /12 mg IM, 2 doses 24 h apart/.test(byId.o_beta.adult) && /6 mg IM, 4 doses 12 h apart/.test(byId.o_dexa.adult));
ok('Labetalol IV cumulative 300 mg; oral max 2400/day', /300 mg/.test(byId.o_lab.adult) && byId.o_lab.max === 2400 && byId.o_lab.maxPer === 'day');
ok('Methylergometrine max 1 mg total', byId.o_mer.max === 1 && byId.o_mer.maxPer === 'total');
ok('Carboprost max 8 doses', /8 doses/.test(byId.o_15m.adult));
ok('FCM 20 mg/kg cap 1000 mg per dose', byId.o_fcm.kg[0] === 20 && byId.o_fcm.max === 1000 && byId.o_fcm.maxPer === 'dose');
ok('Iron sucrose 200 mg per dose', byId.o_ironsuc.max === 200 && byId.o_ironsuc.maxPer === 'dose');
ok('Cefazolin before incision', /BEFORE skin incision/.test(byId.o_cfz.adult));

const LIC = ['free', 'permission needed', 'verify'];
ok('every thesis scale has licence flag + source and no bundled items', D.thesisScales.every(s => s.id && s.name && LIC.includes(s.licence) && s.source && s.licenceNote && s.items === null));
ok('thesis scale ids unique', new Set(D.thesisScales.map(s => s.id)).size === D.thesisScales.length);
['ehp30', 'menqol', 'iciqsf', 'whoqolbref', 'pcosq'].forEach(id => eq(id + ' permission needed', (D.thesisScales.find(s => s.id === id) || {}).licence, 'permission needed'));
['epds', 'popq', 'bishop', 'apgar', 'vas', 'nrs'].forEach(id => eq(id + ' free', (D.thesisScales.find(s => s.id === id) || {}).licence, 'free'));
ok('templates 4–6 with id, title, en text, src', D.templates.length >= 4 && D.templates.length <= 6 && D.templates.every(x => x.id && x.title && x.en && x.src && x.hi === '' && x.te === ''));
ok('templates carry no identifiers (only {name}/{date} placeholders, no phone numbers except 108/102)', D.templates.every(x => !/\b\d{10}\b|@/.test(x.en) && (x.en.match(/\{(\w+)\}/g) || []).every(p => p === '{name}' || p === '{date}')));

const CL = D.classifications;
['robson', 'tear', 'pphStage', 'csUrgency', 'figo_aub', 'mode'].forEach(k => ok('classification ' + k + ' has name, src, items', CL[k] && CL[k].name && CL[k].src && Array.isArray(CL[k].items) && CL[k].items.length > 0 && CL[k].items.every(i => i.id && i.label && i.desc)));
eq('Robson ids 1–10', CL.robson.items.map(i => i.id).join(','), '1,2,3,4,5,6,7,8,9,10');
eq('Tear ids', CL.tear.items.map(i => i.id).join(','), '1,2,3a,3b,3c,4');
eq('PPH ids', CL.pphStage.items.map(i => i.id).join(','), 'none,minor,moderate,severe');
eq('CS urgency ids', CL.csUrgency.items.map(i => i.id).join(','), '1,2,3,4');
eq('PALM-COEIN ids', CL.figo_aub.items.map(i => i.id).join(''), 'PALMCOEIN');
ok('mode includes SVD, vacuum, forceps, LSCS elective / emergency, VBAC', ['svd', 'vacuum', 'forceps', 'lscs_el', 'lscs_em', 'vbac'].every(id => CL.mode.items.some(i => i.id === id)));

/* ---------- Calculators: shape ---------- */
const TYPES = ['num', 'select', 'bool'];
for (const [k, c] of Object.entries(C)) {
  ok(k + ' has full, inputs, calc, band, src with PMID', c.full && Array.isArray(c.inputs) && c.inputs.length && typeof c.calc === 'function' && typeof c.band === 'function' && /PMID \d+/.test(c.src));
  ok(k + ' inputs use only num/select/bool, unique keys, selects have options', c.inputs.every(i => i.key && i.label && TYPES.includes(i.type) && (i.type !== 'select' || (Array.isArray(i.options) && i.options.length))) && new Set(c.inputs.map(i => i.key)).size === c.inputs.length);
}

/* ---------- Defensive: empty / junk input never gives NaN ---------- */
const junk = { lmpD: 'x', lmpM: null, lmpY: 'abc', cycle: 'zz', crl: 'big', d: 'q', e: -9, s: 99, c: '', p: undefined, rr: 'x', spo2: -5, temp: 'hot', sbp: 'x', dbp: null, hr: '', pain: 'x', neuro: 7, a: 'x', ac: 9, r: -1, g: 'z', ebl: 'lots', wt: 'heavy', ht: -170, scale: 9, fet: 'x', pres: 0, hb: 'x', target: null, stores: 'q', today: 'not-a-date' };
for (const [k, c] of Object.entries(C)) {
  const e = c.calc({}), j = c.calc(junk), u = c.calc(undefined);
  ok(k + ' empty/junk/undefined calc is a finite number', [e, j, u].every(Number.isFinite), [e, j, u]);
  const bands = [c.band(e, {}), c.band(j, junk), c.band(u), c.band(u, undefined)];
  ok(k + ' band is a string with no NaN/undefined/Infinity', bands.every(s => typeof s === 'string' && s.length && !/NaN|undefined|Infinity/.test(s)), bands);
}

/* ---------- EDD (LMP + 280 days) ---------- */
const E = C.EDD;
let r = E.info({ lmpD: 1, lmpM: 1, lmpY: 2024, today: '2024-05-21' });
eq('EDD LMP 1 Jan 2024 (leap year) → 7 Oct 2024', r.edd, '2024-10-07');
eq('GA 1 Jan → 21 May 2024 = 141 days', r.gaDays, 141);
eq('GA text 20w1d', r.ga, '20w1d');
eq('EDD calc returns GA days', E.calc({ lmpD: 1, lmpM: 1, lmpY: 2024, today: '2024-05-21' }), 141);
eq('EDD LMP 1 Jan 2023 (non-leap) → 8 Oct 2023', E.info({ lmpD: 1, lmpM: 1, lmpY: 2023, today: '2023-02-01' }).edd, '2023-10-08');
eq('EDD across 29 Feb: LMP 29 May 2023 → 4 Mar 2024 (+280 d)', E.info({ lmpD: 29, lmpM: 5, lmpY: 2023, today: '2023-06-01' }).edd, '2024-03-04');
eq('EDD from 29 Feb 2024 → 5 Dec 2024', E.info({ lmpD: 29, lmpM: 2, lmpY: 2024, today: '2024-03-01' }).edd, '2024-12-05');
ok('29 Feb 2023 invalid', !E.info({ lmpD: 29, lmpM: 2, lmpY: 2023, today: '2023-06-01' }).ok && E.calc({ lmpD: 29, lmpM: 2, lmpY: 2023, today: '2023-06-01' }) === 0);
ok('29 Feb 2023 band says not valid', /not a valid date/.test(E.band(0, { lmpD: 29, lmpM: 2, lmpY: 2023, today: '2023-06-01' })));
ok('31 Apr invalid', !E.info({ lmpD: 31, lmpM: 4, lmpY: 2025 }).ok);
r = E.info({ lmpD: 1, lmpM: 1, lmpY: 2024, cycle: 35, today: '2024-05-21' });
eq('35-day cycle EDD +7 → 14 Oct 2024', r.edd, '2024-10-14'); eq('35-day cycle GA 134 days (19w1d)', r.gaDays, 134);
r = E.info({ lmpD: 1, lmpM: 1, lmpY: 2024, cycle: 21, today: '2024-05-21' });
eq('21-day cycle EDD −7 → 30 Sep 2024', r.edd, '2024-09-30'); eq('21-day cycle GA 148 days', r.gaDays, 148);
r = E.info({ lmpD: 18, lmpM: 3, lmpY: 2026, today: '2026-12-23' });
eq('LMP 18 Mar 2026, today 23 Dec 2026 → EDD today', r.edd, '2026-12-23'); eq('… GA 280 days = 40w0d', r.ga, '40w0d'); eq('… days to EDD 0', r.daysToEdd, 0);
eq('today via todayY/M/D', E.calc({ lmpD: 1, lmpM: 1, lmpY: 2024, todayD: 21, todayM: 5, todayY: 2024 }), 141);
eq('LMP as ISO string', E.info({ lmp: '2024-01-01', today: '2024-05-21' }).edd, '2024-10-07');
ok('LMP after today → 0 + message', E.calc({ lmpD: 1, lmpM: 6, lmpY: 2024, today: '2024-05-21' }) === 0 && /after today/.test(E.band(0, { lmpD: 1, lmpM: 6, lmpY: 2024, today: '2024-05-21' })));
ok('> 44 weeks warns', /More than 44 weeks/.test(E.band(365, { lmpD: 1, lmpM: 1, lmpY: 2025, today: '2026-01-01' })));
ok('42 weeks post-term', /post-term/.test(E.band(294, { lmpD: 1, lmpM: 1, lmpY: 2024, today: '2024-10-21' })));
ok('irregular cycle warns', /unreliable/.test(E.band(0, { lmpD: 1, lmpM: 1, lmpY: 2024, cycle: 40, today: '2024-05-21' })));
ok('empty → enter LMP', /Enter LMP/.test(E.band(E.calc({}), {})));
ok('band shows EDD and GA', /EDD 7 Oct 2024/.test(E.band(141, { lmpD: 1, lmpM: 1, lmpY: 2024, today: '2024-05-21' })) && /GA today 20w1d/.test(E.band(141, { lmpD: 1, lmpM: 1, lmpY: 2024, today: '2024-05-21' })));
eq('year out of range (1850) invalid', E.calc({ lmpD: 1, lmpM: 1, lmpY: 1850, today: '2024-05-21' }), 0);

/* ---------- CRL (8.052 × √CRL + 23.73) ---------- */
eq('CRL 45 mm → 78 d (77.74)', C.CRL.calc({ crl: 45 }), 78);
near('CRL 45 raw days', C.CRL.days({ crl: 45 }), 8.052 * Math.sqrt(45) + 23.73);
eq('CRL 60 mm → 86 d', C.CRL.calc({ crl: 60 }), 86);
eq('CRL 84 mm → 98 d (14w0d)', C.CRL.calc({ crl: 84 }), 98);
eq('CRL 10 mm → 49 d (7w0d)', C.CRL.calc({ crl: 10 }), 49);
eq('CRL 30 mm → 68 d', C.CRL.calc({ crl: 30 }), 68);
ok('CRL 45 band 11w1d in window', /11w1d/.test(C.CRL.band(78, { crl: 45 })) && /Within/.test(C.CRL.band(78, { crl: 45 })));
ok('CRL 85 → use HC', /head circumference/.test(C.CRL.band(C.CRL.calc({ crl: 85 }), { crl: 85 })));
ok('CRL 30 → below window', /below 45/.test(C.CRL.band(68, { crl: 30 })));
eq('CRL negative → 0', C.CRL.calc({ crl: -5 }), 0);

/* ---------- Bishop / modified Bishop ---------- */
const B = C.Bishop;
eq('Bishop max 13', B.calc({ d: 3, e: 3, s: 3, c: 2, p: 2 }), 13);
eq('Bishop 1+1+2+1+1 = 6', B.calc({ d: '1', e: '1', s: '2', c: '1', p: '1' }), 6);
ok('Bishop 6 unfavourable', /Unfavourable/.test(B.band(6, { d: '1', e: '1', s: '2', c: '1', p: '1' })));
ok('Bishop 7 intermediate', /Intermediate/.test(B.band(7)));
ok('Bishop 8 intermediate', /Intermediate/.test(B.band(8)));
ok('Bishop 9 favourable', /Favourable/.test(B.band(9)));
ok('Bishop missing item → incomplete', /Incomplete/.test(B.band(4, { d: '1', e: '1', s: '2' })));
eq('Bishop out-of-range clamps (d 9 → 3, c 5 → 2)', B.calc({ d: 9, e: 0, s: 0, c: 5, p: 0 }), 5);
eq('Modified Bishop max 13', C.ModBishop.calc({ d: 3, l: 3, s: 3, c: 2, p: 2 }), 13);
eq('Modified Bishop has length item', C.ModBishop.inputs.map(i => i.key).join(','), 'd,l,s,c,p');

/* ---------- MEOWS (1 red or 2 yellow) ---------- */
const M = C.MEOWS, base = { rr: 16, spo2: 98, temp: 37, sbp: 120, dbp: 80, hr: 80, pain: 0, neuro: 'a' };
const mw = o => Object.assign({}, base, o);
eq('MEOWS normal = 0', M.calc(base), 0);
ok('MEOWS normal → no trigger', /^No trigger: continue/.test(M.band(0, base)));
eq('MEOWS HR 105 = 1 yellow', M.calc(mw({ hr: 105 })), 1);
ok('MEOWS 1 yellow no trigger', /No trigger \(1 yellow\)/.test(M.band(1, mw({ hr: 105 }))));
ok('MEOWS 2 yellow → TRIGGER', /^TRIGGER/.test(M.band(2, mw({ hr: 105, rr: 22 }))));
ok('MEOWS 1 red (SpO2 93) → TRIGGER', /^TRIGGER/.test(M.band(1, mw({ spo2: 93 }))) && M.flags(mw({ spo2: 93 })).red.length === 1);
const fl = o => { const x = M.flags(mw(o)); return x.red.length ? 'R' : x.yellow.length ? 'Y' : '-'; };
[[{ temp: 38 }, '-'], [{ temp: 38.1 }, 'R'], [{ temp: 35.5 }, 'Y'], [{ temp: 36 }, '-'], [{ temp: 34.9 }, 'R'],
 [{ sbp: 160 }, 'Y'], [{ sbp: 161 }, 'R'], [{ sbp: 150 }, 'Y'], [{ sbp: 149 }, '-'], [{ sbp: 100 }, 'Y'], [{ sbp: 101 }, '-'], [{ sbp: 89 }, 'R'],
 [{ dbp: 89 }, '-'], [{ dbp: 90 }, 'Y'], [{ dbp: 100 }, 'Y'], [{ dbp: 101 }, 'R'],
 [{ hr: 50 }, 'Y'], [{ hr: 51 }, '-'], [{ hr: 39 }, 'R'], [{ hr: 99 }, '-'], [{ hr: 100 }, 'Y'], [{ hr: 120 }, 'Y'], [{ hr: 121 }, 'R'],
 [{ rr: 20 }, '-'], [{ rr: 21 }, 'Y'], [{ rr: 30 }, 'Y'], [{ rr: 31 }, 'R'], [{ rr: 9 }, 'R'], [{ spo2: 95 }, '-'], [{ spo2: 94 }, 'R'],
 [{ neuro: 'v' }, 'Y'], [{ neuro: 'p' }, 'R'], [{ neuro: 'u' }, 'R'], [{ pain: 2 }, 'Y'], [{ pain: 1 }, '-']
].forEach(([o, exp]) => eq('MEOWS ' + JSON.stringify(o) + ' → ' + exp, fl(o), exp));
ok('MEOWS °F temperature ignored with note', fl({ temp: 100 }) === '-' && /°F/.test(M.band(0, mw({ temp: 100 }))));
ok('MEOWS empty → enter observations', /Enter at least one/.test(M.band(M.calc({}), {})));
eq('MEOWS 0 counts as not recorded (no false red)', M.calc({ hr: 0, sbp: 0, rr: 0 }), 0);

/* ---------- APGAR ---------- */
const AP = C.APGAR;
eq('APGAR all 2 = 10', AP.calc({ a: 2, p: 2, g: 2, ac: 2, r: 2 }), 10);
ok('APGAR 10 reassuring', /Reassuring/.test(AP.band(10, { a: 2, p: 2, g: 2, ac: 2, r: 2 })));
eq('APGAR 1,2,1,1,0 = 5', AP.calc({ a: 1, p: 2, g: 1, ac: 1, r: 0 }), 5);
ok('APGAR 5 moderately abnormal', /Moderately abnormal/.test(AP.band(5)));
ok('APGAR 7 reassuring / 6 moderately / 3 low', /Reassuring/.test(AP.band(7)) && /Moderately/.test(AP.band(6)) && /Low/.test(AP.band(3)));
ok('APGAR missing sign → incomplete', /Incomplete/.test(AP.band(4, { a: 2, p: 2 })));

/* ---------- Shock index ---------- */
const SI = C.ShockIndex;
eq('SI 110/100 = 1.1', SI.calc({ hr: 110, sbp: 100 }), 1.1);
ok('SI 1.1 → > 1.0 band', /> 1\.0/.test(SI.band(1.1, { hr: 110, sbp: 100 })));
eq('SI 90/100 = 0.9', SI.calc({ hr: 90, sbp: 100 }), 0.9);
ok('SI 0.9 alert', /alert/.test(SI.band(0.9, { hr: 90, sbp: 100 })));
ok('SI 1.0 alert (0.9–1.0)', /alert/.test(SI.band(1, { hr: 100, sbp: 100 })));
eq('SI 80/120 = 0.67', SI.calc({ hr: 80, sbp: 120 }), 0.67);
ok('SI 0.67 reassuring', /reassuring/.test(SI.band(0.67, { hr: 80, sbp: 120 })));
eq('SI 150/85 = 1.76', SI.calc({ hr: 150, sbp: 85 }), 1.76);
ok('SI 1.76 urgent', /urgent/.test(SI.band(1.76, { hr: 150, sbp: 85 })));
ok('SI 1.7 urgent', /urgent/.test(SI.band(1.7)));
ok('SI missing SBP → incomplete', SI.calc({ hr: 100 }) === 0 && /Incomplete/.test(SI.band(0, { hr: 100 })));

/* ---------- PPH by blood loss (RCOG GTG 52) ---------- */
const P = C.PPH;
[[499, /Below 500/], [500, /Minor/], [1000, /Minor/], [1001, /moderate/], [2000, /moderate/], [2001, /severe/]].forEach(([x, re]) => ok('PPH ' + x + ' mL', re.test(P.band(P.calc({ ebl: x })))));
ok('PPH empty → enter', /Enter/.test(P.band(P.calc({}))));
eq('PPH capped at 20000', P.calc({ ebl: 99999 }), 20000);

/* ---------- BMI ---------- */
eq('BMI 60 kg 160 cm = 23.4', C.BMI.calc({ wt: 60, ht: 160 }), 23.4);
ok('BMI 23.4 WHO normal', /Normal \(18\.5–24\.9\)/.test(C.BMI.band(23.4, { wt: 60, ht: 160, scale: 'who' })));
ok('BMI 23.4 Asian overweight', /Overweight \(23–24\.9\)/.test(C.BMI.band(23.4, { wt: 60, ht: 160, scale: 'asian' })));
eq('BMI 70 kg 155 cm = 29.1', C.BMI.calc({ wt: 70, ht: 155 }), 29.1);
ok('BMI 29.1 WHO pre-obese / Asian obese', /Pre-obese/.test(C.BMI.band(29.1, { wt: 70, ht: 155, scale: 'who' })) && /Obese \(≥ 25\)/.test(C.BMI.band(29.1, { wt: 70, ht: 155, scale: 'asian' })));
ok('BMI 40 WHO class III', /class III/.test(C.BMI.band(40, { wt: 102.4, ht: 160 })));
ok('BMI height in metres warns', /centimetres/.test(C.BMI.band(C.BMI.calc({ wt: 60, ht: 1.6 }), { wt: 60, ht: 1.6 })));

/* ---------- MAP ---------- */
eq('MAP 120/80 = 93.3', C.MAP.calc({ sbp: 120, dbp: 80 }), 93.3);
eq('MAP 110/70 = 83.3', C.MAP.calc({ sbp: 110, dbp: 70 }), 83.3);
ok('MAP 93.3 flags ≥ 90 note', /≥ 90/.test(C.MAP.band(93.3, { sbp: 120, dbp: 80 })));
ok('MAP 83.3 no flag', !/≥ 90/.test(C.MAP.band(83.3, { sbp: 110, dbp: 70 })));
ok('MAP DBP ≥ SBP → check', /check/.test(C.MAP.band(C.MAP.calc({ sbp: 80, dbp: 90 }), { sbp: 80, dbp: 90 })));

/* ---------- Robson ---------- */
const R = C.Robson, rb = v => R.group(v);
const T = { fet: '1', pres: 'ceph', ga: 'term' };
eq('Robson 1 nullip spont', rb(Object.assign({ par: '0', onset: 'spont' }, T)).g, 1);
let g = rb(Object.assign({ par: '0', onset: 'ind' }, T)); eq('Robson 2a nullip induced', g.g + g.sub, '2a');
g = rb(Object.assign({ par: '0', onset: 'cs' }, T)); eq('Robson 2b nullip prelabour CS', g.g + g.sub, '2b');
eq('Robson 3 multip no scar spont', rb(Object.assign({ par: '1', scar: '0', onset: 'spont' }, T)).g, 3);
g = rb(Object.assign({ par: '1', scar: '0', onset: 'cs' }, T)); eq('Robson 4b', g.g + g.sub, '4b');
eq('Robson 5 multip scar (onset irrelevant)', rb(Object.assign({ par: '1', scar: '1' }, T)).g, 5);
eq('Robson 6 nullip breech', rb({ fet: '1', pres: 'breech', par: '0' }).g, 6);
eq('Robson 7 multip breech', rb({ fet: '1', pres: 'breech', par: '1', scar: '1' }).g, 7);
eq('Robson 8 multiple', rb({ fet: '2' }).g, 8);
eq('Robson 9 transverse', rb({ fet: '1', pres: 'trans', scar: '1' }).g, 9);
eq('Robson 10 preterm cephalic with scar', rb({ fet: '1', pres: 'ceph', ga: 'pre', par: '1', scar: '1' }).g, 10);
eq('Robson nullip with (myomectomy) scar → group 1', rb(Object.assign({ par: '0', scar: '1', onset: 'spont' }, T)).g, 1);
eq('Robson incomplete → 0', R.calc({ fet: '1', pres: 'ceph' }), 0);
ok('Robson band text 2a', /Group 2.*subgroup 2a/.test(R.band(2, Object.assign({ par: '0', onset: 'ind' }, T))));
ok('Robson flagged as classification', R.isClassification === true);

/* ---------- Ganzoni ---------- */
eq('Ganzoni 50 kg, Hb 8 → 11 = 860 mg', C.Ganzoni.calc({ wt: 50, hb: 8, target: 11 }), 860);
ok('Ganzoni 860 → 5 iron sucrose doses', /5 doses of 200 mg/.test(C.Ganzoni.band(860, { wt: 50, hb: 8, target: 11 })));
eq('Ganzoni 30 kg (stores 15 mg/kg) = 666 mg', C.Ganzoni.calc({ wt: 30, hb: 8, target: 11 }), 666);
eq('Ganzoni stores 0 override = 360 mg', C.Ganzoni.calc({ wt: 50, hb: 8, target: 11, stores: 0 }), 360);
eq('Ganzoni Hb at target → stores only 500', C.Ganzoni.calc({ wt: 50, hb: 12, target: 11 }), 500);
ok('Ganzoni Hb in g/L warns', /g\/L/.test(C.Ganzoni.band(C.Ganzoni.calc({ wt: 50, hb: 80, target: 110 }), { wt: 50, hb: 80, target: 110 })));
ok('Ganzoni empty → enter', C.Ganzoni.calc({}) === 0 && /Enter/.test(C.Ganzoni.band(0, {})));

/* ---------- Methotrexate dose (Mosteller) ---------- */
eq('MTX 160 cm 60 kg → 82 mg (BSA 1.63)', C.MTXdose.calc({ ht: 160, wt: 60 }), 82);
ok('MTX band shows BSA 1.63', /BSA 1\.63 m²/.test(C.MTXdose.band(82, { ht: 160, wt: 60 })));
eq('MTX 150 cm 50 kg → 72 mg', C.MTXdose.calc({ ht: 150, wt: 50 }), 72);
ok('MTX empty → enter', C.MTXdose.calc({}) === 0 && /Enter/.test(C.MTXdose.band(0, {})));

console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASS');
process.exit(fails ? 1 : 0);
