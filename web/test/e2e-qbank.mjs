// QBank and theory: admin review gate, module builder, explanations, bookmarks, redo mistakes, self-marking.
import fs from 'fs';
import os from 'os';
import path from 'path';
const SHOTS = fs.mkdtempSync(path.join(os.tmpdir(), 'pgd-qb-'));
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
// Resident before any approval
await ev(`__installFsMock('uS','s@x.com','Res'); Cloud.init()`);
await at('#/qbank', 800);
chk('resident sees no unapproved MD question', await ev(`Study.all().every(x=>x.lv!=='md') && !document.querySelector('a[href="#/qreview"]')`));
await at('#/qreview'); chk('review screen is admin only', (await ev(`main().textContent`)).includes('Admins only'));
await at('#/theory'); chk('theory is empty before approval', (await ev(`$$('.thlist a').length`)) === 0);
await at('#/theory-q/th101'); chk('unapproved theory link does not open', (await ev(`ROUTE.path`)) === 'theory');
// Admin approves
await ev(`Cloud.user=null; __installFsMock('uAdm','sriramdeverashetty@gmail.com','Sriram'); Cloud.init()`);
await at('#/qbank', 800); const nMcq = await ev(`QBANK_MD.length`), nAll = await ev(`QBANK_MD.length+THEORY.length+SPOT_IMGS.length`);
chk('admin sees all ' + nAll + ' waiting', nMcq >= 60 && (await ev(`document.querySelector('a[href="#/qreview"]').textContent`)).includes(nAll + ' waiting'));
await at('#/qreview', 800); chk(nMcq + ' MCQs in the queue', (await ev(`$$('.qrev').length`)) === nMcq);
await shot('review-mcq');
await ev(`$('#qn_md002').value='check wording'; $('.qrev[data-id=md001] [data-s=ok]').click()`); await sleep(400);
chk('approve saves to config/qbank and keeps other notes', await ev(`JSON.parse(localStorage.fsmock)['config/qbank'].st.md001===1 && $('#qn_md002').value==='check wording' && $$('.qrev').length===QBANK_MD.length-1`));
await ev(`$('.qrev[data-id=md002] [data-s=fix]').click()`); await sleep(400);
chk('needs-a-fix keeps the note', await ev(`(()=>{const c=JSON.parse(localStorage.fsmock)['config/qbank'];return c.st.md002===0&&c.nt.md002==='check wording'})()`));
for (const q of ['md003', 'md004', 'md005']) { await ev(`$('.qrev[data-id=${q}] [data-s=ok]').click()`); await sleep(250); }
await ev(`$('[data-act=qrkind][data-v=theory]').click()`); await sleep(300); await shot('review-theory');
for (const q of ['th101', 'th102', 'th307']) { await ev(`$('.qrev[data-id=${q}] [data-s=ok]').click()`); await sleep(250); }
chk('photo hidden before approval', await ev(`!Study.img(Study.byId('s006'))`));
await ev(`$('[data-act=qrkind][data-v=img]').click()`); await sleep(300); chk('6 photos to review, each with credit and case', (await ev(`$$('.qrev .spotimg').length`)) === 6 && (await ev(`$('.qrev').textContent`)).includes('Wikimedia Commons'));
await ev(`$('.qrev[data-id=img_s006] [data-s=ok]').click()`); await sleep(300);
chk('version bump needs fresh approval', await ev(`(()=>{const x=QBANK_MD[0];x.v=2;const s=QB.state(x);x.v=1;return s==='new'})()`));
// Resident after approval
await ev(`Cloud.user=null; QB.st={}; localStorage.removeItem('pgd_qbank'); __installFsMock('uS','s@x.com','Res'); Cloud.init()`);
await at('#/study', 900); chk('Study tile opens QBank', await ev(`!!document.querySelector('.modes a[href="#/qbank"]')`));
await at('#/qbank', 700); chk('approved photo reaches the resident, others do not', await ev(`Study.img(Study.byId('s006')).id==='img_s006' && !Study.img(Study.byId('s007'))`)); chk('resident now has exactly the 4 approved', (await ev(`QB.all().filter(x=>x.lv==='md').length`)) === 4);
await shot('qbank');
await at('#/qmodule?t=Bullous'); await ev(`$('[data-act=qmset][data-k=lv][data-v=md]').click()`); await sleep(200);
chk('builder counts match', (await ev(`$('[data-act=qmstart]').textContent`)) === 'Start 4 questions'); await shot('module');
await ev(`$('[data-act=qmstart]').click()`); await sleep(500);
const n = await ev(`Study.sess.items.length`);
for (let i = 0; i < n; i++) {
  if (i === 1) await ev(`$('[data-act=studysave]').click()`);
  await ev(`(()=>{const x=Study.sess.items[Study.sess.i];$$('.opt')[${i === 0 ? '(x.a+1)%4' : 'x.a'}].click()})()`); await sleep(200);
  if (i === 0) { chk('every option explained', (await ev(`$$('.opt span small').length`)) === 4); await shot('answered'); }
  await ev(`$('[data-act=studynext]').click()`); await sleep(200);
}
chk('done screen offers the missed one', (await ev(`$('[data-act=qbretry]').textContent`)).includes('Redo the 1')); await shot('done');
await ev(`$('[data-act=qbretry]').click()`); await sleep(300); chk('retry has 1 item', (await ev(`Study.sess.items.length`)) === 1);
await ev(`ACT.studyquit()`); await sleep(400);
chk('mistake and bookmark counted on QBank home', (await ev(`$('[data-act=qbgo][data-show=wrong]').textContent`)).includes('1 to retry') && (await ev(`$('[data-act=qbgo][data-show=saved]').textContent`)).includes('1 saved'));
await ev(`$('[data-act=qbgo][data-show=wrong]').click()`); await sleep(300);
await ev(`$$('.opt')[Study.sess.items[0].a].click()`); await sleep(200); await ev(`$('[data-act=studynext]').click()`); await sleep(200);
chk('correct redo clears the mistake', (await ev(`QB.match({show:'wrong'}).length`)) === 0);
// Theory
await at('#/theory?p=1', 600); chk('Paper I shows 2 approved', (await ev(`$$('.thlist a').length`)) === 2); await shot('theory');
await at('#/theory-q/th101'); chk('model answer hidden first', (await ev(`$$('.thans').length`)) === 0);
await ev(`$('[data-act=thshow]').click()`); await sleep(200);
await ev(`$$('[data-thk^="0."]').forEach(c=>c.click())`); chk('ticking the first heading gives its 3 marks', (await ev(`$('#thsum').textContent`)) === '3 / 10');
await shot('theory-answer');
await ev(`$('[data-act=thsave]').click()`); await sleep(400); chk('marks saved and listed', (await ev(`$('.thlist').textContent`)).includes('3/10') && await ev(`D.study.th.th101.m===3`));
// Layout + contrast on the new pages
for (const h of ['#/qbank', '#/qmodule', '#/theory?p=3', '#/theory-q/th307']) { await at(h); if (h.includes('theory-q')) await ev(`ACT.thshow()`); chk('no sideways scroll ' + h, await ev(`document.documentElement.scrollWidth<=391`)); }
console.log('ERRORS', JSON.stringify(errs.filter(e => e && !/getComputedStyle/.test(e))).slice(0, 800)); console.log('SHOTS', SHOTS);
process.exit(process.exitCode || 0);
