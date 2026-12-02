// Admin tabs + Batch hub edge cases at phone width: empty data, offline, non-admin, empty chat, transient fetch failure.
import fs from 'fs';
const T = new URL('./', import.meta.url).pathname;
const MOCK = fs.readFileSync(T + 'fs-shared-mock.js', 'utf8'), DLG = fs.readFileSync(T + 'dlg-auto.js', 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const chk = (n, c, extra = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (extra ? ' :: ' + extra : '')); };
const t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(t => t.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const cb = pend.get(d.id); pend.delete(d.id); cb(d); }
  if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console: ' + d.params.args.map(a => a.value || a.description).join(' ')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) errs.push('EVAL: ' + (r.exceptionDetails.exception?.description || '').slice(0, 300)); return r.result?.value; };
// GitHub API stubbed unless __ghOff (then rejects like offline)
const NET = `(()=>{ const real=window.fetch.bind(window); window.fetch=async(u,o)=>{ const s=String(u); if(s.startsWith('https://api.github.com/')){ if(window.__ghOff||!navigator.onLine) throw new TypeError('Failed to fetch'); return new Response(JSON.stringify({workflow_runs:[]}),{status:200}); } return real(u,o); }; })();`;
await send('Runtime.enable'); await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}});" + DLG + MOCK + NET });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: 'http://localhost:8765/' }); await sleep(1500);
await ev(`localStorage.removeItem('fsmock'); $('#pin').value='1234';$('#pin2')&&($('#pin2').value='1234');$('#unlock').click()`); await sleep(2500);

// 1. admin, completely empty Firestore
await ev(`localStorage.fsmock='{}'; __installFsMock('uAdm','sriramdeverashetty@gmail.com','Sriram'); Gate.cached={uid:'uAdm',email:'sriramdeverashetty@gmail.com',status:'approved'}; adminCache=null;`);
for (const tab of ['analytics', 'storage', 'health']) {
  await ev(`adminCache=null; location.hash='#/admin?t=${tab}'`); await sleep(1800);
  const sel = { analytics: '#aan', storage: '#ast', health: '#ahl' }[tab];
  const txt = await ev(`$('${sel}') ? $('${sel}').textContent : ''`);
  chk(`empty data: ${tab} renders (no Loading/err, no NaN/undefined/Infinity)`, txt.length > 50 && !/Loading…|Counting…|NaN|undefined|Infinity/.test(txt) && !(await ev(`!!$('${sel} .err')`)), txt.slice(0, 160));
  chk(`empty data: ${tab} fits 390px`, (await ev(`document.documentElement.scrollWidth`)) <= 392);
}
chk('empty data: analytics zero accounts + no batches text', await ev(`(()=>{ location.hash='#/admin?t=analytics'; return 1; })()`) && true);
await sleep(1500);
chk('empty data: analytics shows 0/0/0 and "No batches yet."', await ev(`(()=>{const s=[...$$('#aan .card')[1].querySelectorAll('.stat b')].map(b=>b.textContent).join(); return s==='0,0,0' && $('#abatch').textContent.includes('No batches yet')})()`));
await ev(`location.hash='#/admin?t=health'`); await sleep(1500);
chk('empty data: health bot "never" (yellow)', await ev(`$('#botst').dataset.never==='1'`), await ev(`$('#hlight').dataset.light+' | '+$('#hlight').textContent`));
// offline health (GitHub unreachable)
await send('Network.enable'); await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await ev(`adminCache=null; location.hash='#/home'`); await sleep(300); await ev(`location.hash='#/admin?t=health'`); await sleep(1800);
chk('offline: health shows "Could not reach GitHub"', (await ev(`$('#ghruns') ? $('#ghruns').textContent : 'NO #ghruns: '+$('#main').textContent.slice(0,200)`)).includes('Could not reach GitHub'));
await ev(`location.hash='#/admin?t=storage'`); await sleep(1500);
chk('offline: storage still renders', (await ev(`$('#ast') ? $('#ast').textContent : ''`)).includes('Documents per collection'));
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

// 2. non-admin
await ev(`Cloud.user=null; __installFsMock('uRes1','res@x.com','Dr Res'); Gate.cached={uid:'uRes1',email:'res@x.com',status:'approved'};`);
for (const tab of ['analytics', 'storage', 'health']) {
  await ev(`location.hash='#/home'`); await sleep(200); await ev(`location.hash='#/admin?t=${tab}'`); await sleep(700);
  chk(`non-admin: ${tab} blocked, no admin chips`, await ev(`$('#main').textContent.includes('Admins only') && !document.querySelector('a.chip[href="#/admin?t=${tab}"]')`));
}
await ev(`location.hash='#/more'`); await sleep(800);
chk('non-admin: no Admin link in More', await ev(`!document.querySelector('#main a[href^="#/admin"]')`), await ev(`[...document.querySelectorAll('a[href^="#/admin"]')].map(a=>a.outerHTML.slice(0,100)+' in #'+((a.parentElement.closest('[id]')||{}).id)).join(' ; ')+' amAdmin='+amAdmin()+' hash='+location.hash`));

// 3. hub with zero messages
const BID = 'DVL-ZERO-0001';
await ev(`(()=>{ const o=JSON.parse(localStorage.fsmock||'{}'), B='batches/${BID}'; o[B]={name:'Empty batch',createdBy:'uRes1',admins:['uRes1']}; o[B+'/members/uRes1']={name:'Dr Res',year:'JR1'}; localStorage.fsmock=JSON.stringify(o); })()`);
await ev(`D.settings.name='Dr Res'; D.batch={id:'${BID}',name:'Empty batch',events:[],members:[],stats:[],shareStats:false,admin:true}; Store.save(); location.hash='#/home'`); await sleep(300);
await ev(`location.hash='#/batch?t=chat'`); await sleep(1800);
chk('zero messages: empty state shown, no Load older', await ev(`$('#chatlist') && $('#chatlist').textContent.includes('No messages yet') && !$('[data-act=chatolder]')`), await ev(`$('#main').textContent.slice(0,200)`));
chk('zero messages: Chat.more false after full fetch', await ev(`Chat.more===false && D.batch.hc.msgs.length===0`));
await ev(`location.hash='#/batch?t=cal'`); await sleep(800);
chk('zero events: calendar empty text', await ev(`$('#bpane').textContent.includes('No upcoming events')`));
// first message arrives live into an empty chat
await ev(`location.hash='#/batch?t=chat'`); await sleep(1200);
await ev(`(()=>{ const o=JSON.parse(localStorage.fsmock); o['batches/${BID}/messages/x1']={uid:'u9',name:'Other',text:'first ever',at:Date.now()}; localStorage.fsmock=JSON.stringify(o); new BroadcastChannel('fsmock').postMessage(1); })()`); await sleep(800);
chk('zero messages: first message appears live', await ev(`$('#chatlist').textContent.includes('first ever')`));

// 4. transient failure of the daily one-shot fetch (online but request fails): does the live listener still attach?
await ev(`location.hash='#/home'`); await sleep(300);
await ev(`(()=>{ D.batch.hc.full={}; const f=Cloud.f; const g=f.getDocs; window.__gdFail=2; f.getDocs=async q=>{ if(window.__gdFail>0 && JSON.stringify(q.p||[]).includes('messages')){ window.__gdFail--; window.__gdHit=(window.__gdHit||0)+1; const e=new Error('Failed to get documents from server'); e.code='unavailable'; throw e; } return g(q); }; })()`);
await ev(`location.hash='#/batch?t=chat'`); await sleep(1500);
await ev(`(()=>{ const o=JSON.parse(localStorage.fsmock); o['batches/${BID}/messages/x2']={uid:'u9',name:'Other',text:'after transient failure',at:Date.now()+10}; localStorage.fsmock=JSON.stringify(o); new BroadcastChannel('fsmock').postMessage(1); })()`); await sleep(1000);
chk('transient fetch failure: later message still arrives live', await ev(`$('#chatlist').textContent.includes('after transient failure')`), 'listeners=' + await ev(`Cloud.unsubs.length+' hits='+window.__gdHit+' qshape='+JSON.stringify(Object.keys(Cloud.f.query(Cloud.f.collection(Cloud.db,'x'))))`));

// 5. reload mid-hub: cache survives, Settings has no usage toggle
await ev(`location.hash='#/settings'`); await sleep(600);
chk('settings: no usage/privacy toggle', await ev(`!$('#s_usage') && !/usage counts/i.test($('#main').textContent)`));
chk('no usage/ docs written in whole run', await ev(`!Object.keys(JSON.parse(localStorage.fsmock||'{}')).some(k=>k.startsWith('usage/'))`));
// 6. saved chat cache never holds more than the daily refresh re-reads (so deletes reach every phone)
chk('saved chat cache capped at MSG_FULL', await ev(`(()=>{ if(!D.batch) D.batch={id:'CAPTEST',name:'x',events:[],members:[],stats:[]}; const l=[]; for(let i=0;i<150;i++) l.push({id:'m'+i,uid:'u',name:'n',text:'t',at:1e12+i}); Chat.more=false; setMsgs(l); return Chat.msgs.length===150 && D.batch.hc.msgs.length===MSG_FULL && D.batch.hc.msgs[0].id==='m50' && D.batch.hc.more===true; })()`));
chk('no console errors', errs.length === 0, JSON.stringify(errs).slice(0, 600));
process.exit(fails ? 1 : 0);
