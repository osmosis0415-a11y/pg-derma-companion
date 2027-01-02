/* Paediatrics pack registers in the department registry (bundle order, Node only). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = ['data.js', 'scores.js', 'depts/registry.js', 'depts/derma-icd10.js', 'depts/derma.js', 'depts/compliance.js',
  'depts/medicine-data.js', 'depts/medicine-calc.js', 'depts/medicine-nmc.js', 'depts/medicine.js',
  'depts/surgery-data.js', 'depts/surgery-calc.js', 'depts/surgery-nmc.js', 'depts/surgery-who.js', 'depts/surgery.js',
  'depts/obg-data.js', 'depts/obg-calc.js', 'depts/obg-nmc.js', 'depts/obg.js',
  'depts/paeds-data.js', 'depts/paeds-calc.js', 'depts/paeds-nmc.js', 'depts/paeds.js'];
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*$/mg, '');
const code = 'let D = null;\n' + files.map(f => strip(fs.readFileSync(path.join(SRC, f), 'utf8'))).join('\n');
const ctx = vm.createContext({ console });
vm.runInContext(code, ctx, { filename: 'paeds-bundle.js' });
const g = e => vm.runInContext(e, ctx);
let fails = 0;
const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : '')); if (!c) fails++; };

const o = g('getDept("paeds")');
ok('paeds registers as MD / NMC / clinical', !!o && o.kind === 'clinical' && o.regulator === 'NMC' && o.degree === 'MD');
ok('five packs listed in order', g('listDepts().map(d=>d.id).join()') === 'derma,medicine,surgery,obg,paeds');
ok('derma scores unchanged (no Paeds calculators in SCORES)', !Object.keys(g('SCORES')).some(k => k in o.calculators));
ok('paeds off without Beta', g('D = {settings:{dept:"paeds"}}; activeDept()') === 'derma');
ok('paeds on with Beta', g('D = {settings:{dept:"paeds", betaDepts:true}}; activeDept()') === 'paeds');
ok('procedures in [name, group, target] shape', o.procedures.every(p => Array.isArray(p) && typeof p[0] === 'string' && typeof p[1] === 'string' && (p[2] === null || typeof p[2] === 'number')));
ok('procedure names unique', new Set(o.procedures.map(p => p[0])).size === o.procedures.length);
ok('every procedure has P/A/O meta', o.procedures.every(p => o.procedureMeta[p[0]] && ['P', 'A', 'O'].includes(o.procedureMeta[p[0]].role)));
ok('neonatal resuscitation is the first logbook procedure', /neonatal resuscitation/i.test(o.procedures[0][0]));
ok('no item marked Verified', !JSON.stringify([o.competencies, o.procedureMeta, o.postings, o.deptRules]).includes('"Verified"'));
ok('every calculator has a source', Object.values(o.calculators).every(c => typeof c.src === 'string' && c.src.length > 5));
ok('tracker calculators present', ['HollidaySegar', 'PEWS', 'Downes', 'Silverman'].every(k => o.calculators[k]));
ok('every diagnosis has icd10', o.diagnoses.every(d => typeof d.icd10 === 'string' && d.icd10.length >= 3));
ok('every drug has a source', o.formulary.every(d => typeof d.src === 'string' && d.src.length > 5));
ok('weight-based drugs give a dose via drugDose()', o.formulary.filter(d => d.kg).every(d => { const r = g('drugDose')(d, 12); return r && r.lo > 0 && r.hi >= r.lo; }));
ok('drug caps hold at 70 kg', o.formulary.filter(d => d.kg && d.max).every(d => g('drugDose')(d, 70).hi <= d.max));
ok('classifications present', ['pneumonia', 'sam', 'sarnat', 'bellNEC', 'dehydration'].every(k => o.classifications[k] && o.classifications[k].items.length));
ok('DRP posting present', o.postings.some(p => /district/i.test(JSON.stringify(p))));
ok('workflow routes are descriptors only (Session B)', Array.isArray(o.workflows) && o.workflows.length === 8 && o.workflows.every(w => typeof w.name === 'string' && /^#\/paeds\?s=\w+$/.test(w.route) && Object.keys(w).every(k => ['id', 'name', 'route'].includes(k))));
ok('pack is frozen', Object.isFrozen(o));
ok('obg pack untouched', g('getDept("obg").degree') === 'MS' && g('getDept("obg").workflows.length') === 6);
if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
console.log('ALL PASS');
