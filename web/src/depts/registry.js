/* ===== Department registry (W0 Core) =====
   Every department is a "pack" registered here. Dermatology is the first pack (depts/derma.js).
   Existing screens still read the Derma globals in data.js directly, so nothing a user sees changes.
   Settings: D.settings.dept (default 'derma'), D.settings.betaDepts (default false).
   New departments stay hidden behind Beta until the W12 release. */
const DEPTS = {};
const DEPT_KINDS = ['clinical', 'lab', 'dental'];
const DEPT_REGULATORS = ['NMC', 'NDC'];
const DEPT_LISTS = ['diagnoses', 'investigations', 'formulary', 'scores', 'procedures', 'competencies', 'thesisScales', 'templates', 'workflows'];
const DEFAULT_DEPT = 'derma';

function validateDept(p) {
  const bad = m => { throw new Error('registerDept(' + (p && typeof p.id === 'string' ? p.id : '?') + '): ' + m); };
  if (!p || typeof p !== 'object' || Array.isArray(p)) bad('pack must be an object');
  if (typeof p.id !== 'string' || !/^[a-z][a-z0-9_-]*$/.test(p.id)) bad('id is missing or invalid (lowercase letters, digits, - or _)');
  if (typeof p.name !== 'string' || !p.name.trim()) bad('name is missing');
  if (!DEPT_KINDS.includes(p.kind)) bad('kind must be one of ' + DEPT_KINDS.join(', ') + ' (got ' + JSON.stringify(p.kind) + ')');
  if (!DEPT_REGULATORS.includes(p.regulator)) bad('regulator must be one of ' + DEPT_REGULATORS.join(', ') + ' (got ' + JSON.stringify(p.regulator) + ')');
  if (typeof p.degree !== 'string' || !p.degree.trim()) bad('degree is missing (e.g. MD, MS, MDS)');
  for (const k of DEPT_LISTS) if (!Array.isArray(p[k])) bad(k + ' must be an array (use [] if empty)');
  p.diagnoses.forEach((d, i) => {
    if (!d || typeof d.name !== 'string' || !d.name) bad('diagnoses[' + i + '] needs a name');
    if (d.icd10 !== undefined && typeof d.icd10 !== 'string') bad('diagnoses[' + i + '].icd10 must be a string');
  });
  p.scores.forEach((s, i) => {
    if (typeof s !== 'string') bad('scores[' + i + '] must be a score id');
    if (typeof SCORES !== 'undefined' && !SCORES[s]) bad('scores[' + i + '] "' + s + '" is not in the SCORES engine');
  });
  if (p.calculators !== undefined) {
    if (!p.calculators || typeof p.calculators !== 'object' || Array.isArray(p.calculators)) bad('calculators must be an object of {id: calculator}');
    for (const [k, c] of Object.entries(p.calculators)) if (!c || typeof c.calc !== 'function' || !Array.isArray(c.inputs)) bad('calculators.' + k + ' needs calc() and inputs[]');
  }
  if (DEPTS[p.id]) bad('duplicate id, already registered');
}

function registerDept(pack) { validateDept(pack); DEPTS[pack.id] = Object.freeze(pack); return DEPTS[pack.id]; }
const getDept = id => DEPTS[id] || null;
const listDepts = () => Object.values(DEPTS);
const deptSettings = () => (typeof D !== 'undefined' && D && D.settings) || {};
/* Derma is always on; every other pack only when the user has turned on Beta departments. */
const deptEnabled = id => !!DEPTS[id] && (id === DEFAULT_DEPT || deptSettings().betaDepts === true);
/* Active department id. Old vaults / synced settings without `dept`, unknown ids and
   disabled beta packs all fall back to Dermatology. */
function activeDept() { const id = deptSettings().dept; return id && deptEnabled(id) ? id : DEFAULT_DEPT; }

if (typeof module !== 'undefined') module.exports = { DEPTS, registerDept, getDept, listDepts, activeDept, deptEnabled };
