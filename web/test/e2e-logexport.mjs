// Issue #44: logbook export leaves UHIDs out by default (unticked "Include UHIDs" per export, never saved),
// MTP / family-planning entries never carry UHID or indication; profile degree follows the active department;
// department patient messages use the first name only and the name can be removed.
// Ports: CDP_PORT (default 9333) and APP_URL (default http://localhost:8765/), like the other e2e tests.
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
await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}});" + DLG });
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 760, deviceScaleFactor: 2, mobile: true });
const nav = async h => { await ev(`location.hash='${h}'`); await sleep(400); };

await send('Page.navigate', { url: URL0 }); await sleep(1800);
await ev(`$('#pin').value='1234';$('#pin2').value='1234';$('#unlock').click()`); await sleep(2500);
chk('fresh vault unlocked, beta off', await ev(`!!D && D.settings.betaDepts===false`));

// seed: one ordinary entry, one MTP, one IUCD, each linked to a patient
await ev(`(()=>{ D.patients.push({id:'p1',uhid:'UH-111',name:'Priya Sharma',phone:'9876543210',buckets:['Routine']},{id:'p2',uhid:'UH-222',name:'Rani Devi',buckets:['Routine']},{id:'p3',uhid:'UH-333',name:'Kamla',buckets:['Routine']});
  D.logbook.push({id:'l1',proc:'Skin biopsy',cat:'Minor',role:'Performed',date:'2026-12-01',year:'JR1',pid:'p1',indication:'Lichen planus',supervisor:'Dr K'},
    {id:'l2',proc:'MTP, various methods (MVA / suction evacuation / medical)',cat:'Family planning',role:'Performed',date:'2026-12-02',year:'JR1',pid:'p2',indication:'Rani 8 weeks',notes:'Rani Devi'},
    {id:'l3',proc:'IUCD insertion / removal',cat:'Other',role:'Performed',date:'2026-12-03',year:'JR1',pid:'p3',indication:'Spacing'});
  Store.save();
  window.__x=null; const mx=makeXLSX; makeXLSX=s=>{ window.__x=JSON.stringify(s); return mx(s); }; download=()=>{}; window.print=()=>{}; })()`);

// ---- export UI ----
await nav('#/logbook');
chk('logbook shows the Include UHIDs option', await ev(`!!$('#lg_uhid') && /Include UHIDs/.test($('#lg_uhid_row').textContent)`));
chk('Include UHIDs is unticked by default', await ev(`$('#lg_uhid').checked===false`));
chk('option fits a 360 px screen (no horizontal scroll)', await ev(`$('#lg_uhid_row').getBoundingClientRect().width<=360 && document.documentElement.scrollWidth<=innerWidth+1`));

await ev(`ACT.logxlsx()`); await sleep(200);
chk('Excel default: no UHID column or value', await ev(`!!__x && !__x.includes('Patient UHID') && !/UH-\\d/.test(__x)`));
chk('Excel default: MTP indication / notes withheld', await ev(`!__x.includes('Rani') && __x.includes('Withheld (confidential procedure)') && __x.includes('Lichen planus')`));
await ev(`ACT.logpdf()`); await sleep(200);
chk('PDF default: no UHID header or value', await ev(`!/<th>UHID<\\/th>/.test($('#print').innerHTML) && !/UH-\\d/.test($('#print').innerHTML)`));

await ev(`$('#lg_uhid').click()`);
await ev(`ACT.logxlsx()`); await sleep(200);
chk('Excel ticked: ordinary UHID included', await ev(`__x.includes('Patient UHID') && __x.includes('UH-111')`));
chk('Excel ticked: never MTP / IUCD UHID or MTP name', await ev(`!__x.includes('UH-222') && !__x.includes('UH-333') && !__x.includes('Rani')`));
await ev(`ACT.logpdf()`); await sleep(200);
chk('PDF ticked: ordinary UHID only', await ev(`(h=>/<th>UHID<\\/th>/.test(h) && h.includes('UH-111') && !h.includes('UH-222') && !h.includes('UH-333') && !h.includes('Rani'))($('#print').innerHTML)`));
await ev(`dispatchEvent(new Event('afterprint'))`); await sleep(1800);
chk('PDF print area cleared after printing', await ev(`$('#print').innerHTML==='' && !$('#print').dataset.src`));
chk('choice not saved to settings', await ev(`!JSON.stringify(D.settings).includes('lg_uhid') && !('includeUhid' in D.settings) && !('logUhid' in D.settings)`));
await nav('#/more'); await nav('#/logbook');
chk('option unticked again on the next visit', await ev(`$('#lg_uhid').checked===false`));

// ---- profile degree and patient messages: Derma (Beta off) unchanged ----
await nav('#/more');
chk('Derma profile degree unchanged', await ev(`$('.pbio span').textContent.startsWith('MD Dermatology, Venereology & Leprosy')`));
await nav('#/wa/p1');
chk('Derma care card keeps the full name, no remove button', await ev(`$('#wa_txt').value.includes('Priya Sharma') && !$('#wa_noname')`));

// ---- OBG active (Beta on) ----
await ev(`D.settings.betaDepts=true; D.settings.dept='obg'; Store.save()`);
await nav('#/more');
chk('OBG profile degree from registry', await ev(`$('.pbio span').textContent.startsWith('MS Obstetrics & Gynaecology') && !$('.pbio').textContent.includes('Dermatology')`));
await nav('#/wa/p1');
chk('OBG care card uses OBG templates', await ev(`!!$('a.chip[href*="t=obg_anc"]')`));
chk('OBG message: first name only', await ev(`$('#wa_txt').value.includes('Dear Priya,') && !$('#wa_txt').value.includes('Sharma')`));
chk('OBG message: privacy note and remove-name button', await ev(`!!$('#wa_privnote') && !!$('#wa_noname')`));
await ev(`$('#wa_noname').click()`); await sleep(100);
chk('remove name strips it from the editable text', await ev(`!$('#wa_txt').value.includes('Priya') && $('#wa_txt').value.startsWith('Hello,')`));
chk('message is still editable', await ev(`$('#wa_txt').tagName==='TEXTAREA' && !$('#wa_txt').readOnly && !$('#wa_txt').disabled`));
chk('no MTP / contraception template offered', await ev(`![...document.querySelectorAll('.chips a.chip')].some(a=>/MTP|abortion|terminat|contracep|steril|IUCD/i.test(a.textContent))`));
await nav('#/wa/p1');
await ev(`window.open=()=>null; $('#wa_ph').value='9876543210'; $('#wa_txt').value='Dear Priya Sharma, see you. Mrs SHARMA please bring reports. Priya.'; $('#wa_savetpl').checked=true; $('[data-act=wasend]').click()`); await sleep(200);
chk('saved default template never keeps the full name or any part of it', await ev(`(t=>!!t && !/Priya|Sharma/i.test(t) && t.startsWith('Dear {name}, see you. Mrs {name} please'))((D.templates[WA_TID]||{})[D.settings.lang||'en'])`));
await ev(`delete D.templates[WA_TID]; Store.save()`);
await ev(`D.settings.betaDepts=false; Store.save()`);
await nav('#/more');
chk('Beta off again: Derma degree back', await ev(`$('.pbio span').textContent.startsWith('MD Dermatology, Venereology & Leprosy')`));

const bad = errs.filter(e => e && !/getComputedStyle/.test(e));
console.log('ERRORS', JSON.stringify(bad).slice(0, 800));
if (bad.length) fails++;
console.log(fails ? fails + ' FAILED' : 'all passed');
process.exit(fails ? 1 : 0);
