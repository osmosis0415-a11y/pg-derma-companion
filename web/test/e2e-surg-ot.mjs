// General Surgery workflows (W3 Session B, behind Beta departments + Surgery): gating, OT log with the linked logbook entry,
// signed-entry locking, complications, WHO checklist, operation note (de-identified print), calculators, formulary,
// patient delete, 360 px, reload persistence, no console errors.
// Ports: CDP_PORT (default 9333) and APP_URL (default http://localhost:8765/). Needs a fresh Chrome profile.
// Optional SHOT_DIR: saves a 360 px screenshot of each tab there.
import { readFileSync, writeFileSync } from 'fs';
const DLG = readFileSync(new URL('./dlg-auto.js', import.meta.url), 'utf8');
const CDP = process.env.CDP_PORT || 9333, URL0 = process.env.APP_URL || 'http://localhost:8765/', SHOTS = process.env.SHOT_DIR || '';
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
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
const nav = async h => { await ev(`location.hash='${h}'`); await sleep(350); };
const noHScroll = () => ev(`document.documentElement.scrollWidth <= innerWidth + 1`);
const tiles = () => ev(`$$('a.tile').map(a=>a.getAttribute('href')).join(',')`);
const shot = async n => { if (!SHOTS) return; const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 360, height: Math.min(3000, await ev(`document.documentElement.scrollHeight`)), scale: 1 } }); writeFileSync(`${SHOTS}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
const unlock = async () => { await ev(`$('#pin') && ($('#pin').value='1234', ($('#unlock')||{click(){}}).click())`); await sleep(2500); };

await send('Page.navigate', { url: URL0 }); await sleep(1800);
await ev(`$('#pin').value='1234';$('#pin2').value='1234';$('#unlock').click()`); await sleep(2500);
await ev(`window.F=(s,v)=>{const e=$(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}; window.T=s=>{const e=$(s);return e?e.textContent:''}; window.C=s=>$(s).click(); void 0`);
chk('fresh vault: no D.surg', await ev(`!!D && !('surg' in D)`));

// ---- Gating ----
await nav('#/more'); chk('beta off: no Surgery tile', !/#\/surg/.test(await tiles()));
await nav('#/surg'); chk('beta off: #/surg redirects', await ev(`location.hash==='#/more'`));
await ev(`D.settings.betaDepts=true; D.settings.dept='medicine'; Store.save()`);
await nav('#/home'); await nav('#/more'); chk('Medicine: no Surgery tile', !/#\/surg/.test(await tiles()) && /#\/med/.test(await tiles()));
await nav('#/surg?s=who'); chk('Medicine: #/surg redirects', await ev(`location.hash==='#/more'`));
await ev(`D.settings.dept='surgery'; D.settings.residencyStart='2020-01-01';
  D.patients.push({id:'p1',uhid:'UH-77881',name:'Lakshmi Testname',age:41,sex:'F',flags:['G6PD deficient'],allergies:['Penicillin'],allergyOther:'<img src=x onerror=window.__xss=1>',buckets:[],dx:[]},{id:'p2',uhid:'UH-2',name:'Other Person',age:30,sex:'M',flags:[],allergies:[],buckets:[],dx:[]}); Store.save()`);
await nav('#/home'); await nav('#/more'); chk('Surgery: tile shown', /#\/surg/.test(await tiles()) && !/#\/med/.test(await tiles()));
await ev(`$$('a.tile').find(a=>a.getAttribute('href')==='#/surg').click()`); await sleep(350);
chk('OT log is the default tab, empty', await ev(`T('#surgbody').includes('No operations yet')`));
chk('opening the screen does not create data', await ev(`!('surg' in D)`));

// ---- New operation ----
await nav('#/surg?s=ot&e=new'); await shot('ot-form');
chk('360px: operation form', await noHScroll());
await ev(`C('[data-act=surgosave]')`); await sleep(100);
chk('procedure required', await ev(`/procedure/i.test(T('#toast')) && !('surg' in D)`));
await ev(`window.PR=surgPack().procedures[0][0]; F('#so_proc', PR)`);
chk('expected-role hint', await ev(`/Expected role/.test(T('#so_hint'))`));
await ev(`C('[data-act=surgosave]')`); await sleep(100); chk('role required', await ev(`/role/i.test(T('#toast'))`));
await ev(`C('[data-group=so_role] [data-v=Assisted]'); F('#so_pid','p1'); F('#so_date',addDays(today(),1)); C('[data-act=surgosave]')`); await sleep(100);
chk('future date refused', await ev(`/future/.test(T('#toast')) && !('surg' in D)`));
await ev(`F('#so_date',addDays(today(),-3)); F('#so_sup','Dr Rao'); F('#so_start','22:30'); F('#so_end','00:15'); F('#so_side','Right'); F('#so_asa','II'); C('#so_asae'); F('#so_wound','II'); F('#so_ncepod','2'); F('#so_anaes','Spinal'); F('#so_blood','50'); F('#so_notes','draft words'); F('#sg_dxs','0'); C('[data-act=surgdxadd]')`);
chk('adding a diagnosis keeps the typed text', await ev(`val('so_notes')==='draft words' && val('so_sup')==='Dr Rao' && /K35/.test(T('#sg_dxl'))`));
chk('class descriptions, duration and year shown', await ev(`/mild systemic disease/.test(T('#so_asa_d')) && /controlled conditions/.test(T('#so_wound_d')) && T('#so_ncepod_d').length>20 && /1 h 45 min/.test(T('#so_dur')) && /JR3/.test(T('#so_year'))`));
chk('sync would not redraw over an unsaved form', await ev(`surgHold()===true`));
await ev(`C('[data-act=surgosave]')`); await sleep(400);
chk('operation saved', await ev(`D.surg.ots.length===1 && D.surg.ots[0].role==='Assisted' && D.surg.ots[0].asaE===true && D.surg.ots[0].bloodMl===50`));
await ev(`window.OT=D.surg.ots[0].id; window.LG=()=>D.logbook.find(l=>l.otId===OT)`);
chk('exactly one linked logbook entry', await ev(`D.logbook.length===1 && LG().id==='ot-'+OT && LG().role==='Assisted' && LG().pid==='p1' && LG().site==='Right' && /^\\[OT log: ASA II-E, clean-contaminated\\]$/.test(LG().notes) && LG().cat!=='Other'`));
chk('no blood loss or notes copied', await ev(`!/draft words|50/.test(LG().notes)`));
chk('list row: role, tags, actions with WHO progress', await ev(`/Assisted/.test(T('#so_list')) && /ASA II-E/.test(T('#so_list')) && /WHO 0\\/20/.test(T('#so_list')) && /Op note/.test(T('#so_list')) && /Complications/.test(T('#so_list'))`));
chk('360px: OT log', await noHScroll());
await ev(`C('#so_stats a')`); await sleep(350); chk('role filter: Performed hides it', await ev(`/r=Performed/.test(location.hash) && !$('#so_list .surgli')`));
await ev(`C('#so_stats a')`); await sleep(350); chk('filter off again', await ev(`$$('#so_list .surgli').length===1`));

// ---- Edit from both sides ----
await ev(`C('#so_list .surgacts a')`); await sleep(350);
await ev(`F('#so_wound','III'); C('[data-act=surgosave]')`); await sleep(400);
chk('edit keeps one entry and refreshes it', await ev(`D.logbook.length===1 && D.surg.ots.length===1 && /contaminated/.test(LG().notes) && !/clean/.test(LG().notes)`));
await ev(`location.hash='#/logadd?id='+encodeURIComponent(LG().id)`); await sleep(350);
chk('logbook form says the entry is linked', await ev(`/OT log/.test(T('#l_otlink')) && !!$('#l_otlink a')`));
await ev(`C('[data-group=l_role] [data-v=Performed]'); $('#l_site').value='Left groin'; $('#l_notes').value='My words '+$('#l_notes').value; C('[data-act=logsave]')`); await sleep(500);
chk('logbook edit updates the operation', await ev(`D.surg.ots[0].role==='Performed' && D.surg.ots[0].side==='Left' && D.surg.ots[0].dx[0].icd10.startsWith('K35')`));
await ev(`location.hash='#/logadd?id='+encodeURIComponent(LG().id)`); await sleep(350);
await ev(`$('#l_date').value=''; C('[data-act=logsave]')`); await sleep(200);
chk('logbook edit with a blank date refused', await ev(`/valid date/.test(T('#toast')) && !!LG().date`));
await ev(`D.settings.betaDepts=false`); await nav('#/logbook'); await ev(`location.hash='#/logadd?id='+encodeURIComponent(LG().id)`); await sleep(350);
await ev(`window.CT=LG().cat; C('[data-group=l_role] [data-v=Assisted]'); C('[data-act=logsave]')`); await sleep(500);
chk('beta off: entry stays editable, still updates the operation, keeps its category', await ev(`D.surg.ots[0].role==='Assisted' && LG().role==='Assisted' && LG().cat===CT && LG().proc===PR`));
await ev(`D.settings.betaDepts=true`);
await ev(`location.hash='#/surg?s=ot&e='+OT`); await sleep(350); await ev(`C('[data-act=surgosave]')`); await sleep(400);
chk('words typed in the logbook survive the next save', await ev(`/^My words \\[OT log: /.test(LG().notes) && LG().site==='Left groin'`));

// ---- Complications ----
await ev(`location.hash='#/surg?s=ot&o='+OT`); await sleep(350); await shot('complications');
await ev(`F('#sc_date',addDays(today(),-9)); F('#sc_grade','IIIa'); F('#sc_text','Collection <b>drained</b>'); C('[data-act=surgcadd]')`); await sleep(150);
chk('complication before the operation refused', await ev(`/before the operation/.test(T('#toast')) && !D.surg.comps.length`));
await ev(`F('#sc_date',today()); C('#sc_d'); C('[data-act=surgcadd]')`); await sleep(300);
chk('complication saved, escaped, grade in the logbook', await ev(`D.surg.comps.length===1 && !$('#sc_list p b') && /IIIa-d/.test(T('#sc_list')) && /CD IIIa-d\\]/.test(LG().notes)`));
await ev(`F('#sc_grade','I'); F('#sc_text','minor'); C('[data-act=surgcadd]')`); await sleep(300);
await ev(`F('#sc_text','half typed'); $$('[data-act=surgcdel]').find(b=>b.dataset.id===D.surg.comps[1].id).click()`); await sleep(300);
chk('complication deleted without losing typed text', await ev(`D.surg.comps.length===1 && $('#sc_text').value==='half typed'`));
chk('360px: complications', await noHScroll());
await nav('#/surg?s=ot'); chk('worst grade on the row', await ev(`/Clavien-Dindo IIIa-d/.test(T('#so_list'))`)); await shot('ot-list');

// ---- WHO checklist ----
await nav('#/surg?s=who'); chk('WHO tab asks for the operation', await ev(`$('#sg_opick').options.length===2`));
await ev(`F('#sg_opick',OT)`); await sleep(350); await shot('who');
chk('nothing pre-ticked, 20 unanswered', await ev(`$$('.whoopt[aria-pressed=true]').length===0 && $$('.whoitem.open').length===20 && !D.surg.checks.length`));
chk('header: procedure, side, patient with age and sex', await ev(`(h=>h.includes(PR) && /Side: Left/.test(h) && /UH-77881/.test(h) && /41 y/.test(h) && /F/.test(h))(T('#sw_head'))`));
chk('recorded allergies and flags at the top, escaped', await ev(`/Penicillin/.test(T('#sw_flags')) && /G6PD/.test(T('#sw_flags')) && !$('#sw_flags img') && !window.__xss`));
chk('tap targets at least 44 px high', await ev(`$$('.whoopt').every(b=>b.getBoundingClientRect().height>=44)`));
await ev(`window.W=(k,v)=>$('.whoopt[data-k="'+k+'"][data-v="'+v+'"]').click(); scrollTo(0,600); window.Y=scrollY; $('.whoopt[data-k=si_allergy][data-v=no]').focus(); W('si_allergy','no')`);
chk('tap saves without moving the page or the focus', await ev(`scrollY===Y && document.activeElement.dataset.k==='si_allergy' && D.surg.checks.length===1 && D.surg.checks[0].id==='chk-'+OT`));
chk('"no allergy" against the record warns', await ev(`/Penicillin/.test(T('#sw_clash'))`));
await ev(`W('si_allergy','yes')`); chk('warning goes when answered yes', await ev(`!$('#sw_clash')`));
await ev(`W('to_team','yes')`); chk('warns when Time Out starts before Sign In is complete', await ev(`!$('[data-ph=timeout] .swskip').hidden && /Sign In/.test(T('[data-ph=timeout] .swskip'))`));
await ev(`W('si_confirm','yes');W('si_site','na');W('si_anaes','yes');W('si_oxi','yes');W('si_airway','no');W('si_blood','yes')`);
chk('phase complete and time-stamped', await ev(`/Complete/.test(T('[data-ph=signin] .swn')) && !!D.surg.checks[0].times.signin && $('[data-ph=timeout] .swskip').hidden`));
await ev(`W('si_oxi','yes')`); chk('second tap clears the answer and the stamp', await ev(`!('si_oxi' in D.surg.checks[0].items) && !D.surg.checks[0].times.signin && /7 of 20/.test(T('#sw_prog'))`));
await ev(`W('si_oxi','yes'); F('#sw_note','ok'); scrollTo(0,0)`); await shot('who-part');
if (SHOTS) { await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] }); await sleep(300); await shot('who-dark'); await send('Emulation.setEmulatedMedia', { features: [] }); }
 chk('360px: checklist', await noHScroll());
chk('sync repaints the checklist in place', await ev(`(()=>{const b=$('.whoopt'); D.surg.checks[0].items.so_counts='yes'; return surgHold()===true && b.isConnected && $('.whoopt[data-k=so_counts][data-v=yes]').getAttribute('aria-pressed')==='true'})()`));

// ---- Operation note ----
await ev(`$$('#surgwrap nav a').find(a=>/Operation note/.test(a.textContent)).click()`); await sleep(350);
chk('note opens for the same operation, header prefilled', await ev(`/Spinal/.test(T('#sn_auto')) && /ASA II-E/.test(T('#sn_auto')) && /Class III/.test(T('#sn_auto')) && /50 ml/.test(T('#sn_auto')) && /confirmed/.test(T('#sn_auto')) && /IIIa-d/.test(T('#sn_auto')) && /appendicitis/i.test(val('sn_preop'))`));
await shot('note'); chk('360px: operation note', await noHScroll());
await ev(`F('#sn_surgeon','Dr Rao'); F('#sn_findings','Inflamed <i>appendix</i>'); F('#sn_steps','Mesoappendix ligated'); C('[data-act=surgnsave]')`); await sleep(400);
chk('note saved', await ev(`D.surg.notes.length===1 && D.surg.notes[0].otId===OT && D.surg.notes[0].pid==='p1' && /e=/.test(location.hash) && /appendix/.test(val('sn_findings'))`));
await ev(`F('#sn_drains','None'); C('[data-act=surgnsave]')`); await sleep(300); chk('second save updates the same note', await ev(`D.surg.notes.length===1 && D.surg.notes[0].drains==='None'`));
await ev(`C('[data-act=surgnprev]')`); await sleep(150);
chk('preview de-identified and escaped', await ev(`(t=>/OT-/.test(t) && !/Lakshmi|77881/.test(t))(T('#sn_prev')) && !$('#sn_prev i') && !$('#sn_leak')`));
chk('360px: preview', await noHScroll());
await ev(`C('[data-act=surgnprint]')`); await sleep(200);
chk('print de-identified by default', await ev(`window.__printed===1 && /Operation note/.test(__lastPrint) && !/Lakshmi|Testname|77881/.test(__lastPrint)`));
await ev(`dispatchEvent(new Event('afterprint'))`); await sleep(1800); chk('print area cleared after printing', await ev(`$('#print').innerHTML===''`));
await ev(`F('#sn_instr','Tell Lakshmi to walk'); C('[data-act=surgnprev]')`); await sleep(150);
chk('leak warning for a single name word', await ev(`/Postoperative instructions/.test(T('#sn_leak'))`));
await ev(`window.__dlgQueue=[false]; C('[data-act=surgnprint]')`); await sleep(250); chk('leak: print can be cancelled', await ev(`window.__printed===1 && $('#print').innerHTML===''`));
await ev(`F('#sn_instr',''); C('#sn_ident')`); await sleep(250);
chk('identifiers on: hint changes, open preview follows', await ev(`$('#sn_ident').checked && /Identifiable/.test(T('#sn_identhint')) && /Lakshmi/.test(T('#sn_prev'))`));
await ev(`C('[data-act=surgnprint]')`); await sleep(250);
chk('identified for one print, then off and preview hidden', await ev(`window.__printed===2 && /Lakshmi Testname/.test(__lastPrint) && !$('#sn_ident').checked && $('#sn_prev').hidden && !/Lakshmi/.test($('#sn_prev').innerHTML)`));
await ev(`C('#sn_ident')`); await sleep(250); await nav('#/more');
chk('leaving clears the print area', await ev(`$('#print').innerHTML===''`));
await ev(`location.hash='#/surg?s=note&o='+OT`); await sleep(350); chk('leaving resets the identifier choice', await ev(`!$('#sn_ident').checked && /De-identified/.test(T('#sn_identhint'))`));

await ev(`F('#sn_drains','unsaved words'); window.__dlgQueue=[false]; C('#surgwrap nav a')`); await sleep(300);
chk('unsaved note: leaving by a link asks first', await ev(`/s=note/.test(location.hash) && val('sn_drains')==='unsaved words'`));
await ev(`C('#surgwrap nav a')`); await sleep(400); chk('confirmed: leaves, nothing saved', await ev(`/s=ot/.test(location.hash) && D.surg.notes[0].drains==='None'`));

// ---- Export ----
const xl = await ev(`JSON.stringify(surgRows(D, surgCls(), SURG_WHO, residencyYear))`);
chk('export has no name, UHID or free text', /OT-/.test(xl) && !/Lakshmi|77881|draft words|drained/.test(xl));
await ev(`window.__dl=''; window.anchorDownload0=URL.createObjectURL; URL.createObjectURL=b=>{window.__dl=b.type+b.size; return anchorDownload0.call(URL,b)}; ACT.surgxlsx()`); await sleep(300);
chk('Excel file made', await ev(`/spreadsheetml/.test(window.__dl)`)); await ev(`URL.createObjectURL=anchorDownload0`);

// ---- Signed entry ----
await ev(`signWeek(D.logbook, weekStartOf(LG().date), 'Dr Chief', today(), 'so1'); window.LJ=JSON.stringify(LG()); location.hash='#/surg?s=ot&e='+OT`); await sleep(350);
chk('signed: shared fields disabled and explained, no delete', await ev(`isLocked(LG()) && ['so_pid','so_proc','so_date','so_sup','so_side'].every(i=>$('#'+i).disabled) && $('#so_rolef').disabled && !$('#sg_dxs') && /Dr Chief/.test(T('#so_lock')) && !$('[data-act=surgodel]') && !$('#so_asa').disabled`));
await shot('ot-signed');
await ev(`F('#so_asa','III'); C('[data-act=surgosave]')`); await sleep(400);
chk('signed: other fields save, entry untouched', await ev(`D.surg.ots[0].asa==='III' && JSON.stringify(LG())===LJ`));
chk('signed: helpers refuse a changed role and delete', await ev(`/signed/.test(surgSaveOt(D,OT,Object.assign({},D.surg.ots[0],{role:'Observed'}),surgCtx()).err) && /signed/.test(surgDeleteOt(D,OT).err) && D.surg.ots[0].role==='Assisted'`));
await ev(`location.hash='#/surg?s=ot&o='+OT`); await sleep(350); await ev(`F('#sc_grade','IVa'); F('#sc_text','ICU'); C('[data-act=surgcadd]')`); await sleep(300);
chk('signed: complications stay editable, entry untouched', await ev(`D.surg.comps.length===2 && JSON.stringify(LG())===LJ`));

// ---- Delete: logbook entry, operation ----
await nav('#/surg?s=ot&e=new'); await ev(`F('#so_proc','__other'); F('#so_other','<b>Odd</b> operation'); C('[data-group=so_role] [data-v=Observed]'); C('[data-act=surgosave]')`); await sleep(400);
await ev(`window.O2=D.surg.ots.find(o=>o.id!==OT).id`);
chk('operation without a patient, free-text name escaped', await ev(`D.surg.ots.length===2 && D.logbook.find(l=>l.otId===O2).pid===null && !$('#so_list b b') && /<b>Odd/.test(T('#so_list'))`));
await ev(`location.hash='#/logadd?id='+encodeURIComponent('ot-'+O2)`); await sleep(350);
await ev(`window.DT=''; new MutationObserver(()=>{const d=$('.dlg'); if(d) window.DT=d.textContent}).observe(document.body,{childList:true}); C('[data-act=logdel]')`); await sleep(500);
chk('deleting the entry says the operation stays', await ev(`/operation stays/.test(DT) && D.surg.ots.length===2 && D.logbook.length===1`));
await ev(`location.hash='#/surg?s=ot&e='+O2`); await sleep(350); await ev(`C('[data-act=surgosave]')`); await sleep(400); chk('next save writes the entry again', await ev(`D.logbook.length===2`));
await ev(`location.hash='#/surg?s=ot&e='+O2`); await sleep(350); await ev(`C('[data-act=surgodel]')`); await sleep(500);
chk('deleting the operation removes its entry', await ev(`D.surg.ots.length===1 && D.logbook.length===1`));

// ---- Calculators and formulary ----
await nav('#/surg?s=calc'); chk('7 calculators', await ev(`$$('#surgbody a.li').length===7`)); await shot('calc');
await nav('#/surg?s=calc&c=ASA'); await ev(`F('.scin[data-k=cls]','3'); C('.scin[data-k=e]')`); chk('ASA shown as a class', await ev(`T('#sc_score')==='ASA III-E' && !/\\/ ?6/.test(T('#sc_res'))`));
await nav('#/surg?s=calc&c=BISAP'); chk('BISAP incomplete at first', await ev(`T('#sc_score')==='Incomplete'`)); await ev(`C('#sc_none')`); chk('BISAP 0 only when confirmed', await ev(`T('#sc_score')==='0 / 5'`));
await nav('#/surg?s=calc&c=Parkland'); await ev(`F('.scin[data-k=wt]','70')`); chk('Parkland incomplete without TBSA', await ev(`T('#sc_score')==='Incomplete'`)); await ev(`F('.scin[data-k=tbsa]','20')`); chk('Parkland in ml', await ev(`/^5600 ml/.test(T('#sc_score'))`)); await shot('calc-parkland');
await nav('#/surg?s=calc&c=BurnsTBSA'); chk('burns: adults only, incomplete when blank', await ev(`/Adults only/.test(T('#scform')) && T('#sc_score')==='Incomplete'`)); chk('360px: calculator', await noHScroll());
await nav('#/surg?s=form'); await ev(`F('#sf_w','80')`); chk('formulary: per-procedure cap and per-day ceiling', await ev(`(t=>/200 mg total per procedure/.test(t) && /max 200 mg in total per procedure/.test(t) && /max 4000 mg per day/.test(t))(T('#sf_list')) && $$('#sf_list details').length===surgPack().formulary.length`));
await ev(`F('#sf_w','9000')`); chk('absurd weight refused, no dose', await ev(`/looks wrong/.test(T('#sf_err')) && !$('#sf_list .calc')`)); await ev(`F('#sf_w','80')`); await shot('form'); chk('360px: formulary', await noHScroll());

// ---- Reload, lock, patient delete ----
await ev(`Store.flush()`); await sleep(300); await send('Page.reload'); await sleep(1800); await unlock();
await ev(`window.T=s=>{const e=$(s);return e?e.textContent:''}; window.C=s=>$(s).click(); window.OT=D.surg.ots[0].id; void 0`);
chk('reload keeps everything', await ev(`D.surg.ots.length===1 && D.surg.comps.length===2 && D.surg.checks.length===1 && D.surg.notes.length===1`));
await ev(`location.hash='#/surg?s=note&o='+OT`); await sleep(400); await ev(`C('#sn_ident')`); await sleep(250); await ev(`C('[data-act=surgnprint]')`); await sleep(200);
await ev(`ACT.lock()`); await sleep(500); chk('lock clears the print area and the choice', await ev(`D===null && $('#print').innerHTML==='' && !('src' in $('#print').dataset) && surgIdent===false`));
await unlock(); await nav('#/patient/p1'); await ev(`C('[data-act=delpt]')`); await sleep(600);
chk('patient delete: records go, operation and logbook stay unlinked', await ev(`!D.patients.some(p=>p.id==='p1') && D.surg.ots.length===1 && D.surg.ots[0].pid==='' && D.surg.ots[0].notes==='' && !D.surg.comps.length && !D.surg.checks.length && !D.surg.notes.length && D.logbook.length===1 && D.logbook[0].pid===null`));
await nav('#/surg?s=ot'); chk('OT log still opens', await ev(`$$('#so_list .surgli').length===1`));
await nav('#/surg?s=note&o=gone'); chk('missing operation handled', await ev(`/no longer in the log/.test(T('#surgbody'))`));
chk('no console errors', errs.length === 0); if (errs.length) console.log('ERRORS', JSON.stringify(errs));
console.log(fails ? fails + ' of ' + count + ' FAILED' : 'ALL ' + count + ' PASS'); process.exit(fails ? 1 : 0);
