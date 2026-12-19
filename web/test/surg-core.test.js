/* General Surgery workflows (W3 Session B): pure helpers in surg-core.js, the WHO checklist data and the D.surg sync merge. Node only. */
const fs = require('fs'), path = require('path'), vm = require('vm');
Object.assign(global, require('../src/depts/compliance.js'), require('../src/med-core.js'));
const S = require('../src/surg-core.js');
const { SURG_WHO } = require('../src/depts/surgery-who.js');
const { SURG_DATA } = require('../src/depts/surgery-data.js');
const { SURG_CALC } = require('../src/depts/surgery-calc.js');
let fails = 0, n = 0;
const ok = (name, c, extra) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || extra === undefined ? '' : ' :: ' + JSON.stringify(extra))); if (!c) { fails++; process.exitCode = 1; } };
const J = x => JSON.parse(JSON.stringify(x));
const cls = SURG_DATA.classifications, T = '2026-12-19', NOW = '2026-12-19T10:00:00.000Z';
const ctx = { now: NOW, today: T, cls, cat: p => (p === 'Appendicectomy' ? 'Abdomen' : 'Other'), year: d => (d < '2026-06-01' ? 'JR1' : 'JR2') };
const data = o => Object.assign({ pid: 'p1', proc: 'Appendicectomy', role: 'Assisted', date: '2026-12-10', supervisor: 'Dr Rao', side: 'Right', dx: [{ name: 'Acute appendicitis', icd10: 'K35.8' }], asa: 'II', asaE: true, wound: 'II', ncepod: '2', anaes: 'Spinal', bloodMl: '50', start: '22:30', end: '00:15', notes: 'private note' }, o || {});
const db0 = () => ({ patients: [{ id: 'p1', uhid: 'U1' }, { id: 'p2', uhid: 'U2' }], logbook: [{ id: 'direct', proc: 'X', role: 'Performed', date: '2026-12-01' }] });
const mk = (id, o) => { const db = db0(); const r = S.surgSaveOt(db, id || 'a1', data(o), ctx); if (r.err) throw new Error(r.err); return db; };
const sign = e => Object.assign(e, { signedBy: 'Dr K', signedAt: '2026-12-15' });

/* ---------- normaliser ---------- */
ok('read without create returns empty and does not attach', (() => { const db = {}; const m = S.surgData(db, false); return !('surg' in db) && m.v === 1 && S.SURG_LISTS.every(k => Array.isArray(m[k]) && !m[k].length); })());
ok('null / array / string D.surg are safe', S.surgData(null, true).ots.length === 0 && [[1], 'x', 7].every(v => { const db = { surg: v }; S.surgData(db, true); return Array.isArray(db.surg.ots); }));
ok('malformed records dropped, nested fields repaired', (() => {
  const db = JSON.parse('{"surg":{"__proto__":{"z":1},"ots":[null,3,[],{"id":5,"pid":"p"},{"id":"x"},{"id":"o1","pid":"p","__proto__":{"q":1},"proc":["a"],"date":"2026-02-30","start":"25:00","role":"Boss","side":"Up","dx":[null,{"name":"A"}],"bloodMl":"12","asaE":"yes"},{"id":"o1","pid":"dup"}],"comps":"x","checks":[{"id":"c","pid":"p"},{"id":"c2","pid":"p","otId":"o1","items":{"__proto__":{"b":1},"k":"yes","n":4},"times":{"signin":"soon","timeout":"2026-12-01T10:00:00Z","x":"2026-12-01T10:00:00Z"}}],"notes":[{"id":"n","pid":"","otId":"o1","findings":{}}]}}');
  const m = S.surgData(db, false), o = m.ots[0], c = m.checks[0];
  return m.ots.length === 1 && o.proc === '' && o.date === '' && o.start === '' && o.role === '' && o.side === '' && o.dx.length === 1 && o.bloodMl === null && o.asaE === false && !m.comps.length
    && m.checks.length === 1 && JSON.stringify(c.items) === '{"k":"yes"}' && JSON.stringify(Object.keys(c.times)) === '["timeout"]' && m.notes[0].findings === '' && ({}).z === undefined && ({}).b === undefined && !Object.prototype.hasOwnProperty.call(o, '__proto__');
})());
ok('normalising a good record twice changes nothing (no false sync edits)', (() => { const db = mk(); S.surgWhoTap(SURG_WHO, db, db.surg.ots[0], 'si_oxi', 'yes', NOW); const a = JSON.stringify(db.surg); S.surgData(db, false); return JSON.stringify(db.surg) === a; })());

/* ---------- validation ---------- */
const err = o => S.surgOtErr(S.surgOtClean(data(o)), T, cls);
ok('valid operation accepted', err() === '');
ok('procedure, role and date required', /procedure/.test(err({ proc: ' ' })) && /role/.test(err({ role: '' })) && /valid date/.test(err({ date: '' })) && /valid date/.test(err({ date: '2026-02-30' })));
ok('future date refused', /future/.test(err({ date: '2026-12-20' })));
ok('times: end needs start, must differ, must be valid', /start time too/.test(err({ start: '' })) && /same/.test(err({ end: '22:30' })) && /valid start/.test(err({ start: '9:00' })));
ok('lists checked', /ASA/.test(err({ asa: 'IX' })) && /side/.test(err({ side: 'Up' })) && /wound/.test(err({ wound: '9' })) && /urgency/.test(err({ ncepod: '9' })) && /anaesthesia/.test(err({ anaes: 'Magic' })));
ok('blood loss: blank ok, zero ok, text / negative / absurd refused', err({ bloodMl: '' }) === '' && S.surgOtClean(data({ bloodMl: '0' })).bloodMl === 0 && S.surgOtClean(data({ bloodMl: '' })).bloodMl === null && /Blood/.test(err({ bloodMl: 'x' })) && /Blood/.test(err({ bloodMl: '-1' })) && /Blood/.test(err({ bloodMl: '500000' })));
ok('duration crosses midnight', S.surgMinutes('22:30', '00:15') === 105 && /1 h 45 min \(ends next day\)/.test(S.surgDuration('22:30', '00:15')) && S.surgDuration('09:00', '09:40') === '40 min' && S.surgMinutes('09:00', '') === null);

/* ---------- classifications ---------- */
ok('worst Clavien-Dindo grade, d suffix counts', S.surgWorst([{ grade: 'II' }, { grade: 'IIIa', d: true }, { grade: 'IIIa' }, { grade: 'zz' }], cls) === 'IIIa-d' && S.surgWorst([{ grade: 'IVa' }, { grade: 'IIIb', d: true }], cls) === 'IVa' && S.surgWorst([], cls) === '');
ok('summary from pack labels', S.surgSummary({ asa: 'II', asaE: true, wound: 'II' }, [{ grade: 'IIIa' }], cls) === 'ASA II-E, clean-contaminated; CD IIIa', S.surgSummary({ asa: 'II', asaE: true, wound: 'II' }, [{ grade: 'IIIa' }], cls));

/* ---------- linked logbook ---------- */
ok('saving writes exactly one entry in the logsave shape', (() => {
  const db = mk(), e = db.logbook[1];
  return db.logbook.length === 2 && e.id === 'ot-a1' && e.otId === 'a1' && db.surg.ots[0].logId === 'ot-a1' && e.proc === 'Appendicectomy' && e.cat === 'Abdomen' && e.role === 'Assisted' && e.date === '2026-12-10' && e.year === 'JR2'
    && e.indication === 'Acute appendicitis' && e.site === 'Right' && e.supervisor === 'Dr Rao' && e.notes === '[OT log: ASA II-E, clean-contaminated]' && e.pid === 'p1' && e.vid === null;
})());
ok('no blood loss or free-text notes in the logbook', (() => { const s = JSON.stringify(mk().logbook); return !/private note|50/.test(s); })());
ok('second save updates the same entry; direct entries untouched', (() => { const db = mk(), d = JSON.stringify(db.logbook[0]); S.surgSaveOt(db, 'a1', data({ role: 'Performed', pid: '', side: 'Not applicable' }), ctx); const e = db.logbook[1]; return db.logbook.length === 2 && e.role === 'Performed' && e.pid === null && e.site === '' && JSON.stringify(db.logbook[0]) === d; })());
ok('user notes and a longer site text survive saves', (() => { const db = mk(), e = db.logbook[1]; e.notes = 'Saw the base ' + e.notes + ' good case'; e.site = 'Right iliac fossa'; S.surgSaveOt(db, 'a1', data({ asa: 'III', asaE: false }), ctx); return e.notes === 'Saw the base good case [OT log: ASA III, clean-contaminated]' && e.site === 'Right iliac fossa'; })());
ok('a site naming the other side is replaced (never disagrees)', (() => { const db = mk(), e = db.logbook[1]; e.site = 'Right groin'; S.surgSaveOt(db, 'a1', data({ side: 'Left' }), ctx); return e.site === 'Left'; })());
ok('year kept when the date is unchanged, recomputed when it changes', (() => { const db = mk(), e = db.logbook[1]; e.year = 'JR3'; S.surgSaveOt(db, 'a1', data(), ctx); const a = e.year; S.surgSaveOt(db, 'a1', data({ date: '2026-05-01' }), ctx); return a === 'JR3' && e.year === 'JR1'; })());
ok('deleted logbook entry is written again on the next save', (() => { const db = mk(); db.logbook.pop(); S.surgSaveOt(db, 'a1', data(), ctx); return db.logbook.filter(l => l.id === 'ot-a1').length === 1; })());
ok('invalid save writes nothing', (() => { const db = db0(), r = S.surgSaveOt(db, 'a1', data({ role: '' }), ctx); return !!r.err && !db.surg && db.logbook.length === 1; })());
ok('unknown patient refused', /no longer/.test(S.surgSaveOt(db0(), 'a1', data({ pid: 'zz' }), ctx).err));
ok('operation date cannot move past a recorded complication', (() => { const db = mk(); db.surg.comps.push({ id: 'c', pid: 'p1', otId: 'a1', date: '2026-12-12', grade: 'I', d: false, text: 'x' }); return /complication/i.test(S.surgSaveOt(db, 'a1', data({ date: '2026-12-13' }), ctx).err); })());
ok('changing the patient moves the checklist, note and complications', (() => { const db = mk(); for (const k of ['comps', 'checks', 'notes']) db.surg[k].push({ id: k, pid: 'p1', otId: 'a1', date: '2026-12-12' }); S.surgSaveOt(db, 'a1', data({ pid: 'p2' }), ctx); return ['comps', 'checks', 'notes'].every(k => db.surg[k][0].pid === 'p2'); })());

/* ---------- edits made in the logbook ---------- */
ok('logbook edit goes back to the operation', (() => { const db = mk(), e = db.logbook[1]; Object.assign(e, { proc: 'Hernia repair', role: 'Observed', date: '2026-12-09', supervisor: 'Dr Z', site: 'Left groin', pid: 'p2' }); S.surgPullLog(db, e); const o = db.surg.ots[0]; return o.proc === 'Hernia repair' && o.role === 'Observed' && o.date === '2026-12-09' && o.supervisor === 'Dr Z' && o.side === 'Left' && o.pid === 'p2' && o.dx[0].icd10 === 'K35.8'; })());
ok('changed indication replaces the diagnosis list; empty clears it', (() => { const db = mk(), e = db.logbook[1]; e.indication = 'Something else'; S.surgPullLog(db, e); const a = JSON.stringify(db.surg.ots[0].dx); e.indication = ''; S.surgPullLog(db, e); return a === '[{"name":"Something else","icd10":""}]' && db.surg.ots[0].dx.length === 0; })());
ok('then saving the operation again changes nothing in the entry', (() => { const db = mk(), e = db.logbook[1]; Object.assign(e, { site: 'Left groin', indication: 'Typed' }); S.surgPullLog(db, e); const before = JSON.stringify(e); S.surgLinkLog(db, db.surg.ots[0], ctx); return JSON.stringify(e) === before; })());
ok('logbook edit checks: date and complications', (() => { const db = mk(), e = db.logbook[1]; db.surg.comps.push({ id: 'c', pid: 'p1', otId: 'a1', date: '2026-12-12', grade: 'I', d: false, text: 'x' }); const f = o => S.surgLogEditErr(db, e, Object.assign({ role: 'Performed', date: '2026-12-10' }, o), T); return f() === '' && /valid/.test(f({ date: '' })) && /future/.test(f({ date: '2026-12-30' })) && /complication/.test(f({ date: '2026-12-13' })) && S.surgLogEditErr(db, db.logbook[0], { date: '' }, T) === ''; })());
ok('pull ignores direct entries and missing operations', S.surgPullLog(mk(), { id: 'q', proc: 'x' }) === null && S.surgPullLog({ logbook: [] }, { id: 'q', otId: 'a1' }) === null);

/* ---------- signed entries ---------- */
ok('signed: each shared field is refused, nothing changes', [{ proc: 'Other op' }, { role: 'Performed' }, { date: '2026-12-09' }, { supervisor: 'Z' }, { pid: 'p2' }, { side: 'Left' }, { dx: [] }].every(ch => { const db = mk(); sign(db.logbook[1]); const b = JSON.stringify(db); return /signed/.test(S.surgSaveOt(db, 'a1', data(ch), ctx).err) && JSON.stringify(db) === b; }));
ok('signed: other fields can change and the entry is not modified', (() => { const db = mk(); sign(db.logbook[1]); const e = JSON.stringify(db.logbook[1]); const r = S.surgSaveOt(db, 'a1', data({ wound: 'III', asa: 'IV', notes: 'n2', bloodMl: '900' }), ctx); return !r.err && db.surg.ots[0].wound === 'III' && db.surg.ots[0].bloodMl === 900 && JSON.stringify(db.logbook[1]) === e; })());
ok('signed: cannot be deleted', (() => { const db = mk(); sign(db.logbook[1]); return /signed/.test(S.surgDeleteOt(db, 'a1').err) && db.surg.ots.length === 1; })());
ok('delete removes the entry, complications, checklist, notes; keeps others', (() => { const db = mk(); S.surgSaveOt(db, 'b2', data(), ctx); for (const k of ['comps', 'checks', 'notes']) db.surg[k].push({ id: k + 1, pid: 'p1', otId: 'a1' }, { id: k + 2, pid: 'p1', otId: 'b2' }); S.surgDeleteOt(db, 'a1'); return db.surg.ots.map(o => o.id).join() === 'b2' && db.logbook.map(l => l.id).join() === 'direct,ot-b2' && ['comps', 'checks', 'notes'].every(k => db.surg[k].length === 1 && db.surg[k][0].otId === 'b2'); })());

/* ---------- complications, patient delete ---------- */
const cErr = o => S.surgCompErr(Object.assign({ date: '2026-12-12', grade: 'II', d: false, text: 'SSI' }, o), { date: '2026-12-10' }, T, cls);
ok('complication checks', cErr() === '' && /before the operation/.test(cErr({ date: '2026-12-09' })) && /future/.test(cErr({ date: '2026-12-25' })) && /grade/.test(cErr({ grade: 'III' })) && /d suffix/.test(cErr({ grade: 'V', d: true })) && /Describe/.test(cErr({ text: ' ' })));
ok('patient delete: clinical records go, operation stays unlinked without notes', (() => { const db = mk(); S.surgSaveOt(db, 'b2', data({ pid: 'p2' }), ctx); for (const k of ['comps', 'checks', 'notes']) db.surg[k].push({ id: k + 1, pid: 'p1', otId: 'a1' }, { id: k + 2, pid: 'p2', otId: 'b2' }); const r = S.surgDropPatient(db, 'p1'), o = db.surg.ots; return r === 3 && o.length === 2 && o[0].pid === '' && o[0].notes === '' && o[0].proc === 'Appendicectomy' && o[1].pid === 'p2' && o[1].notes === 'private note' && db.surg.checks.length === 1; })());
ok('patient delete is safe without D.surg', S.surgDropPatient({}, 'p1') === 0 && S.surgDropPatient(null, 'p1') === 0);
ok('ACT.delpt calls surgDropPatient', /surgDropPatient\(D, id\)/.test(fs.readFileSync(path.join(__dirname, '../src/views1.js'), 'utf8')));

/* ---------- WHO checklist ---------- */
const items = SURG_WHO.phases.flatMap(p => p.items);
ok('three phases, 7 + 8 + 5 items, unique keys, no yes pre-set', SURG_WHO.phases.map(p => p.id + p.items.length).join() === 'signin7,timeout8,signout5' && new Set(items.map(i => i.key)).size === 20);
ok('only site, antibiotics, imaging and specimen offer "not applicable"', items.filter(i => i.options.some(o => o[0] === 'na')).map(i => i.key).join() === 'si_site,to_abx,to_imaging,so_spec');
ok('risk questions offer no and yes', ['si_allergy', 'si_airway', 'si_blood'].every(k => items.find(i => i.key === k).options.map(o => o[0]).join() === 'no,yes'));
ok('source and note present', /2009/.test(SURG_WHO.src) && /PMID 19144931/.test(SURG_WHO.src) && /not the hospital's legal record/.test(SURG_WHO.note));
{
  const db = mk(), ot = db.surg.ots[0], tap = (k, v, t) => S.surgWhoTap(SURG_WHO, db, ot, k, v, t || NOW);
  ok('nothing answered at the start', S.surgWhoProgress(SURG_WHO, null).n === 0 && S.surgWhoProgress(SURG_WHO, null).total === 20);
  const first = SURG_WHO.phases[0].items; first.forEach((i, x) => tap(i.key, i.options[0][0], '2026-12-19T10:0' + x + ':00.000Z'));
  const c = db.surg.checks[0];
  ok('one checklist with the deterministic id', db.surg.checks.length === 1 && c.id === 'chk-a1' && c.otId === 'a1' && c.pid === 'p1');
  ok('phase stamped when its last item is answered', c.times.signin === '2026-12-19T10:06:00.000Z' && !c.times.timeout);
  tap('si_site', 'na', '2026-12-19T11:00:00.000Z');
  ok('changing an answer keeps the stamp', c.times.signin === '2026-12-19T10:06:00.000Z' && c.items.si_site === 'na');
  tap('si_site', 'na');
  ok('tapping the selected answer clears it and the stamp', !('si_site' in c.items) && !c.times.signin);
  ok('unknown item or value ignored', tap('zz', 'yes') === null && tap('si_oxi', 'maybe') === null && tap('__proto__', 'yes') === null);
  ok('skip warning names the incomplete phase', (() => { tap('so_proc', 'yes'); const s = S.surgWhoSkips(SURG_WHO, c); return JSON.stringify(s) === '{"signout":["Sign In","Time Out"]}'; })());
  const p = { flags: ['G6PD deficient', 4], allergies: ['None known', 'Penicillin'], allergyOther: 'latex' };
  ok('"no allergy" against the record is a clash', c.items.si_allergy === 'no' && S.surgAllergyClash(c, p).join('|') === 'G6PD deficient|Allergy: Penicillin|Allergy: latex' && !S.surgAllergyClash(c, { allergies: ['None known'] }).length && !S.surgAllergyClash(null, p).length);
  ok('safety list safe on malformed patients', S.surgSafety(null).length === 0 && S.surgSafety({ flags: 'abc', allergies: 5, allergyOther: {} }).length === 0);
  ok('counts are "confirmed" only when answered yes', S.surgCounts(c) === 'not recorded' && S.surgCounts(null) === 'not recorded' && (tap('so_counts', 'yes'), S.surgCounts(c)) === 'confirmed');
}

/* ---------- operation note ---------- */
{
  const db = mk(), ot = db.surg.ots[0], p = { name: 'Lakshmi Devi Rao', uhid: 'UH-77881', age: 40, sex: 'F' }, nt = { findings: 'Inflamed appendix', steps: 'Done', surgeon: 'Dr Kumar' };
  const flat = s => JSON.stringify(s), a = S.surgNote(nt, ot, p, { cls, comps: [], check: null }), b = S.surgNote(nt, ot, p, { cls, ident: true });
  ok('de-identified by default: reference, age and sex, no name or UHID', !/Lakshmi|77881/.test(flat(a)) && /OT-A1/.test(flat(a)) && /40 y/.test(flat(a)) && a.ident === false);
  ok('identifiers only when asked', /Lakshmi Devi Rao/.test(flat(b)) && /UH-77881/.test(flat(b)));
  ok('header from the operation; missing items say not recorded', /ASA II-E/.test(flat(a)) && /Clean-contaminated/.test(flat(a)) && /K35\.8/.test(flat(a)) && /ends next day/.test(flat(a)) && a.secs.find(s => s[0] === 'Drains')[1] === 'not recorded' && a.secs.find(s => /^Instrument/.test(s[0]))[1] === 'not recorded' && a.secs.find(s => s[0] === 'Blood loss')[1] === '50 ml');
  const leak = t => S.surgLeaks([['F', t]], p).length === 1;
  ok('leak check: full name, one word of it, UHID with or without the dash', leak('Mrs lakshmi devi rao') && leak('Shifted Lakshmi to ward') && leak('RAO, bleeding') && leak('ref UH-77881') && leak('ref uh77881'));
  ok('leak check: no false hit inside other words or on an empty patient', !leak('raorao approach, device used') && !S.surgLeaks([['F', 'text']], null).length && !S.surgLeaks([['F', 'text']], { name: '', uhid: '' }).length);
  ok('leak check covers note, procedure, diagnosis and complications', S.surgLeaks(S.surgNoteTexts({ instr: 'Lakshmi review' }, { proc: 'Devi op', dx: [] }, [{ text: 'fine' }, { text: 'rao fever' }]), p).join() === 'Postoperative instructions,Procedure name,Complications');
}

/* ---------- export ---------- */
ok('export rows carry no name, UHID or free text', (() => { const db = mk(); db.patients[0].name = 'Secret Name'; db.surg.comps.push({ id: 'c', pid: 'p1', otId: 'a1', date: '2026-12-12', grade: 'II', d: false, text: 'free words' }); const r = S.surgRows(db, cls, SURG_WHO, ctx.year), s = JSON.stringify(r); return r.length === 2 && r[0].length === r[1].length && !/Secret|U1|free words|private note/.test(s) && /OT-A1/.test(s) && r[1].includes(105); })());

/* ---------- formulary and calculators ---------- */
const drug = id => SURG_DATA.formulary.find(d => d.id === id);
ok('maxPer shown per day / in total per procedure', S.surgMaxText(drug('s_pcm')) === 'max 4000 mg per day' && S.surgMaxText(drug('s_lig')) === 'max 200 mg in total per procedure' && S.surgMaxText({ max: 5, maxPer: 'dose' }) === 'max 5 mg per dose' && S.surgMaxText(drug('s_cfz')) === '');
ok('weight dose keeps what it is per, and caps', S.surgWtDose(drug('s_lig'), 80).text === '200 mg total per procedure' && S.surgWtDose(drug('s_lig'), 80).capped && S.surgWtDose(drug('s_alb'), 50).text === '500–750 mg/day in 2 divided doses' && S.surgWtDose(drug('s_pcm'), 50) === null);
const calc = (id, v, none) => S.surgCalc(id, SURG_CALC[id], v, none);
ok('nothing ticked is incomplete, not 0', ['Alvarado', 'BISAP', 'GlasgowImrie'].every(k => calc(k, {}).incomplete && /^0 \//.test(calc(k, {}, true).main)) && calc('Alvarado', { t: true }).main === '2 / 10');
ok('ASA is a class, never n / 6', calc('ASA', { cls: '' }).incomplete && calc('ASA', { cls: '3', e: true }).main === 'ASA III-E');
ok('GBS needs urea with unit, Hb, sex and SBP', !!calc('GBS', { urea: '5', uunit: '', hb: '14', sex: 'm', sbp: '120' }).incomplete && /Sex/.test(calc('GBS', { urea: '5', uunit: 'mmol', hb: '14', sex: '', sbp: '120' }).incomplete) && calc('GBS', { urea: '5', uunit: 'mmol', hb: '14', sex: 'm', sbp: '120' }).main === '0 / 23' && /g\/L/.test(calc('GBS', { urea: '5', uunit: 'mmol', hb: '140', sex: 'm', sbp: '120' }).err));
ok('burns: blank incomplete, > 100 % refused, result in % TBSA', calc('BurnsTBSA', {}).incomplete && /100/.test(calc('BurnsTBSA', { head: '120' }).err) && calc('BurnsTBSA', { front: '100', head: '50' }).main === '22.5% TBSA');
ok('Parkland in ml, incomplete without weight or TBSA', calc('Parkland', { wt: '70', tbsa: '' }).incomplete && calc('Parkland', { wt: '70', tbsa: '20' }).main === '5600 ml in the first 24 h' && /24 hours/.test(calc('Parkland', { wt: '70', tbsa: '20', elapsed: '30' }).err) && /0 or more/.test(calc('Parkland', { wt: '-70', tbsa: '20' }).err));

/* ---------- sync ---------- */
const src = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/^if \(typeof module[^\n]*$/mg, '');
const sy = src('sync.js'), block = sy.slice(sy.indexOf('const SYNC_COLLS'), sy.indexOf('const syncPayload'));
const box = vm.createContext({});
vm.runInContext([src('depts/compliance.js'), src('med-core.js'), src('depts/surgery-who.js'), src('surg-core.js'), block, 'this.mergeDB = mergeDB; this.medGivenUnion = medGivenUnion;'].join('\n'), box);
const merge = (b, l, r) => J(box.mergeDB(b && J(b), J(l), J(r)));
const full = db => Object.assign({ settings: {}, templates: {}, checks: {}, visits: [], scores: [], pins: [], photos: [], inv: [], reminders: [], formulary: [] }, db);
const base = full(mk()); S.surgWhoTap(SURG_WHO, base, base.surg.ots[0], 'si_confirm', 'yes', NOW);
const two = f => { const a = J(base), b = J(base); f(a, b); return [a, b]; };
const both = (b, l, r, t) => t(merge(b, l, r)) && t(merge(b, r, l));
const comp = (id, x) => Object.assign({ id, pid: 'p1', otId: 'a1', date: '2026-12-12', grade: 'I', d: false, text: id }, x);
ok('sync: complications added on both phones survive', both(base, ...two((a, b) => { a.surg.comps.push(comp('c1')); b.surg.comps.push(comp('c2')); }), m => m.surg.comps.map(c => c.id).sort().join() === 'c1,c2'));
ok('sync: the same operation edited on both merges per field, entry follows', both(base, ...two((a, b) => { S.surgSaveOt(a, 'a1', data({ role: 'Performed' }), ctx); S.surgSaveOt(b, 'a1', data({ supervisor: 'Dr New', wound: 'III' }), ctx); }), m => { const o = m.surg.ots[0], e = m.logbook.find(l => l.otId); return o.role === 'Performed' && o.supervisor === 'Dr New' && o.wound === 'III' && e.role === 'Performed' && e.supervisor === 'Dr New' && m.logbook.length === 2; }));
ok('sync: checklist halves merge per item and the phase is stamped', (() => {
  const it = SURG_WHO.phases[0].items.slice(1), [a, b] = two((x, y) => { it.slice(0, 3).forEach(i => S.surgWhoTap(SURG_WHO, x, x.surg.ots[0], i.key, i.options[0][0], '2026-12-19T11:00:00.000Z')); it.slice(3).forEach(i => S.surgWhoTap(SURG_WHO, y, y.surg.ots[0], i.key, i.options[0][0], '2026-12-19T12:00:00.000Z')); });
  return both(base, a, b, m => m.surg.checks.length === 1 && Object.keys(m.surg.checks[0].items).length === 7 && m.surg.checks[0].times.signin === '2026-12-19T12:00:00.000Z');
})());
ok('sync: clearing an item on one phone removes the merged stamp', (() => {
  const full1 = J(base); SURG_WHO.phases[0].items.slice(1).forEach(i => S.surgWhoTap(SURG_WHO, full1, full1.surg.ots[0], i.key, i.options[0][0], NOW));
  const a = J(full1), b = J(full1); S.surgWhoTap(SURG_WHO, a, a.surg.ots[0], 'si_oxi', 'yes', NOW); S.surgWhoTap(SURG_WHO, b, b.surg.ots[0], 'to_team', 'yes', NOW);
  return both(full1, a, b, m => { const c = m.surg.checks[0]; return !c.items.si_oxi && c.items.to_team === 'yes' && !c.times.signin; });
})());
ok('sync: checklists created on both phones become one', (() => { const b0 = full(mk()), a = J(b0), b = J(b0); S.surgWhoTap(SURG_WHO, a, a.surg.ots[0], 'si_oxi', 'yes', NOW); S.surgWhoTap(SURG_WHO, b, b.surg.ots[0], 'si_site', 'na', NOW); return both(b0, a, b, m => m.surg.checks.length === 1 && m.surg.checks[0].items.si_oxi === 'yes' && m.surg.checks[0].items.si_site === 'na'); })());
ok('sync: operation deleted on one phone takes its orphans and entry', both(base, ...two((a, b) => { S.surgDeleteOt(a, 'a1'); b.surg.comps.push(comp('c9')); b.surg.notes.push({ id: 'n', pid: 'p1', otId: 'a1' }); b.logbook[1].notes = 'typed'; }), m => !m.surg.ots.length && !m.surg.comps.length && !m.surg.checks.length && !m.surg.notes.length && m.logbook.map(l => l.id).join() === 'direct'));
ok('sync: deleted on one phone but edited on the other stays whole', both(base, ...two((a, b) => { S.surgDeleteOt(a, 'a1'); S.surgSaveOt(b, 'a1', data({ wound: 'III' }), ctx); }), m => m.surg.ots.length === 1 && m.surg.checks.length === 1 && m.logbook.filter(l => l.otId === 'a1').length === 1));
ok('sync: deleted on one phone but signed on the other stays whole', both(base, ...two((a, b) => { S.surgDeleteOt(a, 'a1'); sign(b.logbook[1]); }), m => m.surg.ots.length === 1 && m.surg.checks.length === 1 && m.logbook.find(l => l.otId).signedBy === 'Dr K'));
ok('sync: signed entry wins over an operation edited on the other phone', both(base, ...two((a, b) => { S.surgSaveOt(a, 'a1', data({ role: 'Performed', side: 'Left', wound: 'IV' }), ctx); sign(b.logbook[1]); }), m => { const o = m.surg.ots[0], e = m.logbook.find(l => l.otId); return e.role === 'Assisted' && e.signedBy && o.role === 'Assisted' && o.side === 'Right' && o.wound === 'IV'; }));
ok('sync: logbook entry deleted by the user is not brought back', both(base, ...two(a => { a.logbook.pop(); }), m => m.logbook.length === 1 && m.surg.ots.length === 1));
const delPt = a => { a.patients = a.patients.filter(p => p.id !== 'p1'); S.surgDropPatient(a, 'p1'); a.logbook.forEach(l => { if (l.pid === 'p1') l.pid = null; }); };
ok('sync: patient deleted on one phone, records added on the other are dropped', both(base, ...two((a, b) => { delPt(a); b.surg.comps.push(comp('c1')); b.surg.notes.push({ id: 'n', pid: 'p1', otId: 'a1', findings: 'x' }); S.surgWhoTap(SURG_WHO, b, b.surg.ots[0], 'si_oxi', 'yes', NOW); S.surgSaveOt(b, 'a1', data({ notes: 'new words about the patient' }), ctx); }), m => { const o = m.surg.ots[0]; return !m.surg.comps.length && !m.surg.notes.length && !m.surg.checks.length && o.pid === '' && o.notes === '' && !m.logbook.find(l => l.otId).pid; }));
ok('sync: operation first logged on the other phone for a deleted patient stays, unlinked', both(base, ...two((a, b) => { delPt(a); S.surgSaveOt(b, 'z9', data(), ctx); }), m => { const o = m.surg.ots.find(x => x.id === 'z9'); return o && o.pid === '' && o.notes === ''; }));
ok('sync: patient lists unreadable: nothing is dropped', (() => { const [a, b] = two((x, y) => { delete y.patients; x.surg.comps.push(comp('c1')); }); const m = merge(base, a, b); return m.surg.comps.length === 1 && m.surg.ots[0].pid === 'p1'; })());
ok('sync: Medicine records of a deleted patient are dropped too (#31)', (() => { const b0 = full({ patients: [{ id: 'p1' }, { id: 'p2' }], logbook: [], med: { v: 1, rounds: [], flows: [], weights: [], charts: [], discharges: [] } }), a = J(b0), b = J(b0); a.patients = [{ id: 'p2' }]; b.med.rounds.push({ id: 'r1', pid: 'p1' }, { id: 'r2', pid: 'p2' }); b.med.charts.push({ id: 'o1', pid: 'p1', given: {} }); return both(b0, a, b, m => m.med.rounds.map(r => r.id).join() === 'r2' && !m.med.charts.length); })());
ok('sync: given times accept only valid HH:MM', JSON.stringify(box.medGivenUnion({ '2026-12-01': ['08:00', '25:00', '8:00', '<b>', 5] }, { '2026-12-01': ['09:30', '08:00'] })) === '{"2026-12-01":["08:00","09:30"]}');
ok('sync: malformed D.surg never throws and keeps the good side', [42, 'x', [1], null, {}, { ots: 'x' }, { ots: [null, 1, { id: 'a1' }], checks: { a: 1 }, comps: [{ id: 'c', pid: 'p1', otId: 5 }] }].every(bad => { const [a, b] = two((x, y) => { y.surg = bad; }); const m1 = merge(null, a, b), m2 = merge(null, b, a); return m1.surg.ots.length === 1 && m2.surg.ots.length === 1; }));
ok('sync: both sides malformed', (() => { const [a, b] = two((x, y) => { x.surg = 5; y.surg = 'q'; }); const m = merge(base, a, b); return !m.surg; })());
ok('sync: malformed nested fields and prototype keys are harmless', (() => { const a = J(base), b = J(base); a.surg.checks[0] = JSON.parse('{"id":"chk-a1","pid":"p1","otId":"a1","items":{"__proto__":{"polluted":1},"si_oxi":["x"],"si_site":"na"},"times":"x","edited":7}'); b.surg.ots[0].dx = 'zz'; b.surg.checks[0].items = [1]; return both(base, a, b, m => ({}).polluted === undefined && m.surg.checks.length === 1 && Array.isArray(m.surg.ots[0].dx)); })());
ok('sync: no surg anywhere adds no key; one side only is kept', !('surg' in merge(null, full({ patients: [], logbook: [] }), full({ patients: [], logbook: [] }))) && merge(null, full({ patients: base.patients, logbook: [] }), base).surg.ots.length === 1);
ok('sync: merging identical copies changes nothing', JSON.stringify(merge(base, base, base).surg) === JSON.stringify(J(base).surg) && JSON.stringify(merge(base, base, base).logbook) === JSON.stringify(base.logbook));
ok('sync: the local database is not edited in place', (() => { const [a, b] = two((x, y) => { S.surgSaveOt(y, 'a1', data({ role: 'Performed' }), ctx); S.surgSaveOt(x, 'a1', data({ supervisor: 'Q' }), ctx); }); const s = JSON.stringify(a); box.mergeDB(J(base), a, b); return JSON.stringify(a) === s; })());

console.log(fails ? fails + ' of ' + n + ' FAILED' : 'ALL ' + n + ' PASS');
