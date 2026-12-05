/* Department registry + Dermatology pack (W0 Core). Node only, no browser.
   Loads the source files in bundle order into one vm context, like web/build.py concatenates them. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = ['data.js', 'scores.js', 'depts/registry.js', 'depts/derma-icd10.js', 'depts/derma.js'];
const code = 'let D = null;\n' + files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
const ctx = vm.createContext({ console });
vm.runInContext(code, ctx, { filename: 'depts-bundle.js' });
const g = expr => vm.runInContext(expr, ctx);

let fails = 0;
const ok = (name, cond, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' ' + extra : '')); if (!cond) fails++; };
const throws = (name, fn, re) => { let msg = null; try { fn(); } catch (e) { msg = e.message; } ok(name, msg !== null && (!re || re.test(msg)), msg ? '(' + msg + ')' : '(did not throw)'); };

const derma = g('getDept("derma")');
ok('derma registers', !!derma && derma.id === 'derma');
ok('derma listed', g('listDepts().map(d => d.id).join()') === 'derma');
ok('derma kind clinical', derma.kind === 'clinical');
ok('derma regulator NMC', derma.regulator === 'NMC');
ok('derma degree MD', derma.degree === 'MD');
const dxTotal = g('Object.values(DX).reduce((a, l) => a + l.length, 0)');
ok('diagnoses count equals DX total', derma.diagnoses.length === dxTotal, derma.diagnoses.length + ' vs ' + dxTotal);
ok('every diagnosis has a DX_CAT category', derma.diagnoses.every(d => g('DX_CAT')[d.cat] && g('DX')[d.cat].includes(d.name)));
/* ICD-10 (WHO 2019, checked against ICD-10-CM FY2027; see docs/review/W0-core.md). No documented nulls at present. */
const ICD_NULLS = [];
const icdMap = g('DERMA_ICD10');
const ICD_RE = /^[A-Z]\d{2}(\.\d{1,4})?$/;
ok('every DX name has a DERMA_ICD10 entry', derma.diagnoses.every(d => Object.prototype.hasOwnProperty.call(icdMap, d.name)), derma.diagnoses.filter(d => !(d.name in icdMap)).map(d => d.name).join(', '));
ok('no DERMA_ICD10 keys outside DX', Object.keys(icdMap).every(k => derma.diagnoses.some(d => d.name === k)), Object.keys(icdMap).filter(k => !derma.diagnoses.some(d => d.name === k)).join(', '));
ok('every diagnosis has a valid icd10 string', derma.diagnoses.every(d => ICD_NULLS.includes(d.name) || (typeof d.icd10 === 'string' && ICD_RE.test(d.icd10))), derma.diagnoses.filter(d => !ICD_NULLS.includes(d.name) && !(typeof d.icd10 === 'string' && ICD_RE.test(d.icd10))).map(d => d.name + '=' + d.icd10).join(', '));
const icd = n => (derma.diagnoses.find(d => d.name === n) || {}).icd10;
ok('psoriasis L40.0', icd('Psoriasis') === 'L40.0');
ok('vitiligo L80', icd('Vitiligo') === 'L80');
ok('scabies B86', icd('Scabies') === 'B86' && icd('Genital scabies') === 'B86');
ok('pemphigus vulgaris L10.0', icd('Pemphigus vulgaris') === 'L10.0');
ok('leprosy spectrum A30.x (TT A30.1, LL A30.5, indeterminate A30.0)', icd('Leprosy – TT') === 'A30.1' && icd('Leprosy – LL') === 'A30.5' && icd('Leprosy – Indeterminate') === 'A30.0' && derma.diagnoses.filter(d => /^Leprosy – /.test(d.name)).every(d => /^A30\.\d$/.test(d.icd10)));
ok('syphilis A5x (primary A51.0, secondary A51.3, latent A53.0)', icd('Syphilis – primary') === 'A51.0' && icd('Syphilis – secondary') === 'A51.3' && icd('Latent syphilis') === 'A53.0');
ok('melanoma C43.9', icd('Melanoma') === 'C43.9');
ok('procedures === PROCEDURES', derma.procedures === g('PROCEDURES'));
ok('formulary === FORMULARY_SEED', derma.formulary === g('FORMULARY_SEED'));
ok('templates === WA_TEMPLATES', derma.templates === g('WA_TEMPLATES'));
ok('workflows === CHECKLISTS', derma.workflows === g('CHECKLISTS'));
ok('investigations match INV_TYPES + INV_DAYS', derma.investigations.length === g('INV_TYPES.length') && derma.investigations.every(i => i.days === g('INV_DAYS')[i.name]));
ok('scores are SCORES ids', derma.scores.length > 0 && derma.scores.every(s => g('SCORES')[s]));
ok('competencies / thesisScales empty for now', Array.isArray(derma.competencies) && !derma.competencies.length && Array.isArray(derma.thesisScales) && !derma.thesisScales.length);

/* registerDept validation */
const good = id => ({ id, name: 'Test', kind: 'clinical', regulator: 'NMC', degree: 'MD', diagnoses: [], investigations: [], formulary: [], scores: [], procedures: [], competencies: [], thesisScales: [], templates: [], workflows: [] });
ctx.good = good;
throws('rejects bad kind', () => g('registerDept(Object.assign(good("x1"), { kind: "surgical" }))'), /kind/);
throws('rejects missing id', () => g('(() => { const p = good("x2"); delete p.id; registerDept(p); })()'), /id/);
throws('rejects duplicate id', () => g('registerDept(good("derma"))'), /duplicate/);
throws('rejects bad regulator', () => g('registerDept(Object.assign(good("x3"), { regulator: "MCI" }))'), /regulator/);
throws('rejects non-array list', () => g('registerDept(Object.assign(good("x4"), { procedures: null }))'), /procedures/);
throws('rejects unknown score id', () => g('registerDept(Object.assign(good("x5"), { scores: ["NOPE"] }))'), /SCORES/);
throws('rejects diagnosis without name', () => g('registerDept(Object.assign(good("x6"), { diagnoses: [{ cat: "D" }] }))'), /diagnoses/);
ok('bad packs were not registered', g('["x1","x2","x3","x4","x5","x6"].every(id => !getDept(id))'));

/* activeDept / deptEnabled */
g('registerDept(Object.assign(good("medicine"), { name: "General Medicine" }))');
g('D = { settings: { name: "", residencyStart: "", unit: "", lang: "en", lockMin: 15, procTargets: {}, sampleCase: 30, sampleControl: 30 } }');
ok('activeDept defaults to derma (old settings without dept)', g('activeDept()') === 'derma');
ok('deptEnabled(derma) always', g('deptEnabled("derma")') === true);
ok('deptEnabled(medicine) false without betaDepts', g('deptEnabled("medicine")') === false);
g('D.settings.dept = "medicine"');
ok('activeDept falls back to derma when medicine not in beta', g('activeDept()') === 'derma');
g('D.settings.betaDepts = true');
ok('deptEnabled(medicine) true with betaDepts', g('deptEnabled("medicine")') === true);
ok('activeDept medicine with betaDepts', g('activeDept()') === 'medicine');
g('D.settings.dept = "nonexistent"');
ok('unknown dept falls back to derma', g('activeDept()') === 'derma');
g('D = null');
ok('activeDept derma before vault unlock (D null)', g('activeDept()') === 'derma');

/* core.js EMPTY_DB defaults + load() back-fill (old vault gains dept/betaDepts) */
const core = fs.readFileSync(path.join(SRC, 'core.js'), 'utf8');
const emptyDb = core.match(/const EMPTY_DB = \(\) => \(\{[\s\S]*?\n\}\);/)[0];
const c2 = vm.createContext({});
vm.runInContext(emptyDb + '\nvar e = EMPTY_DB(); var old = { v: 1, settings: { name: "Dr X", lockMin: 5 } };\nfor (const k in e) if (old[k] === undefined) old[k] = e[k]; for (const k in e.settings) if (old.settings[k] === undefined) old.settings[k] = e.settings[k];', c2);
ok('EMPTY_DB settings dept derma / betaDepts false', c2.e.settings.dept === 'derma' && c2.e.settings.betaDepts === false);
ok('old vault back-filled without losing data', c2.old.settings.dept === 'derma' && c2.old.settings.betaDepts === false && c2.old.settings.name === 'Dr X' && c2.old.settings.lockMin === 5);
ok('load() back-fill loop still present in core.js', /for \(const k in e\.settings\) if \(D\.settings\[k\] === undefined\) D\.settings\[k\] = e\.settings\[k\];/.test(core));

console.log(fails ? fails + ' failed' : 'all passed');
if (fails) process.exit(1);
