// Paediatrics workflows (W5 Session B, behind Beta departments + Paediatrics): gating, Beta on + Paediatrics picked in
// Settings, patient added, child profile (sex from the patient), growth point with z-scores and SVG chart, vaccine marked
// given, flowsheet row with MAP, an out-of-range highlight and totals, milestones, neonatal resuscitation with its linked
// logbook entry (role, pull from the logbook, signed lock), calculators, formulary, de-identified print, patient delete,
// reload persistence, 360×740, no console errors.
// Ports: CDP_PORT (default 9333) and APP_URL (default http://localhost:8765/). Needs a fresh Chrome profile.
import { readFileSync } from 'fs';
const DLG = readFileSync(new URL('./dlg-auto.js', import.meta.url), 'utf8');
const CDP = process.env.CDP_PORT || 9333, URL0 = process.env.APP_URL || 'http://localhost:8765/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, count = 0; const chk = (n, c) => { count++; console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) fails++; };
const list = await (await fetch(`http://127.0.0.1:${CDP}/json`)).json();
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const cb = pend.get(d.id); pend.delete(d.id); cb(d); }
  if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console: ' + d.params.args.map(a => a.value ?? a.description).join(' ')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) errs.push('EVAL: ' + (r.exceptionDetails.exception?.description || '').slice(0, 300)); return r.result?.value; };
await send('Runtime.enable'); await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}});" + DLG + ';window.print=()=>{window.__printed=(window.__printed||0)+1;window.__lastPrint=document.getElementById("print").innerHTML};' });
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
const nav = async h => { await ev(`location.hash='${h}'`); await sleep(350); };
const noHScroll = () => ev(`document.documentElement.scrollWidth <= innerWidth + 1`);
const tiles = () => ev(`$$('a.tile').map(a=>a.getAttribute('href')).join(',')`);
const unlock = async () => { await ev(`$('#pin') && ($('#pin').value='1234', ($('#unlock')||{click(){}}).click())`); await sleep(2500); };
const helpers = `window.F=(s,v)=>{const e=$(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}; window.T=s=>{const e=$(s);return e?e.textContent:''}; window.C=s=>$(s).click(); void 0`;

await send('Page.navigate', { url: URL0 }); await sleep(1800);
await ev(`$('#pin').value='1234';$('#pin2').value='1234';$('#unlock').click()`); await sleep(2500);
await ev(helpers);
chk('fresh vault: no D.paeds', await ev(`!!D && !('paeds' in D)`));

// ---- Gating ----
await nav('#/more'); chk('beta off: no Paediatrics tile', !/#\/paeds/.test(await tiles()));
await nav('#/paeds'); chk('beta off: #/paeds redirects', await ev(`location.hash==='#/more'`));
await ev(`D.settings.dept='paeds'; Store.save()`); await nav('#/paeds?s=growth'); chk('beta off + dept paeds: still redirects (Derma stays)', await ev(`location.hash==='#/more' && activeDept()==='derma'`));
await ev(`D.settings.dept='derma'; Store.save()`);
await nav('#/settings'); await ev(`$('#s_beta').click()`); await sleep(300);
await ev(`(()=>{const r=$('input[name=s_dept][value=obg]'); r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(300);
await nav('#/more'); chk('OBG: no Paediatrics tile', !/#\/paeds/.test(await tiles()) && /#\/obg/.test(await tiles()));
await nav('#/paeds?s=imm'); chk('OBG: #/paeds redirects', await ev(`location.hash==='#/more'`));
await nav('#/settings'); await ev(`(()=>{const r=$('input[name=s_dept][value=paeds]'); r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(300);
chk('Settings: Beta on, Paediatrics picked', await ev(`D.settings.betaDepts===true && activeDept()==='paeds'`));
await ev(`D.settings.residencyStart='2025-07-01'; Store.save()`);

// ---- Add a patient ----
await nav('#/add'); await ev(`F('#q_uhid','UH-77123'); F('#q_name','Baby <img src=x onerror=window.__xss=1> Testname'); C('[data-group=q_sex] [data-v=M]')`); await sleep(100);
await ev(`C('[data-act=qasave][data-then=open]')`); await sleep(700);
chk('patient added', await ev(`D.patients.length===1 && D.patients[0].sex==='M'`)); await ev(`window.PID=D.patients[0].id`);
await nav('#/more'); chk('Paediatrics: tile shown', /#\/paeds/.test(await tiles()) && !/#\/obg/.test(await tiles()));
await ev(`$$('a.tile').find(a=>a.getAttribute('href')==='#/paeds').click()`); await sleep(350);
chk('home: tiles for the eight sections', await ev(`$$('#ph_tiles a').length===8 && /Vaccines/.test(T('#ph_tiles')) && /Resuscitation/.test(T('#ph_tiles'))`));
chk('opening the screen does not create data', await ev(`!('paeds' in D)`));
chk('workflow data loaded', await ev(`!$('#pd_noflow') && typeof PAEDS_FLOW==='object'`));
chk('360px: home', await noHScroll());

// ---- Child profile ----
await ev(`F('#ph_pid', PID); C('[data-act=paedsaddkid]')`); await sleep(400);
chk('profile form: sex prefilled from the patient', await ev(`getChips('pk_sex')==='1' && /#\\/paeds\\?s=kid/.test(location.hash)`));
await ev(`F('#pk_dob', addDays(today(),1)); C('[data-act=paedsksave]')`); await sleep(150);
chk('future date of birth refused', await ev(`/future/.test(T('#toast')) && !('paeds' in D)`));
await ev(`F('#pk_dob', addDays(today(),-100)); F('#pk_ga','32'); F('#pk_bw','1600')`); await sleep(100);
chk('age preview shows chronological and corrected age', await ev(`/corrected age/.test(T('#pk_age'))`));
chk('sync would not redraw over an unsaved form', await ev(`paedsHold()===true`));
chk('360px: profile form', await noHScroll());
await ev(`C('[data-act=paedsksave]')`); await sleep(400);
chk('profile saved', await ev(`D.paeds.kids.length===1 && D.paeds.kids[0].sex===1 && D.paeds.kids[0].gaBirthWk===32 && D.paeds.kids[0].scheme==='iap'`));
chk('profile view: corrected age said on screen, name escaped, counts', await ev(`/corrected age/.test(T('#pk_head')) && !!$('#pk_corr') && !$('#pk_head img') && !window.__xss && /due|overdue/.test(T('#pk_head'))`));
chk('child print preview de-identified (age, not name or DOB)', await ev(`/Child summary/.test(T('#pd_prev')) && !new RegExp(D.paeds.kids[0].dob).test(T('#pd_prev')) && !/UH-77123|Testname/.test(T('#pd_prev')) && /CH-/.test(T('#pd_prev')) && !$('#pd_prev img')`));

// ---- Growth ----
await nav('#/paeds?s=growth&p=' + await ev('PID'));
await ev(`F('#pg_wt','400'); C('[data-act=paedsgsave]')`); await sleep(150); chk('weight 400 kg refused as a typo', await ev(`/looks wrong/.test(T('#toast')) && !D.paeds.growth.length`));
await ev(`F('#pg_wt','3.9'); F('#pg_len','52'); F('#pg_hc','35')`); await sleep(100);
chk('lying length is the default under 2 years; live z preview', await ev(`getChips('pg_meth')==='length' && /Weight-for-age z/.test(T('#pg_prev'))`));
await ev(`C('[data-act=paedsgsave]')`); await sleep(500);
chk('measurement saved', await ev(`D.paeds.growth.length===1 && D.paeds.growth[0].weightKg===3.9 && D.paeds.growth[0].method==='length'`));
chk('z-score table with centiles', await ev(`!!$('#pg_tbl') && /th/.test(T('#pg_tbl td[data-ind=wfa]')) && /[+−]?\\d\\.\\d\\d/.test(T('#pg_tbl td[data-ind=wfa]'))`));
chk('SVG charts drawn with SD curves and the point', await ev(`!!$('svg#pg_ch_wfa') && $$('#pg_ch_wfa polyline').length>=5 && $$('#pg_ch_wfa circle').length===1 && !!$('svg#pg_ch_hcfa')`));
chk('source line under each chart', await ev(`$$('[data-chart]').every(c=>/Source:/.test(c.textContent))`));
chk('360px: growth', await noHScroll());

// ---- Vaccines ----
await nav('#/paeds?s=imm&p=' + await ev('PID'));
chk('schedule drawn with statuses and next visit', await ev(`$$('#pi_list [data-dose]').length===PAEDS_FLOW.imm.schedule.length && !!$('#pi_list [data-status=overdue]') && /Next visit/.test(T('#pi_next'))`));
chk('verify-flagged items say (verify)', await ev(`PAEDS_FLOW.imm.schedule.some(i=>i.verify) ? /\\(verify\\)/.test(T('#pi_list')) : true`));
await ev(`window.DOSE=$('#pi_list [data-status=overdue]').dataset.dose; $('#pi_list [data-dose="'+DOSE+'"] details').open=true; $('#pi_list [data-dose="'+DOSE+'"] .pinote').value='left arm'; C('#pi_list [data-dose="'+DOSE+'"] [data-act=paedsigive]')`); await sleep(400);
chk('vaccine marked given', await ev(`D.paeds.imms.length===1 && D.paeds.imms[0].doseId===DOSE && D.paeds.imms[0].date===today() && $('#pi_list [data-dose="'+DOSE+'"]').dataset.status==='given'`));
chk('360px: vaccines', await noHScroll());

// ---- Flowsheet ----
await nav('#/paeds?s=flow&p=' + await ev('PID'));
chk('flowsheet: age band shown', await ev(`/Age band/.test(T('#pf_band'))`));
await ev(`F('.pfin[data-k=hr]','400'); C('[data-act=paedsfsave]')`); await sleep(150); chk('HR 400 refused (outside the field limits)', await ev(`/looks wrong/.test(T('#toast')) && !D.paeds.flows.length`));
await ev(`F('#pf_time','08:00'); F('.pfin[data-k=hr]','210'); F('.pfin[data-k=sbp]','90'); F('.pfin[data-k=dbp]','60'); F('.pfin[data-k=intake]','30'); F('.pfin[data-k=urine]','12'); F('.pfin[data-k=mode]','CPAP'); F('#pf_note','<b>recheck</b>')`); await sleep(100);
chk('live MAP and out-of-range warning before saving', await ev(`/MAP 70/.test(T('#pf_map')) && /HR 210/.test(T('#pf_live'))`));
await ev(`C('[data-act=paedsfsave]')`); await sleep(500);
chk('row saved as its own record', await ev(`D.paeds.flows.length===1 && D.paeds.flows[0].vals.hr===210 && D.paeds.flows[0].vals.mode==='CPAP' && !('map' in D.paeds.flows[0].vals)`));
chk('HR cell highlighted with text, not colour only', await ev(`(c=>!!c && /outside range/.test(c.textContent))($('#pf_tbl td.obgal[data-f=hr]')) && /Outside range: 08:00 HR 210/.test(T('#pf_alerts'))`));
chk('MAP computed in the table; note escaped', await ev(`(c=>!!c && c.textContent==='70')($('#pf_tbl td[data-map]')) && /<b>recheck<\\/b>/.test(T('#pf_tbl')) && !$('#pf_tbl b')`));
chk('totals and urine mL/kg/h with the latest weight', await ev(`T('#pf_in')==='30' && T('#pf_out')==='12' && T('#pf_bal')==='+18' && /mL\\/kg\\/h/.test(T('#pf_uo')) && /3\\.9 kg/.test(T('#pf_uo')) && /over 1 h/.test(T('#pf_uo')) && /first charted row/.test(T('#pf_hours'))`));
chk('360px: flowsheet (table scrolls inside its card)', await noHScroll());

// ---- Milestones ----
await nav('#/paeds?s=mile&p=' + await ev('PID'));
chk('milestones by domain for the corrected age', await ev(`$$('#pm_list .card').length>=1 && /corrected/.test(T('#pm_sum'))`));
await ev(`C('#pm_list [data-act=paedsmyes]')`); await sleep(400);
chk('milestone marked achieved', await ev(`D.paeds.miles.length===1 && D.paeds.miles[0].date===today()`));
chk('360px: milestones', await noHScroll());

// ---- Resuscitation with the linked logbook entry ----
await nav('#/paeds?s=resus&e=new&p=' + await ev('PID'));
chk('resus form: NRP procedure and expected role prefilled', await ev(`/resuscitation at birth/i.test(val('pr_proc')) && getChips('pr_role')==='Performed' && /Expected role/.test(T('#pr_hint')) && val('pr_pid')===PID`));
chk('procedure list limited to the neonatal resuscitation group', await ev(`[...$('#pr_proc').options].filter(o=>o.value).every(o=>paedsResusProcs(paedsPack().procedures, paedsGroups()).some(p=>p[0]===o.value))`));
await ev(`F('.prnum[data-k=apgar5]','11'); C('[data-act=paedsrsave]')`); await sleep(150); chk('APGAR 11 refused', await ev(`/APGAR/.test(T('#toast')) && !D.paeds.resus.length`));
await ev(`F('#pr_time','09:00'); F('#pr_bw','2900'); F('.prnum[data-k=apgar1]','4'); F('.prnum[data-k=apgar5]','7'); F('.prnum[data-k=apgar10]','9'); C('.prst[data-k=dry]'); F('.prtm[data-k=ppv]','09:01'); F('#pr_out','nicu'); F('#pr_sup','Dr Rao'); F('#pr_notes','Baby Testname cried late')`);
chk('360px: resus form', await noHScroll());
await ev(`C('[data-act=paedsrsave]')`); await sleep(500);
await ev(`window.RS=D.paeds.resus[0] && D.paeds.resus[0].id; window.LG=()=>D.logbook.find(l=>l.resusId===RS)`);
chk('resuscitation saved; exactly one linked logbook entry with role', await ev(`D.paeds.resus.length===1 && D.logbook.length===1 && LG().id==='resus-'+RS && LG().role==='Performed' && LG().pid===PID && /resuscitation at birth/i.test(LG().proc) && /\\[NICU: NICU admission, APGAR 4\\/7\\/9\\]/.test(LG().notes) && !/cried/.test(LG().notes) && D.paeds.resus[0].steps.ppv===true`));
chk('list row with role', await ev(`/Performed/.test(T('#pr_list')) && /NICU admission/.test(T('#pr_list'))`));
await nav('#/logbook'); chk('entry shows in the logbook', await ev(`/resuscitation at birth/i.test(T('#main'))`));
await ev(`location.hash='#/logadd?id='+encodeURIComponent(LG().id)`); await sleep(350);
chk('logbook form says the entry is linked', await ev(`/neonatal resuscitation record/.test(T('#l_resuslink')) && !!$('#l_resuslink a')`));
await ev(`C('[data-group=l_role] [data-v=Assisted]'); C('[data-act=logsave]')`); await sleep(500);
chk('logbook edit updates the record', await ev(`D.paeds.resus[0].role==='Assisted' && LG().role==='Assisted'`));
await ev(`Object.assign(LG(),{signedBy:'Dr K',signedAt:today()}); Store.save()`);
await ev(`location.hash='#/paeds?s=resus&e='+RS`); await sleep(400);
chk('signed: shared fields frozen, role chips disabled, no delete', await ev(`!!$('#pr_lock') && $('#pr_proc').disabled && $('#pr_date').disabled && $('#pr_pid').disabled && $$('#pr_rolef .chip').every(b=>b.disabled && b.getAttribute('aria-disabled')==='true') && !$('[data-act=paedsrdel]')`));
await ev(`F('.prnum[data-k=apgar10]','10'); C('[data-act=paedsrsave]')`); await sleep(400);
chk('signed: other fields still save, entry untouched', await ev(`D.paeds.resus[0].apgar10===10 && LG().role==='Assisted' && LG().signedBy==='Dr K' && /signed logbook entry unchanged/.test(T('#toast'))`));
await ev(`location.hash='#/paeds?s=resus&o='+RS`); await sleep(400);
chk('resus summary preview de-identified, free-text leak warned', await ev(`/Neonatal resuscitation record/.test(T('#pd_prev')) && !/UH-77123/.test(T('#pd_prev')) && /NRS-/.test(T('#pd_prev')) && !/09:01/.test(T('#pd_prev')) && /at 1 min/.test(T('#pd_prev'))`));
await ev(`C('[data-act=paedsprint]')`); await sleep(300);
chk('resus print de-identified: month of birth only, no full date of birth', await ev(`window.__printed===1 && !/UH-77123|Testname/.test(__lastPrint) && /De-identified/.test(__lastPrint) && /Month of birth/.test(__lastPrint) && !new RegExp(D.paeds.resus[0].date).test(__lastPrint) && new RegExp(D.paeds.resus[0].date.slice(0,7)).test(__lastPrint)`));
await ev(`C('#pd_ident')`); await sleep(300); await ev(`C('[data-act=paedsprint]')`); await sleep(300);
chk('identifiers for one print only (name escaped, full date)', await ev(`window.__printed===2 && /UH-77123/.test(__lastPrint) && new RegExp(D.paeds.resus[0].date).test(__lastPrint) && /&lt;img/.test(__lastPrint) && !$('#pd_ident').checked && paedsIdent===false && !window.__xss`));
await nav('#/paeds?s=home'); chk('leaving clears the print area', await ev(`$('#print').innerHTML===''`));
chk('home counts for the child', await ev(`$$('#ph_kids .obgli').length===1`));

// ---- Calculators and formulary ----
await nav('#/paeds?s=calc'); chk('calculator list from the pack', await ev(`$$('#pc_list a').length===Object.keys(paedsCalcs()).length`));
await nav('#/paeds?s=calc&c=HollidaySegar'); await ev(`F('.pcin[data-k=wt]','12')`); chk('Holliday-Segar result', await ev(`T('#pc_main')==='1100 mL/day' && T('#pc_band').length>20`));
await nav('#/paeds?s=calc&c=PEWS'); chk('PEWS incomplete until scored', await ev(`T('#pc_main')==='Incomplete'`));
chk('360px: calculator', await noHScroll());
await nav('#/paeds?s=form'); chk('formulary lists the pack drugs, newborn dose text only', await ev(`$$('#pfm_list details').length===paedsPack().formulary.length && /not calculated/.test(T('#pfm_list'))`));
await ev(`F('#pfm_w','12')`); chk('weight gives the child dose', await ev(`/12 kg/.test(T('#pfm_list')) && /not for newborns/.test(T('#pfm_list'))`));
chk('360px: formulary', await noHScroll());

// ---- Reload, lock, patient delete ----
await ev(`Store.flush()`); await sleep(300); await send('Page.reload'); await sleep(1800); await unlock(); await ev(helpers);
chk('reload keeps everything', await ev(`D.paeds.kids.length===1 && D.paeds.growth.length===1 && D.paeds.imms.length===1 && D.paeds.flows.length===1 && D.paeds.miles.length===1 && D.paeds.resus.length===1 && D.logbook.length===1`));
await ev(`location.hash='#/paeds?s=kid&p='+D.patients[0].id`); await sleep(400); await ev(`C('#pd_ident')`); await sleep(250); await ev(`C('[data-act=paedsprint]')`); await sleep(200);
await ev(`ACT.lock()`); await sleep(500); chk('lock clears the print area and the choice', await ev(`D===null && $('#print').innerHTML==='' && paedsIdent===false`));
await unlock(); await ev(helpers); await ev(`location.hash='#/patient/'+D.patients[0].id`); await sleep(400); await ev(`C('[data-act=delpt]')`); await sleep(600);
chk('patient delete: Paeds records go, resuscitation and logbook stay unlinked', await ev(`!D.patients.length && !D.paeds.kids.length && !D.paeds.growth.length && !D.paeds.imms.length && !D.paeds.flows.length && !D.paeds.miles.length && D.paeds.resus.length===1 && D.paeds.resus[0].pid==='' && D.paeds.resus[0].time==='' && !Object.keys(D.paeds.resus[0].stimes).length && D.paeds.resus[0].bwG===null && D.logbook.length===1 && D.logbook[0].pid===null`));
await nav('#/paeds?s=resus'); chk('resuscitations still open', await ev(`$$('#pr_list .obgli').length===1`));
await nav('#/paeds?s=resus&o=gone'); chk('missing record handled', await ev(`/no longer in the app/.test(T('#pdbody'))`));
await nav('#/paeds?s=growth&p=gone'); chk('missing child handled (picker)', await ev(`!!$('#pp_list')`));
await ev(`D.settings.betaDepts=false; Store.save()`); await nav('#/more'); chk('beta off again: tile gone, Derma active', !/#\/paeds/.test(await tiles()) && await ev(`activeDept()==='derma'`));
chk('no XSS', await ev(`!window.__xss`));
chk('no console errors', errs.length === 0); if (errs.length) console.log('ERRORS', JSON.stringify(errs));
console.log(fails ? fails + ' of ' + count + ' FAILED' : 'ALL ' + count + ' PASS'); process.exit(fails ? 1 : 0);
