/* Logbook Excel / PDF export row builder (issue #44): node web/test/logexport.test.js
   UHID left out by default, included only when asked, never for MTP / family-planning entries. */
Object.assign(global, require('../src/depts/compliance.js'));
const { logExportRows, logExportCells, logConfidential } = require('../src/nmc-core.js');
const { OBG_NMC } = require('../src/depts/obg-nmc.js');
let fails = 0;
const eq = (n, e, g) => { const ok = JSON.stringify(e) === JSON.stringify(g); console.log((ok ? 'PASS ' : 'FAIL ') + n, ok ? '' : ('expected ' + JSON.stringify(e) + ' got ' + JSON.stringify(g))); if (!ok) { fails++; process.exitCode = 1; } };

const PT = { p1: 'UH-111', p2: 'UH-222', p3: 'UH-333', p4: 'UH-444' };
const uhidOf = pid => PT[pid] || '';
const LB = [
  { id: 'a', date: '2026-12-03', year: 'JR1', proc: 'Skin biopsy', cat: 'Minor', role: 'Performed', pid: 'p1', indication: 'Lichen planus', site: 'Forearm', supervisor: 'Dr K', notes: 'none' },
  { id: 'b', date: '2026-12-01', year: 'JR1', proc: 'MTP, various methods (MVA / suction evacuation / medical)', cat: 'Family planning', role: 'Performed', pid: 'p2', indication: 'Failed contraception, Priya', notes: 'Priya Sharma, 8 weeks' },
  { id: 'c', date: '2026-12-02', year: 'JR1', proc: 'post-partum STERILISATION / minilap tubal ligation', cat: 'Other', role: 'Assisted', pid: 'p3', indication: 'Completed family' },
  { id: 'd', date: '2026-12-04', year: 'JR1', proc: 'PPIUCD insertion', cat: 'Other', role: 'Performed', pid: 'p4', indication: 'Spacing' },
  { id: 'e', date: '2026-12-05', year: 'JR1', proc: 'Cryotherapy', cat: 'Minor', role: 'Observed' }
];
const head = r => r[0], col = (rows, name) => rows.slice(1).map(r => r[head(rows).indexOf(name)]);
const allText = rows => JSON.stringify(rows);

/* default: no UHID column, no UHID anywhere */
const def = logExportRows(LB, uhidOf);
eq('default has no Patient UHID column', false, head(def).includes('Patient UHID'));
eq('default carries no UHID value', false, /UH-\d/.test(allText(def)));
eq('explicit false same as default', JSON.stringify(def), JSON.stringify(logExportRows(LB, uhidOf, false)));
eq('truthy non-true does not include UHIDs', false, head(logExportRows(LB, uhidOf, 'yes')).includes('Patient UHID'));
eq('rows sorted by date', ['b', 'c', 'a', 'd', 'e'].map(id => LB.find(l => l.id === id).proc), col(def, 'Procedure'));
eq('S.No runs 1..n', [1, 2, 3, 4, 5], col(def, 'S.No'));
eq('ordinary indication kept', 'Lichen planus', col(def, 'Indication / diagnosis')[2]);

/* asked: UHID for ordinary entries only */
const inc = logExportRows(LB, uhidOf, true);
eq('includeUhid adds the column', true, head(inc).includes('Patient UHID'));
eq('UHIDs: ordinary yes, MTP / sterilisation / PPIUCD never', ['', '', 'UH-111', '', ''], col(inc, 'Patient UHID'));
eq('no confidential UHID anywhere', false, /UH-(222|333|444)/.test(allText(inc)));
eq('confidential indication withheld', ['Withheld (confidential procedure)', 'Withheld (confidential procedure)', 'Lichen planus', 'Withheld (confidential procedure)', ''], col(inc, 'Indication / diagnosis'));
eq('confidential notes withheld (name never exported)', false, /Priya/.test(allText(inc)));
eq('ordinary notes kept', 'none', col(inc, 'Notes')[2]);
eq('every row the same width as the header', true, inc.every(r => r.length === inc[0].length) && def.every(r => r.length === def[0].length));
eq('input not mutated', 'p2', LB[1].pid);

/* PDF cells */
eq('cells: ordinary without flag', { uhid: '', indication: 'Lichen planus', notes: 'none' }, logExportCells(LB[0], uhidOf, false));
eq('cells: ordinary with flag', 'UH-111', logExportCells(LB[0], uhidOf, true).uhid);
eq('cells: MTP with flag', { uhid: '', indication: 'Withheld (confidential procedure)', notes: '' }, logExportCells(LB[1], uhidOf, true));
eq('cells: no pid -> empty UHID', '', logExportCells(LB[4], uhidOf, true).uhid);

/* matcher */
const yes = ['MTP', 'mtp (medical)', 'Medical termination of pregnancy', 'Medical abortion', 'MVA', 'Manual vacuum aspiration', 'Dilatation and evacuation (second trimester)', 'D&E',
  'Tubectomy', 'Laparoscopic tubal ligation', 'Minilap', 'Interval sterilization', 'IUCD insertion / removal', 'PPIUCD', 'Copper-T insertion', 'IUD removal', 'Vasectomy', 'NSV', 'Contraceptive implant', 'Tubal microsurgery (recanalisation)',
  'M.T.P.', 'M T P', 'MTPs', 'Medical termination (7 weeks)', 'Suction evacuation', 'S&E', 'S & E', 'ERPC', 'Evacuation of retained products', 'Hysterotomy', 'MMA', 'Dilatation & curettage', 'Dilatation and curettage (D&C)', 'D & C',
  'CuT insertion', 'Cu-T removal', 'Cu T', 'LTL', 'DMPA injection', 'Injectable contraceptive', 'Contraceptive implant insertion', 'Antara', 'Mifepristone + misoprostol', 'Misoprostol induction', 'Suction evacuation of molar pregnancy'];
const no = ['Normal vaginal delivery (conducted)', 'Caesarean section (LSCS), primary or repeat', 'Surgery for ectopic pregnancy (laparotomy)',
  'Abdominal hysterectomy', 'Post-coital test', 'Skin biopsy', 'Cryotherapy', 'Chemical peel', 'Pap smear', 'Smtp relay'];
eq('confidential names matched', [], yes.filter(p => !logConfidential({ proc: p })));
eq('ordinary names not matched', [], no.filter(p => logConfidential({ proc: p })));
eq('Family planning category always confidential', true, logConfidential({ proc: 'Something new', cat: 'Family Planning' }));
eq('null entry safe', false, logConfidential(null));
eq('indication naming MTP / abortion / contraception / sterilisation / mifepristone is confidential', [], ['MTP at 8 weeks', 'm.t.p', 'Termination of pregnancy', 'Incomplete abortion', 'Contraception counselling', 'Sterilisation request', 'Mifepristone given'].filter(t => !logConfidential({ proc: 'Pap smear', indication: t })));
eq('notes naming them are confidential too', true, logConfidential({ proc: 'Venesection', notes: 'before MTP' }));
eq('ordinary indication / notes not matched', false, logConfidential({ proc: 'Pap smear', indication: 'Screening', notes: 'routine' }));
eq('withheld cells when only the indication names it', { uhid: '', indication: 'Withheld (confidential procedure)', notes: '' }, logExportCells({ proc: 'Venesection', pid: 'p1', indication: 'Before abortion' }, () => 'UH-1', true));

/* every OBG pack procedure in the Family planning group, and every MTP name, is confidential */
const fp = OBG_NMC.procedures.filter(p => p[1] === 'Family planning').map(p => p[0]);
eq('OBG pack has family-planning procedures', true, fp.length >= 4);
eq('OBG family-planning names matched by name alone', [], fp.filter(n => !logConfidential({ proc: n })));
eq('OBG non-FP procedures not matched (except D&C, suction evacuation and recanalisation)', ['Dilatation and curettage (D&C)', 'Suction evacuation of molar pregnancy', 'Tubal microsurgery (recanalisation)'], OBG_NMC.procedures.filter(p => p[1] !== 'Family planning' && logConfidential({ proc: p[0] })).map(p => p[0]).sort());

/* Security re-gate (26 Dec): indication / notes use the full pattern; known false positives stay unmatched. */
const TXT_POS = ['Second trimester termination', 'misoprostol induction for anomaly', 'PPIUCD insertion', 'Cu-T380A', 'tubectomy with LSCS', 'LTL', 'NSV camp', 'S&E', 'S/E', 'ERPC', 'DMPA', 'Antara', 'D and C', 'Suction and evacuation', 'EVA', 'Implanon', 'LSCS + TL', 'M.T.P.', 'Copper T380A', 'LNG-IUS', 'Mirena', 'Evacuation of RPOC', 'Ethacridine instillation', 'post-abortal', 'MTP jointly decided'];
eq('confidential wording in indication/notes is withheld', [], TXT_POS.filter(t => !logConfidential({ proc: 'Induction of labour', indication: t }) || !logConfidential({ proc: 'Other', notes: t })));
const TXT_NEG = ['sterile field', 'corn over 1st MTP joint', 'Venous cut-down', 'cut down', 'skin biopsy', 'cuticle', 'Hernia repair'];
eq('ordinary entries are not withheld', [], TXT_NEG.filter(t => logConfidential({ proc: t, indication: t, notes: t })));

console.log(fails ? fails + ' FAILED' : 'all passed');
