/* Thesis Studio part 2: master chart, CSV, Vancouver, timeline, zip/CRC32 and .docx validity.
   The .docx check unzips with Python's zipfile (CRC verified), parses every XML part with xml.dom.minidom,
   and opens it with python-docx when installed. */
const X = require('../src/thesis-docx.js');
const TS = require('../src/thesis-studio.js');
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
let fails = 0, n = 0;
const out = (ok, name, e, g) => { n++; console.log((ok ? 'PASS ' : 'FAIL ') + name, '| expected', JSON.stringify(e), '| got', JSON.stringify(g)); if (!ok) { fails++; process.exitCode = 1; } };
const eq = (name, e, g) => out(JSON.stringify(e) === JSON.stringify(g), name, e, g);

/* studio defaults */
const st = X.normStudio(undefined); eq('normStudio defaults', ['forms', 'records', 'refs', 'deadlines', 'analyses', 'chapters', 'meta', 'consent'].every(k => k in st), true);
const st2 = X.normStudio({ forms: 'bad', chapters: [], refs: [{ id: 1 }] }); eq('normStudio repairs bad types, keeps data', [Array.isArray(st2.forms), !Array.isArray(st2.chapters), st2.refs.length], [true, true, 1]);

/* master chart */
const form = { id: 'f1', name: 'Test CRF', version: 1, fields: [
  { id: 'grp', type: 'mcq', label: 'Group', options: ['Case', 'Control'] },
  { id: 'sex', type: 'mcq', label: 'Sex', options: [{ value: 1, label: 'Male' }, { value: 2, label: 'Female' }] },
  { id: 'age', type: 'numeric', label: 'Age', unit: 'years', min: 0, max: 120 },
  { id: 'smoker', type: 'mcq', label: 'Smoker', options: ['Yes', 'No'] },
  { id: 'packs', type: 'numeric', label: 'Packs per day', showIf: { field: 'smoker', op: '=', value: 'Yes' } },
  { id: 'sites', type: 'multi', label: 'Sites', options: ['Face', 'Trunk', 'Limbs'] },
  { id: 'note', type: 'text', label: 'Patient name note', identifier: true },
  { id: 'ph', type: 'photo', label: 'Lesion photo' },
  { id: 'q1', type: 'likert', label: 'Item 1', min: 0, max: 3 }, { id: 'q2', type: 'likert', label: 'Item 2', min: 0, max: 3 }],
  scoring: { method: 'sum', items: ['q1', 'q2'], bands: [{ max: 2, label: 'low' }, { max: 6, label: 'high' }] } };
const recs = [
  { id: 'r2', formId: 'f1', formVersion: 1, studyId: 'S02', date: '2026-11-02', ident: { name: 'Ravi', uhid: 'U2', phone: '98' }, answers: { grp: 'Control', sex: 2, age: 40, smoker: 'No', packs: 5, sites: [], note: 'x', q1: 3, q2: 3 } },
  { id: 'r1', formId: 'f1', formVersion: 1, studyId: 'S01', date: '2026-11-01', ident: { name: 'Asha', uhid: 'U1', phone: '99' }, answers: { grp: 'Case', sex: 1, age: 34, smoker: 'Yes', packs: 1, sites: ['Face', 'Limbs'], note: '=cmd()', ph: [{ ref: 'abc' }, { ref: 'def' }], q1: 1, q2: 0 } },
  { id: 'r3', formId: 'other', formVersion: 1, studyId: 'Z', answers: {} }];
const mc = X.masterChart(form, recs);
eq('master chart headers (de-identified)', ['Study_ID', 'Form_version', 'Entry_date', 'grp', 'sex', 'age', 'smoker', 'packs', 'sites_1', 'sites_2', 'sites_3', 'ph_n', 'q1', 'q2', 'f1_total', 'f1_band'], mc.headers);
eq('row S01 (sorted, coded, skip ok, photo count only)', ['S01', 1, '2026-11-01', 1, 1, 34, 1, 1, 1, 0, 1, 2, 1, 0, 1, 'low'], mc.rows[0]);
eq('row S02: hidden packs blank; multi none = 0s', ['S02', 1, '2026-11-02', 2, 2, 40, 2, '', 0, 0, 0, '', 3, 3, 6, 'high'], mc.rows[1]);
eq('other forms excluded', 2, mc.rows.length);
out(!JSON.stringify(mc).includes('Asha') && !JSON.stringify(mc).includes('abc'), 'no names / photo refs in de-identified chart', true, true);
const mci = X.masterChart(form, recs, { includeIdentifiers: true });
eq('identifiers only when ticked', ['Study_ID', 'Name', 'UHID', 'Phone'], mci.headers.slice(0, 4));
out(mci.headers.includes('note') && mci.rows[0].includes('=cmd()'), 'identifier-flagged text field included only with identifiers', true, true);
eq('codebook row for mcq', ['grp', 'Group', 'categorical', '1 = Case; 2 = Control'], mc.codebook[4]);
const csv = X.masterChartCSV(mci);
out(csv.charCodeAt(0) === 0xFEFF && csv.includes('\r\n') && csv.includes('CODEBOOK'), 'CSV has BOM, CRLF and codebook section', true, true);
out(csv.includes("'=cmd()") && !csv.includes(',=cmd()'), 'CSV formula-injection guard', "'=cmd()", csv.match(/.=cmd\(\)/)[0]);
eq('csvCell quoting', ['"a,b"', '"q""x"', '-5', '12.5', "'+91 99"], [X.csvCell('a,b'), X.csvCell('q"x'), X.csvCell('-5'), X.csvCell(12.5), X.csvCell('+91 99')]);
/* versions: v1 record + v2 form with an added field */
const v2 = TS.bumpVersion(form, true).form; v2.fields = v2.fields.concat([{ id: 'bmi', type: 'numeric', label: 'BMI' }]);
const mcv = X.masterChart(v2, recs.concat([{ id: 'r4', formId: 'f1', formVersion: 2, studyId: 'S03', answers: { grp: 'Case', bmi: 22.5 } }]));
out(mcv.headers.includes('bmi') && mcv.rows[2][mcv.headers.indexOf('bmi')] === 22.5 && mcv.rows[0][mcv.headers.indexOf('bmi')] === '' && mcv.rows[2][1] === 2, 'records keep their version; new field blank for v1 rows', true, mcv.rows.map(r => r[mcv.headers.indexOf('bmi')]));
eq('column()', [34, 40], X.column(mc, 'age'));

/* Vancouver */
const kro = { authors: 'Kroenke K, Spitzer RL, Williams JB', title: 'The PHQ-9: validity of a brief depression severity measure', journal: 'J Gen Intern Med', year: '2001', volume: '16', issue: '9', pages: '606-613', pmid: '11556941', doi: 'https://doi.org/10.1046/j.1525-1497.2001.016009606.x' };
eq('Vancouver 3 authors + page abbreviation + doi/PMID', 'Kroenke K, Spitzer RL, Williams JB. The PHQ-9: validity of a brief depression severity measure. J Gen Intern Med. 2001;16(9):606-13. doi:10.1046/j.1525-1497.2001.016009606.x. PMID: 11556941.', X.formatVancouver(kro));
const seven = { authors: 'A A; B B; C C; D D; E E; F F; G G', title: 'Does it work?', journal: 'Indian J Dermatol.', year: '2020', volume: '65', pages: '1-5' };
eq('Vancouver >6 authors → first 6, et al.; "?" title kept', 'A A, B B, C C, D D, E E, F F, et al. Does it work? Indian J Dermatol. 2020;65:1-5.', X.formatVancouver(seven));
eq('six authors listed in full', 6, (X.formatVancouver({ authors: 'A A; B B; C C; D D; E E; F F', title: 't', journal: 'J', year: '2000' }).match(/, /g) || []).length + 1);
eq('page abbreviation', ['1092-7', '99-101', 'e123', 'S12-8', '45-8'], ['1092-1097', '99-101', 'e123', 'S12-S18', '45-48'].map(X.abbreviatePages));
eq('validateRef', ['year (4 digits)', 'PMID (digits only)'], X.validateRef({ authors: 'A B', title: 't', journal: 'j', year: '20', pmid: 'x1' }));

/* Timeline */
eq('deadline: 10 days left', { daysLeft: 10, overdue: false, soon: true, done: false }, X.deadlineStatus({ date: '2026-12-15' }, '2026-12-05'));
eq('deadline: overdue', { daysLeft: -5, overdue: true, soon: false, done: false }, X.deadlineStatus({ date: '2026-11-30' }, '2026-12-05'));
eq('deadline: done is never overdue', false, X.deadlineStatus({ date: '2026-11-30', done: true }, '2026-12-05').overdue);
eq('deadline: no date', null, X.deadlineStatus({ date: '' }, '2026-12-05').daysLeft);

/* CRC32 / zip */
eq('crc32("123456789") = CBF43926', 0xCBF43926, X.crc32(new TextEncoder().encode('123456789')));
eq('xmlEsc strips control chars and escapes', 'a&amp;b&lt;c&gt;&quot;&apos;d', X.xmlEsc('a&b<c>"\'\u0001d'));

/* Full thesis → .docx → Python validation */
const studio = X.normStudio({ forms: [form], records: recs, refs: [kro, seven],
  chapters: { intro: 'First paragraph <b>not html</b> & ampersand.\nSecond paragraph with తెలుగు and हिन्दी.', results: 'Resident text.' },
  meta: { title: 'A study of <things> & "stuff"', guide: 'Dr. Guide', university: 'KNRUHS', year: '2027', degree: 'MD Dermatology' },
  analyses: [{ id: 'a1', title: 'Group × smoker', test: 'Pearson chi-square test', table: [['', 'Yes', 'No'], ['Case', 1, 0], ['Control', 0, 1]] }],
  consent: { studyTitle: 'Test & title' } });
const blocks = X.assembleThesis(studio, { name: 'Resident', consentLangs: ['en', 'te'] });
const h1 = blocks.filter(b => b.t === 'h1').map(b => b.text);
eq('chapter order', ['Contents', '1. Introduction', '2. Aims and Objectives', '3. Review of Literature', '4. Materials and Methods', '5. Observations and Results', '6. Discussion', '7. Conclusion', '8. Summary', '9. Bibliography', '10. Annexures'], h1);
out(blocks.some(b => b.t === 'p' && /^1\.\tKroenke K/.test(b.text)), 'bibliography numbered Vancouver', true, true);
out(blocks.some(b => b.t === 'note' && /Discussion: not written yet/.test(b.text)), 'empty chapter placeholder (no generated prose)', true, true);
out(blocks.some(b => b.t === 'h2' && /Table 1: Group × smoker/.test(b.text)), 'results table inserted', true, true);
out(blocks.some(b => b.t === 'h2' && /Telugu/.test(b.text)) && blocks.some(b => b.t === 'note' && /native speaker/.test(b.text)), 'Telugu consent annexure with verify note', true, true);
out(!JSON.stringify(blocks).includes('Asha'), 'assembled thesis has no identifiers', true, true);
const docx = X.buildDocx(blocks, { title: studio.meta.title, author: 'Resident' });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'thesis-docx-')), file = path.join(tmp, 'thesis.docx');
fs.writeFileSync(file, docx);
const py = `
import sys, zipfile, xml.dom.minidom as M
z = zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None, 'CRC'
names = z.namelist(); need = ['[Content_Types].xml','_rels/.rels','word/document.xml','word/styles.xml','word/_rels/document.xml.rels','docProps/core.xml']
assert all(n in names for n in need), names
for n in names:
    if n.endswith('.xml') or n.endswith('.rels'): M.parseString(z.read(n))
print('XML_OK', len(names))
try:
    import docx
except ImportError:
    print('PYDOCX_MISSING'); sys.exit(0)
d = docx.Document(sys.argv[1])
heads = [p.text for p in d.paragraphs if p.style.name.startswith('Heading 1')]
print('PYDOCX_OK', len(d.paragraphs), len(d.tables), '|'.join(heads))
assert 'A study of <things> & "stuff"' in [p.text for p in d.paragraphs]
assert any('తెలుగు' in p.text for p in d.paragraphs)
`;
let res = ''; try { res = cp.execFileSync('python3', ['-c', py, file], { encoding: 'utf8' }); } catch (e) { res = 'ERR ' + (e.stdout || '') + (e.stderr || ''); }
out(/XML_OK 6/.test(res), '.docx unzips (CRC ok) and every part is well-formed XML', 'XML_OK 6', res.split('\n')[0]);
if (/PYDOCX_MISSING/.test(res)) console.log('SKIP python-docx not installed');
else out(/PYDOCX_OK/.test(res) && /1\. Introduction/.test(res), 'python-docx opens it; headings + tables present; escaped title round-trips', 'PYDOCX_OK', res.trim().split('\n').slice(1).join(' ').slice(0, 200));
/* OOXML schema validation (element order etc.) with the docx skill's validator when available; otherwise a pPr order check. */
const VAL = '/mnt/skills/public/docx/scripts/office/validate.py';
if (fs.existsSync(VAL)) {
  let v = ''; try { v = cp.execFileSync('python3', [VAL, '-v', file], { encoding: 'utf8', cwd: path.dirname(VAL) }); } catch (e) { v = 'ERR ' + (e.stdout || '') + (e.stderr || ''); }
  out(!/FAILED|ERR /.test(v) && /Valid: 6/.test(v), 'OOXML schema validation (validate.py -v)', 'no FAILED, Valid: 6', (v.match(/FAILED[^\n]*\n[^\n]*\n[^\n]*/) || [v.match(/Valid: \d+/)?.[0]])[0]);
} else {
  const order = ['pStyle', 'keepNext', 'keepLines', 'pageBreakBefore', 'spacing', 'ind', 'jc', 'outlineLvl'];
  const pyo = `import sys,zipfile,re\nz=zipfile.ZipFile(sys.argv[1]);o=${JSON.stringify(order)}\nbad=0\nfor n in ['word/document.xml','word/styles.xml']:\n  for p in re.findall(r'<w:pPr>(.*?)</w:pPr>', z.read(n).decode()):\n    t=[x for x in re.findall(r'<w:(\\w+)', p) if x in o]\n    bad+= t!=sorted(t,key=o.index)\nprint('BAD',bad)`;
  const v = cp.execFileSync('python3', ['-c', pyo, file], { encoding: 'utf8' });
  out(/BAD 0/.test(v), 'pPr child order follows ECMA-376 (validate.py not available)', 'BAD 0', v.trim());
}
console.log(`\n${n - fails}/${n} passed (docx at ${file})`);
