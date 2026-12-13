/* Screening core: import, duplicates, prompts, AI parsing + rule check, quote check, PRISMA, accuracy, exchange, exports. */
const S = require('../src/screen-core.js');
let fails = 0; const ok = (n, c, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'OK ' : 'FAIL ') + n + (c || extra === undefined ? '' : ' → ' + JSON.stringify(extra))); };
const near = (a, b, e = 1e-9) => a != null && Math.abs(a - b) < e;

/* ---------- PubMed XML ---------- */
const XML = `<PubmedArticleSet><PubmedArticle><MedlineCitation><PMID Version="1">111</PMID><Article><Journal><JournalIssue><PubDate><Year>2025</Year></PubDate></JournalIssue><Title>British Journal of Dermatology</Title><ISOAbbreviation>Br J Dermatol</ISOAbbreviation></Journal>
<ArticleTitle>Ruxolitinib cream in &lt;b&gt;vitiligo&lt;/b&gt;: a randomised trial</ArticleTitle><Abstract><AbstractText Label="METHODS">Adults were randomised.</AbstractText><AbstractText Label="RESULTS">F-VASI75 improved.</AbstractText></Abstract>
<AuthorList><Author><LastName>Rao</LastName><Initials>K</Initials></Author><Author><LastName>Shah</LastName><Initials>P</Initials></Author><Author><LastName>Iyer</LastName><Initials>A</Initials></Author><Author><LastName>Das</LastName><Initials>B</Initials></Author></AuthorList></Article></MedlineCitation>
<PubmedData><ArticleIdList><ArticleId IdType="pubmed">111</ArticleId><ArticleId IdType="doi">10.1111/BJD.1</ArticleId></ArticleIdList></PubmedData></PubmedArticle>
<PubmedArticle><MedlineCitation><PMID Version="1">222</PMID><Article><Journal><JournalIssue><PubDate><MedlineDate>2024 Jan-Feb</MedlineDate></PubDate></JournalIssue><Title>J Derm</Title></Journal><ArticleTitle>A letter</ArticleTitle></Article></MedlineCitation></PubmedArticle></PubmedArticleSet>`;
const px = S.parsePubmedXML(XML);
ok('pubmed: two records', px.length === 2);
ok('pubmed: fields', px[0].pmid === '111' && px[0].doi === '10.1111/bjd.1' && px[0].yr === '2025' && px[0].j === 'Br J Dermatol' && px[0].au === 'Rao K, Shah P, Iyer A et al.', px[0]);
ok('pubmed: structured abstract kept with labels', px[0].abs === 'METHODS: Adults were randomised.\nRESULTS: F-VASI75 improved.', px[0].abs);
ok('pubmed: markup stripped from title', px[0].title === 'Ruxolitinib cream in vitiligo: a randomised trial', px[0].title);
ok('pubmed: MedlineDate year, empty abstract', px[1].yr === '2024' && px[1].abs === '');

/* ---------- RIS ---------- */
const RIS = `TY  - JOUR\r\nTI  - Oral ritlecitinib in vitiligo\r\nAU  - Mehta, R\r\nAU  - Gupta, S\r\nAB  - We randomised 180 adults\r\n  to ritlecitinib or placebo.\r\nPY  - 2024///\r\nJO  - JAMA Dermatol\r\nDO  - https://doi.org/10.1001/X.2\r\nAN  - 38765432\r\nER  - \r\nTY  - JOUR\r\nT1  - Second\r\nER  - \r\n`;
const rx = S.parseRIS(RIS);
ok('ris: two records', rx.length === 2, rx.length);
ok('ris: continuation line joined', rx[0].abs === 'We randomised 180 adults to ritlecitinib or placebo.', rx[0].abs);
ok('ris: doi cleaned, PMID from AN, year', rx[0].doi === '10.1001/x.2' && rx[0].pmid === '38765432' && rx[0].yr === '2024' && rx[0].au === 'Mehta, R, Gupta, S', rx[0]);

/* ---------- CSV ---------- */
const CSV = '﻿Title,Abstract,Authors,Publication Year,DOI,PMID\r\n"A, quoted ""title""","Line one\nline two",X Y,2023,10.5/z,333\r\n,,,,,\r\nNo abstract,,,2022,,\r\n';
const cx = S.parseCSV(CSV);
ok('csv: quoted commas, quotes and newlines', cx.length === 2 && cx[0].title === 'A, quoted "title"' && cx[0].abs === 'Line one\nline two' && cx[0].pmid === '333', cx[0]);
let threw = false; try { S.parseCSV('Name,Year\nx,1'); } catch (e) { threw = /Title/.test(e.message); } ok('csv: needs Title column', threw);
ok('parseAny detects formats', S.parseAny(XML).length === 2 && S.parseAny(RIS, 'x.ris').length === 2 && S.parseAny(CSV, 'x.csv').length === 2);

/* ---------- Duplicates ---------- */
const d1 = S.record({ title: 'Ruxolitinib cream in vitiligo: a randomised trial', pmid: '111' }), d2 = S.record({ title: 'RUXOLITINIB cream in vitiligo — a randomised trial!', abs: 'Has abstract' }),
  d3 = S.record({ title: 'Other', doi: 'https://doi.org/10.9/A' }), d4 = S.record({ title: 'Different title', doi: '10.9/a' }), d5 = S.record({ title: 'Unique paper on melasma tranexamic acid' });
const recs = [d1, d2, d3, d4, d5];
ok('dedupe: title match and DOI match', S.dedupe(recs) === 2 && d2.dup && d2.dupOf === d1.id && d4.dup && !d5.dup);
ok('dedupe: richer abstract kept on the original', d1.abs === 'Has abstract');
ok('dedupe: second run finds nothing new', S.dedupe(recs) === 0);

/* ---------- Prompts ---------- */
const pj = S.project(S.TEMPLATES[0]);
const r0 = S.record({ title: 'T', abs: 'A' });
ok('three prompt versions', ['v1', 'v2', 'v3'].every(v => S.PROMPTS[v] && S.PROMPTS[v].note));
const p3 = S.buildPrompt(pj, r0, 'v3');
ok('v3 prompt has criteria, rules, examples and the record', /P \(population\)/.test(p3) && /Missing information is never a reason to exclude/.test(p3) && /Worked examples/.test(p3) && /Title: T\nAbstract: A/.test(p3));
ok('v1 prompt is the plain baseline', !/P \(population\)/.test(S.buildPrompt(pj, r0, 'v1')));
ok('missing abstract is said plainly', /\(no abstract available\)/.test(S.buildPrompt(pj, S.record({ title: 'x' }), 'v3')));

/* ---------- Parsing the AI answer + rule check ---------- */
const good = '```json\n{"criteria":{"P":"yes","I":"Yes","C":"yes","O":"yes","design":"yes"},"decision":"Include","failed":"","reason":"RCT of JAK cream.","quote":"In this randomised trial, adults were assigned.","confidence":0.92}\n```';
let a = S.parseAI(good, 'v3');
ok('parse: fenced JSON, case, 0-1 confidence scaled', a.d === 'include' && a.conf === 92 && a.crit.I === 'yes' && !a.rule, a);
a = S.parseAI('Sure! {"criteria":{"P":"yes","I":"yes","C":"unclear","O":"yes","design":"unclear"},"decision":"exclude","reason":"No comparator stated","quote":"q","confidence":70}', 'v3');
ok('rule check v3: exclude without a "no" becomes unsure', a.d === 'unsure' && a.dModel === 'exclude' && /unsure/.test(a.rule), a);
a = S.parseAI('{"criteria":{"P":"yes","I":"yes","C":"unclear","O":"yes","design":"unclear"},"decision":"exclude","reason":"x","quote":"q"}', 'v2');
ok('rule check v2: flagged but not changed (shows why v3 exists)', a.d === 'exclude' && a.rule);
a = S.parseAI('{"criteria":{"P":"yes","I":"yes","C":"yes","O":"yes","design":"no"},"decision":"exclude","reason":"Case report","quote":"q"}', 'v3');
ok('failed criterion filled from criteria', a.d === 'exclude' && a.failed === 'design');
a = S.parseAI('{"decision":"maybe","reason":"r"}', 'v1');
ok('v1: no criteria, odd word → unsure', a.d === 'unsure' && a.crit === null && a.conf === null);
threw = false; try { S.parseAI('I think include', 'v3'); } catch (e) { threw = true; } ok('parse: non-JSON throws', threw);

/* ---------- Quote check ---------- */
const qr = S.record({ title: 'Ruxolitinib cream for vitiligo', abs: 'Methods: In this randomised, double-blind trial, 240 adults were assigned to cream or vehicle. Results: F-VASI75 was 31% vs 10%.' });
ok('quote: exact (case/punctuation ignored)', S.verifyQuote('in this randomised double-blind trial, 240 adults were assigned to cream or vehicle', qr) === 'ok');
ok('quote: small wording slip is "close"', S.verifyQuote('In this randomised, double-blind trial, 240 adults were assigned to cream or vehicle twice daily', qr) === 'close');
ok('quote: invented sentence fails', S.verifyQuote('Patients were followed up for five years with no relapse.', qr) === 'fail');
ok('quote: empty is "none"', S.verifyQuote('', qr) === 'none');

/* ---------- screenOne with a mocked AI ---------- */
(async () => {
  const pr = S.practiceRecords();
  ok('practice set: 10 invented records with answer key', pr.length === 10 && pr.every(r => r.gold && /^\[Practice\]/.test(r.title)));
  const call = async prompt => { if (/case report/i.test(prompt.split('RECORD')[1])) return '{"criteria":{"P":"yes","I":"no","C":"no","O":"yes","design":"no"},"decision":"exclude","failed":"design","reason":"Case report","quote":"We describe a 34-year-old woman with atopic dermatitis.","confidence":95}';
    return '{"criteria":{"P":"yes","I":"yes","C":"yes","O":"yes","design":"yes"},"decision":"include","reason":"ok","quote":"A sentence that is not there at all anywhere.","confidence":80}'; };
  const x = await S.screenOne(pj, pr[2], { call, pv: 'v3', model: 'm' });
  ok('screenOne: decision, quote verified, model, version', x.d === 'exclude' && x.qv === 'ok' && x.model === 'm' && x.pv === 'v3', x);
  const y = await S.screenOne(pj, pr[0], { call, pv: 'v3' });
  ok('screenOne: hallucinated quote flagged', y.d === 'include' && y.qv === 'fail');
  const z = await S.screenOne(pj, pr[0], { call: async () => { const e = new Error('AI error 429'); e.status = 429; throw e; } });
  ok('screenOne: errors kept on record, not thrown', z.d === null && z.status === 429 && /429/.test(z.err));

  /* ---------- Network helpers (mocked fetch) ---------- */
  const calls = [];
  const fetchMock = async (url, init) => { calls.push([url, init]);
    if (/esearch/.test(url)) return { ok: true, status: 200, json: async () => ({ esearchresult: { count: '2', idlist: ['111', '222'] } }) };
    if (/efetch/.test(url)) return { ok: true, status: 200, text: async () => XML };
    if (/generativelanguage/.test(url)) return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: '{"decision":"include"}' }] } }] }) };
    return { ok: false, status: 404 }; };
  const ps = await S.pubmedSearch('vitiligo[tiab] AND ruxolitinib', 50, fetchMock);
  ok('pubmedSearch: count + records, term encoded', ps.count === 2 && ps.records.length === 2 && /term=vitiligo%5Btiab%5D%20AND%20ruxolitinib/.test(calls[0][0]));
  const t = await S.geminiCall('KEY', 'gemini-2.5-flash', 'hello', fetchMock);
  const g = calls.find(c => /generativelanguage/.test(c[0]));
  ok('geminiCall: key in header not URL, temperature 0, JSON mode', t === '{"decision":"include"}' && g[1].headers['x-goog-api-key'] === 'KEY' && !/KEY/.test(g[0]) && JSON.parse(g[1].body).generationConfig.temperature === 0);
  threw = false; try { await S.geminiCall('', 'm', 'p', fetchMock); } catch (e) { threw = true; } ok('geminiCall: needs a key', threw);
  threw = null; try { await S.geminiCall('K', 'm', 'p', async () => ({ ok: false, status: 429, json: async () => ({ error: { message: 'Quota' } }) })); } catch (e) { threw = e; }
  ok('geminiCall: HTTP error carries status and message', threw && threw.status === 429 && /Quota/.test(threw.message));

  /* ---------- Decisions, conflicts, PRISMA ---------- */
  const P = S.project({ title: 'Test' });
  const R = Array.from({ length: 6 }, (_, i) => S.record({ title: 'Paper number ' + i + ' about vitiligo trials', pmid: String(100 + i), src: i < 4 ? 'pubmed' : 'ris' }));
  R.push(S.record({ title: 'Paper number 0 about vitiligo trials', src: 'ris' })); P.records = R; S.dedupe(P.records);
  R[0].me = { d: 'include' }; R[1].me = { d: 'exclude', why: 'Study design' }; R[2].me = { d: 'exclude', why: 'Population' }; R[3].me = { d: 'unsure' }; R[4].me = { d: 'exclude', why: 'Study design' };
  let pr2 = S.prisma(P);
  ok('prisma (one reviewer): identified/dups/screened', pr2.identified === 7 && pr2.duplicates === 1 && pr2.screened === 6 && pr2.bySrc.ris === 3);
  ok('prisma: excluded with reasons, to full text, pending', pr2.excluded === 3 && pr2.why['Study design'] === 2 && pr2.toFullText === 2 && pr2.pending === 1, pr2);
  /* second reviewer arrives through a decisions file */
  const other = { kind: 'pgderma-screen-decisions', decisions: { 'pmid:100': { d: 'include' }, 'pmid:101': { d: 'include' }, 'pmid:102': { d: 'exclude', why: 'Population' }, 'pmid:999': { d: 'include' }, 'pmid:103': { d: 'bogus' } }, reviewer: 'Dr B' };
  ok('importDecisions: matches by PMID, ignores unknown/invalid', S.importDecisions(P, other) === 3 && P.other.name === 'Dr B');
  ok('conflict detected', S.isConflict(R[1]) && !S.isConflict(R[0]));
  pr2 = S.prisma(P);
  ok('prisma with two reviewers: only agreed or resolved count', pr2.conflicts === 1 && pr2.excluded === 1 && pr2.toFullText === 1 && pr2.pending === 4, pr2);
  R[1].final = { d: 'include', why: '' };
  ok('resolving a conflict', !S.isConflict(R[1]) && S.finalOf(R[1], P) === 'include');
  const ha = S.humanAgreement(P);
  ok('human agreement table', ha.n === 3 && ha.tp === 1 && ha.fn + ha.fp === 1 && ha.tn === 1);

  /* ---------- Accuracy: hand-checked 2x2 ---------- */
  const m = S.agree2x2([['include', 'include'], ['include', 'unsure'], ['unsure', 'exclude'], ['exclude', 'exclude'], ['exclude', 'exclude'], ['exclude', 'include'], ['exclude', 'exclude'], ['exclude', 'exclude']]);
  /* TP=2 FN=1 FP=1 TN=4; po=6/8; pe=(3*3+5*5)/64=34/64; kappa=(0.75-0.53125)/(0.46875)=0.4666… */
  ok('2x2 counts', m.tp === 2 && m.fn === 1 && m.fp === 1 && m.tn === 4, m);
  ok('sensitivity, specificity, kappa', near(m.sens, 2 / 3) && near(m.spec, 0.8) && near(m.kappa, (0.75 - 34 / 64) / (1 - 34 / 64)), m);
  const w = S.wilson(2, 3); ok('Wilson CI (2/3) ≈ 0.208–0.939', near(w[0], 0.2076, 1e-3) && near(w[1], 0.9385, 1e-3), w);
  ok('perfect agreement kappa = 1', S.agree2x2([['include', 'include'], ['exclude', 'exclude']]).kappa === 1);
  const PP = S.project(S.TEMPLATES[0]); PP.records = S.practiceRecords();
  PP.records.forEach((r, i) => { r.ai.v3 = { d: i === 0 ? 'exclude' : r.gold, qv: i === 1 ? 'fail' : 'ok', rule: i === 2 ? 'x' : '' }; r.ai.v1 = { d: 'include', qv: 'none' }; });
  const acc = S.accuracy(PP, 'v3');
  ok('accuracy vs practice key: one missed include', acc.n === 10 && acc.fn === 1 && acc.missed.length === 1 && acc.quoteFail === 1 && acc.ruleFix === 1, acc);
  const bv = S.byVersion(PP);
  ok('by prompt version: v1 includes everything (spec 0), v3 better', bv.length === 2 && bv.find(x => x.pv === 'v1').spec === 0 && bv.find(x => x.pv === 'v3').spec === 1, bv.map(x => [x.pv, x.sens, x.spec]));

  /* ---------- Exports ---------- */
  ok('csvCell: quotes, newlines, formula injection', S.csvCell('a,"b"') === '"a,""b"""' && S.csvCell('=HYPERLINK(1)') === "'=HYPERLINK(1)" && S.csvCell('-x') === "'-x" && S.csvCell('l1\nl2') === '"l1\nl2"');
  const csv = S.decisionsCSV(PP), rows = S.csvRows(csv);
  ok('decisions CSV: header + 1 row per record, round-trips', rows.length === 11 && rows[0][0] === 'pmid' && rows[1][6] === 'exclude' && rows[1][13] === 'v3', rows[1]);
  ok('PRISMA CSV', /Records identified,10/.test(S.prismaCSV(PP)));
  const share = JSON.parse(JSON.stringify(S.shareProject(PP)));
  ok('share project: no AI output or decisions leave with it', share.project.records.every(r => Object.keys(r.ai).length === 0 && r.me === null));
  const imp = S.importProject(share);
  ok('import project: same records and ids', imp.records.length === 10 && imp.records[0].id === PP.records[0].id && imp.pv === 'v3');
  threw = false; try { S.importProject({ kind: 'x' }); } catch (e) { threw = true; } ok('import project rejects other files', threw);
  const bad = S.importProject({ kind: 'pgderma-screen-project', project: { id: '<x>"', pv: '__proto__', records: [{ id: 'a"><img>', title: '<b>t</b>' }] } });
  ok('import project sanitises ids and version', bad.id === 'x' && bad.pv === 'v3' && bad.records[0].id === 'aimg' && bad.records[0].title === 't');
  const ex = S.exportDecisions(P, 'Dr A');
  ok('export decisions keyed by PMID', ex.decisions['pmid:100'].d === 'include' && ex.reviewer === 'Dr A');

  console.log(fails ? fails + ' FAILED' : 'All screening tests passed');
})();
