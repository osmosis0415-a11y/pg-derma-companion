// OBG workflows (W4 Session B, behind Beta departments + OBG): gating, pregnancy + ANC visit, Labour Care Guide with an
// alert cell and the cervix alert, delivery with the linked logbook entry, signed-entry locking, PPH tracker, calculators
// (EDD by date, modified Bishop absent), de-identified print, patient delete, 360 px, reload persistence, no console errors.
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
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
const nav = async h => { await ev(`location.hash='${h}'`); await sleep(350); };
const noHScroll = () => ev(`document.documentElement.scrollWidth <= innerWidth + 1`);
const tiles = () => ev(`$$('a.tile').map(a=>a.getAttribute('href')).join(',')`);
const unlock = async () => { await ev(`$('#pin') && ($('#pin').value='1234', ($('#unlock')||{click(){}}).click())`); await sleep(2500); };
const helpers = `window.F=(s,v)=>{const e=$(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}; window.T=s=>{const e=$(s);return e?e.textContent:''}; window.C=s=>$(s).click();
  window.LT=h=>{const d=new Date(Date.now()-h*36e5),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}; void 0`;

await send('Page.navigate', { url: URL0 }); await sleep(1800);
await ev(`$('#pin').value='1234';$('#pin2').value='1234';$('#unlock').click()`); await sleep(2500);
await ev(helpers);
chk('fresh vault: no D.obg', await ev(`!!D && !('obg' in D)`));

// ---- Gating ----
await nav('#/more'); chk('beta off: no OBG tile', !/#\/obg/.test(await tiles()));
await nav('#/obg'); chk('beta off: #/obg redirects', await ev(`location.hash==='#/more'`));
await ev(`D.settings.dept='obg'; Store.save()`); await nav('#/obg?s=del'); chk('beta off + dept obg: still redirects (Derma stays)', await ev(`location.hash==='#/more' && activeDept()==='derma'`));
await ev(`D.settings.betaDepts=true; D.settings.dept='surgery'; Store.save()`);
await nav('#/home'); await nav('#/more'); chk('Surgery: no OBG tile', !/#\/obg/.test(await tiles()) && /#\/surg/.test(await tiles()));
await nav('#/obg?s=lcg'); chk('Surgery: #/obg redirects', await ev(`location.hash==='#/more'`));
await ev(`D.settings.dept='obg'; D.settings.residencyStart='2024-07-01';
  D.patients.push({id:'p1',uhid:'UH-55123',name:'Asha <img src=x onerror=window.__xss=1> Testname',age:26,sex:'F',flags:[],allergies:[],buckets:[],dx:[]},{id:'p2',uhid:'UH-2',name:'Other Person',age:30,sex:'F',flags:[],allergies:[],buckets:[],dx:[]}); Store.save()`);
await nav('#/home'); await nav('#/more'); chk('OBG: tile shown', /#\/obg/.test(await tiles()) && !/#\/surg/.test(await tiles()));
await ev(`$$('a.tile').find(a=>a.getAttribute('href')==='#/obg').click()`); await sleep(350);
chk('OBG home: tiles for the six sections', await ev(`$$('#oh_tiles a').length===6 && /ANC/.test(T('#oh_tiles')) && /PPH/.test(T('#oh_tiles')) && /Formulary/.test(T('#oh_tiles'))`));
chk('opening the screen does not create data', await ev(`!('obg' in D)`));
chk('360px: OBG home', await noHScroll());

// ---- Pregnancy ----
await nav('#/obg?s=anc&e=new'); chk('360px: pregnancy form', await noHScroll());
await ev(`C('[data-act=obgpsave]')`); await sleep(100); chk('patient required', await ev(`/patient/i.test(T('#toast')) && !('obg' in D)`));
await ev(`F('#op_pid','p1'); F('#op_lmp', addDays(today(),-200)); F('#op_g','2'); F('#op_p','1'); F('#op_l','1'); F('#op_a','0'); F('#op_dxs','0'); C('[data-act=obgriskadd]')`); await sleep(100);
await ev(`F('#op_cycle','61')`); chk('cycle outside the calculator range refused, not clamped', await ev(`/outside 20–60/.test(T('#op_err')) && $('#op_cycle').max==='60' && $('#op_cycle').min==='20'`));
await ev(`F('#op_cycle','')`);
await ev(`C('[data-group=op_dating] [data-v=usg]'); F('#op_usg', addDays(today(),400))`); await sleep(100);
chk('dating-scan EDD far in the future: refused in preview', await ev(`/below 0 weeks/.test(T('#op_err'))`));
await ev(`C('[data-act=obgpsave]')`); await sleep(100); chk('…and on save', await ev(`/below 0 weeks/.test(T('#toast')) && !('obg' in D)`));
await ev(`C('[data-group=op_dating] [data-v=lmp]'); F('#op_lmp', addDays(today(),-800))`); await sleep(100);
chk('LMP 800 days ago refused (more than 45 weeks)', await ev(`/more than 45 weeks/.test(T('#op_err'))`));
await ev(`F('#op_lmp', addDays(today(),-300))`); await sleep(100); chk('42 weeks or more: post-term warning, not refused', await ev(`/post-term/.test(T('#op_edd')) && T('#op_err')===''`));
await ev(`F('#op_lmp', addDays(today(),-200))`); await sleep(100);
chk('EDD and GA preview from the EDD calculator', await ev(`/EDD/.test(T('#op_edd')) && /GA today 28w 4d/.test(T('#op_edd'))`));
chk('risk factor added, typed values kept', await ev(`$$('#op_risks .tag').length===1 && val('op_g')==='2'`));
chk('sync would not redraw over an unsaved form', await ev(`obgHold()===true`));
await ev(`C('[data-act=obgpsave]')`); await sleep(400);
chk('pregnancy saved', await ev(`D.obg.pregs.length===1 && D.obg.pregs[0].edd===addDays(today(),80) && D.obg.pregs[0].risks.length===1 && D.obg.pregs[0].schedule==='india'`));
chk('pregnancy view: GA, contacts with status, patient name escaped', await ev(`/GA today 28w 4d/.test(T('#op_head')) && /overdue/.test(T('#op_contacts')) && /due now/.test(T('#op_contacts')) && !$('#op_head img') && !window.__xss`));
chk('360px: pregnancy view', await noHScroll());

// ---- ANC visit ----
await ev(`C('#obgbody .obgacts a.btn')`); await sleep(350);
chk('visit form: GA and checks due at this GA (booking checks at the first visit, folic acid window passed)', await ev(`/GA at this visit 28w 4d/.test(T('#ov_ga')) && $$('.ovck').length>3 && /fetal movements/i.test(T('#ov_checks')) && /Blood group/.test(T('#ov_checks')) && !/Folic acid/.test(T('#ov_checks'))`));
await ev(`F('#ov_sbp','150'); F('#ov_dbp','100'); F('#ov_wt','61'); F('#ov_hb','10.2'); F('#ov_ur','+'); F('#ov_fh','28'); F('#ov_fhr','144'); C('.ovck'); C('#ov_asked'); C('.ovdg')`);
chk('ANC flags from the pack: SBP, DBP and Hb', await ev(`$$('#ov_alerts .warn').length===3 && /Systolic/.test(T('#ov_alerts')) && /Diastolic/.test(T('#ov_alerts')) && /Hb below 11/.test(T('#ov_alerts'))`));
await ev(`F('#ov_sbp','139'); F('#ov_dbp','89'); F('#ov_hb','11')`); chk('139/89 and Hb 11: no flag', await ev(`T('#ov_alerts')===''`));
await ev(`F('#ov_sbp','150'); F('#ov_dbp','100'); F('#ov_hb','10.2')`);
chk('360px: visit form', await noHScroll());
await ev(`C('[data-act=obgvsave]')`); await sleep(400);
chk('visit saved with GA, ticks and danger sign', await ev(`(v=>v && v.ga===200 && v.sbp===150 && v.urine==='+' && Object.keys(v.checks).length===1 && v.dangerAsked && Object.keys(v.danger).length===1)(D.obg.ancs[0])`));
chk('visit listed; 3rd contact done', await ev(`/BP 150\\/100/.test(T('#op_visits')) && /Danger signs/.test(T('#op_visits')) && /done/.test(T('#op_contacts [data-c=in3]'))`));

// ---- Labour Care Guide ----
await nav('#/obg?s=lcg'); chk('parity prefilled from para', await ev(`getChips('ol_par')==='multip'`));
await ev(`F('#ol_at', LT(8)); C('[data-act=obglstart]')`); await sleep(400);
chk('labour started', await ev(`D.obg.lcg.length===1 && D.obg.lcg[0].parity==='multip' && /#\\/obg\\?s=lcg&l=/.test(location.hash)`));
await ev(`F('#ol_t', LT(-1)); F('.olin[data-k=fhr]','140'); C('[data-act=obgosave]')`); await sleep(200);
chk('observation an hour in the future refused', await ev(`/future/.test(T('#toast')) && D.obg.lcg[0].obs.length===0`));
await ev(`F('#ol_t', LT(7)); F('.olin[data-k=fhr]','400'); C('[data-act=obgosave]')`); await sleep(200);
chk('FHR 400 refused as a typo', await ev(`/looks wrong/.test(T('#toast')) && D.obg.lcg[0].obs.length===0`));
await ev(`F('.olin[data-k=fhr]',''); F('.olin[data-k=cervix]','12'); C('[data-act=obgosave]')`); await sleep(200);
chk('cervix 12 cm refused', await ev(`/looks wrong/.test(T('#toast')) && D.obg.lcg[0].obs.length===0`));
await ev(`F('#ol_t', LT(7)); F('.olin[data-k=fhr]','165'); F('.olin[data-k=cervix]','5'); F('.olin[data-k=posture]','MO'); F('#ol_plan','<b>watch</b> FHR'); C('[data-act=obgosave]')`); await sleep(400);
await ev(`F('#ol_t', LT(1)); F('.olin[data-k=fhr]','140'); F('.olin[data-k=cervix]','5'); C('[data-act=obgosave]')`); await sleep(400);
chk('two observations saved', await ev(`D.obg.lcg[0].obs.length===2`));
chk('table: FHR 165 cell highlighted, 140 not', await ev(`$$('#ol_tbl td.obgal[data-f=fhr]').length===1 && /165/.test($('#ol_tbl td.obgal[data-f=fhr]').textContent)`));
chk('cervix alert: same dilatation for the pack hours', await ev(`$$('#ol_tbl td.obgal[data-f=cervix]').length===1 && /ALERT/.test(T('#ol_cx')) && /5 cm/.test(T('#ol_cx'))`));
chk('plot drawn with an alert point', await ev(`!!$('svg#ol_plot') && $$('#ol_plot circle').length===2 && $$('#ol_plot circle.obgpal').length===1`));
chk('plan text escaped', await ev(`/<b>watch<\\/b>/.test(T('#ol_tbl')) && !$('#ol_tbl b')`));
await ev(`F('#ol_full', LT(2.5)); C('[data-act=obglfull]')`); await sleep(400);
chk('second stage alert (multiparous limit from data)', await ev(`/ALERT/.test(T('#ol_ss')) && /multiparous/.test(T('#ol_ss'))`));
chk('after full dilatation the first-stage cervix alert is hidden', await ev(`!$('#ol_cx') && !$('#ol_tbl td.obgal[data-f=cervix]')`));
chk('360px: Labour Care Guide (table scrolls inside its card)', await noHScroll());

// ---- Delivery with the linked logbook entry ----
await ev(`$$('#ol_head a').find(a=>/delivery/i.test(a.textContent)).click()`); await sleep(400);
chk('delivery form prefilled with the patient and pregnancy', await ev(`val('od_pid')==='p1' && val('od_preg')===D.obg.pregs[0].id`));
await ev(`F('#od_mode','svd')`);
chk('procedure list limited to obstetric groups', await ev(`(g=>g.length && g.every(x=>['Obstetric','Operative obstetrics'].includes(x)))([...$$('#od_proc optgroup')].map(o=>o.label)) && ![...$('#od_proc').options].some(o=>/MTP|sterilisation|Hysterectomy|D&C/.test(o.value) && !/Caesarean/.test(o.value))`));
chk('mode picks the logbook procedure and the expected role', await ev(`/^Normal vaginal delivery/.test(val('od_proc')) && getChips('od_role')==='Performed' && /Expected role/.test(T('#od_hint'))`));
await ev(`F('#od_bw','2400')`); chk('low birth weight flagged from data', await ev(`/Low birth weight/.test(T('#od_bwi'))`));
await ev(`$('#od_apgw').open=true; $$('.odap').forEach(s=>F('.odap[data-k='+s.dataset.k+']','2')); F('#od_apt','od_a5'); C('[data-act=obgapgar]')`);
chk('APGAR scored sign by sign via the calculator', await ev(`val('od_a5')==='10' && /APGAR 10/.test(T('#od_apr'))`));
await ev(`F('#od_a1','7'); F('#od_out','live'); F('#od_sex','F'); C('.odam'); F('#od_plac','complete'); F('#od_epi','none'); F('#od_tear','2'); F('#od_blood','350'); F('#od_sup','Dr Rao'); F('#od_time','03:10');
  F('.odrb[data-k=fet]','1'); F('.odrb[data-k=pres]','ceph'); F('.odrb[data-k=ga]','term'); F('.odrb[data-k=par]','1'); F('.odrb[data-k=scar]','0'); F('.odrb[data-k=onset]','ind')`);
chk('Robson group with subgroup', await ev(`/subgroup 4a/.test(T('#od_rob'))`));
chk('360px: delivery form', await noHScroll());
await ev(`C('[data-act=obgdsave]')`); await sleep(400);
await ev(`window.DL=D.obg.dels[0].id; window.LG=()=>D.logbook.find(l=>l.delId===DL)`);
chk('delivery saved; exactly one linked logbook entry', await ev(`D.obg.dels.length===1 && D.logbook.length===1 && LG().id==='del-'+DL && LG().role==='Performed' && LG().pid==='p1' && /^Normal vaginal delivery/.test(LG().proc) && /\\[Labour room: Spontaneous vaginal delivery, Robson 4a\\]/.test(LG().notes) && D.obg.dels[0].robson==='4a'`));
chk('pregnancy closed by the delivery', await ev(`D.obg.pregs[0].status==='closed'`));
chk('list row with role and LBW badge', await ev(`/Performed/.test(T('#od_list')) && /LBW/.test(T('#od_list'))`));
await ev(`location.hash='#/logadd?id='+encodeURIComponent(LG().id)`); await sleep(350);
chk('logbook form says the entry is linked to the delivery', await ev(`/labour room log/.test(T('#l_dellink')) && !!$('#l_dellink a')`));
await ev(`C('[data-group=l_role] [data-v=Assisted]'); C('[data-act=logsave]')`); await sleep(500);
chk('logbook edit updates the delivery', await ev(`D.obg.dels[0].role==='Assisted' && LG().role==='Assisted'`));

// ---- Lock freezing ----
await ev(`Object.assign(LG(),{signedBy:'Dr K',signedAt:today()}); Store.save()`);
await ev(`location.hash='#/obg?s=del&e='+DL`); await sleep(400);
chk('signed: role chips disabled with aria-disabled', await ev(`$$('#od_rolef .chip').length===3 && $$('#od_rolef .chip').every(b=>b.disabled && b.getAttribute('aria-disabled')==='true')`));
chk('signed: shared fields frozen, no delete', await ev(`!!$('#od_lock') && $('#od_proc').disabled && $('#od_mode').disabled && $('#od_date').disabled && $('#od_pid').disabled && !$('[data-act=obgddel]')`));
await ev(`F('#od_bw','2600'); C('[data-act=obgdsave]')`); await sleep(400);
chk('signed: other fields still save, entry untouched', await ev(`D.obg.dels[0].bw===2600 && LG().role==='Assisted' && LG().signedBy==='Dr K' && /signed logbook entry unchanged/.test(T('#toast'))`));
chk('signed: core refuses a frozen change', await ev(`/signed/.test(obgSaveDel(D, DL, Object.assign({}, D.obg.dels[0], {role:'Observed', bw:'2600', apgar1:'7', apgar5:'10', bloodMl:'350'}), obgCtx()).err||'')`));

// ---- PPH tracker ----
await ev(`location.hash='#/obg?s=pph&d='+DL`); await sleep(400);
chk('PPH start prefilled from the delivery', await ev(`val('oq_del')===DL && /T03:10$/.test(val('oq_bt'))`));
await ev(`F('#oq_bt', LT(1)); C('[data-act=obgqstart]')`); await sleep(400);
chk('PPH record linked to the delivery', await ev(`D.obg.pphs.length===1 && D.obg.pphs[0].delId===DL && D.obg.pphs[0].pid==='p1' && /\\d+ min/.test(T('#oq_timer'))`));
await ev(`F('#oq_ml','0'); C('[data-act=obgqloss]')`); await sleep(200); chk('0 mL blood loss refused', await ev(`/more than 0/.test(T('#toast')) && !D.obg.pphs[0].losses.length`));
await ev(`F('#oq_ml','350'); F('#oq_how','drape'); C('[data-act=obgqloss]')`); await sleep(350);
await ev(`F('#oq_ml','300'); C('[data-act=obgqloss]')`); await sleep(350);
chk('cumulative loss, severity from the classification, trigger', await ev(`/650 mL/.test(T('#oq_loss')) && /Minor PPH/.test(T('#oq_sev')) && /trigger/i.test(T('#oq_trig'))`));
await ev(`F('#oq_hr','120'); F('#oq_sbp','90'); F('#oq_dbp','50')`);
chk('shock index live, 2 decimals', await ev(`/Shock index 1\\.33/.test(T('#oq_si'))`));
await ev(`C('[data-act=obgqvit]')`); await sleep(350);
chk('vitals saved with abnormal signs flagged from data', await ev(`D.obg.pphs[0].vitals.length===1 && /SI 1\\.33/.test(T('#oq_vitals')) && /Pulse 120/.test(T('#oq_abn'))`));
await ev(`C('[data-act=obgqstep][data-s=txa]')`); await sleep(350);
chk('timed step ticked with time and minutes after birth', await ev(`!!D.obg.pphs[0].steps.txa && $('[data-act=obgqstep][data-s=txa]').getAttribute('aria-pressed')==='true' && /min after birth/.test(T('.obgstep[data-s=txa]'))`));
chk('360px: PPH tracker', await noHScroll());
await ev(`C('[data-act=obgprint]')`); await sleep(300);
chk('PPH print de-identified', await ev(`window.__printed===1 && /PPH summary/.test(__lastPrint) && !/UH-55123|Testname/.test(__lastPrint) && /De-identified/.test(__lastPrint) && /650 mL/.test(__lastPrint)`));

// ---- Delivery summary print ----
await ev(`location.hash='#/obg?s=del&o='+DL`); await sleep(400);
chk('summary preview de-identified, escaped', await ev(`/Delivery summary/.test(T('#ob_prev')) && !/UH-55123|Testname/.test(T('#ob_prev')) && /DEL-/.test(T('#ob_prev')) && !$('#ob_prev img')`));
await ev(`C('[data-act=obgprint]')`); await sleep(300);
chk('delivery print de-identified, month only (no date of birth, no time)', await ev(`window.__printed===2 && !/UH-55123|Testname/.test(__lastPrint) && /De-identified/.test(__lastPrint) && /Robson group/.test(__lastPrint) && !/03:10/.test(__lastPrint) && /Month of birth/.test(__lastPrint) && !new RegExp(D.obg.dels[0].date).test(__lastPrint)`));
await ev(`C('#ob_ident')`); await sleep(300); await ev(`C('[data-act=obgprint]')`); await sleep(300);
chk('identifiers for one print only (name escaped, time shown)', await ev(`window.__printed===3 && /UH-55123/.test(__lastPrint) && /03:10/.test(__lastPrint) && /&lt;img/.test(__lastPrint) && !$('#ob_ident').checked && obgIdent===false && !window.__xss`));
await nav('#/obg?s=home'); chk('leaving clears the print area', await ev(`$('#print').innerHTML===''`));

// ---- Calculators and formulary ----
await nav('#/obg?s=calc');
chk('calculator list without modified Bishop (Q15)', await ev(`$$('#oc_list a').length===Object.keys(obgCalcs()).length-1 && !$('#oc_list a[data-c=ModBishop]') && !!$('#oc_list a[data-c=Bishop]')`));
await nav('#/obg?s=calc&c=ModBishop'); chk('modified Bishop not reachable by URL', await ev(`!!$('#oc_list')`));
await nav('#/obg?s=calc&c=EDD'); chk('EDD takes a date input', await ev(`$('.ocin[data-k=lmp]').type==='date'`));
await ev(`F('.ocin[data-k=lmp]', addDays(today(),-70))`);
chk('EDD and GA on their own result lines', await ev(`/^EDD \\d+ \\w+ \\d{4}$/.test(T('#oc_main')) && /GA today 10w0d/.test(T('#oc_sub')) && T('#oc_band').length>20`));
chk('360px: calculator', await noHScroll());
await nav('#/obg?s=calc&c=ShockIndex'); await ev(`F('.ocin[data-k=hr]','100'); F('.ocin[data-k=sbp]','110')`); chk('shock index 2 decimals', await ev(`T('#oc_main')==='Shock index 0.91'`));
await nav('#/obg?s=calc&c=CRL'); await ev(`F('.ocin[data-k=crl]','60')`); chk('CRL result', await ev(`/^GA \\d+w\\dd \\(\\d+ days\\)$/.test(T('#oc_main'))`));
await nav('#/obg?s=calc&c=Ganzoni'); await ev(`F('.ocin[data-k=wt]','60'); F('.ocin[data-k=hb]','8'); F('.ocin[data-k=target]','11')`); chk('Ganzoni result', await ev(`/^Iron deficit \\d+ mg$/.test(T('#oc_main'))`));
await nav('#/obg?s=calc&c=MTXdose'); await ev(`F('.ocin[data-k=ht]','160'); F('.ocin[data-k=wt]','60')`); chk('methotrexate result', await ev(`/^Methotrexate \\d+ mg$/.test(T('#oc_main')) && /BSA/.test(T('#oc_band'))`));
await nav('#/obg?s=calc&c=Robson'); await ev(`F('.ocin[data-k=fet]','1'); F('.ocin[data-k=pres]','ceph'); F('.ocin[data-k=ga]','term'); F('.ocin[data-k=par]','0'); F('.ocin[data-k=onset]','cs')`);
chk('Robson subgroup', await ev(`T('#oc_main')==='Group 2b'`));
await nav('#/obg?s=form'); chk('formulary lists the pack drugs', await ev(`$$('#of_list details').length===obgPack().formulary.length`)); chk('360px: formulary', await noHScroll());

// ---- Reload, lock, patient delete ----
await ev(`Store.flush()`); await sleep(300); await send('Page.reload'); await sleep(1800); await unlock(); await ev(helpers);
chk('reload keeps everything', await ev(`D.obg.pregs.length===1 && D.obg.ancs.length===1 && D.obg.lcg[0].obs.length===2 && D.obg.dels.length===1 && D.obg.pphs[0].losses.length===2 && D.logbook.length===1`));
await ev(`location.hash='#/obg?s=del&o='+D.obg.dels[0].id`); await sleep(400); await ev(`C('#ob_ident')`); await sleep(250); await ev(`C('[data-act=obgprint]')`); await sleep(200);
await ev(`ACT.lock()`); await sleep(500); chk('lock clears the print area and the choice', await ev(`D===null && $('#print').innerHTML==='' && obgIdent===false`));
await unlock(); await ev(helpers); await nav('#/patient/p1'); await ev(`C('[data-act=delpt]')`); await sleep(600);
chk('patient delete: OBG records go, delivery and logbook stay unlinked', await ev(`!D.patients.some(p=>p.id==='p1') && !D.obg.pregs.length && !D.obg.ancs.length && !D.obg.lcg.length && !D.obg.pphs.length && D.obg.dels.length===1 && D.obg.dels[0].pid==='' && D.obg.dels[0].time==='' && D.obg.dels[0].bw===null && D.logbook.length===1 && D.logbook[0].pid===null`));
await nav('#/obg?s=del'); chk('deliveries still open', await ev(`$$('#od_list .obgli').length===1`));
await nav('#/obg?s=del&o=gone'); chk('missing delivery handled', await ev(`/no longer in the app/.test(T('#obgbody'))`));
await ev(`D.settings.betaDepts=false; Store.save()`); await nav('#/more'); chk('beta off again: tile gone, Derma active', !/#\/obg/.test(await tiles()) && await ev(`activeDept()==='derma'`));
chk('no XSS', await ev(`!window.__xss`));
chk('no console errors', errs.length === 0); if (errs.length) console.log('ERRORS', JSON.stringify(errs));
console.log(fails ? fails + ' of ' + count + ' FAILED' : 'ALL ' + count + ' PASS'); process.exit(fails ? 1 : 0);
