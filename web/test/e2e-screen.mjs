// Review screening (beta): practice set → AI run (mocked Gemini) → blinded review → second reviewer → PRISMA → accuracy;
// PubMed search (mocked E-utilities); escaping; the AI key never goes to Drive sync. Needs dist/ on :8765 and Chrome on :9333.
import fs from 'fs';
import os from 'os';
import path from 'path';
const DLG = fs.readFileSync(new URL('./dlg-auto.js', import.meta.url), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const chk = (n, c, x) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || x === undefined ? '' : ' → ' + JSON.stringify(x))); };
const t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(t => t.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); const cb = typeof d.id === 'number' ? pend.get(d.id) : undefined; if (typeof cb === 'function') { pend.delete(d.id); cb(d); } if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) errs.push('EVAL: ' + (r.exceptionDetails.exception?.description || '').slice(0, 300)); return r.result?.value; };
const SHOTS = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-screen-'));
const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SHOTS, n + '.png'), Buffer.from(r.result.data, 'base64')); };
const until = async (e, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(e)) return true; await sleep(150); } return false; };

/* Mock network: PubMed E-utilities and Gemini. The Gemini mock reads the RECORD part of the prompt and answers like a model would,
   including one hallucinated quote and one decision that contradicts its own criteria (to exercise the checks). */
const MOCK = `(() => {
  window.__ai = []; window.__urls = [];
  const XML = '<PubmedArticleSet><PubmedArticle><MedlineCitation><PMID>901</PMID><Article><Journal><JournalIssue><PubDate><Year>2025</Year></PubDate></JournalIssue><ISOAbbreviation>JAMA Dermatol</ISOAbbreviation></Journal><ArticleTitle>Searched trial of ruxolitinib</ArticleTitle><Abstract><AbstractText>Adults were randomised to ruxolitinib or vehicle.</AbstractText></Abstract></Article></MedlineCitation></PubmedArticle>'
    + '<PubmedArticle><MedlineCitation><PMID>902</PMID><Article><Journal><JournalIssue><PubDate><Year>2024</Year></PubDate></JournalIssue></Journal><ArticleTitle>&lt;img src=x onerror=window.__pwn=1&gt; tricky title</ArticleTitle></Article></MedlineCitation></PubmedArticle></PubmedArticleSet>';
  const J = o => new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } });
  const real = window.fetch.bind(window);
  window.fetch = async (u, o) => { u = String(u); window.__urls.push(u);
    if (u.includes('esearch.fcgi')) return J({ esearchresult: { count: '57', idlist: ['901', '902'] } });
    if (u.includes('efetch.fcgi')) return new Response(XML, { status: 200 });
    if (u.includes('generativelanguage.googleapis.com')) {
      const body = JSON.parse(o.body), p = body.contents[0].parts[0].text, rec = p.split('RECORD')[1] || '';
      window.__ai.push({ key: o.headers['x-goog-api-key'], url: u, p });
      const crit = (P, I, C, O, d) => ({ P, I, C, O, design: d }), A = o2 => J({ candidates: [{ content: { parts: [{ text: JSON.stringify(o2) }] } }] });
      const first = s => (rec.match(/Abstract: ([^.]*\\.)/) || [, s])[1];
      if (/Reply with JSON/.test(p)) return A({ ok: true });
      if (/case report/i.test(rec)) return A({ criteria: crit('yes', 'no', 'no', 'yes', 'no'), decision: 'exclude', failed: 'design', reason: 'Case report.', quote: 'Vitiligo developing during dupilumab therapy: a case report', confidence: 97 });
      if (/narrative review|mouse model|cross-sectional|open-label extension/i.test(rec)) return A({ criteria: crit('yes', 'yes', 'unclear', 'yes', 'no'), decision: 'exclude', failed: 'design', reason: 'Not an RCT.', quote: first(''), confidence: 90 });
      if (/Narrow-band UVB alone versus/i.test(rec)) return A({ criteria: crit('yes', 'no', 'yes', 'yes', 'yes'), decision: 'exclude', failed: 'I', reason: 'No JAK inhibitor.', quote: 'Ninety patients with stable vitiligo were randomised to narrow-band UVB alone or with tacrolimus 0.1% ointment for 6 months.', confidence: 92 });
      if (/Baricitinib combined/i.test(rec)) return A({ criteria: crit('yes', 'yes', 'unclear', 'yes', 'unclear'), decision: 'exclude', reason: 'Design not stated.', quote: 'Patients with generalised vitiligo received baricitinib together with narrow-band UVB.', confidence: 60 });
      if (/Upadacitinib/i.test(rec)) return A({ criteria: crit('yes', 'yes', 'yes', 'yes', 'yes'), decision: 'include', reason: 'RCT of upadacitinib.', quote: 'Upadacitinib cured every patient within four weeks.', confidence: 88 });
      return A({ criteria: crit('yes', 'yes', 'yes', 'yes', 'yes'), decision: 'include', reason: 'Randomised trial of a JAK inhibitor.', quote: first(''), confidence: 90 });
    }
    return real(u, o);
  };
})();`;
await send('Runtime.enable'); await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}});" + DLG + MOCK });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: 'http://localhost:8765/' }); await sleep(1500);
await ev(`$('#pin').value='1234';$('#pin2').value='1234';$('#unlock').click()`); await sleep(2000);

await ev(`location.hash='#/more'`); await sleep(400);
chk('non-admin: no SR screening tile', !(await ev(`!!document.querySelector('a.tile[href="#/screen"]')`)));
await ev(`location.hash='#/screen'`); await sleep(400);
chk('non-admin: screening route sends you back', (await ev('location.hash')) === '#/more');
await ev(`Gate.cached = Object.assign({}, Gate.cached || {}, { email: ADMIN_EMAILS[0] }); location.hash='#/home'`); await sleep(300);
await ev(`location.hash='#/more'`); await sleep(400);
chk('admin: Profile has SR screening tile', await ev(`!!document.querySelector('a.tile[href="#/screen"]')`));
await ev(`location.hash='#/screen'`); await sleep(400);
chk('list shows 4 derma templates', (await ev(`$$('[data-act=scnew][data-tpl]').length`)) === 4);
await ev(`$('[data-act=scpractice]').click()`); await sleep(500);
const pid = await ev(`D.screen.projects[0].id`);
chk('practice review created with 10 records', (await ev(`D.screen.projects[0].records.length`)) === 10 && /t=records/.test(await ev('location.hash')));
await shot('scr-records');

/* Setup: key + prompt preview */
await ev(`location.hash='#/screen/${pid}?t=setup'`); await sleep(400);
await ev(`$('#sckey').value='TESTKEY-123'; $('[data-act=sckeysave]').click()`); await sleep(300);
chk('key saved locally, not in sync payload', (await ev(`D.screenKey`)) === 'TESTKEY-123' && (await ev(`!('screenKey' in syncPayload())`)) && (await ev(`'screen' in syncPayload()`)));
await ev(`$('[data-act=scprompt]').click()`); await sleep(300);
chk('exact prompt shown, with criteria and rules', /Missing information is never a reason to exclude/.test(await ev(`$('.sc-pre')?.textContent||''`)));
await ev(`closeSheet()`);
await ev(`$('[data-act=sckeytest]').click()`); await sleep(500);
chk('key test calls Gemini with key in header', (await ev(`window.__ai.length`)) === 1 && (await ev(`window.__ai[0].key`)) === 'TESTKEY-123' && !(await ev(`window.__ai[0].url.includes('TESTKEY')`)));

/* Blinded review before AI: AI answer hidden once it exists */
await ev(`location.hash='#/screen/${pid}?t=ai'`); await sleep(400);
await ev(`$('[data-act=scrun]').click()`);
chk('AI run finishes all 10', await until(`D.screen.projects[0].records.every(r=>r.ai.v3&&r.ai.v3.d)`, 10000));
await sleep(300);
const sent = await ev(`window.__ai.slice(1).map(x=>x.p)`);
chk('only title + abstract leave the device (no patient fields)', sent.length === 10 && sent.every(p => /RECORD\nTitle: \[Practice\]/.test(p) && !/UHID|patient name/i.test(p)));
chk('hallucinated quote caught', (await ev(`D.screen.projects[0].records.find(r=>/Upadacitinib/.test(r.title)).ai.v3.qv`)) === 'fail');
chk('rule check turned a contradictory exclude into unsure', (await ev(`(r=>r.ai.v3.d+'|'+!!r.ai.v3.rule)(D.screen.projects[0].records.find(r=>/Baricitinib/.test(r.title)))`)) === 'unsure|true');
chk('AI tab shows results with badges', (await ev(`$$('#scbody .badge').length`)) > 10);
await shot('scr-ai');

await ev(`location.hash='#/screen/${pid}?t=review'`); await sleep(400);
chk('blinded: AI answer hidden before deciding', !(await ev(`!!$('.sc-ai')`)) && /hidden until you decide/.test(await ev(`$('#scbody').textContent`)));
await shot('scr-review-blind');
await ev(`$('[data-act=scdec][data-d=include]').click()`); await sleep(400);
chk('after deciding: AI panel + highlighted quote shown', (await ev(`!!$('.sc-ai')`)) && (await ev(`!!$('.sc-abs mark')`)));
await shot('scr-review-revealed');
/* decide the rest by the answer key except one disagreement */
await ev(`(()=>{const p=D.screen.projects[0];p.records.forEach((r,i)=>{ if(!r.me) r.me={d:i===6?'exclude':r.gold, why:(i===6||r.gold==='exclude')?'Study design':''}; }); Store.save();})()`);
await ev(`location.hash='#/screen/${pid}?t=review&x=1'`); await sleep(300);
chk('review done message', /All 10 records screened/.test(await ev(`$('#scbody').textContent`)));
/* exclude needs a reason */
await ev(`(()=>{const r=D.screen.projects[0].records[3]; r.me=null; Store.save();})()`); await ev(`location.hash='#/screen/${pid}?t=review&x=2'`); await sleep(300);
await ev(`$('[data-act=scdec][data-d=exclude]').click()`); await sleep(100);
chk('exclude asks for a reason first', (await ev(`!$('#scwhy').hidden`)) && (await ev(`D.screen.projects[0].records[3].me`)) === null);
await ev(`$('[data-act=scwhy][data-why=Intervention]').click()`); await sleep(300);
chk('exclusion saved with reason', (await ev(`D.screen.projects[0].records[3].me.why`)) === 'Intervention');

/* Second reviewer */
await ev(`ScreenCore.importDecisions(D.screen.projects[0], (()=>{const e=ScreenCore.exportDecisions(D.screen.projects[0],'Dr B');const k=Object.keys(e.decisions)[0]; e.decisions[k].d = e.decisions[k].d==='exclude'?'include':'exclude'; return e;})()); Store.save()`);
await ev(`location.hash='#/screen/${pid}?t=conflicts'`); await sleep(400);
chk('one disagreement listed with kappa', (await ev(`$$('.sc-conf').length`)) === 1 && /κ/.test(await ev(`$('#scbody').textContent`)));
await ev(`$('[data-act=scresolve][data-d=include]').click()`); await sleep(300);
chk('resolved', (await ev(`$$('.sc-conf').length`)) === 0);

/* PRISMA + accuracy */
await ev(`location.hash='#/screen/${pid}?t=prisma'`); await sleep(400);
const pr = await ev(`JSON.stringify(ScreenCore.prisma(D.screen.projects[0]))`);
chk('PRISMA all decided', JSON.parse(pr).pending === 0 && /All records decided/.test(await ev(`$('#scbody').textContent`)), pr);
await shot('scr-prisma');
await ev(`location.hash='#/screen/${pid}?t=accuracy'`); await sleep(400);
chk('accuracy shows sensitivity and 2x2', /sensitivity/.test(await ev(`$('#scbody').textContent`)) && (await ev(`$$('.sc-tab').length`)) >= 1);
await shot('scr-accuracy');

/* PubMed search + escaping */
await ev(`location.hash='#/screen/${pid}?t=records'`); await sleep(400);
await ev(`$('#scterm').value='vitiligo[tiab] AND ruxolitinib'; $('[data-act=scsearch]').click()`);
chk('PubMed search adds records', await until(`D.screen.projects[0].records.length===12`));
await sleep(400);
chk('search logged with hit count', (await ev(`D.screen.projects[0].searches.at(-1).count`)) === 57 && (await ev(`window.__urls.some(u=>u.includes('term=vitiligo%5Btiab%5D'))`)));
chk('markup in a PubMed title is stripped, not run', !(await ev(`window.__pwn`)) && (await ev(`$('#scbody').textContent.includes('tricky title')`)) && !(await ev(`!!$('#scbody img')`)));
await ev(`(()=>{const r=D.screen.projects[0].records.find(r=>/tricky/.test(r.title)); r.abs='<img src=x onerror=window.__pwn2=1> raw markup in abstract'; Store.save(); location.hash='#/screen/${pid}?t=review&r='+r.id})()`); await sleep(500);
chk('markup in an abstract is shown as text', !(await ev(`window.__pwn2`)) && (await ev(`$('.sc-abs').textContent.includes('<img src=x')`)) && !(await ev(`!!$('.sc-abs img')`)));
chk('no javascript: links', !(await ev(`[...document.querySelectorAll('#main a')].some(a=>/^javascript:/i.test(a.getAttribute('href')||''))`)));

/* persists through lock/unlock (encrypted vault) */
await ev(`Store.flush().then(()=>lockApp(true))`); await sleep(800);
await ev(`$('#pin').value='1234'; $('#unlock').click()`); await sleep(2000);
await ev(`Gate.cached = Object.assign({}, Gate.cached || {}, { email: ADMIN_EMAILS[0] })`);
chk('review survives lock/unlock', (await ev(`D.screen.projects[0].records.length`)) === 12 && (await ev(`D.screenKey`)) === 'TESTKEY-123');
chk('no app errors', errs.length === 0, errs);
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
