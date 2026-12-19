/* Medicine pack registers in the department registry (bundle order, Node only). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = ['data.js', 'scores.js', 'depts/registry.js', 'depts/derma-icd10.js', 'depts/derma.js', 'depts/compliance.js',
  'depts/medicine-data.js', 'depts/medicine-calc.js', 'depts/medicine-nmc.js', 'depts/medicine.js'];
const strip = s => s.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*$/mg, '');
const code = 'let D = null;\n' + files.map(f => strip(fs.readFileSync(path.join(SRC, f), 'utf8'))).join('\n');
const ctx = vm.createContext({ console });
vm.runInContext(code, ctx, { filename: 'medicine-bundle.js' });
const g = e => vm.runInContext(e, ctx);
let fails = 0;
const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + x : '')); if (!c) fails++; };

const m = g('getDept("medicine")');
ok('medicine registers', !!m && m.kind === 'clinical' && m.regulator === 'NMC' && m.degree === 'MD');
ok('derma and medicine listed first', g('listDepts().map(d=>d.id).slice(0,2).join()') === 'derma,medicine');
ok('derma scores unchanged (no Medicine calculators in SCORES)', !Object.keys(g('SCORES')).some(k => k in m.calculators));
ok('medicine off without Beta', g('D = {settings:{dept:"medicine"}}; activeDept()') === 'derma');
ok('medicine on with Beta', g('D = {settings:{dept:"medicine", betaDepts:true}}; activeDept()') === 'medicine');
ok('competencies present', m.competencies.length > 0 && m.competencies.every(c => c.text && c.status));
ok('procedures in [name, group, target] shape', m.procedures.every(p => Array.isArray(p) && typeof p[0] === 'string' && typeof p[1] === 'string' && (p[2] === null || typeof p[2] === 'number')));
ok('every calculator has a source', Object.values(m.calculators).every(c => typeof c.src === 'string' && c.src.length > 5));
ok('every diagnosis has icd10', m.diagnoses.every(d => typeof d.icd10 === 'string'));
let msg = ''; try { g('registerDept({id:"x",name:"X",kind:"clinical",regulator:"NMC",degree:"MD",diagnoses:[],investigations:[],formulary:[],scores:[],procedures:[],competencies:[],thesisScales:[],templates:[],workflows:[],calculators:{bad:{}}})'); } catch (e) { msg = e.message; }
ok('registry rejects a broken calculator', /calculators\.bad/.test(msg), msg);
const C = m.calculators;
ok('GCS missing motor is Incomplete', /Incomplete/.test(C.GCS.band(C.GCS.calc({e:4,v:5}), {e:4,v:5})));
ok('GCS full 15 is Mild', /Mild/.test(C.GCS.band(15, {e:4,v:5,m:6})));
ok('MELD-Na negative sodium treated as missing', C.MELDNa.calc({bili:4,inr:2,cr:2,na:-5}) === C.MELDNa.calc({bili:4,inr:2,cr:2}), C.MELDNa.calc({bili:4,inr:2,cr:2,na:-5}));
ok('MELD-Na worked example 29', C.MELDNa.calc({bili:4,inr:2,cr:2,na:130}) === 29, C.MELDNa.calc({bili:4,inr:2,cr:2,na:130}));
if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
console.log('ALL PASS');
