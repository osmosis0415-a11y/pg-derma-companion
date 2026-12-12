// General Medicine workflows (W2 Session B, behind Beta departments + Medicine): calculators (GCS incl. intubated, CURB-65),
// formulary display, ward round with ICD-10, ICU flowsheet (MAP, fluid balance), drug chart, de-identified discharge print,
// logbook with Medicine procedures, Beta off / Derma unchanged, 360 px no h-scroll, no console errors.
// Ports: CDP_PORT (default 9333) and APP_URL (default http://localhost:8765/). Needs a fresh Chrome profile.
import { readFileSync } from 'fs';
const DLG = readFileSync(new URL('./dlg-auto.js', import.meta.url), 'utf8');
const CDP = process.env.CDP_PORT || 9333, URL0 = process.env.APP_URL || 'http://localhost:8765/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const chk = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) fails++; };
const list = await (await fetch(`http://127.0.0.1:${CDP}/json`)).json();
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const cb = pend.get(d.id); pend.delete(d.id); cb(d); }
  if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console: ' + d.params.args.map(a => a.value ?? a.description).join(' ')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) errs.push('EVAL: ' + (r.exceptionDetails.exception?.description || '').slice(0, 300)); return r.result?.value; };
await send('Runtime.enable'); await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}});" + DLG + ';window.print=()=>{window.__printed=(window.__printed||0)+1};' });
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
const nav = async h => { await ev(`location.hash='${h}'`); await sleep(350); };
const noHScroll = () => ev(`document.documentElement.scrollWidth <= innerWidth + 1`);
const tiles = () => ev(`$$('a.tile').map(a=>a.getAttribute('href')).join(',')`);
const setv = (sel, v) => ev(`(()=>{const e=$('${sel}'); e.value=${JSON.stringify(v)}; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true}))})()`);

await send('Page.navigate', { url: URL0 }); await sleep(1800);
await ev(`$('#pin').value='1234';$('#pin2').value='1234';$('#unlock').click()`); await sleep(2500);
chk('fresh vault, beta off, no D.med', await ev(`!!D && D.settings.betaDepts===false && !('med' in D)`));

// ---- Beta off: no tile, route redirects ----
await nav('#/more'); const tilesDerma = await tiles();
chk('beta off: no Medicine tile', !/#\/med/.test(tilesDerma));
await nav('#/med?s=calc'); await sleep(200);
chk('beta off: #/med redirects to More', await ev(`location.hash==='#/more'`));
await nav('#/logadd');
const dermaProcs = await ev(`$$('#l_proc option').map(o=>o.value).join('|')`);
chk('beta off: logbook offers Derma procedures, no role hint', dermaProcs.length > 20 && !/Pleural tap/.test(dermaProcs) && await ev(`!$('#l_rolehint')`));

// ---- Derma baselines (Q7 / Q9) ----
await ev(`D.formulary.push({id:'t_eq',name:'Testdrug equal',cls:'Test',kg:[2,2],per:'mg/kg/day',max:'<b>9</b>',adult:'x'}); Store.save()`);
await nav('#/formulary');
chk('Q9: Derma formulary card shows "2 mg/kg/day", not "2–2"; max escaped', await ev(`(()=>{const t=$('#main').textContent; return /Weight-based: 2 mg[/]kg[/]day/.test(t) && !/2–2 mg/.test(t) && !$('#main details.drug b b')})()`));
await ev(`D.formulary=D.formulary.filter(d=>d.id!=='t_eq'); Store.save()`);
await nav('#/targets'); const dermaTargets = await ev(`$('#main').innerHTML`);
await ev(`ACT.logpdf()`); const dermaLogHead = await ev(`$('#print h1').textContent`); await ev(`$('#print').innerHTML=''; window.__printed=0`);
const dermaHomeTgt = await ev(`logProcs().reduce((a,p)=>a+(procTarget(p[0])||0),0)`);
chk('Derma baseline: targets list Derma procedures, header MD Dermatology', /Dermatology/.test(dermaLogHead) && !/Pleural tap/.test(dermaTargets) && dermaHomeTgt > 0);

// ---- Beta on, Derma selected: still no Medicine tile ----
await nav('#/settings'); await ev(`$('#s_beta').click()`); await sleep(300);
await nav('#/more');
chk('beta on + Derma: no Medicine tile', !/#\/med/.test(await tiles()) && /#\/nmc/.test(await tiles()));
await nav('#/med'); await sleep(200);
chk('beta on + Derma: #/med redirects', await ev(`location.hash==='#/more'`));

// ---- Pick Medicine ----
await nav('#/settings');
await ev(`(()=>{const r=$('input[name=s_dept][value=medicine]'); r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(300);
chk('Medicine selected', await ev(`activeDept()==='medicine'`));
await nav('#/more');
chk('Medicine tile shown next to NMC core', await ev(`(()=>{const h=$$('a.tile').map(a=>a.getAttribute('href')); return h.indexOf('#/med')===h.indexOf('#/nmc')+1})()`));
await ev(`$('a.tile[href="#/med"]').click()`); await sleep(400);
chk('hub opens on Calculators with 11 calculators', await ev(`location.hash.startsWith('#/med') && $$('#medbody .li').length===11`));
chk('360px: no h-scroll (calculators)', await noHScroll());
await nav('#/med?s=calc&c=constructor'); await sleep(100);
chk('Q3: c=constructor falls back to the list', await ev(`location.hash.includes('c=constructor') && $$('#medbody .li').length===11`));
await nav('#/med?s=calc&c=__proto__'); await sleep(100);
chk('Q3: c=__proto__ falls back to the list', await ev(`$$('#medbody .li').length===11`));
await nav('#/med?s=calc&c=ChildPugh');
await setv('.mcin[data-k=bili]', '-2');
chk('Q8: Child-Pugh rejects negative value, no score', await ev(`/negative/.test($('#mc_score').textContent) && !/[/] 15/.test($('#mc_res').textContent)`));
await setv('.mcin[data-k=bili]', '2.5'); await setv('.mcin[data-k=alb]', '30'); await setv('.mcin[data-k=inr]', '1.8');
chk('Q8: albumin 30 warns "enter g/dL", score still shown', await ev(`/g[/]dL/.test($('#mc_warn').textContent) && /[/] 15/.test($('#mc_score').textContent)`));
await setv('.mcin[data-k=bili]', '85');
chk('Q8: bilirubin 85 warns µmol/L', await ev(`/µmol[/]L/.test($('#mc_warn').textContent)`));

// ---- GCS ----
await nav('#/med?s=calc&c=GCS');
await setv('.mcin[data-k=e]', '3'); await setv('.mcin[data-k=v]', '4'); await setv('.mcin[data-k=m]', '5');
chk('GCS E3 V4 M5 = 12, Moderate, source shown', await ev(`$('#mc_score').textContent==='GCS E3 V4 M5 = 12' && /Moderate/.test($('#mc_band').textContent) && /4136544/.test($('#mcform').textContent)`));
await ev(`$('#mc_intub').click()`); await sleep(100);
chk('GCS intubated: E3 VT M5, verbal disabled, no total/band number', await ev(`$('#mc_score').textContent==='GCS E3 VT M5' && $('.mcin[data-k=v]').disabled && !/= \\d|Severe|Moderate|Mild/.test($('#mc_res').textContent)`));
await ev(`$('#mc_intub').click()`); await setv('.mcin[data-k=v]', '');
chk('GCS with verbal unscored: Incomplete, no total', await ev(`/Incomplete/.test($('#mc_score').textContent) && !/= \\d/.test($('#mc_score').textContent)`));

// ---- CURB-65 ----
await nav('#/med?s=calc&c=CURB65');
await ev(`['c','r','a'].forEach(k=>$('.mcin[data-k='+k+']').click())`); await sleep(100);
chk('CURB-65 = 3 / 5, high severity', await ev(`$('#mc_score').textContent==='3 / 5' && /High severity/.test($('#mc_band').textContent) && /12728155/.test($('#mcform').textContent)`));

// ---- Formulary ----
await nav('#/med?s=form');
await setv('#mf_q', 'artesunate (iv');
chk('formulary: artesunate shows 2.4 mg/kg, not 2.4–2.4', await ev(`(()=>{const t=$('#mf_list').textContent; return /2\\.4 mg\\/kg\\/dose/.test(t) && !/2\\.4–2\\.4/.test(t)})()`));
await setv('#mf_q', 'alteplase'); await setv('#mf_w', '120');
chk('formulary: alteplase max 90 mg total, capped at 120 kg', await ev(`(()=>{const t=$('#mf_list').textContent; return /max 90 mg total/.test(t) && /120 kg → 90 mg/.test(t) && /Source:/.test(t)})()`));
chk('360px: no h-scroll (formulary)', await noHScroll());

// ---- Add a patient through Quick add ----
await nav('#/add');
await ev(`$('#q_uhid').value='UH-MED-4471'; $('#q_name').value='Ramesh Secretname'; $('#q_age').value='61'; $('[data-group=q_sex] .chip[data-v=M]').click(); $('[data-act=qasave][data-then=open]').click()`); await sleep(700);
const pid = await ev(`(D.patients.find(p=>p.uhid==='UH-MED-4471')||{}).id`);
chk('patient added', !!pid);

// ---- Calculator result attached to ward round ----
await nav('#/med?s=calc&c=CURB65');
await ev(`['c','u'].forEach(k=>$('.mcin[data-k='+k+']').click()); $('#m_apid').value='${pid}'; $('[data-act=medcalcattach]').click()`); await sleep(300);
chk('CURB-65 attached to today\'s ward-round note', await ev(`D.med.rounds.length===1 && /CURB-65.*: 2/.test(D.med.rounds[0].scores[0])`));

// ---- Ward round ----
await nav('#/med?s=round');
await ev(`(()=>{const s=$('#m_pid'); s.value='${pid}'; s.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(400);
chk('patient picker shows UHID and name, pid in route', await ev(`location.hash.includes('p=${pid}') && /UH-MED-4471 · Ramesh Secretname/.test($('#m_pid').selectedOptions[0].textContent)`));
await ev(`$('#mr_s').value='Fever 3 days, cough'; $('#mr_hr').value='108'; $('#mr_sbp').value='90'; $('#mr_dbp').value='120'`);
await ev(`$('[data-act=medrsave]').click()`); await sleep(200);
chk('ward round refuses DBP ≥ SBP', await ev(`D.med.rounds.length===1 && /lower/.test($('#toast').textContent)`));
await ev(`$('#mr_dbp').value='60'; $('#mr_spo2').value='91'; $('#mr_temp').value='38.6'`);
await ev(`(()=>{const s=$('#m_dxs'); s.value=[...s.options].find(o=>/Community-acquired pneumonia/.test(o.textContent)).value; $('[data-act=meddxadd]').click()})()`);
chk('diagnosis chip shows ICD-10 J18.9', await ev(`/ICD-10 J18\\.9/.test($('#m_dxl').textContent)`));
await ev(`$('#mr_a').value='CAP, CURB-65 2'; $('#mr_p').value='IV ceftriaxone + azithromycin'; $('[data-act=medrsave]').click()`); await sleep(500);
chk('ward-round note saved with ICD-10 dx and vitals', await ev(`(()=>{const r=D.med.rounds.find(x=>x.a==='CAP, CURB-65 2'); return !!r && r.dx[0].icd10==='J18.9' && r.o.hr===108 && r.o.dbp===60})()`));
chk('notes list shows MAP and ICD code', await ev(`/MAP 70/.test($('#mr_list').textContent) && /J18\\.9/.test($('#mr_list').textContent)`));
chk('360px: no h-scroll (ward round)', await noHScroll());

// ---- ICU flowsheet ----
await nav(`#/med?s=flow&p=${pid}`);
await setv('#mf_kg', '60'); await ev(`$('[data-act=medkg]').click()`); await sleep(400);
const row = async (t, o) => { await ev(`$('#mf_time').value='${t}'; ${Object.entries(o).map(([k, v]) => `$('#mf_${k}').value='${v}';`).join('')} $('[data-act=medfadd]').click()`); await sleep(400); };
await row('00:00', { hr: 110, sbp: 90, dbp: 60, spo2: 92, intake: 500, uo: 100 });
await ev(`$('#mf_time').value='01:00'; $('#mf_uo').value='-20'; $('[data-act=medfadd]').click()`); await sleep(200);
chk('flowsheet rejects negative urine output', await ev(`D.med.flows.length===1 && /negative/.test($('#toast').textContent)`));
await ev(`$('#mf_uo').value='9999'; $('[data-act=medfadd]').click()`); await sleep(200);
chk('flowsheet rejects absurd value', await ev(`D.med.flows.length===1 && /looks wrong/.test($('#toast').textContent)`));
await ev(`$('#mf_uo').value=''`);
await row('00:30', { hr: 96, sbp: 120, dbp: 80, intake: 1000, uo: 200, vent: 'SIMV', peep: 5 });
chk('flowsheet: 2 rows, MAP auto-computed 70 and 93', await ev(`D.med.flows.length===2 && (()=>{const m=$$('#mf_tbl tbody tr').map(r=>r.cells[3].textContent); return m.join()==='70,93'})()`));
chk('flowsheet: fluid balance +1200 ml, ml/kg/h shown', await ev(`$('#mf_bal').textContent==='+1200 ml' && $('#mf_in').textContent==='1500 ml' && /ml\\/kg\\/h/.test($('#mf_uokg').textContent)`));
chk('flowsheet table scrolls inside its card; no page h-scroll at 360px', await noHScroll() && await ev(`$('.medscroll').scrollWidth > $('.medscroll').clientWidth`));

// ---- Drug chart ----
await nav(`#/med?s=chart&p=${pid}`);
await ev(`$('#mo_f').value='m_ctx'; $('#mo_dose').value='2 g'; $('#mo_route').value='IV'; $('#mo_freq').value='OD'; $('[data-act=medoadd]').click()`); await sleep(400);
await ev(`$('#mo_f').value=''; $('#mo_drug').value='Paracetamol'; $('#mo_dose').value='650 mg'; $('#mo_route').value='PO'; $('#mo_freq').value='SOS'; $('[data-act=medoadd]').click()`); await sleep(400);
await ev(`$('#mo_drug').value='Bad'; $('#mo_dose').value='1'; $('#mo_start').value='2026-12-10'; $('#mo_stop').value='2026-12-01'; $('[data-act=medoadd]').click()`); await sleep(200);
chk('drug chart: 2 orders, stop-before-start refused', await ev(`D.med.charts.length===2`));
await ev(`$('#mo_active [data-act=medgive]').click()`); await sleep(300);
chk('administration tick recorded for today', await ev(`D.med.charts.some(o=>(o.given[today()]||[]).length===1) && /Given today: \\d\\d:\\d\\d/.test($('#mo_active').textContent)`));
await ev(`$$('#mo_active .li').find(l=>/Paracetamol/.test(l.textContent)).querySelector('[data-act=medostop]').click()`); await sleep(300);
chk('stopped order moves to Stopped list', await ev(`/Paracetamol/.test($('#mo_stopped').textContent) && !/Paracetamol/.test($('#mo_active').textContent) && /Ceftriaxone 2 g IV OD/.test($('#mo_active').textContent)`));
await ev(`$('#mo_f').value=''; $('#mo_drug').value='Enoxaparin'; $('#mo_dose').value='40 mg'; $('#mo_start').value=addDays(today(),2); $('#mo_stop').value=''; $('[data-act=medoadd]').click()`); await sleep(400);
chk('Q6: future-start order is Scheduled, no Given button', await ev(`/Enoxaparin/.test($('#mo_sched').textContent) && !$('#mo_sched [data-act=medgive]') && !/Enoxaparin/.test($('#mo_active').textContent)`));
await ev(`ACT.medgive({dataset:{id:D.med.charts.find(o=>o.drug==='Enoxaparin').id}})`); await sleep(300);
chk('Q6: scheduled order cannot be ticked Given', await ev(`Object.keys(D.med.charts.find(o=>o.drug==='Enoxaparin').given).length===0 && /not started/.test($('#toast').textContent)`));
chk('360px: no h-scroll (drug chart)', await noHScroll());

// ---- Discharge summary ----
await nav(`#/med?s=dis&p=${pid}`);
chk('discharge pre-fills dx from ward round and meds from active orders', await ev(`/J18\\.9/.test($('#m_dxl').textContent) && $('#md_meds').value==='Ceftriaxone 2 g IV OD'`));
await ev(`$('#md_adm').value='2099-01-01'; $('[data-act=mdprev]').click()`); await sleep(200);
chk('future admission date refused', await ev(`/future/.test($('#toast').textContent) && $('#md_prev').hidden`));
await ev(`$('#md_adm').value=addDays(today(),-5); $('#md_dis').value=addDays(today(),-6); $('[data-act=mdprev]').click()`); await sleep(200);
chk('discharge before admission refused', await ev(`/before admission/.test($('#toast').textContent)`));
await ev(`$('#md_dis').value=addDays(today(),1); $('[data-act=mdprev]').click()`); await sleep(200);
chk('Q4: future discharge date refused', await ev(`/Discharge date cannot be in the future/.test($('#toast').textContent)`));
await ev(`$('#md_dis').value=today(); $('[data-act=medpick]').click()`);
chk('ward-round assessment inserted from pick-list', await ev(`/CAP, CURB-65 2/.test($('#md_course').value)`));
await ev(`$('#md_course').value+='\\nImproved on IV antibiotics.'; $('#md_inv').value='CXR: right lower lobe consolidation'; $('#md_adv').value='Complete antibiotics'; $('#md_fu').value='OPD 1 week'; $('[data-act=mdprev]').click()`); await sleep(300);
chk('preview: de-identified by default (age/sex + ref, no name/UHID)', await ev(`(()=>{const t=$('#md_prev').textContent; return /61 y \\/ M/.test(t) && /Reference/.test(t) && /Draft/.test(t) && /J18\\.9/.test(t) && !/Secretname|UH-MED-4471/.test($('#md_prev').innerHTML)})()`));
await ev(`$('[data-act=mdprint]').click()`); await sleep(200);
chk('print: de-identified', await ev(`window.__printed===1 && /Discharge summary/.test($('#print').textContent) && !/Secretname|UH-MED-4471/.test($('#print').innerHTML)`));
await ev(`$('#md_ident').click()`); await sleep(400);
await ev(`$('[data-act=mdprint]').click()`); await sleep(200);
chk('include identifiers (confirmed): print shows name + UHID', await ev(`window.__printed===2 && /Ramesh Secretname/.test($('#print').textContent) && /UH-MED-4471/.test($('#print').textContent)`));
chk('S5: identifiers switched off again after the print (checkbox unchecked)', await ev(`!$('#md_ident').checked && /De-identified by default/.test($('#md_identhint').textContent)`));
await ev(`window.dispatchEvent(new Event('afterprint'))`); await sleep(1700); // clear is delayed 1.5 s so mobile print dialogs capture the page first
chk('S2: #print cleared after printing', await ev(`$('#print').innerHTML===''`));
await ev(`window.__dlgQueue=[false]; $('#md_adv').value='Review: UH-MED-4471 in OPD'; $('[data-act=mdprint]').click()`); await sleep(400);
chk('S3: name in free text + identifiers off → asks, cancel = no print', await ev(`window.__printed===2 && $('#print').innerHTML===''`));
await ev(`window.__dlgQueue=[true]; $('#md_adv').value='Ramesh Secretname to review in OPD'; $('[data-act=mdprint]').click()`); await sleep(400);
chk('S3: confirmed print does not claim "De-identified copy"', await ev(`window.__printed===3 && !/De-identified copy/.test($('#print').textContent) && /may identify/.test($('#print').textContent)`));
await ev(`window.dispatchEvent(new Event('afterprint')); $('#md_adv').value='Complete antibiotics'`); await sleep(100);
await ev(`$('[data-act=mdsave]').click()`); await sleep(500);
chk('discharge saved', await ev(`D.med.discharges.length===1 && D.med.discharges[0].dx[0].icd10==='J18.9' && /Improved/.test(D.med.discharges[0].course)`));
chk('identifier opt-in reset after save (new record view)', await ev(`!$('#md_ident').checked`));
await ev(`$('#md_ident').click()`); await sleep(400);
await nav('#/more'); await nav(`#/med?s=dis&p=${pid}&e=${await ev(`D.med.discharges[0].id`)}`);
chk('identifier opt-in reset after leaving the route', await ev(`!$('#md_ident').checked`));
await ev(`$('[data-act=mdprint]').click()`); await sleep(200);
chk('print after return is de-identified again, with DS- reference', await ev(`!/Secretname|UH-MED-4471/.test($('#print').innerHTML) && /DS-[A-Z0-9]{6}/.test($('#print').textContent)`));
await ev(`window.dispatchEvent(new Event('afterprint'))`);
await ev(`$('#md_ident').click()`); await sleep(400);
chk('S5: identifiers ticked on the saved summary', await ev(`$('#md_ident').checked`));
await ev(`$('[data-act=mdsave]').click()`); await sleep(400);
chk('S5: saving an edit switches identifiers off', await ev(`!$('#md_ident').checked`));
await ev(`$('[data-act=mdprint]').click()`); await sleep(200);
chk('S5: next print after the edit is de-identified', await ev(`!/Secretname|UH-MED-4471/.test($('#print').innerHTML)`));
await nav('#/more');
chk('S2: leaving the route clears the discharge print', await ev(`$('#print').innerHTML===''`));
chk('360px: no h-scroll (discharge)', await noHScroll());
chk('no patient data in the URL', await ev(`!/Secretname|UH-MED|4471/.test(location.href)`));

// ---- Logbook uses Medicine procedures with P/A/O ----
await nav('#/logadd');
chk('logbook offers Medicine procedures + expected role hint', await ev(`[...$('#l_proc').options].some(o=>o.value==='Pleural tap') && (()=>{const s=$('#l_proc'); s.value='Pleural tap'; s.dispatchEvent(new Event('change')); return /Expected role for this procedure: Performed/.test($('#l_rolehint').textContent)})()`));
await ev(`$('[data-group=l_role] .chip[data-v=Assisted]').click(); $('#l_sup').value='Dr Rao'; $('[data-act=logsave]').click()`); await sleep(400);
chk('logbook entry saved with role Assisted and Medicine category', await ev(`D.logbook.some(l=>l.proc==='Pleural tap' && l.role==='Assisted' && l.cat && l.cat!=='Other')`));
await nav('#/targets');
chk('Q7: targets list Medicine procedures', await ev(`/Pleural tap/.test($('#main').textContent) && $('#main').innerHTML !== ${JSON.stringify('')}`) && (await ev(`$('#main').innerHTML`)) !== dermaTargets);
await ev(`ACT.logpdf()`);
chk('Q7: logbook print header + summary use the Medicine pack', await ev(`/MD General Medicine/.test($('#print h1').textContent) && !/Dermatology/.test($('#print h1').textContent) && /Pleural tap/.test($('#print').textContent) && /Head of Department/.test($('#print .sig').textContent)`));
await ev(`$('#print').innerHTML=''`);
chk('Q7: Excel summary rows use pack categories', await ev(`(()=>{const r=logSummary().find(x=>x[0]==='Pleural tap'); return !!r && r[1]!=='Other'})()`));
chk('Q7: Home progress target uses the pack (no Derma targets)', await ev(`logProcs().reduce((a,p)=>a+(procTarget(p[0])||0),0)`) !== dermaHomeTgt);

// ---- Back to Derma: unchanged ----
await nav('#/settings');
await ev(`(()=>{const r=$('input[name=s_dept][value=derma]'); r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(300);
await nav('#/more');
chk('Derma again: tiles = original + existing Beta tiles (NMC core, Thesis Studio) only', (await tiles()) === tilesDerma.replace('#/logbook,', '#/logbook,#/nmc,').replace('#/thesis,', '#/thesis,#/studio,'));
chk('Derma again: no Medicine tile', !/#\/med/.test(await tiles()));
await nav('#/med'); await sleep(200);
chk('Derma again: #/med redirects', await ev(`location.hash==='#/more'`));
await nav('#/logadd');
chk('Derma again: logbook procedures identical to before', (await ev(`$$('#l_proc option').map(o=>o.value).join('|')`)) === dermaProcs);
await nav('#/targets');
chk('Q7: Derma targets page byte-identical to before', (await ev(`$('#main').innerHTML`)) === dermaTargets);
await ev(`ACT.logpdf()`);
chk('Q7: Derma logbook print header/signatures identical', (await ev(`$('#print h1').textContent`)) === dermaLogHead);
await ev(`$('#print').innerHTML=''`);
chk('Q7: Derma Home target identical', (await ev(`logProcs().reduce((a,p)=>a+(procTarget(p[0])||0),0)`)) === dermaHomeTgt);
await nav('#/settings'); await ev(`$('#s_beta').click()`); await sleep(300);
await nav('#/more');
chk('Beta off again: tiles identical to the original Derma app', (await tiles()) === tilesDerma);
chk('Medicine data kept while hidden', await ev(`D.med.rounds.length===2 && D.med.flows.length===2`));

// ---- S1: deleting a patient removes their Medicine records ----
await ev(`window.__dlgQueue=[true]; ACT.delpt({dataset:{id:'${pid}'}})`); await sleep(800);
chk('S1: patient deleted with all Medicine records', await ev(`!P('${pid}') && ['rounds','flows','weights','charts','discharges'].every(k=>D.med[k].every(r=>r.pid!=='${pid}')) && D.med.rounds.length===0`));
// ---- S2: lock clears #print ----
await ev(`$('#print').innerHTML='<p>left over</p>'; lockApp()`); await sleep(800);
chk('S2: locking clears #print', await ev(`$('#print').innerHTML===''`));
console.log('ERRORS', JSON.stringify(errs));
chk('no console errors', errs.length === 0);
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
