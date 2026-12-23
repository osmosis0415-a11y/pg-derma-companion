// Study mentor: baseline test, daily plan, ticking off, weak topics, exam date, themes.
import fs from 'fs';
import os from 'os';
import path from 'path';
const SHOTS = fs.mkdtempSync(path.join(os.tmpdir(), 'pgd-mt-'));
const MOCK = fs.readFileSync(new URL('./fs-shared-mock.js', import.meta.url), 'utf8');
const DLG = fs.readFileSync(new URL('./dlg-auto.js', import.meta.url), 'utf8');
const base = 'http://127.0.0.1:' + (process.env.CDP_PORT || 9333), APP_URL = process.env.APP_URL || 'http://localhost:8765/';
const sleep = ms => new Promise(r => setTimeout(r, ms)); const chk = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) process.exitCode = 1; };
const t = (await (await fetch(base + '/json')).json()).find(x => x.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const cb = pend.get(d.id); pend.delete(d.id); cb(d); } if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) errs.push('EVAL: ' + (r.exceptionDetails.exception?.description || '').slice(0, 300)); return r.result?.value; };
const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SHOTS, n + '.png'), Buffer.from(r.result.data, 'base64')); };
const at = async (h, ms = 500) => { await ev(`location.hash='${h}'`); await sleep(ms); };
await send('Runtime.enable'); await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}});" + DLG + MOCK });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: APP_URL }); await sleep(1500);
await ev(`$('#pin').value='1234';$('#pin2').value='1234';$('#unlock').click()`); await sleep(2000);
const finish = async wrongFirst => { for (let g = 0; g < 60 && await ev(`!!(Study.sess&&Study.sess.i<Study.sess.items.length)`); g++) { const ty = await ev(`Study.sess.items[Study.sess.i].t`);
  if (ty === 'card') { await ev(`$('[data-act=studyreveal]').click()`); await sleep(60); await ev(`$('[data-act=studygrade][data-q="4"]').click()`); }
  else { await ev(`(()=>{const x=Study.sess.items[Study.sess.i];$$('.opt')[Study.sess.i<${wrongFirst}?(x.a+1)%x.o.length:x.a].click()})()`); await sleep(60); await ev(`$('[data-act=studynext]').click()`); } await sleep(60); } };
await at('#/study', 600); chk('Study shows the mentor card', await ev(`!!document.querySelector('main a[href="#/mentor"]')`)); await shot('hub');
await at('#/mentor'); chk('new user: baseline test only', (await ev(`$$('.mtask').length`)) === 1 && (await ev(`$('.mtask').textContent`)).includes('Baseline test')); await shot('new');
await ev(`$('[data-act=mtgo]').click()`); await sleep(400);
chk('baseline covers 15 different topics', (await ev(`new Set(Study.sess.items.map(x=>x.top)).size`)) >= Math.min(15, await ev(`new Set(QB.all().map(x=>x.top)).size`)) && (await ev(`Study.sess.items.length`)) === 15);
await finish(6); chk('done screen returns to the plan', (await ev(`main().textContent`)).includes('Back to your plan'));
await at('#/mentor'); chk('baseline ticked off', (await ev(`$$('.mtask.done').length`)) === 1);
// Simulate the next day with a clear weak topic, a due card and an approved theory question
await ev(`(()=>{const s=D.study;QB.all().filter(x=>x.top==='Leprosy').forEach((x,i)=>{s.ans[x.id]=i?0:1});QB.all().filter(x=>x.top==='Bullous').forEach(x=>{s.ans[x.id]=1});s.srs.c001={n:1,iv:1,ef:2.5,due:today()};QB.st.th101=1;s.mentor.plan.d=addDays(today(),-1)})()`);
await at('#/study'); await at('#/mentor');
chk('five tasks in order', (await ev(`Mentor.plan().map(t=>t.k).join()`)) === 'wrong,weak,new,cards,theory');
chk('finds the weak topic', (await ev(`Mentor.plan()[1].top`)) === 'Leprosy' && (await ev(`$('.topics a').textContent`)).includes('Weak')); await shot('plan');
await ev(`$('[data-act=mtgo][data-id=weak]').click()`); await sleep(400);
chk('weak task: that topic, mistakes first', await ev(`Study.sess.items.every(x=>x.top==='Leprosy') && D.study.ans[Study.sess.items[0].id]===0`));
await ev(`ACT.studyquit()`); await sleep(400); chk('quitting early does not tick it', (await ev(`ROUTE.path`)) === 'mentor' && (await ev(`$$('.mtask.done').length`)) === 0);
for (const k of ['wrong', 'weak', 'new', 'cards']) { await ev(`$('[data-act=mtgo][data-id=${k}]').click()`); await sleep(350); if (await ev(`ROUTE.path==='study-run'`)) await finish(0); await at('#/mentor', 350); }
chk('four tasks ticked, plan unchanged', (await ev(`$$('.mtask.done').length`)) === 4 && (await ev(`$$('.mtask').length`)) === 5);
await ev(`$('[data-act=mtgo][data-id=theory]').click()`); await sleep(400); await ev(`ACT.thshow();$$('[data-thk]')[0].click();$('[data-act=thsave]').click()`); await sleep(400);
await at('#/mentor'); chk('saving theory marks ticks the last task', (await ev(`$$('.mtask.done').length`)) === 5 && (await ev(`$('.mtnote').textContent`)).includes('Plan finished')); await shot('finished');
await ev(`$('[data-act=mtmore]').click()`); await sleep(300); chk('give me more makes a new plan', await ev(`Mentor.plan().some(t=>!Mentor.isDone(t))`));
await ev(`(()=>{const e=$('#mt_exam');e.value=addDays(today(),60);e.dispatchEvent(new Event('change'))})()`); await sleep(300);
chk('exam date gives a pace and is stored', (await ev(`main().textContent`)).includes('60 days left') && await ev(`D.study.mentor.exam===addDays(today(),60)`));
const contrast = `(()=>{const p=c=>{const q=c.startsWith('color(')?255:1,m=c.match(/[\\d.]+/g).map(Number);return{r:m[0]*q,g:m[1]*q,b:m[2]*q,a:m[3]??1}},L=o=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(o.r)+.7152*f(o.g)+.0722*f(o.b)};const bg=e=>{for(;e;e=e.parentElement){const s=getComputedStyle(e);if(s.backgroundImage!=='none'&&e!==document.body)return null;const c=p(s.backgroundColor);if(c.a>.9)return c}return p(getComputedStyle(document.body).backgroundColor)};let W=99;for(const e of document.querySelectorAll('main p,main small,main h3,main b,main .mtok')){if(!e.offsetParent)continue;const b=bg(e);if(!b)continue;const f=p(getComputedStyle(e).color);W=Math.min(W,(Math.max(L(f),L(b))+.05)/(Math.min(L(f),L(b))+.05))}return W})()`;
for (const mode of ['light', 'dark']) { await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: mode }] }); for (const th of ['classic', 'clinical', 'bento', 'x', 'micro']) { await ev(`AppCfg.live=Object.assign({},AppCfg.live,{theme:'${th}'});AppCfg.apply()`); await at('#/home', 150); await at('#/mentor', 700); const c = await ev(contrast); chk(`readable in ${th} ${mode} (${c.toFixed(1)})`, c >= 4.4); } }
chk('no sideways scroll', await ev(`document.documentElement.scrollWidth<=391`));
console.log('ERRORS', JSON.stringify(errs.filter(e => e && !/getComputedStyle/.test(e))).slice(0, 800)); console.log('SHOTS', SHOTS);
process.exit(process.exitCode || 0);
