/* Surgery pack registers in the department registry (bundle order, Node only). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = ['data.js', 'scores.js', 'depts/registry.js', 'depts/derma-icd10.js', 'depts/derma.js', 'depts/compliance.js',
  'depts/medicine-data.js', 'depts/medicine-calc.js', 'depts/medicine-nmc.js', 'depts/medicine.js',
  'depts/surgery-data.js', 'depts/surgery-calc.js', 'depts/surgery-nmc.js', 'depts/surgery.js'];
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*$/mg, '');
const code = 'let D = null;\n' + files.map(f => strip(fs.readFileSync(path.join(SRC, f), 'utf8'))).join('\n');
const ctx = vm.createContext({ console });
vm.runInContext(code, ctx, { filename: 'surgery-bundle.js' });
const g = e => vm.runInContext(e, ctx);
let fails = 0;
const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : '')); if (!c) fails++; };

const s = g('getDept("surgery")');
ok('surgery registers as MS / NMC / clinical', !!s && s.kind === 'clinical' && s.regulator === 'NMC' && s.degree === 'MS');
ok('derma, medicine, surgery listed first', g('listDepts().map(d=>d.id).slice(0,3).join()') === 'derma,medicine,surgery');
ok('derma scores unchanged (no Surgery calculators in SCORES)', !Object.keys(g('SCORES')).some(k => k in s.calculators));
ok('surgery off without Beta', g('D = {settings:{dept:"surgery"}}; activeDept()') === 'derma');
ok('surgery on with Beta', g('D = {settings:{dept:"surgery", betaDepts:true}}; activeDept()') === 'surgery');
ok('procedures in [name, group, target] shape', s.procedures.every(p => Array.isArray(p) && typeof p[0] === 'string' && typeof p[1] === 'string' && (p[2] === null || typeof p[2] === 'number')));
ok('every procedure has P/A/O meta', s.procedures.every(p => s.procedureMeta[p[0]] && ['P', 'A', 'O'].includes(s.procedureMeta[p[0]].role)));
ok('no item marked Verified', !JSON.stringify([s.competencies, s.procedureMeta, s.postings, s.deptRules]).includes('"Verified"'));
ok('every calculator has a source', Object.values(s.calculators).every(c => typeof c.src === 'string' && c.src.length > 5));
ok('every diagnosis has icd10', s.diagnoses.every(d => typeof d.icd10 === 'string'));
ok('OT-log classifications present', ['asa', 'wound', 'clavien', 'ncepod'].every(k => s.classifications[k] && s.classifications[k].items.length));
ok('pack is frozen', Object.isFrozen(s));
ok('medicine pack untouched', g('getDept("medicine").degree') === 'MD' && g('getDept("medicine").procedures.length') > 0);
if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
console.log('ALL PASS');
