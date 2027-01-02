/* Paediatrics pack (W5): data shape + calculator worked examples (hand-checked in docs/review/W5-paeds.md). Node only.
   Loads the files with vm in one shared scope (like build.py concatenation) together with the other
   department data/calc files, so a top-level name clash would throw here.
   Run: node web/test/paeds.test.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src', 'depts');
const OWN = ['paeds-data.js', 'paeds-calc.js'];
const OTHERS = ['surgery-data.js', 'surgery-calc.js', 'medicine-data.js', 'medicine-calc.js', 'obg-data.js', 'obg-calc.js'].filter(f => fs.existsSync(path.join(SRC, f)));
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\).*$/m, '');
const ctx = vm.createContext({ console });
vm.runInContext(OTHERS.concat(OWN).map(f => strip(fs.readFileSync(path.join(SRC, f), 'utf8'))).join('\n;\n') + '\n;globalThis.__P = { D: PAEDS_DATA, C: PAEDS_CALC };', ctx, { filename: 'paeds-bundle.js' });
const { D, C } = ctx.__P;
/* drugDose from the shared scores.js (what the formulary renderer uses) */
const { drugDose } = require(path.join(__dirname, '..', 'src', 'scores.js'));

let fails = 0;
const ok = (n, c, x) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || x === undefined ? '' : ' | ' + JSON.stringify(x))); };
const eq = (n, got, exp) => { const c = Object.is(got, exp) || got === exp; if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' | expected ' + JSON.stringify(exp) + ' | got ' + JSON.stringify(got))); };

/* ---------- Scope hygiene ---------- */
for (const f of OWN) {
  const src = fs.readFileSync(path.join(SRC, f), 'utf8');
  const names = [...src.matchAll(/^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  ok(f + ' top-level names prefixed PAEDS_/paeds', names.length > 0 && names.every(n => /^(PAEDS_|paeds)/.test(n)), names);
  ok(f + ' no DOM / network', !/\b(document|window)\.\w|\bfetch\s*\(|XMLHttpRequest|localStorage/.test(src));
}

/* ---------- Diagnoses ---------- */
const ICD_RE = /^[A-Z]\d\d(\.\d{1,4})?$/;
const dx = D.diagnoses;
ok('diagnoses 85–100', dx.length >= 85 && dx.length <= 100, dx.length);
const badDx = dx.filter(d => !d.name || !d.cat || !D.dxCategories[d.cat] || typeof d.icd10 !== 'string' || !ICD_RE.test(d.icd10));
ok('every diagnosis has name, known cat, valid icd10', badDx.length === 0, badDx.map(d => d.name + '=' + d.icd10));
const names = dx.map(d => d.name.toLowerCase());
ok('no duplicate diagnosis names', new Set(names).size === names.length);
ok('every category used', Object.keys(D.dxCategories).every(c => dx.some(d => d.cat === c)));
ok('cm notes are strings when present', dx.every(d => d.cm === undefined || (typeof d.cm === 'string' && d.cm.length > 3)));
const icd = re => (dx.find(d => re.test(d.name)) || {}).icd10;
[[/^Respiratory distress syndrome/, 'P22.0'], [/^Hypoxic-ischaemic/, 'P91.6'], [/^Necrotising enterocolitis/, 'P77'], [/^Neonatal sepsis/, 'P36.9'],
 [/^Dengue fever/, 'A90'], [/^Falciparum malaria/, 'B50.9'], [/^Vivax/, 'B51.9'], [/^Enteric/, 'A01.0'], [/^Scrub typhus/, 'A75.3'],
 [/^Severe acute malnutrition/, 'E43'], [/^Moderate acute malnutrition/, 'E44.0'], [/^Nutritional rickets/, 'E55.0'], [/^Kawasaki/, 'M30.3'],
 [/^Rheumatic heart/, 'I09.9'], [/^Beta thalassaemia/, 'D56.1'], [/^Iron deficiency anaemia/, 'D50.9'], [/^Acute lymphoblastic/, 'C91.0'], [/^Immune thrombocytopenia/, 'D69.3'],
 [/^Diabetic ketoacidosis/, 'E10.1'], [/^Congenital hypothyroidism/, 'E03.1'], [/^Congenital adrenal/, 'E25.0'], [/^Snake bite/, 'T63.0'], [/^Scorpion/, 'T63.2'],
 [/^Kerosene/, 'T52.0'], [/^Organophosphate/, 'T60.0'], [/^Down syndrome/, 'Q90.9'], [/^Nephrotic/, 'N04.9'], [/^Febrile seizure/, 'R56.0']
].forEach(([re, code]) => eq('ICD ' + re.source + ' ' + code, icd(re), code));
const WHO_ONLY = dx.filter(d => /WHO-only/.test(d.cm || '')).map(d => d.icd10).sort().join(',');
eq('WHO-only codes flagged (A09.0, B24, G41.9, J46)', WHO_ONLY, 'A09.0,B24,G41.9,J46');

/* ---------- Investigations ---------- */
ok('investigations ≥ 45 with integer days', D.investigations.length >= 45 && D.investigations.every(i => i.name && Number.isInteger(i.days) && i.days >= 0), D.investigations.length);
ok('no duplicate investigations', new Set(D.investigations.map(i => i.name)).size === D.investigations.length);

/* ---------- Formulary ---------- */
const f = D.formulary;
ok('formulary ≥ 45', f.length >= 45, f.length);
ok('every drug has id, name, cls, peds + adult text and src', f.every(d => d.id && d.name && d.cls && d.peds && d.adult && typeof d.src === 'string' && d.src.length > 10), f.filter(d => !d.peds || !d.src).map(d => d.name));
ok('formulary ids unique and p_ prefixed', new Set(f.map(d => d.id)).size === f.length && f.every(d => /^p_/.test(d.id)));
ok('weight-based drugs: kg pair lo ≤ hi, per starts with mg/kg', f.every(d => d.kg === null || (Array.isArray(d.kg) && d.kg.length === 2 && d.kg[0] > 0 && d.kg[0] <= d.kg[1] && /^mg\/kg/.test(d.per))), f.filter(d => d.kg && !/^mg\/kg/.test(d.per)).map(d => d.id));
ok('non-weight-based drugs have empty per', f.every(d => d.kg !== null || d.per === ''));
const MAXPER = ['day', 'dose', 'total'];
ok('every max has maxPer day|dose|total; no maxPer without max', f.every(d => (d.max == null ? d.maxPer == null : MAXPER.includes(d.maxPer) && d.max > 0)), f.filter(d => (d.max == null) !== (d.maxPer == null)).map(d => d.id));
const perUnit = d => /\/day|per day/.test(d.per) ? 'day' : /total/.test(d.per) ? 'total' : /dose|single|loading/.test(d.per) ? 'dose' : '?';
ok('max is in the same unit as per (maxPer matches per text)', f.every(d => d.max == null || !d.kg || perUnit(d) === d.maxPer), f.filter(d => d.max != null && d.kg && perUnit(d) !== d.maxPer).map(d => d.id + ':' + perUnit(d) + '≠' + d.maxPer));
ok('max only on weight-based drugs or as a plain mg ceiling', f.every(d => d.max == null || d.max > 0));
ok('microgram / unit / mL items keep kg and max null', ['p_adr', 'p_praz', 'p_ins', 'p_ors', 'p_rl', 'p_d10', 'p_vita', 'p_vitd', 'p_benz', 'p_asv', 'p_vitk', 'p_caff', 'p_zinc'].every(id => { const d = f.find(x => x.id === id); return d && d.kg === null && d.max === null; }));
ok('neonate notes are text when present', f.every(d => d.neonate === undefined || (typeof d.neonate === 'string' && d.neonate.length > 5)));
ok('at least 15 drugs carry a neonatal note', f.filter(d => d.neonate).length >= 15, f.filter(d => d.neonate).length);
const byId = Object.fromEntries(f.map(d => [d.id, d]));
['p_pcm', 'p_ibu', 'p_amox', 'p_ampi', 'p_genta', 'p_ctx', 'p_artiv', 'p_act', 'p_cq', 'p_pq', 'p_inh', 'p_rif', 'p_pza', 'p_emb', 'p_ors', 'p_zinc', 'p_adr', 'p_midaz', 'p_pb', 'p_lev', 'p_salb', 'p_pred', 'p_dexa', 'p_ins', 'p_ivig', 'p_asa', 'p_atro', 'p_asv', 'p_praz', 'p_nac', 'p_vita', 'p_vitd'].forEach(id => ok('drug present: ' + id, !!byId[id]));
/* Dose lines through the real drugDose() the renderer uses */
const dd = (id, w) => drugDose(byId[id], w);
eq('Paracetamol 12 kg → 120–180 mg/dose every 4–6 h', dd('p_pcm', 12).text, '120–180 mg/dose every 4–6 h');
ok('Paracetamol 80 kg capped at 1000 mg', dd('p_pcm', 80).hi === 1000 && dd('p_pcm', 80).capped);
eq('Ibuprofen 10 kg → 50–100 mg', dd('p_ibu', 10).text, '50–100 mg/dose every 6–8 h');
eq('Amoxicillin 10 kg → 400–450 mg every 12 h', dd('p_amox', 10).text, '400–450 mg/dose every 12 h');
eq('Ampicillin 3.5 kg → 175 mg', dd('p_ampi', 3.5).lo, 175);
eq('Gentamicin 10 kg → 50–75 mg once daily', dd('p_genta', 10).text, '50–75 mg/dose once daily');
eq('Ceftriaxone 20 kg → 1000–2000 mg/day', dd('p_ctx', 20).lo + '–' + dd('p_ctx', 20).hi, '1000–2000');
ok('Ceftriaxone 50 kg capped at 4000 mg/day', dd('p_ctx', 50).hi === 4000 && dd('p_ctx', 50).capped);
eq('Artesunate 15 kg → 36–45 mg', dd('p_artiv', 15).lo + '–' + dd('p_artiv', 15).hi, '36–45');
eq('Isoniazid 10 kg → 70–150 mg/day', dd('p_inh', 10).lo + '–' + dd('p_inh', 10).hi, '70–150');
ok('Isoniazid 30 kg capped at 300 mg/day', dd('p_inh', 30).hi === 300);
eq('Rifampicin 40 kg → 400–600 (capped)', dd('p_rif', 40).lo + '–' + dd('p_rif', 40).hi, '400–600');
eq('Midazolam 20 kg → 4–6 mg', dd('p_midaz', 20).lo + '–' + dd('p_midaz', 20).hi, '4–6');
ok('Midazolam 50 kg capped at 10 mg', dd('p_midaz', 50).hi === 10 && dd('p_midaz', 50).lo === 10);
eq('Phenytoin 15 kg → 300 mg', dd('p_pht', 15).lo, 300);
ok('Levetiracetam 100 kg capped at 4500', dd('p_lev', 100).hi === 4500);
eq('Salbutamol 10 kg → 1.5 mg (below 2.5 mg minimum, text says so)', dd('p_salb', 10).lo, 1.5);
ok('Salbutamol text has 2.5 mg minimum', /min 2\.5 mg/.test(byId.p_salb.peds) && /Minimum 2\.5 mg/.test(byId.p_salb.notes));
eq('Prednisolone 20 kg → 20–40 mg/day', dd('p_pred', 20).lo + '–' + dd('p_pred', 20).hi, '20–40');
ok('Prednisolone 40 kg capped at 60 mg/day', dd('p_pred', 40).hi === 60);
eq('IVIG 10 kg → 20000 mg (= 20 g)', dd('p_ivig', 10).lo, 20000);
eq('Calcium gluconate 10 kg → 500–1000 mg', dd('p_cagl', 10).lo + '–' + dd('p_cagl', 10).hi, '500–1000');
ok('no dose for neonatal-only / text-only drugs', drugDose(byId.p_caff, 1.2) === null && drugDose(byId.p_adr, 10) === null);
ok('Adrenaline text: 0.01 mg/kg IM max 0.5 mg; arrest max 1 mg', /0\.01 mg\/kg IM/.test(byId.p_adr.peds) && /max 0\.5 mg/.test(byId.p_adr.peds) && /max 1 mg/.test(byId.p_adr.peds));
ok('ASV same dose as adults', /SAME dose as adults/.test(byId.p_asv.peds));
ok('Insulin DKA 0.05–0.1 unit/kg/h, ISPAD PMID', /0\.05–0\.1 unit\/kg\/h/.test(byId.p_ins.peds) && /36250645/.test(byId.p_ins.src));
ok('Zinc 10 mg < 6 m / 20 mg > 6 m for 14 days', /10 mg/.test(byId.p_zinc.peds) && /20 mg/.test(byId.p_zinc.peds) && /14 days/.test(byId.p_zinc.peds));
ok('Primaquine contraindicated < 1 y and G6PD', /< 1 year/.test(byId.p_pq.neonate) && /G6PD/.test(byId.p_pq.neonate));
ok('Ceftriaxone neonate warning (calcium)', /calcium/.test(byId.p_ctx.neonate));
ok('Phenobarbitone first line neonatal 20 mg/kg', /FIRST line/.test(byId.p_pb.neonate) && /20 mg\/kg/.test(byId.p_pb.neonate));
ok('Ibuprofen avoid in dengue', /dengue/.test(byId.p_ibu.notes));
ok('uncertain doses are marked verify somewhere in the row', ['p_dexa', 'p_cefix', 'p_metro', 'p_praz', 'p_nac', 'p_emb'].every(id => /verify|Open questions/i.test(JSON.stringify(byId[id]))));

/* ---------- Thesis scales ---------- */
const LIC = ['free', 'permission needed', 'verify'];
const S = D.thesisScales;
ok('12–16 thesis scales', S.length >= 12 && S.length <= 16, S.length);
ok('every thesis scale has licence flag + source and no bundled items', S.every(s => s.id && s.name && LIC.includes(s.licence) && s.source && s.licenceNote && s.items === null));
ok('thesis scale ids unique', new Set(S.map(s => s.id)).size === S.length);
const lic = id => (S.find(s => s.id === id) || {}).licence;
['pedsql', 'bayley', 'denver2', 'cars2', 'wongbaker', 'cact'].forEach(id => eq(id + ' permission needed', lic(id), 'permission needed'));
['mchatrf', 'flacc', 'nips'].forEach(id => eq(id + ' free', lic(id), 'free'));
['tdsc', 'indtasd', 'sdq', 'vanderbilt'].forEach(id => eq(id + ' verify', lic(id), 'verify'));

/* ---------- Templates ---------- */
ok('templates 4–6 with id, title, en text, src', D.templates.length >= 4 && D.templates.length <= 6 && D.templates.every(x => x.id && x.title && x.en && x.src && x.hi === '' && x.te === ''));
ok('templates carry no identifiers (only {name}/{date})', D.templates.every(x => !/\b\d{10}\b|@/.test(x.en) && (x.en.match(/\{(\w+)\}/g) || []).every(p => p === '{name}' || p === '{date}')));
ok('vaccination template has no dose table (no "dose 1/2/3", no mL)', !/dose\s*\d|\bmL\b/i.test(D.templates.find(x => x.id === 'paeds_vacc').en));
ok('template ids prefixed paeds_', D.templates.every(x => /^paeds_/.test(x.id)));

/* ---------- Classifications ---------- */
const CL = D.classifications;
['pneumonia', 'sam', 'sarnat', 'bellNEC', 'dehydration', 'rop', 'ivh'].forEach(k => ok('classification ' + k + ' has name, src, items', CL[k] && CL[k].name && CL[k].src && Array.isArray(CL[k].items) && CL[k].items.length > 0 && CL[k].items.every(i => i.id && i.label && i.desc)));
eq('Bell ids', CL.bellNEC.items.map(i => i.id).join(','), 'IA,IB,IIA,IIB,IIIA,IIIB');
eq('Sarnat ids', CL.sarnat.items.map(i => i.id).join(','), '1,2,3');
eq('Dehydration ids', CL.dehydration.items.map(i => i.id).join(','), 'severe,some,none');
ok('SAM criteria WHZ < −3, MUAC < 11.5, oedema', /< −3 SD/.test(CL.sam.items[0].label) && /11\.5 cm/.test(CL.sam.items[1].label) && /oedema/.test(CL.sam.items[2].label));

/* ---------- Calculators: shape ---------- */
const TYPES = ['num', 'select', 'bool'];
const IDS = 'HollidaySegar,PEWS,Downes,Silverman,BSA,Schwartz,Dehydration,PGCS,ETT,APLSWeight,Ballard';
eq('calculator ids', Object.keys(C).join(','), IDS);
for (const [k, c] of Object.entries(C)) {
  ok(k + ' has full, inputs, calc, band, src with PMID or WHO', c.full && Array.isArray(c.inputs) && c.inputs.length && typeof c.calc === 'function' && typeof c.band === 'function' && /PMID \d+|WHO/.test(c.src));
  ok(k + ' inputs use only num/select/bool, unique keys, selects have options', c.inputs.every(i => i.key && i.label && TYPES.includes(i.type) && (i.type !== 'select' || (Array.isArray(i.options) && i.options.length && i.options.every(o => Array.isArray(o) && typeof o[0] === 'string')))) && new Set(c.inputs.map(i => i.key)).size === c.inputs.length);
}

/* ---------- Defensive: empty / junk input never gives NaN ---------- */
const junk = { wt: 'heavy', ht: -170, cr: 'x', unit: 9, age: 'old', cuff: 7, years: 'x', months: null, beh: 'q', cvs: -9, resp: 99, neb: 'maybe', vom: {}, rr: 'x', cy: '', ret: undefined, gr: 'z', ae: 5,
  chest: 'x', lower: -1, xiph: 7, nares: 'n', grunt: null, cond: 3, eyes: 'x', drink: 0, pinch: 'q', e: 'x', vb: 99, m: -4, posture: 'x', square: 9, recoil: -9, popliteal: 'p', scarf: '', heel: null, skin: 'x', lanugo: 77, plantar: -50, breast: 'b', eyeear: 'e', genitals: 'g' };
for (const [k, c] of Object.entries(C)) {
  const e = c.calc({}), j = c.calc(junk), u = c.calc(undefined);
  ok(k + ' empty/junk/undefined calc is a finite number', [e, j, u].every(Number.isFinite), [e, j, u]);
  const bands = [c.band(e, {}), c.band(j, junk), c.band(u), c.band(u, undefined)];
  ok(k + ' band is a string with no NaN/undefined/Infinity', bands.every(s => typeof s === 'string' && s.length && !/NaN|undefined|Infinity/.test(s)), bands);
}

/* ---------- Holliday-Segar ---------- */
const H = C.HollidaySegar;
eq('HS 8 kg = 800 mL/day', H.calc({ wt: 8 }), 800);
eq('HS 8 kg 4-2-1 = 32 mL/h', H.perHour(8), 32);
eq('HS 10 kg = 1000 mL/day / 40 mL/h', H.calc({ wt: 10 }) + '/' + H.perHour(10), '1000/40');
eq('HS 15 kg = 1250 mL/day', H.calc({ wt: 15 }), 1250);
eq('HS 15 kg 4-2-1 = 50 mL/h', H.perHour(15), 50);
eq('HS 25 kg = 1600 mL/day', H.calc({ wt: 25 }), 1600);
eq('HS 25 kg 4-2-1 = 65 mL/h', H.perHour(25), 65);
eq('HS 70 kg = 2500 mL/day', H.calc({ wt: 70 }), 2500);
ok('HS band shows mL/day and 4-2-1', /1600 mL\/day/.test(H.band(1600, { wt: 25 })) && /65 mL\/h/.test(H.band(1600, { wt: 25 })));
ok('HS > 2000 mL/day NICE note', /2000 mL/.test(H.band(2500, { wt: 70 })));
ok('HS 2.5 kg neonatal warning', /neonat/.test(H.band(250, { wt: 2.5 })));
ok('HS empty → enter weight', /Enter weight/.test(H.band(H.calc({}), {})));

/* ---------- PEWS ---------- */
const P = C.PEWS;
eq('PEWS all 0 = 0', P.calc({ beh: 0, cvs: 0, resp: 0 }), 0);
ok('PEWS 0 routine', /routine/.test(P.band(0, { beh: 0, cvs: 0, resp: 0 })));
eq('PEWS 1+1+1 = 3', P.calc({ beh: '1', cvs: '1', resp: '1' }), 3);
ok('PEWS 3 → increase obs', /increase observations/.test(P.band(3, { beh: '1', cvs: '1', resp: '1' })));
eq('PEWS 2+1+1 = 4', P.calc({ beh: 2, cvs: 1, resp: 1 }), 4);
ok('PEWS 4 → review within 30 min', /within 30 min/.test(P.band(4, { beh: 2, cvs: 1, resp: 1 })));
eq('PEWS 1+1+1 + nebs = 5', P.calc({ beh: 1, cvs: 1, resp: 1, neb: true }), 5);
ok('PEWS 5 → URGENT', /URGENT/.test(P.band(5, { beh: 1, cvs: 1, resp: 1, neb: true })));
eq('PEWS max 3+3+3+2+2 = 13', P.calc({ beh: 3, cvs: 3, resp: 3, neb: true, vom: true }), 13);
ok('PEWS single 3 (total 3) → URGENT', /URGENT/.test(P.band(3, { beh: 0, cvs: 0, resp: 3 })) && /single parameter/.test(P.band(3, { beh: 0, cvs: 0, resp: 3 })));
ok('PEWS missing domain → incomplete', /Incomplete/.test(P.band(1, { beh: 1 })));

/* ---------- Downes / Silverman-Andersen ---------- */
const DW = C.Downes;
eq('Downes 1,0,1,1,1 = 4', DW.calc({ rr: 1, cy: 0, ret: 1, gr: 1, ae: 1 }), 4);
ok('Downes 4 → moderate / CPAP', /CPAP/.test(DW.band(4, { rr: 1, cy: 0, ret: 1, gr: 1, ae: 1 })));
ok('Downes 3 mild, 6 moderate, 7 severe', /mild/.test(DW.band(3)) && /moderate/.test(DW.band(6)) && /impending/.test(DW.band(7)));
eq('Downes max 10', DW.calc({ rr: 2, cy: 2, ret: 2, gr: 2, ae: 2 }), 10);
ok('Downes missing → incomplete', /Incomplete/.test(DW.band(2, { rr: 1, cy: 1 })));
const SA = C.Silverman;
eq('Silverman 1,1,1,0,2 = 5', SA.calc({ chest: 1, lower: 1, xiph: 1, nares: 0, grunt: 2 }), 5);
ok('Silverman 0 none / 3 mild / 5 moderate / 8 severe', /no respiratory/.test(SA.band(0)) && /mild/.test(SA.band(3)) && /moderate/.test(SA.band(5)) && /severe/.test(SA.band(8)));
eq('Silverman out-of-range clamps to 2', SA.calc({ chest: 9, lower: 0, xiph: 0, nares: 0, grunt: 0 }), 2);

/* ---------- BSA ---------- */
eq('BSA 110 cm 18 kg = 0.74', C.BSA.calc({ ht: 110, wt: 18 }), 0.74);
eq('BSA 50 cm 3.5 kg = 0.22', C.BSA.calc({ ht: 50, wt: 3.5 }), 0.22);
eq('BSA 150 cm 40 kg = 1.29', C.BSA.calc({ ht: 150, wt: 40 }), 1.29);
ok('BSA height in metres warns', /centimetres/.test(C.BSA.band(C.BSA.calc({ ht: 1.1, wt: 18 }), { ht: 1.1, wt: 18 })));

/* ---------- Schwartz ---------- */
const SW = C.Schwartz;
eq('Schwartz 120 cm Cr 0.5 mg/dL = 99.1', SW.calc({ ht: 120, cr: 0.5, unit: 'mg' }), 99.1);
ok('Schwartz 99.1 → G1', /G1/.test(SW.band(99.1, { ht: 120, cr: 0.5, unit: 'mg' })));
eq('Schwartz 100 cm Cr 1.0 = 41.3', SW.calc({ ht: 100, cr: 1.0 }), 41.3);
ok('Schwartz 41.3 → G3b', /G3b/.test(SW.band(41.3, { ht: 100, cr: 1.0 })));
eq('Schwartz 140 cm Cr 88.4 µmol/L = 57.8', SW.calc({ ht: 140, cr: 88.4, unit: 'umol' }), 57.8);
ok('Schwartz 57.8 → G3a', /G3a/.test(SW.band(57.8, { ht: 140, cr: 88.4, unit: 'umol' })));
ok('Schwartz µmol/L entered as mg/dL warns', /µmol\/L/.test(SW.band(SW.calc({ ht: 120, cr: 45 }), { ht: 120, cr: 45 })));
ok('Schwartz 12 → G5', /G5/.test(SW.band(12, { ht: 100, cr: 3.4 })));

/* ---------- Dehydration ---------- */
const DH = C.Dehydration;
eq('Dehydration none (all normal) = 0', DH.calc({ cond: 'well', eyes: 'normal', drink: 'normal', pinch: 'quick' }), 0);
eq('Dehydration some (restless + eager) = 1', DH.calc({ cond: 'restless', eyes: 'normal', drink: 'eager', pinch: 'quick' }), 1);
eq('Dehydration some (sunken eyes + slow pinch) = 1', DH.calc({ cond: 'well', eyes: 'sunken', drink: 'normal', pinch: 'slow' }), 1);
eq('Dehydration severe (lethargic + very slow pinch) = 2', DH.calc({ cond: 'lethargic', eyes: 'normal', drink: 'eager', pinch: 'vslow' }), 2);
eq('Dehydration severe (sunken + poor drinking) = 2', DH.calc({ cond: 'restless', eyes: 'sunken', drink: 'poor', pinch: 'slow' }), 2);
eq('Dehydration one sign only (sunken eyes) = 0', DH.calc({ cond: 'well', eyes: 'sunken', drink: 'normal', pinch: 'quick' }), 0);
eq('Dehydration 1 severe + 1 some sign = some (1)', DH.calc({ cond: 'lethargic', eyes: 'normal', drink: 'eager', pinch: 'quick' }), 1);
ok('Dehydration bands Plan A / B / C', /Plan A/.test(DH.band(0, { cond: 'well', eyes: 'normal', drink: 'normal', pinch: 'quick' })) && /Plan B/.test(DH.band(1, { cond: 'restless', eyes: 'normal', drink: 'eager', pinch: 'quick' })) && /Plan C/.test(DH.band(2, { cond: 'lethargic', eyes: 'sunken', drink: 'poor', pinch: 'vslow' })));
ok('Dehydration missing → incomplete and calc 0', DH.calc({ cond: 'lethargic', eyes: 'sunken' }) === 0 && /Incomplete/.test(DH.band(0, { cond: 'lethargic', eyes: 'sunken' })));

/* ---------- Paediatric GCS ---------- */
const G = C.PGCS;
eq('PGCS 4+5+6 = 15', G.calc({ e: 4, vb: 5, m: 6 }), 15);
eq('PGCS 2+2+4 = 8', G.calc({ e: 2, vb: 2, m: 4 }), 8);
ok('PGCS 8 severe, airway', /severe/.test(G.band(8, { e: 2, vb: 2, m: 4 })) && /E2 V2 M4/.test(G.band(8, { e: 2, vb: 2, m: 4 })));
ok('PGCS 10 moderate / 13 mild', /moderate/.test(G.band(10, { e: 3, vb: 3, m: 4 })) && /mild/.test(G.band(13, { e: 3, vb: 4, m: 6 })));
eq('PGCS missing component → 0', G.calc({ e: 4, vb: 5 }), 0);
eq('PGCS min 3', G.calc({ e: 1, vb: 1, m: 1 }), 3);

/* ---------- ETT ---------- */
const T = C.ETT;
eq('ETT age 4 uncuffed = 5.0', T.calc({ age: 4, cuff: 'uncuffed' }), 5);
eq('ETT age 4 cuffed = 4.5', T.calc({ age: 4, cuff: 'cuffed' }), 4.5);
eq('ETT age 6 uncuffed = 5.5', T.calc({ age: 6 }), 5.5);
eq('ETT age 6 cuffed = 5.0', T.calc({ age: 6, cuff: 'cuffed' }), 5);
eq('ETT age 3 uncuffed (4.75) → 4.5', T.calc({ age: 3 }), 4.5);
eq('ETT age 8 cuffed (5.5) = 5.5', T.calc({ age: 8, cuff: 'cuffed' }), 5.5);
ok('ETT age 4 uncuffed depth 15 cm, age/2+12 = 14', /15 cm/.test(T.band(5, { age: 4, cuff: 'uncuffed' })) && /= 14 cm/.test(T.band(5, { age: 4, cuff: 'uncuffed' })));
ok('ETT age 4 cuffed depth 13.5 cm + cuff pressure note', /13\.5 cm/.test(T.band(4.5, { age: 4, cuff: 'cuffed' })) && /cuff pressure/.test(T.band(4.5, { age: 4, cuff: 'cuffed' })));
ok('ETT under 1 year → neonatal / infant text, calc 0', T.calc({ age: 0.5 }) === 0 && /NRP/.test(T.band(0, { age: 0.5 })));
ok('ETT over 12 → adult sizes', T.calc({ age: 14 }) === 0 && /adult/.test(T.band(0, { age: 14 })));

/* ---------- APLS weight ---------- */
const W = C.APLSWeight;
eq('APLS 6 months → 7 kg', W.calc({ years: 0, months: 6 }), 7);
eq('APLS 0 months → 4 kg', W.calc({ years: 0, months: 0 }), 4);
eq('APLS 3 years → 14 kg', W.calc({ years: 3 }), 14);
eq('APLS 5 years → 18 kg', W.calc({ years: 5 }), 18);
eq('APLS 6 years → 25 kg', W.calc({ years: 6 }), 25);
eq('APLS 10 years → 37 kg', W.calc({ years: 10 }), 37);
eq('APLS 1 y 6 m → 10 kg (whole years)', W.calc({ years: 1, months: 6 }), 10);
eq('APLS 11 months → 9.5 kg', W.calc({ years: 0, months: 11 }), 9.5);
ok('APLS 14 years → 0 + weigh', W.calc({ years: 14 }) === 0 && /weigh/.test(W.band(0, { years: 14 })));
ok('APLS band warns for Indian children', /OVERESTIMATE/.test(W.band(14, { years: 3 })));
ok('APLS blank → enter age', W.calc({}) === 0 && /Enter age/.test(W.band(0, {})));

/* ---------- New Ballard ---------- */
const B = C.Ballard;
const allOf = x => Object.fromEntries(B.inputs.map(i => [i.key, x]));
eq('Ballard all 2 = 24 → 33.6 weeks', B.calc(allOf(2)), 24);
eq('Ballard weeks(24) = 33.6', B.weeks(24), 33.6);
eq('Ballard weeks(40) = 40', B.weeks(40), 40);
eq('Ballard weeks(−10) = 20', B.weeks(-10), 20);
eq('Ballard weeks(50) = 44', B.weeks(50), 44);
eq('Ballard maximum 50 (popliteal 5, skin 5, rest 4)', B.calc(Object.assign(allOf(4), { popliteal: 5, skin: 5 })), 50);
eq('Ballard minimum held at −10 (plantar and eye −2)', B.calc(Object.assign(allOf(-1), { posture: 0, recoil: 0, plantar: -2, eyeear: -2 })), -10);
eq('Ballard posture cannot go below 0', B.calc(Object.assign(allOf(0), { posture: -1 })), 0);
ok('Ballard band score 24 → 33.6 weeks', /score 24 → about 33\.6 weeks/.test(B.band(24, allOf(2))));
ok('Ballard missing items → incomplete', /Incomplete: 10 of 12/.test(B.band(4, { posture: 2, square: 2 })));
eq('Ballard has 12 items', B.inputs.length, 12);

console.log(fails ? '\n' + fails + ' FAILED' : '\nALL PASS');
process.exit(fails ? 1 : 0);
