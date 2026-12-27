import { readFileSync as __rf } from 'fs';
const __DLG = __rf(new URL('./dlg-auto.js', import.meta.url), 'utf8');
import fs from 'fs';
const list = await (await fetch('http://127.0.0.1:9333/json')).json();
const ws = new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0; const pend={}; const errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}
 if(d.method==='Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);
 if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error') errs.push('console: '+d.params.args.map(a=>a.value||a.description).join(' '));};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async(expr)=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true}); if(r.result.exceptionDetails) errs.push('EVAL '+expr.slice(0,60)+': '+(r.result.exceptionDetails.exception?.description||'')); return r.result.result?.value;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(n)=>{const r=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync('/tmp/shots/'+n+'.png',Buffer.from(r.result.data,'base64'));};
fs.mkdirSync('/tmp/shots',{recursive:true});
await send('Runtime.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}})"+';'+__DLG});
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
await send('Page.navigate',{url:'http://localhost:8765/'}); await sleep(1500);
await shot('01-lock');
await ev(`document.getElementById('pin').value='1234';document.getElementById('pin2').value='1234';document.getElementById('unlock').click()`); await sleep(2500);
await shot('02-home');
// thesis setup with vitiligo preset
await ev(`location.hash='#/thesis-setup?preset=vitiligo'`); await sleep(400); await ev(`document.getElementById('t_scale').value='VASI'; ACT.tsave()`); await sleep(400);
// quick add
await ev(`location.hash='#/add'`); await sleep(400); await shot('03-add');
await ev(`$('#q_uhid').value='2026-1001';$('#q_name').value='Ravi';$('#q_age').value='28';$('#q_phone').value='9876543210';
 $('[data-group=q_sex] [data-v=M]').click();$('[data-group=q_fst] [data-v=IV]').click();$('[data-group=q_dxfav] [data-v=Vitiligo]').click();
 $('[data-group=q_bk] [data-v="Thesis Case"]').click();$('[data-group=q_fu] [data-v="28"]').click();$('[data-act=qasave][data-then=open]').click()`); await sleep(600);
await shot('04-visit');
const vid = await ev(`ROUTE.id`);
await ev(`location.hash='#/score/${vid}/VASI'`); await sleep(400);
await ev(`const s=$('#sform');s.querySelector('[data-k="hands.hu"]').value='2';s.querySelector('[data-k="hands.dp"]').value='75';s.dispatchEvent(new Event('input'));`); await sleep(200);
await shot('05-score'); console.log('VASI shown', await ev(`$('#tot').textContent`));
await ev(`ACT.savescore()`); await sleep(400);
await ev(`location.hash='#/map/${vid}?c=face'`); await sleep(400); await shot('06-map');
// add a photo via canvas
await ev(`(async()=>{const c=document.createElement('canvas');c.width=800;c.height=600;const x=c.getContext('2d');x.fillStyle='#c9a';x.fillRect(0,0,800,600);x.fillStyle='#fff';x.beginPath();x.arc(400,300,120,0,7);x.fill();await savePhoto(c,{pid:V('${vid}').pid,vid:'${vid}',cat:'Clinical'});await savePhoto(c,{pid:V('${vid}').pid,vid:'${vid}',cat:'Dermoscopy'});})()`); await sleep(500);
await ev(`location.hash='#/vault'`); await sleep(800); await shot('07-vault');
const phid = await ev(`D.photos[0].id`);
await ev(`location.hash='#/deid/${phid}'`); await sleep(800); await ev(`deid.rects.push({x:100,y:100,w:300,h:80,t:'bar'},{x:450,y:300,w:200,h:150,t:'blur'});drawDeid();`); await shot('08-deid');
await ev(`ACT.dsave()`); await sleep(800);
await ev(`location.hash='#/compare/'+D.photos[0].pid`); await sleep(800); await shot('09-compare');
await ev(`location.hash='#/logadd?vid=${vid}'`); await sleep(400); await ev(`ACT.logsave(document.querySelector('[data-act=logsave]'))`); await sleep(400);
await ev(`location.hash='#/logbook'`); await sleep(400); await shot('10-logbook');
await ev(`ACT.invadd({dataset:{pid:V('${vid}').pid,vid:'${vid}'}})`); await sleep(300); await ev(`ACT.invsave(document.querySelector('[data-act=invsave]'))`); await sleep(300);
await ev(`location.hash='#/inv'`); await sleep(300); await shot('11-inv');
await ev(`location.hash='#/thesis'`); await sleep(400); await shot('12-thesis');
await ev(`location.hash='#/cal'`); await sleep(300); await shot('13-cal');
await ev(`location.hash='#/analytics'`); await sleep(300); await shot('14-analytics');
await ev(`location.hash='#/formulary?w=20'`); await sleep(300); await shot('15-formulary');
await ev(`location.hash='#/formulary?t=iso&w=60'`); await sleep(300);
await ev(`location.hash='#/formulary?t=comp'`); await sleep(300);
await ev(`location.hash='#/formulary?t=ftu'`); await sleep(300);
await ev(`location.hash='#/formulary?t=ligno'`); await sleep(300);
await ev(`location.hash='#/checklists'`); await sleep(300); await shot('16-check');
await ev(`location.hash='#/wa/'+V('${vid}').pid+'?l=te&t=scabies'`); await sleep(300); await shot('17-wa');
await ev(`location.hash='#/patient/'+V('${vid}').pid`); await sleep(500); await shot('18-patient');
await ev(`location.hash='#/settings'`); await sleep(300);
// exports: capture blobs
const x = await ev(`(async()=>{const {rows,dict,ael}=thesisRows(true);const b=makeXLSX([['Data',rows],['Data dictionary',dict],['Adverse events',ael]]);const l=makeXLSX([['Logbook',logRows()],['Summary',logSummary()]]);const ab=async b=>btoa(String.fromCharCode(...new Uint8Array(await b.arrayBuffer())));return {t:await ab(b),l:await ab(l),rows}})()`);
fs.writeFileSync('/tmp/thesis.xlsx',Buffer.from(x.t,'base64'));fs.writeFileSync('/tmp/log.xlsx',Buffer.from(x.l,'base64'));console.log(JSON.stringify(x.rows));
// persistence: lock & unlock
await ev(`lockApp()`); await sleep(500); await ev(`$('#pin').value='9999';$('#unlock').click()`); await sleep(1500); console.log('wrong pin msg:', await ev(`$('#lerr').textContent`));
await ev(`$('#pin').value='1234';$('#unlock').click()`); await sleep(1500); console.log('after unlock patients:', await ev(`D.patients.length+' '+D.photos.length`));
// tablet
await send('Emulation.setDeviceMetricsOverride',{width:1180,height:820,deviceScaleFactor:1,mobile:false}); await ev(`location.hash='#/patient/'+D.patients[0].id`); await sleep(800); await shot('19-tablet');

// ---------- extended checks ----------
const chk=(name,cond)=>console.log((cond?'PASS ':'FAIL ')+name);
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
await ev(`window.__dl=[];download=async(b,n)=>{window.__dl.push({n,b})};`);
// enter key in quick add must not reload
await ev(`location.hash='#/add'`); await sleep(300);
await ev(`window.__mark=1; const i=$('#q_uhid'); i.value='X1'; i.form.requestSubmit ? i.form.requestSubmit() : i.form.submit();`); await sleep(500);
chk('enter does not reload', await ev(`window.__mark===1 && !!D`));
// thesis auto-enrol: patient with bucket before thesis exists (simulate)
await ev(`D.patients.push({id:'pz',uhid:'Z9',buckets:['Thesis Control'],created:'2026-11-01T00:00:00Z'}); location.hash='#/thesis-setup'`); await sleep(300); await ev(`ACT.tsave()`); await sleep(300);
chk('auto-enrol control', await ev(`P('pz').arm==='Control' && P('pz').studyId==='T002'`));
// auto-enrol date is the LOCAL (IST) day: registered 01:00 IST on 6 Dec → enrolled 6 Dec, not 5 Dec (UTC)
await send('Emulation.setTimezoneOverride',{timezoneId:'Asia/Kolkata'});
await ev(`D.patients.push({id:'pz2',uhid:'Z10',buckets:['Thesis Case'],created:new Date(2026,11,6,1,0).toISOString()}); location.hash='#/thesis-setup'`); await sleep(300); await ev(`ACT.tsave()`); await sleep(300);
chk('auto-enrol uses local date (IST)', await ev(`P('pz2').enrolled==='2026-12-06'`));
await ev(`D.patients=D.patients.filter(p=>p.id!=='pz2'); Store.save()`);
await send('Emulation.setTimezoneOverride',{timezoneId:''});
// WA template save keeps placeholders
const pid = await ev(`D.patients.find(p=>p.uhid==='2026-1001').id`);
await ev(`location.hash='#/wa/${pid}?t=followup&l=en'`); await sleep(300);
await ev(`$('#wa_savetpl').checked=true; window.open=()=>{}; ACT.wasend()`); await sleep(200);
chk('template keeps {name}', await ev(`D.templates.followup.en.includes('{name}') && !D.templates.followup.en.includes('Ravi')`));
// phone normalisation
await ev(`$('#wa_ph').value='09876543210'; window.__u=''; window.open=u=>window.__u=u; ACT.wasend()`); chk('phone 0-prefix', (await ev(`window.__u`)).startsWith('https://wa.me/919876543210'));
// all score calculators render & save
const vid2 = await ev(`D.visits[0].id`);
for (const k of ['PASI','EASI','SCORAD','SALT','MASI','mMASI','VASI','GAGS','DLQI']) { await ev(`location.hash='#/score/${vid2}/${k}'`); await sleep(250); await ev(`ACT.savescore()`); await sleep(150); }
chk('9 scores saved', await ev(`D.scores.length>=10`));
// edit existing score
const sid = await ev(`D.scores.find(s=>s.scale==='PASI').id`); await ev(`location.hash='#/score/${vid2}/PASI/${sid}'`); await sleep(300);
await ev(`(()=>{const s=$('#sform');s.querySelector('[data-k="trunk.e"]').value='3';s.querySelector('[data-k="trunk.i"]').value='3';s.querySelector('[data-k="trunk.s"]').value='3';s.querySelector('[data-k="trunk.a"]').value='3';ACT.savescore()})()`); await sleep(200);
chk('PASI edit = 8.1', await ev(`D.scores.find(s=>s.id==='${sid}').total===8.1`));
// change from baseline: PASI 75 milestone, "worse" wording, objective SCORAD band
await ev(`(()=>{const p0=D.patients[0];D.patients.push({...p0,id:'tp1',uhid:'T-CHG'});D.visits.push({id:'tv0',pid:'tp1',date:'2026-01-01',label:'Baseline',dx:[]},{id:'tv1',pid:'tp1',date:'2026-02-01',label:'Week 4',dx:[]});D.scores.push({id:'ts0',vid:'tv0',pid:'tp1',scale:'PASI',inputs:{},total:8.1,date:'2026-01-01'});})()`);
await ev(`location.hash='#/score/tv1/PASI'`); await sleep(300);
await ev(`(()=>{const s=$('#sform');for(const k of ['e','i','s'])s.querySelector('[data-k="trunk.'+k+'"]').value='1';s.querySelector('[data-k="trunk.a"]').value='2';s.dispatchEvent(new Event('input'))})()`); await sleep(150);
const chg = await ev(`$('#extra').textContent`); console.log('change text:', chg);
chk('PASI 75 milestone shown', chg.includes('77.8% improvement') && chg.includes('PASI 75 reached'));
await ev(`(()=>{const s=$('#sform');for(const k of ['e','i','s'])s.querySelector('[data-k="trunk.'+k+'"]').value='4';s.querySelector('[data-k="trunk.a"]').value='4';s.dispatchEvent(new Event('input'))})()`); await sleep(150);
chk('worse wording', (await ev(`$('#extra').textContent`)).includes('% worse'));
await ev(`location.hash='#/score/tv1/SCORAD'`); await sleep(300);
await ev(`(()=>{const s=$('#sform');s.querySelector('[data-k="bsaOverride"]').value='50';s.querySelector('[data-k="int.er"]').value='3';s.dispatchEvent(new Event('input'))})()`); await sleep(150);
chk('oSCORAD band', (await ev(`$('#extra').textContent`)) === 'Objective SCORAD: 20.5 (moderate)');
await ev(`D.patients=D.patients.filter(p=>p.id!=='tp1');D.visits=D.visits.filter(v=>v.pid!=='tp1');D.scores=D.scores.filter(s=>s.pid!=='tp1');Store.save()`);
// formulary: methotrexate shows WEEKLY interval and max cap; compounding over 100% warns
await ev(`location.hash='#/formulary?w=60'`); await sleep(300);
const mtxCalc = await ev(`[...document.querySelectorAll('details.drug')].find(d=>d.querySelector('summary b').textContent==='Methotrexate').querySelector('.calc').textContent`); console.log('MTX calc:', mtxCalc);
chk('MTX weekly + capped', mtxCalc.includes('12–25 mg/WEEK') && mtxCalc.includes('capped at max 25'));
const hcqCalc = await ev(`[...document.querySelectorAll('details.drug')].find(d=>d.querySelector('summary b').textContent==='Hydroxychloroquine').querySelector('.calc b').textContent`);
chk('HCQ 300 mg/day', hcqCalc === '300 mg/day');
await ev(`location.hash='#/formulary?t=comp'`); await sleep(300);
await ev(`$('#cc').value='Salicylic acid 60, Urea 50'; $('#cc').dispatchEvent(new Event('input'))`); await sleep(100);
chk('compound >100% warns', await ev(`!!$('#cwarn') && $('#cwarn').textContent.includes('110%')`));
await ev(`$('#cc').value='Salicylic acid 3'; $('#cc').dispatchEvent(new Event('input'))`); await sleep(100);
chk('compound normal has base', await ev(`!$('#cwarn') && $('#cres').textContent.includes('q.s.')`));
// map pins on every chart
await ev(`window.__dlgDefault='note';`);
for (const c of ['body-front','body-back','face','scalp','oral','genital','hands','nerves']) { await ev(`location.hash='#/map/${vid2}?c=${c}&t=biopsy'`); await sleep(200); await ev(`(()=>{const r=$('#map').getBoundingClientRect();$('#map').dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width/2,clientY:r.top+r.height/2,bubbles:true}))})()`); await sleep(150); }
chk('8 pins', await ev(`D.pins.length===8`)); await shot('20-nerves');
// bad route params
await ev(`location.hash='#/map/${vid2}?c=bogus&t=bogus'`); await sleep(200); await ev(`location.hash='#/wa/${pid}?l=xx&t=yy'`); await sleep(200);
// investigations flow with SSS
await ev(`ACT.invadd({dataset:{pid:'${pid}'}})`); await sleep(200);
await ev(`(()=>{$('#i_type').value='Slit skin smear';$('#i_type').onchange({target:$('#i_type')});const s=$$('.ssi');s[0].value='2';s[1].value='3';s[2].value='4';ACT.invsave($('[data-act=invsave]'))})()`); await sleep(200);
chk('BI = 3', await ev(`D.inv.at(-1).bi===3`));
await ev(`window.__dlgDefault='BT Hansen, BI 3+'; ACT.invnext({dataset:{id:D.inv.at(-1).id}}); ACT.invnext({dataset:{id:D.inv.at(-1).id}})`); await sleep(200);
chk('inv correlated', await ev(`D.inv.at(-1).status==='done'`));
// reminders + ics
await ev(`ACT.remadd({dataset:{pid:'${pid}'}})`); await sleep(200); await ev(`$('#r_time').value='10:30';ACT.remsave($('[data-act=remsave]'))`); await sleep(300);
chk('ics generated', await ev(`window.__dl.some(d=>d.n==='reminder.ics')`));
await ev(`ACT.icsall()`); chk('ics all', await ev(`window.__dl.some(d=>d.n==='pg-derma-followups.ics')`));
const ics = await ev(`window.__dl.find(d=>d.n==='reminder.ics').b.text()`); chk('ics valid', ics.includes('BEGIN:VEVENT') && ics.includes('T103000'));
// logbook export + recent pick custom
await ev(`location.hash='#/logadd'`); await sleep(200); await ev(`$('#l_proc').value='__other';$('#l_other').value='Leech therapy';ACT.logsave($('[data-act=logsave]'))`); await sleep(300);
await ev(`location.hash='#/logadd'`); await sleep(200); await ev(`ACT.lpick({dataset:{v:'Leech therapy'}})`); chk('recent custom proc', await ev(`$('#l_proc').value==='__other' && $('#l_other').value==='Leech therapy'`));
await ev(`location.hash='#/logbook'`); await sleep(200); await ev(`ACT.logxlsx()`); await sleep(200);
await ev(`ACT.logpdf=ACT.logpdf; window.print=()=>{}; ACT.logpdf()`); chk('print html', await ev(`$('#print').innerHTML.includes('Leech therapy')`));
// thesis exports
await ev(`location.hash='#/thesis'`); await sleep(300); await ev(`ACT.thxlsx(); ACT.thcsv()`); await sleep(300);
chk('thesis files', await ev(`window.__dl.some(d=>d.n.startsWith('thesis-data')&&d.n.endsWith('.xlsx')) && window.__dl.some(d=>d.n.endsWith('.csv'))`));
const tx = await ev(`(async()=>{const d=window.__dl.find(d=>d.n.startsWith('thesis-data')&&d.n.endsWith('.xlsx'));const u=new Uint8Array(await d.b.arrayBuffer());let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s)})()`);
fs.writeFileSync('/tmp/thesis2.xlsx',Buffer.from(tx,'base64'));
// AE + CRF save
await ev(`location.hash='#/visit/${vid2}'`); await sleep(300);
await ev(`ACT.aeadd({dataset:{id:'${vid2}'}})`); await sleep(150); await ev(`$('#ae_ev').value='Burning';ACT.aesave({dataset:{id:'${vid2}'}})`); await sleep(300);
await ev(`$('[data-group=crf_Koebner] [data-v="1"]').click(); $('#crf_Repig_pct').value='20'; ACT.savecrf({dataset:{id:'${vid2}'}})`);
chk('CRF saved', await ev(`V('${vid2}').crf.Koebner==='1' && V('${vid2}').crf.Repig_pct==='20' && V('${vid2}').ae.length===1`));
// formulary tabs & drug add
for (const t of ['drugs','iso','ftu','comp','ligno']) { await ev(`location.hash='#/formulary?t=${t}&w=25'`); await sleep(150); }
chk('iso dose shows 2 decimals', await ev(`(location.hash='#/formulary?t=iso&w=60', new Promise(r=>setTimeout(()=>{$('#iw').value='60';$('#id').value='15';$('#id').dispatchEvent(new Event('input'));r($('#ires').textContent)},200)))`).then(t=>/0\.25 mg\/kg\/day/.test(t)));
chk('SALT band S-subclass + severity', await ev(`(location.hash='#/score/${vid2}/SALT', new Promise(r=>setTimeout(()=>{const e=$('#sform [data-k=top]');e.value='55';e.dispatchEvent(new Event('input',{bubbles:true}));r($('#tot').textContent+'|'+$('#band').textContent)},250)))`).then(t=>t==='22|S1 · moderate'));
chk('comp result', await ev(`(location.hash='#/formulary?t=comp', new Promise(r=>setTimeout(()=>r($('#cres').textContent),200)))`).then(t=>/Hydroquinone/.test(t)));
await ev(`location.hash='#/formulary'`); await sleep(200); await ev(`ACT.drugadd()`); await sleep(100); await ev(`$('#d_name').value='Test drug';$('#d_k0').value='2';ACT.drugsave($('[data-act=drugsave]'))`); await sleep(200);
chk('custom drug', await ev(`D.formulary.some(d=>d.name==='Test drug')`));
// checklists
await ev(`location.hash='#/checklists?k=4'`); await sleep(200); await ev(`$$('[data-act=chk]').forEach(c=>{c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))})`); chk('checklist', await ev(`D.checks['Chemical peel'].filter(Boolean).length===9`));
// patient edit + compare side mode
await ev(`ACT.editpt({dataset:{id:'${pid}'}})`); await sleep(150); await ev(`$('#e_name').value='Ravi K';ACT.savept({dataset:{id:'${pid}'}})`); chk('edit pt', await ev(`P('${pid}').name==='Ravi K'`));
await ev(`location.hash='#/compare/${pid}?m=side'`); await sleep(400);
// settings save
await ev(`location.hash='#/settings'`); await sleep(200); await ev(`$('#s_name').value='Sriram';$('#s_start').value='2025-11-01';ACT.ssave()`);
chk('residency year', await ev(`residencyYear('2026-11-19')==='JR2'`));
// backup roundtrip
const before = await ev(`JSON.stringify({p:D.patients.length,v:D.visits.length,ph:D.photos.length,s:D.scores.length})`);
await ev(`exportBackup()`); await sleep(800);
chk('backup file', await ev(`window.__dl.some(d=>d.n.endsWith('.pgbak'))`));
await ev(`window.__bk=window.__dl.find(d=>d.n.endsWith('.pgbak')).b; window.__dlgDefault=true;`);
// wipe then restore
await ev(`(async()=>{await IDB.clear('photos');await IDB.clear('kv');await IDB.clear('meta');})()`);
await ev(`(async()=>{await importBackup(new File([window.__bk],'b.pgbak'));})()`); await sleep(300);
await ev(`lockApp(true)`); await sleep(400); await ev(`$('#pin').value='1234';$('#unlock').click()`); await sleep(2000);
const after = await ev(`JSON.stringify({p:D.patients.length,v:D.visits.length,ph:D.photos.length,s:D.scores.length})`);
chk('restore identical '+after, before===after);
chk('photo decrypts after restore', await ev(`photoURL(D.photos[0].id).then(u=>u.startsWith('blob:'))`));
// corrupt backup rejected
const bad = await ev(`importBackup(new File([window.__bk.slice(0,100)],'x')).then(()=> 'accepted', e=>e.message)`); chk('truncated backup rejected: '+bad, bad!=='accepted');
// change PIN
await ev(`window.__dlgQueue=['1234','5678','5678']; ACT.chpin()`); await sleep(3000);
await ev(`lockApp()`); await sleep(300); await ev(`$('#pin').value='5678';$('#unlock').click()`); await sleep(2000);
chk('new PIN works', await ev(`!!D && D.photos.length>0`));
chk('photo decrypts after PIN change', await ev(`photoURL(D.photos[0].id).then(u=>u.startsWith('blob:'))`));
// delete visit & patient cascade
await ev(`window.__dlgDefault=true; ACT.delpt({dataset:{id:'${pid}'}})`); await sleep(800);
chk('cascade delete', await ev(`!D.patients.some(p=>p.id==='${pid}') && !D.photos.some(x=>x.pid==='${pid}') && !D.scores.length`));
chk('photo blobs gone', await ev(`IDB.keys('photos').then(k=>k.length===0)`));

// 2026-12-13: quick add against an existing UHID keeps G6PD / allergy flags; typed-but-not-added diagnosis is saved
await ev(`location.hash='#/add'`); await sleep(400);
await ev(`$('#q_uhid').value='SAFE-1';$('[data-group=q_flags] [data-v="G6PD deficient"]').click();$('[data-group=q_all] [data-v=Sulfa]').click();$('[data-act=qasave][data-then=open]').click()`); await sleep(600);
await ev(`location.hash='#/add?r=1'`); await sleep(400);
await ev(`$('#q_uhid').value='safe-1';$('#q_uhid').dispatchEvent(new Event('input'))`); await sleep(100);
chk('existing-UHID note shows kept flags', await ev(`$('#exnote').textContent.includes('G6PD deficient') && $('#exnote').textContent.includes('Sulfa')`));
await ev(`$('[data-group=q_flags] [data-v=Pregnant]').click();$('[data-group=q_all] [data-v="None known"]').click();$('#q_dxs').value='Pityriasis rosea';$('[data-act=qasave][data-then=open]').click()`); await sleep(600);
const sp = await ev(`JSON.stringify((p=>({f:p.flags,a:p.allergies,dx:p.dx,v:D.visits.filter(v=>v.pid===p.id).length}))(D.patients.find(p=>p.uhid==='SAFE-1')))`);
chk('flags merged, not erased '+sp, (o=>o.f.includes('G6PD deficient')&&o.f.includes('Pregnant')&&o.a.join()==='Sulfa'&&o.v===2)(JSON.parse(sp)));
chk('typed diagnosis saved without Add', JSON.parse(sp).dx.includes('Pityriasis rosea') && await ev(`V(ROUTE.id).dx.includes('Pityriasis rosea')`));
// loaded with details (?pid=) → unticking a flag really removes it
const spid = await ev(`D.patients.find(p=>p.uhid==='SAFE-1').id`);
await ev(`location.hash='#/add?pid=${spid}'`); await sleep(400);
await ev(`$('[data-group=q_flags] [data-v=Pregnant]').click();$('[data-act=qasave][data-then=open]').click()`); await sleep(600);
chk('loaded form can untick a flag', await ev(`(p=>!p.flags.includes('Pregnant')&&p.flags.includes('G6PD deficient'))(D.patients.find(p=>p.uhid==='SAFE-1'))`));
// isotretinoin: target reached message
await ev(`location.hash='#/formulary?t=iso&w=60'`); await sleep(400);
await ev(`$('#ig').value='7500';$('#ig').dispatchEvent(new Event('input'))`); await sleep(100);
chk('iso target reached shown', await ev(`!!$('#ireached') && !$('#ires').textContent.includes('Remaining')`));
chk('iso progress in mg/kg', await ev(`$('#itaken').textContent.includes('125 mg/kg') && $('#itaken').textContent.includes('100%')`));
await ev(`$('#ig').value='3600';$('#ig').dispatchEvent(new Event('input'))`); await sleep(100);
chk('iso half-way progress', await ev(`$('#itaken').textContent==='60 mg/kg (50% of target)' && $('#ires').textContent.includes('Remaining: 3600 mg')`));
await ev(`$('#iw').value='-60';$('#iw').dispatchEvent(new Event('input'))`); await sleep(100);
chk('iso negative weight warns', await ev(`!!$('#iwarn') && !$('#ires').textContent.includes('Target')`));
// formulary: a typo weight shows one warning and no dose lines
await ev(`location.hash='#/formulary?t=drugs'`); await sleep(400);
await ev(`$('#fw').value='650';$('#fw').dispatchEvent(new Event('input'))`); await sleep(100);
chk('formulary typo weight warns, no doses', await ev(`!$('#fwwarn').hidden && !$$('#dl .calc').length`));
await ev(`$('#fw').value='60';$('#fw').dispatchEvent(new Event('input'))`); await sleep(100);
chk('formulary valid weight doses back', await ev(`$('#fwwarn').hidden && $$('#dl .calc').length>5 && D.settings.lastWt===60`));
// score saved while it was deleted elsewhere (sync) saves as new instead of crashing
{ const vid = await ev(`D.visits[0].id`); await ev(`D.scores.push({id:'gone1',vid:'${vid}',pid:D.visits[0].pid,scale:'GAGS',inputs:{fh:'2'},total:4,date:D.visits[0].date});location.hash='#/score/${vid}/GAGS/gone1'`); await sleep(500);
  const onScore = await ev(`!!$('#sform')`);
  await ev(`D.scores=D.scores.filter(s=>s.id!=='gone1');ACT.savescore()`); await sleep(400);
  chk('score deleted elsewhere saves as new', onScore && await ev(`D.scores.some(s=>s.vid==='${vid}'&&s.scale==='GAGS'&&s.id!=='gone1')`)); }
// slit-skin smear site >6 is held to 6
await ev(`ACT.invadd({dataset:{pid:'${spid}'}})`); await sleep(300);
await ev(`$('#i_type').value='Slit skin smear';$('#i_type').onchange({target:$('#i_type')});{const ss=$$('.ssi');ss[0].value='10';ss[1].value='2';ACT.invsave(document.querySelector('[data-act=invsave]'))}`); await sleep(300);
chk('SSS BI clamped', await ev(`D.inv.find(i=>i.pid==='${spid}').bi`)===4);

// 2026-12-20: a patient who missed W4 and comes at week 8 is recorded as W8, not W4
await ev(`D.thesis={title:'T',scale:'PASI',weeks:[0,4,8,12],vars:[],groupA:'A',groupB:'B'};
 D.patients.push({id:'tw',uhid:'TW-1',arm:'Case',studyId:'T900',enrolled:addDays(today(),-55),buckets:[],name:'Asha'});D.visits.push({id:'tw0',pid:'tw',date:addDays(today(),-55),label:'Baseline',dx:[]});Store.save()`);
chk('missed W4 is chased while nothing later is recorded', await ev(`dueItems(0).some(d=>d.href==='#/patient/tw'&&d.title.startsWith('Thesis W4'))`));
await ev(`location.hash='#/add?pid=tw'`); await sleep(400);
chk('quick add preselects W8', await ev(`getChips('q_tv')==='W8' && $$('[data-group=q_tv] .chip').length===3`));
await ev(`$('[data-act=qasave][data-then=open]').click()`); await sleep(500);
chk('visit saved as W8', await ev(`V(ROUTE.id).label==='W8' && V(ROUTE.id).pid==='tw'`));
await ev(`D.scores.push({id:'tws',vid:ROUTE.id,pid:'tw',scale:'PASI',inputs:{},total:5,date:today()})`);
chk('export: W4 blank, score in W8', await ev(`(({rows:[h,...r]})=>{const x=r.find(a=>a[0]==='T900');return x[h.indexOf('PASI_W4')]===''&&x[h.indexOf('PASI_W8')]===5})(thesisRows(false))`));
chk('missed W4 no longer overdue', await ev(`!dueItems(0).some(d=>d.href==='#/patient/tw')`));
await ev(`location.hash='#/patient/tw'`); await sleep(400);
chk('schedule shows missed + record link for that visit', await ev(`$('.sched').textContent.includes('missed') && !!$('.sched a[href="#/add?pid=tw&tv=W4"]')`)); await shot('21-schedule');
await ev(`location.hash='#/add?pid=tw&tv=W4'`); await sleep(400); await shot('22-thesis-visit');
chk('record link preselects its own visit', await ev(`getChips('q_tv')==='W4'`));
await ev(`location.hash='#/add?r=9'`); await sleep(400);
await ev(`$('#q_uhid').value='tw-1';$('[data-act=qasave][data-then=open]').click()`); await sleep(500);
chk('typed UHID also uses the nearest visit', await ev(`V(ROUTE.id).label==='W12'`));
// WhatsApp cards use the matching reminder, never an overdue or unrelated date
await ev(`D.reminders.push({id:'w1',pid:'tw',type:'Review visit',date:addDays(today(),3),done:false},{id:'w2',pid:'tw',type:'Suture removal',date:addDays(today(),9),done:false},{id:'w3',pid:'tw',type:'HPE report collection',date:addDays(today(),-2),done:false})`);
const wa = async t => { await ev(`location.hash='#/wa/tw?l=en&t=${t}'`); await sleep(300); return ev(`$('#wa_txt').value`); };
const d3 = await ev(`fmt(addDays(today(),3))`), d9 = await ev(`fmt(addDays(today(),9))`);
chk('biopsy card: suture removal date', (await wa('biopsy')).includes('Suture removal on '+d9) && await ev(`!$('#wa_nodate')`));
chk('follow-up card: review date', (await wa('followup')).includes('on '+d3));
chk('report card: overdue date left blank with a note', (await wa('report')).includes('ready by ____') && await ev(`$('#wa_nodate').textContent.includes('HPE report collection')`)); await shot('23-wa-blank');
await ev(`$('#wa_ph').value='9876543210';$('#wa_savetpl').checked=true;window.open=()=>{};ACT.wasend()`); await sleep(200);
chk('blank date is saved as {date}', await ev(`D.templates.report.en.includes('{date}') && !D.templates.report.en.includes('____')`));
await ev(`D.reminders.push({id:'w4',pid:'tw',type:'Lab report',date:addDays(today(),9),done:false})`); await ev(`location.hash='#/home'`); await sleep(200);
chk('saved template fills the next date', (await wa('report')).includes('ready by '+d9));
// Home "Reports to trace" goes down once a report is correlated; Cancel does not correlate
await ev(`D.inv=[{id:'i1',pid:'tw',type:'Skin biopsy (HPE)',sent:today(),status:'traced'}];window.__dlgQueue=[null];ACT.invnext({dataset:{id:'i1'}})`); await sleep(300);
chk('cancel leaves report open', await ev(`D.inv[0].status==='traced'`));
await ev(`location.hash='#/home'`); await sleep(400); const openR = await ev(`$('#main').textContent.includes('1 open')`);
await ev(`window.__dlgQueue=['Psoriasis'];ACT.invnext({dataset:{id:'i1'}})`); await sleep(400);
chk('home report count clears when correlated', openR && await ev(`D.inv[0].status==='done' && !$('#main').textContent.includes('1 open') && $('#main').textContent.includes('All clear')`));

console.log('ERRORS', JSON.stringify(errs,null,1)); process.exit(0);
