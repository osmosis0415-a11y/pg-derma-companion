// Thesis Studio (beta) end-to-end: gate, form building, phone data entry with skip logic + scoring,
// master chart, chi-square and t-test from the Analysis tab, results draft, references, .docx export, timeline.
// Run: python3 -m http.server 8772 -d dist & google-chrome --headless=new --no-sandbox --remote-debugging-port=9342 --user-data-dir=$(mktemp -d) &
//      CDP_PORT=9342 APP_URL=http://localhost:8772/ node web/test/e2e-studio.mjs
import fs from 'fs';
const DLG = fs.readFileSync(new URL('./dlg-auto.js', import.meta.url), 'utf8');
const PORT = +(process.env.CDP_PORT || 9342), APP_URL = process.env.APP_URL || 'http://localhost:8772/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const chk = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) fails++; };
const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errs = []; // Map, not an object: CDP reply ids never become property names
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const cb = pend.get(d.id); pend.delete(d.id); cb(d); } if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console.error: ' + d.params.args.map(a => a.value || a.description).join(' ')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) errs.push('EVAL: ' + (r.exceptionDetails.exception?.description || '').slice(0, 300)); return r.result?.value; };
await send('Runtime.enable'); await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'FIREBASE_CONFIG',{get(){return null},set(){}});" + DLG + ';window.print=()=>{window.__printed=(window.__printed||0)+1};' });
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 760, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: APP_URL }); await sleep(1800);
await ev(`$('#pin')&&($('#pin').value='1234');$('#pin2')&&($('#pin2').value='1234');$('#unlock')&&$('#unlock').click()`); await sleep(2500);
chk('vault unlocked', await ev(`!!D && !$('#app').hidden`));
const go = async (h, ms = 500) => { await ev(`location.hash=${JSON.stringify(h)}`); await sleep(ms); };
const click = async (sel, ms = 300) => { const ok = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return false; e.click(); return true})()`); await sleep(ms); return ok; };

// ---- gate off: app as today
await go('#/more');
chk('beta off: no Thesis Studio tile', await ev(`!$('a[href="#/studio"]') && !!$('a[href="#/thesis"]')`));
await go('#/studio', 600);
chk('beta off: #/studio redirects away', await ev(`location.hash !== '#/studio' && !$('.sttabs')`));
chk('beta off: no D.studio created', await ev(`D.studio === undefined`));

// ---- gate on
await ev(`D.settings.betaDepts = true; Store.save()`); await go('#/home'); await go('#/more');
chk('beta on: tile shown', await ev(`!!$('a[href="#/studio"]') && $('a[href="#/studio"]').textContent.includes('Thesis Studio (beta)')`));
await click('a[href="#/studio"]', 600);
chk('studio hub with 9 tabs', await ev(`$$('.sttabs .chip').length === 9`));
chk('D.studio created lazily with defaults', await ev(`Array.isArray(D.studio.forms) && Array.isArray(D.studio.records) && typeof D.studio.chapters === 'object'`));
chk('permission-needed scales have no Add button', await ev(`[...$$('#stbody .li')].filter(li=>li.textContent.includes('DLQI')).every(li=>!li.querySelector('[data-act=stfscale]'))`));
chk('no horizontal page scroll at 360px', await ev(`document.documentElement.scrollWidth <= innerWidth + 1`));

// ---- build a form through the UI
await ev(`window.__dlgQueue=['Baseline <CRF> & "test"']`); await click('[data-act=stfnew]', 700);
const addField = async (code, type, label, opts = '', extra = {}) => {
  await ev(`(()=>{ $('#sf_code').value=${JSON.stringify(code)}; $('#sf_type').value=${JSON.stringify(type)}; $('#sf_label').value=${JSON.stringify(label)}; $('#sf_opts').value=${JSON.stringify(opts)};
    $('#sf_min').value=${JSON.stringify(extra.min ?? '')}; $('#sf_max').value=${JSON.stringify(extra.max ?? '')}; $('#sf_if').value=${JSON.stringify(extra.ifField || '')}; $('#sf_ifv').value=${JSON.stringify(extra.ifVal || '')}; $('#sf_req').checked=${!!extra.req}; })()`);
  await click('[data-act=stfaddsave]', 300);
};
await addField('grp', 'mcq', 'Group', 'Case, Control', { req: true });
await addField('age', 'numeric', 'Age (years)', '', { min: 18, max: 90, req: true });
await addField('itch', 'mcq', 'Itch present', 'Yes, No');
await addField('nrs', 'numeric', 'Itch NRS 0–10', '', { min: 0, max: 10, ifField: 'itch', ifVal: 'Yes' });
await addField('<img src=x onerror=alert(1)>', 'text', '<b>xss</b>');
const f = await ev(`JSON.stringify(D.studio.forms[0])`);
chk('form built: 5 fields, codes sanitized, skip rule', (() => { const o = JSON.parse(f); return o.fields.length === 5 && o.fields[3].showIf.field === 'itch' && /^[a-z0-9_]+$/.test(o.fields[4].id); })());
await click('[data-act=stclose]', 500);
chk('no injected markup rendered', await ev(`!document.querySelector('#main img[src=x]') && !document.querySelector('#main b')?.textContent.includes('xss')`));

// ---- data entry
const enter = async (sid, grp, age, itch, nrs) => {
  await go('#/studio?t=entry', 600);
  await ev(`$('#st_sid').value=${JSON.stringify(sid)}`);
  await click(`[data-group=sf_grp] [data-v="${grp}"]`, 150);
  await ev(`$('#sf_age').value=${JSON.stringify(String(age))}; $('#sf_age').dispatchEvent(new Event('input',{bubbles:true}))`);
  await click(`[data-group=sf_itch] [data-v="${itch}"]`, 200);
  if (nrs !== undefined) await ev(`$('#sf_nrs').value='${nrs}'; $('#sf_nrs').dispatchEvent(new Event('input',{bubbles:true}))`);
};
await go('#/studio?t=entry', 600);
chk('skip logic: NRS hidden before itch answered', await ev(`$('.stf[data-fid=nrs]').hidden === true`));
await enter('S01', 'Case', 34, 'Yes');
chk('skip logic live: NRS shown after itch = Yes', await ev(`$('.stf[data-fid=nrs]').hidden === false`));
await ev(`$('#sf_age').value='200'`); await click('[data-act=strecsave]', 300);
chk('validation error shown inline (age above max)', await ev(`$('[data-err=age]').textContent.includes('above maximum')`) && await ev(`D.studio.records.length === 0`));
await ev(`$('#sf_age').value='34'; $('#sf_nrs').value='7'`); await click('[data-act=strecsave]', 600);
chk('record 1 saved via data entry (stamped formId+version)', await ev(`D.studio.records.length===1 && D.studio.records[0].formVersion===1 && D.studio.records[0].answers.nrs===7 && D.studio.records[0].formId===D.studio.forms[0].id`));
await enter('S02', 'Control', 41, 'No'); await click('[data-act=strecsave]', 600);
await enter('S03', 'Case', 29, 'Yes', 5); await click('[data-act=strecsave]', 600);
await enter('S04', 'Control', 52, 'No'); await click('[data-act=strecsave]', 600);
await enter('S04', 'Case', 30, 'No'); await click('[data-act=strecsave]', 400);
chk('duplicate Study ID refused', await ev(`$('#st_err').textContent.includes('already')`));
chk('4 records entered', await ev(`D.studio.records.length === 4`));
chk('hidden NRS not stored for itch = No', await ev(`!('nrs' in D.studio.records[1].answers)`));
chk('form shows as locked after data entry', await ev(`(location.hash='#/studio?t=forms', new Promise(r=>setTimeout(()=>r(document.body.textContent.includes('locked: data entered')),500)))`));

// ---- paper form
await go('#/studio?t=paper', 500);
chk('paper form shows field codes and option codes', await ev(`$('.stpaper').textContent.includes('grp') && $('.stpaper').textContent.includes('1 = Case')`));
await click('[data-act=stpaperprint]', 300); chk('paper form print called', await ev(`window.__printed >= 1`));

// ---- master chart
await go('#/studio?t=chart', 600);
chk('master chart table: 4 rows, coded group', await ev(`$$('#st_mc tbody tr').length===4 && $$('#st_mc thead th').map(t=>t.textContent).join(',').startsWith('Study_ID,Form_version,Entry_date,grp,age,itch,nrs')`));
chk('master chart de-identified by default', await ev(`!$$('#st_mc thead th').some(t=>/^(Name|UHID|Phone)$/.test(t.textContent))`));
chk('CSV export builds with BOM', await ev(`ThesisDocs.masterChartCSV(ThesisDocs.masterChart(D.studio.forms[0], D.studio.records)).charCodeAt(0)===0xFEFF`));

// ---- analysis: chi-square and t-test
await go('#/studio?t=analysis&k=chi', 600);
await ev(`$('#st_v1').value='itch'; $('#st_v2').value='grp'`); await click('[data-act=strun]', 600);
chk('chi-square result card with formula + source + chart', await ev(`$('.stresult') && $('.stresult').textContent.includes('Pearson chi-square') && $('.stresult').textContent.includes('Formula') && !!$('.stresult svg.stchart')`));
chk('chi-square warns about small expected counts', await ev(`$('.stresult').textContent.includes('expected counts')`));
await click('[data-act=stasave]', 600);
chk('analysis saved to Results draft', await ev(`D.studio.analyses.length===1 && location.hash.includes('t=draft') && document.body.textContent.includes('Draft — edit in your own words')`));
await go('#/studio?t=analysis&k=ttest', 600);
await ev(`$('#st_v1').value='age'; $('#st_v2').value='grp'`); await click('[data-act=strun]', 600);
const tline = await ev(`$('.stresult .big')?.textContent`);
const tExp = await ev(`(()=>{const r=ThesisStats.tTestIndependent([34,29],[41,52]); return 't(2) = '+r.statistic.toFixed(2)})()`);
chk(`t-test result matches engine (${tline})`, !!tline && tline.startsWith(tExp));
chk('t-test chart (dot + mean ± SD)', await ev(`!!$('.stresult svg .stmean')`));
await click('[data-act=stasave]', 600);
await go('#/studio?t=analysis&k=mwu', 500); await ev(`$('#st_v1').value='age'; $('#st_v2').value='itch'`); await click('[data-act=strun]', 500);
chk('Mann-Whitney runs', await ev(`$('.stresult').textContent.includes('Mann-Whitney')`));

// ---- D2: small groups without ties use the exact Mann-Whitney p (SciPy 'auto' rule)
await ev(`(()=>{ const f={id:'d2',name:'D2 check',version:1,fields:[{id:'grp',type:'mcq',label:'Group',options:['A','B']},{id:'val',type:'numeric',label:'Value'}]};
  D.studio.forms.push(f); [['A',10],['A',12.5],['A',11],['B',14],['B',13.5],['B',16.2]].forEach((r,i)=>D.studio.records.push(Object.assign({id:'d2r'+i,studyId:'D'+i,date:'2026-12-01'},ThesisStudio.stampRecord(f,{grp:r[0],val:r[1]})))); })()`);
await go('#/studio?t=analysis&f=d2&k=mwu', 600);
await ev(`$('#st_v1').value='val'; $('#st_v2').value='grp'`); await click('[data-act=strun]', 600);
const d2txt = await ev(`$('.stresult').textContent`);
chk('D2: 3 vs 3 Mann-Whitney uses exact p = 0.100, not significant', /Mann-Whitney U test \(exact\)/.test(d2txt) && /p = 0\.100/.test(d2txt) && /not significant/.test(d2txt));
await click('[data-act=stasave]', 600);
chk('D2: results draft names the method', await ev(`D.studio.analyses.at(-1).draft.includes('(exact), p = 0.100')`));

// ---- D4: "include identifiers" resets on leaving the chart tab, switching form and locking
const identOn = async () => { await ev(`(()=>{window.__dlgQueue=[true]; const c=$('#st_ident'); c.checked=true; c.dispatchEvent(new Event('change',{bubbles:true}))})()`); await sleep(600); return ev(`$$('#st_mc thead th').some(t=>t.textContent==='Name')`); };
const identShown = () => ev(`$('#st_ident').checked || $$('#st_mc thead th').some(t=>t.textContent==='Name')`);
const f1 = await ev(`D.studio.forms[0].id`);
await go(`#/studio?t=chart&f=${f1}`, 600);
chk('D4: identifiers shown after ticking + confirming', await identOn());
await go(`#/studio?t=analysis&f=${f1}`, 400); await go(`#/studio?t=chart&f=${f1}`, 600);
chk('D4: reset after leaving the chart tab', !(await identShown()));
chk('D4: ticked again', await identOn()); await go('#/studio?t=chart&f=d2', 600);
chk('D4: reset after switching form', !(await identShown()));
await go(`#/studio?t=chart&f=${f1}`, 500); chk('D4: ticked before lock', await identOn());
await ev(`ACT.lock()`); await sleep(1200);
await ev(`$('#pin')&&($('#pin').value='1234',$('#unlock').click())`); await sleep(2500);
await go(`#/studio?t=chart&f=${f1}`, 600);
chk('D4: reset after lock / unlock', !!(await ev(`$('#st_ident')`)) && !(await identShown()));

// ---- security 3: identifier-like field names are pre-ticked with a hint
await go('#/studio?t=forms', 500); await ev(`ACT.stfedit({dataset:{id:'d2'}})`); await sleep(300);
await ev(`$('#sf_label').value='Patient mobile number'; $('#sf_label').dispatchEvent(new Event('input'))`); await sleep(100);
chk('identifier-like label pre-ticks "identifies the participant" and shows hint', await ev(`$('#sf_ident').checked && !$('#sf_idhint').hidden`));
await ev(`closeSheet()`);

// ---- D5: no horizontal scroll at 360px on paper form and data entry with long labels
await ev(`D.studio.forms.find(f=>f.id==='d2').fields.push({id:'longlabel_with_a_very_long_code_name_xx',type:'mcq',label:'A_very_long_label_without_spaces_'.repeat(4),options:['An extremely long option label that keeps going and going and going','B']})`);
await go('#/studio?t=paper&f=d2', 600);
chk('D5: paper form has no horizontal page scroll at 360px', await ev(`document.documentElement.scrollWidth <= innerWidth + 1`));
await go('#/studio?t=entry&f=d2', 600);
chk('D5: data entry has no horizontal page scroll with long labels', await ev(`document.documentElement.scrollWidth <= innerWidth + 1`));
await ev(`D.studio.forms.find(f=>f.id==='d2').fields.pop()`);

// ---- references, chapters, timeline, docx
await go('#/studio?t=refs', 500);
await ev(`$('#rf_authors').value='Kroenke K; Spitzer RL; Williams JB'; $('#rf_title').value='The PHQ-9: validity of a brief depression severity measure'; $('#rf_journal').value='J Gen Intern Med'; $('#rf_year').value='2001'; $('#rf_volume').value='16'; $('#rf_issue').value='9'; $('#rf_pages').value='606-613'`);
await click('[data-act=strefadd]', 500);
chk('reference formatted in Vancouver', await ev(`document.body.textContent.includes('J Gen Intern Med. 2001;16(9):606-13.')`));
await go('#/studio?t=assembly', 500);
await ev(`(()=>{const t=$('[data-ch=intro]'); t.value='My own introduction <script>x</script>'; t.dispatchEvent(new Event('input',{bubbles:true})); const m=$('[data-meta=title]'); m.value='Study of itch & age'; m.dispatchEvent(new Event('input',{bubbles:true}));})()`); await sleep(600);
chk('chapter text saved', await ev(`D.studio.chapters.intro.startsWith('My own introduction')`));
await click('[data-act=stdocx]', 1200);
chk('.docx generated without errors', await ev(`window.__stDocx > 2000 && !$('#st_xerr').textContent`));
const ok = await ev(`(()=>{ const u8=ThesisDocs.buildDocx(ThesisDocs.assembleThesis(D.studio,{name:'X'})); return u8[0]===0x50 && u8[1]===0x4b; })()`);
chk('.docx is a zip (PK header)', ok);
await click('[data-act=stpdf]', 300);
chk('PDF print view built', await ev(`window.__printed >= 2 && $('#print .thesisprint h1') && $('#print').textContent.includes('Observations and Results') && !$('#print script')`));
await go('#/studio?t=timeline', 500);
await ev(`(()=>{const e=$('[data-dl=thesis][data-k=date]'); e.value='2000-01-01'; e.dispatchEvent(new Event('change'));})()`); await sleep(500);
chk('timeline flags overdue', await ev(`document.body.textContent.includes('overdue by')`));

// ---- persistence across lock / reload
await ev(`Store.flush()`); await sleep(300);
await send('Page.reload'); await sleep(2000);
await ev(`$('#pin')&&($('#pin').value='1234',$('#unlock').click())`); await sleep(2500);
chk('studio data persists in the encrypted vault', await ev(`D && D.studio && D.studio.records.filter(r=>/^S0/.test(r.studyId)).length===4 && D.studio.refs.length===1`));
chk('vault blob does not contain plaintext study data', await ev(`IDB.get('kv','db').then(o=>!new TextDecoder().decode(new Uint8Array(o.data)).includes('S01'))`));

// ---- gate off again hides it
await ev(`D.settings.betaDepts = false`); await go('#/home'); await go('#/more');
chk('beta off again: tile hidden, data kept', await ev(`!$('a[href="#/studio"]') && D.studio.records.length===10`));

const bad = errs.filter(Boolean);
chk('no console errors / exceptions', bad.length === 0);
console.log('ERRORS', JSON.stringify(bad));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
