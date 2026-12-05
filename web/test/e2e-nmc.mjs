// NMC core (W0 Session B, behind Beta departments): weekly sign-off locks entries, DRP, attendance, export, Beta off hides it.
// Ports: CDP_PORT (default 9333) and APP_URL (default http://localhost:8765/), like the other e2e tests.
import { readFileSync } from 'fs';
const DLG = readFileSync(new URL('./dlg-auto.js', import.meta.url), 'utf8');
const CDP = process.env.CDP_PORT || 9333, URL0 = process.env.APP_URL || 'http://localhost:8765/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const chk = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) fails++; };
const list = await (await fetch(`http://127.0.0.1:${CDP}/json`)).json();
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errs = []; // Map, not an object: CDP reply ids never become property names
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const cb = pend.get(d.id); pend.delete(d.id); cb(d); }
  if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console: ' + d.params.args.map(a => a.value ?? a.description).join(' ')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) errs.push('EVAL: ' + (r.exceptionDetails.exception?.description || '').slice(0, 300)); return r.result?.value; };
await send('Runtime.enable'); await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}});" + DLG });
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
const nav = async h => { await ev(`location.hash='${h}'`); await sleep(350); };
const noHScroll = () => ev(`document.documentElement.scrollWidth <= innerWidth + 1`);

await send('Page.navigate', { url: URL0 }); await sleep(1800);
await ev(`$('#pin').value='1234';$('#pin2').value='1234';$('#unlock').click()`); await sleep(2500);
chk('fresh vault unlocked, beta off by default', await ev(`!!D && D.settings.betaDepts===false && !('nmc' in D)`));

// ---- Beta off: no tile, route redirects ----
await nav('#/more');
chk('beta off: no NMC core tile on More', await ev(`!$('a.tile[href="#/nmc"]')`));
await nav('#/nmc'); await sleep(300);
chk('beta off: #/nmc redirects to More', await ev(`location.hash==='#/more'`));

// ---- Settings: turn Beta on, picker ----
await nav('#/settings');
chk('settings shows Beta departments card, picker hidden', await ev(`!!$('#betacard') && !$('#s_beta').checked && !$('input[name=s_dept]')`));
await ev(`$('#s_beta').click()`); await sleep(300);
chk('beta toggle saves betaDepts', await ev(`D.settings.betaDepts===true`));
chk('picker lists Derma with degree and regulator', await ev(`(()=>{const r=$('input[name=s_dept][value=derma]'); const t=r&&r.closest('label').textContent; return !!r && r.checked && /Dermatology/.test(t) && /MD/.test(t) && /National Medical Commission/.test(t)})()`));
await nav('#/more');
chk('beta on: NMC core tile shown', await ev(`!!$('a.tile[href="#/nmc"]')`));

// ---- Two logbook entries in this week, one linked to a patient ----
await ev(`D.patients.push({id:'pX',uhid:'UH-SECRET-9',name:'Ravi Secretname',buckets:['Routine']}); Store.save()`);
const wk = await ev(`weekStartOf(today())`), td = await ev(`today()`);
for (const [d, uh] of [[wk, 'UH-SECRET-9'], [td, '']]) {
  await nav('#/logadd');
  await ev(`$('#l_uhid').value='${uh}'; $('#l_date').value='${d}'; $('#l_sup').value='Dr Kavya'; $('#l_ind').value='Indication-PRIVATE'; $('[data-act=logsave]').click()`); await sleep(400);
}
chk('two entries logged', await ev(`D.logbook.length===2 && D.logbook.some(l=>l.pid==='pX')`));
await nav('#/nmc?s=log'); await sleep(200);
chk('NMC core hub renders the week as pending sign-off', await ev(`(()=>{const c=$('[data-week="${wk}"]'); return !!c && /pending sign-off/.test(c.textContent) && $$('.nmcrole',c).length===2})()`));
chk('360px: no horizontal scroll (logbook)', await noHScroll());
await ev(`(()=>{const s=$$('.nmcrole')[0]; s.value='Assisted'; s.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(200);
chk('role set from the weekly view', await ev(`D.logbook.some(l=>l.role==='Assisted')`));

// ---- Sign off the week ----
await ev(`$('[data-act=nmcsign][data-week="${wk}"]').click()`); await sleep(300);
await ev(`$('#so_by').value='Dr Kavya'; $('[data-act=nmcsignsave]').click()`); await sleep(200);
chk('sign-off refused without the confirm tick', await ev(`/Tick the box/.test($('#so_err').textContent) && !D.logbook.some(isLocked)`));
await ev(`$('#so_ok').checked=true; $('[data-act=nmcsignsave]').click()`); await sleep(400);
chk('week signed: both entries locked', await ev(`D.logbook.length===2 && D.logbook.every(isLocked) && D.nmc.signoffs.length===1 && D.nmc.signoffs[0].by==='Dr Kavya'`));
chk('week card shows signed and no role pickers', await ev(`(()=>{const c=$('[data-week="${wk}"]'); return /signed · locked/.test(c.textContent) && !$('.nmcrole',c) && !$('[data-act=nmcsign]',c)})()`));

// ---- Locked entries cannot be edited or deleted from the existing logbook screen ----
const eid = await ev(`D.logbook[0].id`);
await nav('#/logbook');
chk('logbook list marks entries signed (locked)', await ev(`/signed \\(locked\\)/.test($('main').textContent)`));
await nav(`#/logadd?id=${eid}`);
chk('edit screen is read-only for a locked entry', await ev(`!$('[data-act=logsave]') && !$('[data-act=logdel]') && /locked/.test($('main').textContent)`));
const before = await ev(`JSON.stringify(D.logbook)`);
await ev(`(async()=>{ document.body.insertAdjacentHTML('beforeend','<input id="l_proc" value="Hacked"><input id="l_date" value="2020-01-01">'); ACT.logsave({dataset:{id:'${eid}',vid:'',pid:''}}); window.__dlgDefault=true; await ACT.logdel({dataset:{id:'${eid}'}}); $('#l_proc').remove(); $('#l_date').remove(); })()`); await sleep(500);
chk('save and delete are blocked for a locked entry', await ev(`JSON.stringify(D.logbook)`) === before);

// ---- DRP posting ----
await nav('#/nmc?s=drp');
await ev(`$('#dr_place').value='District Hospital, Medak'; $('#dr_from').value='2026-01-01'; $('#dr_to').value='2026-01-31'; $('#dr_act').value='OPD, camps'; $('[data-act=nmcdrpadd]').click()`); await sleep(400);
chk('DRP posting saved, progress 31 / 90 days', await ev(`D.nmc.drp.length===1 && $('#drpdays').textContent==='31 / 90 days'`));
await ev(`$('#dr_place').value='Bad'; $('#dr_from').value='2026-02-10'; $('#dr_to').value='2026-02-01'; $('[data-act=nmcdrpadd]').click()`); await sleep(300);
chk('DRP rejects reversed dates', await ev(`D.nmc.drp.length===1`));
chk('360px: no horizontal scroll (DRP)', await noHScroll());

// ---- Attendance month ----
await nav('#/nmc?s=att');
await ev(`$('#at_month').value='2026-11'; $('#at_work').value='25'; $('#at_pres').value='19'; $('#at_leave').value='2'; $('[data-act=nmcattadd]').click()`); await sleep(400);
chk('attendance % shown (76%) with the 80% warning', await ev(`/76%/.test($('#attpct').textContent) && /Below 80%/.test($('main .warn').textContent)`));
await ev(`$('#at_month').value='2026-11'; $('#at_work').value='25'; $('#at_pres').value='23'; $('[data-act=nmcattadd]').click()`); await sleep(400);
chk('same month updates instead of duplicating (92%)', await ev(`D.nmc.attendance.length===1 && /92%/.test($('#attpct').textContent)`));
chk('360px: no horizontal scroll (attendance)', await noHScroll());

// ---- Competency + course + academics ----
await nav('#/nmc?s=comp');
await ev(`(()=>{const s=$('select[data-comp][data-k=level]'); s.value=s.options[s.options.length-1].value; s.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(200);
chk('competency level saved with date auto-filled', await ev(`(()=>{const r=Object.values(D.nmc.competencies)[0]; return !!r && !!r.level && r.date===today()})()`));
chk('competencies carry the verify-with-curriculum badge', await ev(`/verify with curriculum/.test($('main').textContent)`));
await nav('#/nmc?s=courses');
chk('required courses from the regulator rules (RM, ethics, BCLS/ACLS)', await ev(`['nmc-rm','nmc-ethics','nmc-bcls'].every(k=>!!$('input[data-course="'+k+'"]'))`));
await ev(`(()=>{const i=$('input[data-course="nmc-rm"][data-k=done]'); i.value='2026-03-01'; i.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(300);
chk('course done date saved', await ev(`D.nmc.courses['nmc-rm'].done==='2026-03-01'`));
await nav('#/nmc?s=acad');
await ev(`$('#ac_type').value='Poster'; $('#ac_title').value='=cmd|calc'; $('#ac_fac').value='Dr Rao'; $('[data-act=nmcacadadd]').click()`); await sleep(300);
chk('academic activity saved, eligibility ticked', await ev(`D.nmc.academics.length===1 && /poster, podium presentation or paper is recorded/.test($('main').textContent)`));

// ---- Future dates are refused in code (max=today is only a hint) ----
const fut = await ev(`addDays(today(),3)`), futM = await ev(`addDays(today().slice(0,7)+'-01',40).slice(0,7)`);
await nav('#/nmc?s=acad');
await ev(`$('#ac_date').value='${fut}'; $('#ac_title').value='Future seminar'; $('[data-act=nmcacadadd]').click()`); await sleep(300);
chk('academics: future date refused', await ev(`D.nmc.academics.length===1 && /future/.test($('#toast').textContent)`));
await nav('#/nmc?s=assess');
await ev(`$('#as_date').value='${fut}'; $('#as_term').value='T9'; $('[data-act=nmcassessadd]').click()`); await sleep(300);
chk('assessments: future date refused', await ev(`D.nmc.assessments.length===0`));
await nav('#/nmc?s=att');
await ev(`$('#at_month').value='${futM}'; $('#at_work').value='20'; $('#at_pres').value='20'; $('[data-act=nmcattadd]').click()`); await sleep(300);
chk('attendance: future month refused', await ev(`D.nmc.attendance.length===1 && !D.nmc.attendance.some(r=>r.month==='${futM}')`));
await nav('#/nmc?s=courses');
await ev(`(()=>{const i=$('input[data-course="nmc-rm"][data-k=done]'); i.value='${fut}'; i.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(300);
chk('course: future done date refused, old date kept', await ev(`D.nmc.courses['nmc-rm'].done==='2026-03-01' && $('input[data-course="nmc-rm"][data-k=done]').value==='2026-03-01'`));
await nav('#/nmc?s=comp');
const cid = await ev(`Object.keys(D.nmc.competencies)[0]`);
await ev(`(()=>{const i=$('input[data-comp="${cid}"][data-k=date]'); i.value='${fut}'; i.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(300);
chk('competency: future date refused', await ev(`D.nmc.competencies['${cid}'].date===today()`));

// ---- Export ----
await ev(`window.__dl=null; window.download=async(b,n)=>{ window.__dl={n, t: await b.text()} }`);
await nav('#/nmc?s=export');
await ev(`$('[data-act=nmccsv]').click()`); await sleep(500);
const csv = await ev(`window.__dl && window.__dl.t`), csvName = await ev(`window.__dl && window.__dl.n`);
chk('CSV export ran', !!csv && /^NMC-core-record-\d{4}-\d\d-\d\d\.csv$/.test(csvName || ''));
chk('CSV has all sections and the sign-off', !!csv && ['WEEKLY E-LOGBOOK', 'SUPERVISOR SIGN-OFFS', 'COMPETENCIES', 'DISTRICT RESIDENCY PROGRAMME', 'ATTENDANCE AND LEAVE', 'ACADEMIC ACTIVITIES', 'FORMATIVE ASSESSMENTS', 'REQUIRED COURSES', 'Dr Kavya', 'District Hospital, Medak'].every(s => csv.includes(s)));
chk('CSV has no patient UHID, name or indication', !!csv && !/UH-SECRET-9|Secretname|Indication-PRIVATE/.test(csv));
chk('CSV neutralises formula-looking text', !!csv && csv.includes("'=cmd|calc"));
await ev(`window.print=()=>{window.__printed=1}; $('[data-act=nmcprint]').click()`); await sleep(300);
chk('printable report built with regulator citation, no patient ids', await ev(`window.__printed===1 && /NMC core record/.test($('#print').textContent) && /PGMER-2023/.test($('#print').textContent) && !/UH-SECRET-9|Secretname/.test($('#print').innerHTML)`));
await ev(`$('#print').innerHTML=''`);
await nav('#/nmc');
chk('overview renders all section rows', await ev(`$$('main a.pg').length===7 && /31 \\/ 90 days/.test($('main').textContent)`));
chk('360px: no horizontal scroll (overview)', await noHScroll());

// ---- Reopen keeps an audit trail ----
await nav('#/nmc?s=log');
await ev(`window.__dlgDefault=true; $('[data-act=nmcreopen]').click()`); await sleep(500);
chk('reopen unlocks the week and marks the sign-off reopened', await ev(`!D.logbook.some(isLocked) && !!D.nmc.signoffs[0].reopened`));

// ---- Beta off: back to the usual app ----
await nav('#/settings');
await ev(`$('#s_beta').click()`); await sleep(300);
chk('beta off saved, picker hidden', await ev(`D.settings.betaDepts===false && !$('input[name=s_dept]')`));
await nav('#/more');
chk('beta off: tile hidden again', await ev(`!$('a.tile[href="#/nmc"]') && $$('a.tile.hl').length===10`));
await nav('#/nmc'); await sleep(300);
chk('beta off: route redirects again', await ev(`location.hash==='#/more'`));
await ev(`Store.flush()`); await sleep(300);
chk('data kept after turning Beta off', await ev(`D.nmc.drp.length===1 && D.nmc.attendance.length===1`));

chk('no console errors or exceptions', errs.length === 0);
console.log('ERRORS', JSON.stringify(errs));
console.log(fails ? fails + ' FAILED' : 'all passed');
process.exit(fails ? 1 : 0);
