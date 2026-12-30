// Paediatrics pack behind Beta departments (W5 Session A): Beta off hides Paeds and keeps Derma,
// Beta on shows the Paeds radio, the logbook lists Paeds procedures with the expected-role hint, the NMC hub renders,
// selection survives reload, 360 px no h-scroll, no console errors.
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
await send('Page.navigate', { url: URL0 }); await sleep(1800);
await ev(`$('#pin').value='1234';$('#pin2').value='1234';$('#unlock').click()`); await sleep(2500);
chk('fresh vault, beta off', await ev(`!!D && D.settings.betaDepts===false`));
await nav('#/settings');
chk('beta off: no Paeds option visible', await ev(`!$('input[name=s_dept][value=paeds]') || $('input[name=s_dept][value=paeds]').offsetParent===null`));
await ev(`(()=>{D.settings.dept='paeds'; return activeDept()})()`);
chk('beta off: dept=paeds still resolves to derma', await ev(`activeDept()==='derma'`));
await ev(`D.settings.dept='derma'`);
await nav('#/logadd');
chk('beta off: no Paeds procedures in logbook', !(await ev(`[...$('#l_proc').options].some(o=>o.value==='Neonatal resuscitation at birth (NRP / IAP NRP FGM algorithm)')`)));
await nav('#/settings'); await ev(`$('#s_beta').click()`); await sleep(300);
chk('beta on: Paeds radio present', await ev(`!!$('input[name=s_dept][value=paeds]')`));
await ev(`(()=>{const r=$('input[name=s_dept][value=paeds]'); r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(300);
chk('Paeds selected', await ev(`activeDept()==='paeds'`));
chk('360px: settings no h-scroll', await noHScroll());
await nav('#/logadd');
chk('logbook offers Paeds procedures', await ev(`[...$('#l_proc').options].some(o=>o.value==='Neonatal resuscitation at birth (NRP / IAP NRP FGM algorithm)')`));
const hint = await ev(`(()=>{const s=$('#l_proc'); s.value='Neonatal resuscitation at birth (NRP / IAP NRP FGM algorithm)'; s.dispatchEvent(new Event('change')); return ($('#l_rolehint')||{}).textContent||''})()`);
console.log('hint:', hint);
chk('expected-role hint shown', /Expected role for this procedure: Performed/.test(hint));
chk('360px: logadd no h-scroll', await noHScroll());
await ev(`$('[data-group=l_role] .chip[data-v=Assisted]').click(); $('#l_sup').value='Dr Rao'; $('[data-act=logsave]').click()`); await sleep(400);
chk('entry saved with Paeds category', await ev(`D.logbook.some(l=>l.proc==='Neonatal resuscitation at birth (NRP / IAP NRP FGM algorithm)' && l.role==='Assisted' && l.cat && l.cat!=='Other')`));
await nav('#/nmc'); await sleep(300);
chk('NMC hub renders under Paeds', await ev(`/NMC/.test($('#main').textContent)`));
chk('360px: nmc no h-scroll', await noHScroll());
await nav('#/more'); chk('no Medicine tile under Paeds', !/#\/med/.test(await tiles()));
await nav('#/med'); await sleep(200); chk('#/med redirects under Paeds', await ev(`location.hash==='#/more'`));
await send('Page.reload'); await sleep(1800);
await ev(`$('#pin') && ($('#pin').value='1234', ($('#unlock')||{click(){}}).click())`); await sleep(2500);
chk('reload keeps Paeds selected', await ev(`typeof D!=='undefined' && D && activeDept()==='paeds'`));
await nav('#/settings'); await ev(`$('#s_beta').click()`); await sleep(300);
chk('beta off again -> derma', await ev(`activeDept()==='derma'`));
await nav('#/logadd'); chk('beta off: Paeds procs hidden again', !(await ev(`[...$('#l_proc').options].some(o=>o.value==='Neonatal resuscitation at birth (NRP / IAP NRP FGM algorithm)')`)));
chk('no console errors', errs.length === 0); console.log('ERRORS', JSON.stringify(errs));
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
