/* OBG pack registers in the department registry (bundle order, Node only). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = ['data.js', 'scores.js', 'depts/registry.js', 'depts/derma-icd10.js', 'depts/derma.js', 'depts/compliance.js',
  'depts/medicine-data.js', 'depts/medicine-calc.js', 'depts/medicine-nmc.js', 'depts/medicine.js',
  'depts/surgery-data.js', 'depts/surgery-calc.js', 'depts/surgery-nmc.js', 'depts/surgery-who.js', 'depts/surgery.js',
  'depts/obg-data.js', 'depts/obg-calc.js', 'depts/obg-nmc.js', 'depts/obg.js'];
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*$/mg, '');
const code = 'let D = null;\n' + files.map(f => strip(fs.readFileSync(path.join(SRC, f), 'utf8'))).join('\n');
const ctx = vm.createContext({ console });
vm.runInContext(code, ctx, { filename: 'obg-bundle.js' });
const g = e => vm.runInContext(e, ctx);
let fails = 0;
const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : '')); if (!c) fails++; };

const o = g('getDept("obg")');
ok('obg registers as MS / NMC / clinical', !!o && o.kind === 'clinical' && o.regulator === 'NMC' && o.degree === 'MS');
ok('four packs listed in order', g('listDepts().map(d=>d.id).join()') === 'derma,medicine,surgery,obg');
ok('derma scores unchanged (no OBG calculators in SCORES)', !Object.keys(g('SCORES')).some(k => k in o.calculators));
ok('obg off without Beta', g('D = {settings:{dept:"obg"}}; activeDept()') === 'derma');
ok('obg on with Beta', g('D = {settings:{dept:"obg", betaDepts:true}}; activeDept()') === 'obg');
ok('procedures in [name, group, target] shape', o.procedures.every(p => Array.isArray(p) && typeof p[0] === 'string' && typeof p[1] === 'string' && (p[2] === null || typeof p[2] === 'number')));
ok('procedure names unique', new Set(o.procedures.map(p => p[0])).size === o.procedures.length);
ok('every procedure has P/A/O meta', o.procedures.every(p => o.procedureMeta[p[0]] && ['P', 'A', 'O'].includes(o.procedureMeta[p[0]].role)));
ok('no item marked Verified', !JSON.stringify([o.competencies, o.procedureMeta, o.postings, o.deptRules]).includes('"Verified"'));
ok('every calculator has a source', Object.values(o.calculators).every(c => typeof c.src === 'string' && c.src.length > 5));
ok('every diagnosis has icd10', o.diagnoses.every(d => typeof d.icd10 === 'string'));
ok('log classifications present', ['robson', 'tear', 'pphStage', 'csUrgency', 'figo_aub', 'mode'].every(k => o.classifications[k] && o.classifications[k].items.length));
ok('DRP posting present', o.postings.some(p => /district/i.test(JSON.stringify(p))));
ok('workflow routes are descriptors only (Session B)', o.workflows.length === 6 && o.workflows.every(w => typeof w.name === 'string' && /^#\/obg\?s=\w+$/.test(w.route) && Object.keys(w).every(k => ['id', 'name', 'route'].includes(k))));
ok('pack is frozen', Object.isFrozen(o));
ok('surgery pack untouched', g('getDept("surgery").degree') === 'MS' && g('getDept("surgery").procedures.length') > 0);
if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
console.log('ALL PASS');
