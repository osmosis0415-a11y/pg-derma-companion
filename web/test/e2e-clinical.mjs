// Clinical look: 5-tab bottom bar (Today, Learn, Cases, Thesis, Profile) and the Learn, Cases, Thesis hub and Profile screens.
// Run like the other e2e tests: serve dist/ on :8765 and start headless Chrome with --remote-debugging-port=9333.
// Screenshots at phone width, light and dark, go to a fresh private folder printed at the end.
import fs from 'fs';
import os from 'os';
import path from 'path';
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-clinical-'));
const MOCK = fs.readFileSync(new URL('./fs-shared-mock.js', import.meta.url), 'utf8');
const DLG = fs.readFileSync(new URL('./dlg-auto.js', import.meta.url), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const chk = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) fails++; };
const t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(t => t.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); const cb = typeof d.id === 'number' ? pend.get(d.id) : undefined; if (typeof cb === 'function') { pend.delete(d.id); cb(d); } if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) errs.push('EVAL: ' + (r.exceptionDetails.exception?.description || '').slice(0, 300)); return r.result?.value; };
const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }); fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from(r.result.data, 'base64'), { mode: 0o600 }); };
const go = async h => { await ev(`location.hash=${JSON.stringify(h)}`); await sleep(400); };
const tap = async sel => { await ev(`$(${JSON.stringify(sel)}).click()`); await sleep(200); };
await send('Runtime.enable'); await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}});" + DLG + MOCK });
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: 'http://localhost:8765/' }); await sleep(1500);
await ev(`$('#pin').value='1234';$('#pin2')&&($('#pin2').value='1234');$('#unlock').click()`); await sleep(2000);
await go('#/home');

// Bottom bar
chk('Clinical shows the 5-tab bar in order', await ev(`AppCfg.theme==='clinical' && getComputedStyle($('.nav.bottom.cl')).display!=='none' && $$('.nav.bottom.cl a').map(a=>a.textContent.trim()).join()==='Today,Learn,Cases,Thesis,Profile'`));
chk('old bottom bar hidden in Clinical', await ev(`!$('.nav.bottom.ig') || getComputedStyle($('.nav.bottom.ig')).display==='none'`));
chk('Today tab marked on home', await ev(`$('.nav.bottom.cl a.on')?.dataset.cl==='home'`));

// Learn
await go('#/learn');
chk('Learn header, goal pill and topic chips', await ev(`/Learn/.test($('.cl-head').textContent) && /^\\d+\\/\\d+/.test($('.cl-pill').textContent.trim()) && $$('[data-act=learntop]').length>1`));
chk('Learn tab marked', await ev(`$('.nav.bottom.cl a.on')?.dataset.cl==='learn'`));
chk('flashcard grades wait for the flip', await ev(`$$('[data-act=learngrade]').length===3 && $$('[data-act=learngrade]').every(b=>b.disabled)`));
await shot('learn-light');
await tap('[data-act=learnflip]');
const before = await ev(`Study.doneToday()`);
await tap('[data-act=learngrade][data-q="4"]');
chk('Good counts toward today', (await ev(`Study.doneToday()`)) === before + 1);
await tap('[data-act=learnmode][data-v=mcq]');
chk('MCQ shows Question 1 of 10 with options', await ev(`/Question 1 of 10/.test($('#learnpanel').textContent) && $$('[data-act=learnpick]').length>=2`));
await tap('[data-act=learnpick]');
chk('answering marks the right option and explains', await ev(`!!$('.cl-opt.ok') && !!$('.cl-exp')`));
await shot('learn-mcq-light');

// Cases
await go('#/cases');
chk('Cases tab marked and De-identified badge', await ev(`$('.nav.bottom.cl a.on')?.dataset.cl==='cases' && /De-identified/.test($('.cl-head').textContent)`));
await tap('[data-act=casetoggle]');
chk('quick capture opens', await ev(`!!$('#caseform')`));
await ev(`$('#cq_age').value='24'; $$('[data-group=cq_sex] .chip')[1].click(); $('#cq_dx').value='Vitiligo'`); await sleep(100);
await tap('[data-act=casesave]');
chk('saved case shows diagnosis and age/sex, not the case number', await ev(`D.patients.length===1 && /Vitiligo \\(24F\\)/.test($('#clist').textContent) && !$('#clist').textContent.includes(D.patients[0].uhid)`));
chk('no horizontal overflow on Cases at 360 px', await ev(`document.documentElement.scrollWidth<=360`));
await shot('cases-light');

// Thesis hub
await go('#/thesis-hub');
chk('Thesis tab marked and setup or tracker shown', await ev(`$('.nav.bottom.cl a.on')?.dataset.cl==='thesis' && (/Set up your thesis/.test(document.body.textContent) || !!$('.cl-thesis'))`));
chk('Thesis tracker row links to #/thesis', await ev(`!!$('a[href="#/thesis"]')`));
await shot('thesis-light');

// Profile
await go('#/more');
chk('Profile tab marked with stats and tools', await ev(`$('.nav.bottom.cl a.on')?.dataset.cl==='more' && !!$('.cl-stats') && !!$('.cl-tools')`));
chk('Lock button present', await ev(`!!$('.cl-mefoot [data-act=lock], .cl [data-act=lock]')`));
chk('no horizontal overflow on Profile at 360 px', await ev(`document.documentElement.scrollWidth<=360`));
await shot('profile-light');

// Dark
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] }); await sleep(300);
for (const [h, n] of [['#/learn', 'learn-dark'], ['#/cases', 'cases-dark'], ['#/thesis-hub', 'thesis-dark'], ['#/more', 'profile-dark']]) { await go(h); await shot(n); }
await send('Emulation.setEmulatedMedia', { features: [] });

// Other themes keep the old bar and profile
await ev(`AppCfg.live=AppCfg.clean({theme:'bento',home:'classic',deck:'classic'}); AppCfg.apply(); render()`); await sleep(300);
chk('Bento keeps the old bottom bar', await ev(`getComputedStyle($('.nav.bottom.cl')).display==='none'`));
await go('#/more');
chk('Bento keeps the classic profile', await ev(`!$('.cl-stats')`));

const real = errs.filter(e => e && !/getComputedStyle/.test(e));
chk('no console errors', real.length === 0);
console.log('ERRORS', JSON.stringify(real).slice(0, 800));
console.log('SCREENSHOTS', OUT);
process.exit(fails ? 1 : 0);
