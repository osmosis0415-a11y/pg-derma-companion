/* Screening core: title-and-abstract screening for systematic reviews (hackathon module).
   Plain JS, no DOM. Network calls are injected (fetchImpl) so the whole engine is unit-tested in Node.
   Only public bibliographic text (titles, abstracts) is ever sent out: never patient data. The AI suggests; humans decide. */

const ScreenCore = (function () {
'use strict';

/* ---------- small helpers ---------- */
const clip = (s, n) => { s = String(s == null ? '' : s).trim(); return s.length > n ? s.slice(0, n) : s; };
const rid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
/* Strip markup until none is left (a single pass can leave nested fragments), then decode entities. Output is always esc()-ed when shown. */
const stripTags = s => { let prev; s = String(s || ''); do { prev = s; s = s.replace(/<[^<>]*>/g, ''); } while (s !== prev); return s; };
const untag = s => stripTags(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d))
  .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
function tagAll(xml, tag) { const re = new RegExp('<' + tag + '(\\s[^>]*)?>([\\s\\S]*?)</' + tag + '>', 'g'), out = []; let m; while ((m = re.exec(xml))) out.push({ attr: m[1] || '', body: m[2] }); return out; }
const tag1 = (xml, tag) => { const a = tagAll(xml, tag); return a.length ? a[0].body : ''; };
/* Lower-case, unify quotes/dashes, letters and digits only: used for duplicate titles and quote checks. */
const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const cleanDoi = d => String(d || '').trim().toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, '').replace(/^doi:\s*/, '');
const DECISIONS = ['include', 'exclude', 'unsure'];
const CRIT = [['P', 'Population'], ['I', 'Intervention'], ['C', 'Comparator'], ['O', 'Outcome'], ['design', 'Study design']];
const WHY = ['Population', 'Intervention', 'Comparator', 'Outcome', 'Study design', 'Not primary research', 'Other'];

function record(o) {
  return { id: rid(), src: clip(o.src || 'manual', 10), pmid: clip(String(o.pmid || '').replace(/\D/g, ''), 12), doi: clip(cleanDoi(o.doi), 200),
    title: clip(untag(o.title), 600), abs: clip(o.abs, 8000), au: clip(o.au, 200), yr: clip(String(o.yr || '').match(/\d{4}/) ? String(o.yr).match(/\d{4}/)[0] : '', 4),
    j: clip(o.j, 160), dup: false, ai: {}, me: null, other: null, final: null, gold: o.gold && DECISIONS.includes(o.gold) ? o.gold : undefined };
}
const recKey = r => r.pmid ? 'pmid:' + r.pmid : r.doi ? 'doi:' + r.doi : 't:' + norm(r.title).slice(0, 120);

/* ---------- Import: PubMed XML (efetch), RIS, CSV ---------- */
function parsePubmedXML(xml) {
  return tagAll(xml, 'PubmedArticle').map(a => {
    const x = a.body, ids = {};
    tagAll(tag1(x, 'ArticleIdList'), 'ArticleId').forEach(i => { const t = (i.attr.match(/IdType="([^"]+)"/) || [])[1]; if (t) ids[t] = untag(i.body); });
    const abs = tagAll(x, 'AbstractText').map(p => { const l = (p.attr.match(/Label="([^"]+)"/) || [])[1]; return (l ? l + ': ' : '') + untag(p.body); }).join('\n');
    const authors = tagAll(x, 'Author').map(au => { const ln = untag(tag1(au.body, 'LastName')), ini = untag(tag1(au.body, 'Initials')); return ln ? ln + (ini ? ' ' + ini : '') : untag(tag1(au.body, 'CollectiveName')); }).filter(Boolean);
    const ji = tag1(x, 'JournalIssue'), pd = tag1(ji, 'PubDate'), yr = untag(tag1(pd, 'Year')) || (untag(tag1(pd, 'MedlineDate')).match(/\d{4}/) || [''])[0];
    return record({ src: 'pubmed', pmid: untag(tag1(x, 'PMID')), doi: ids.doi || '', title: untag(tag1(x, 'ArticleTitle')), abs,
      au: authors.slice(0, 3).join(', ') + (authors.length > 3 ? ' et al.' : ''), yr, j: untag(tag1(x, 'ISOAbbreviation')) || untag(tag1(x, 'Title')) });
  }).filter(r => r.title);
}
/* RIS from Embase, Scopus, Web of Science, Zotero, EndNote, Rayyan. */
function parseRIS(text) {
  const out = []; let cur = null, last = null;
  const push = () => { if (cur && (cur.title || cur.abs)) out.push(record(Object.assign({ src: 'ris' }, cur, { au: cur.aus.slice(0, 3).join(', ') + (cur.aus.length > 3 ? ' et al.' : '') }))); cur = null; };
  for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
    const m = raw.match(/^([A-Z][A-Z0-9])  -( (.*))?$/);
    if (!m) { if (cur && last && raw.trim()) cur[last] = (cur[last] ? cur[last] + ' ' : '') + raw.trim(); continue; }
    const k = m[1], v = (m[3] || '').trim();
    if (k === 'TY') { push(); cur = { title: '', abs: '', aus: [], yr: '', j: '', doi: '', pmid: '' }; last = null; continue; }
    if (k === 'ER') { push(); last = null; continue; }
    if (!cur) continue;
    last = null;
    if ((k === 'TI' || k === 'T1') && !cur.title) { cur.title = v; last = 'title'; }
    else if (k === 'AB' || k === 'N2') { cur.abs = cur.abs ? cur.abs + ' ' + v : v; last = 'abs'; }
    else if (k === 'AU' || k === 'A1') cur.aus.push(v);
    else if ((k === 'PY' || k === 'Y1' || k === 'DA') && !cur.yr) cur.yr = v;
    else if ((k === 'JO' || k === 'JF' || k === 'T2' || k === 'JA') && !cur.j) cur.j = v;
    else if (k === 'DO' && !cur.doi) cur.doi = v;
    else if (k === 'AN' && /^\d{6,9}$/.test(v) && !cur.pmid) cur.pmid = v; /* some databases put the PMID in AN */
  }
  push(); return out;
}
/* RFC 4180 CSV (quoted fields, embedded commas/newlines). */
function csvRows(text) {
  const rows = []; let row = [], f = '', q = false; text = String(text || '').replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => String(x).trim()));
}
function parseCSV(text) {
  const rows = csvRows(text); if (rows.length < 2) return [];
  const h = rows[0].map(x => norm(x)), col = (...names) => h.findIndex(x => names.includes(x));
  const c = { title: col('title', 'article title', 'articletitle', 'document title'), abs: col('abstract', 'abstract note', 'abstracttext'), au: col('authors', 'author'),
    yr: col('year', 'publication year', 'py', 'pubyear'), j: col('journal', 'journal book', 'source title', 'source', 'publication title'), doi: col('doi'), pmid: col('pmid', 'pubmed id') };
  if (c.title < 0) throw new Error('CSV needs a "Title" column');
  return rows.slice(1).map(r => record({ src: 'csv', title: r[c.title], abs: c.abs >= 0 ? r[c.abs] : '', au: c.au >= 0 ? r[c.au] : '', yr: c.yr >= 0 ? r[c.yr] : '',
    j: c.j >= 0 ? r[c.j] : '', doi: c.doi >= 0 ? r[c.doi] : '', pmid: c.pmid >= 0 ? r[c.pmid] : '' })).filter(r => r.title);
}
function parseAny(text, name) {
  const t = String(text || ''), n = String(name || '').toLowerCase();
  if (/<PubmedArticle[\s>]/.test(t)) return parsePubmedXML(t);
  if (/\.(ris|txt)$/.test(n) || /^TY  - /m.test(t)) return parseRIS(t);
  if (/\.csv$/.test(n) || /^[^\n]*title[^\n]*,/i.test(t)) return parseCSV(t);
  throw new Error('Unrecognised file. Use PubMed XML, RIS (.ris) or CSV with a Title column.');
}

/* ---------- Duplicates: same PMID, same DOI, or same normalised title ---------- */
function dedupe(records) {
  const seen = new Map(); let n = 0;
  for (const r of records) {
    if (r.dup) continue;
    const keys = [r.pmid && 'p:' + r.pmid, r.doi && 'd:' + r.doi, norm(r.title).length > 20 && 't:' + norm(r.title)].filter(Boolean);
    const hit = keys.map(k => seen.get(k)).find(Boolean);
    if (hit) {
      r.dup = true; r.dupOf = hit.id; n++;
      if (!hit.abs && r.abs) hit.abs = r.abs; /* keep the richer copy's abstract */
      if (!hit.pmid && r.pmid) hit.pmid = r.pmid; if (!hit.doi && r.doi) hit.doi = r.doi;
    }
    else keys.forEach(k => seen.set(k, r));
  }
  return n;
}

/* ---------- Derma review templates (editable starting points, not clinical advice) ---------- */
const TEMPLATES = [
  { id: 'vit-jak', title: 'JAK inhibitors in vitiligo', q: 'In people with vitiligo, do JAK inhibitors improve repigmentation compared with placebo, vehicle or another treatment?',
    p: 'People of any age with non-segmental or segmental vitiligo', i: 'A JAK inhibitor, topical or oral (e.g. ruxolitinib, ritlecitinib, upadacitinib, baricitinib, tofacitinib), alone or combined with phototherapy',
    c: 'Placebo, vehicle, phototherapy alone, or another active treatment', o: 'Repigmentation (e.g. F-VASI, T-VASI, percentage repigmentation) or adverse events',
    designs: 'Randomised controlled trials', incl: 'Human studies', excl: 'Case reports and case series\nReviews, editorials, letters without original data\nAnimal or in-vitro studies' },
  { id: 'pso-bio', title: 'Biologics in plaque psoriasis', q: 'In adults with moderate-to-severe plaque psoriasis, how effective and safe are biologics compared with placebo or conventional systemic drugs?',
    p: 'Adults with moderate-to-severe chronic plaque psoriasis', i: 'A biologic (TNF, IL-12/23, IL-17 or IL-23 inhibitor), including biosimilars',
    c: 'Placebo, or a conventional systemic drug (methotrexate, ciclosporin, acitretin), or another biologic', o: 'PASI 75, PASI 90, PASI 100, sPGA/IGA 0-1, or serious adverse events',
    designs: 'Randomised controlled trials', incl: 'Human studies', excl: 'Psoriatic arthritis without skin outcomes\nPustular or erythrodermic psoriasis only\nReviews and case reports' },
  { id: 'mel-txa', title: 'Tranexamic acid in melasma', q: 'In adults with melasma, does tranexamic acid (any route) reduce severity compared with placebo or another treatment?',
    p: 'Adults with melasma', i: 'Tranexamic acid by any route (oral, topical, intradermal, microneedling), alone or combined',
    c: 'Placebo, vehicle, hydroquinone, or another active treatment', o: 'MASI or mMASI, or adverse events',
    designs: 'Randomised controlled trials', incl: 'Human studies', excl: 'Other hyperpigmentation disorders only (e.g. PIH, lentigines)\nReviews and case reports' },
  { id: 'acne-iso', title: 'Low-dose isotretinoin in acne', q: 'In people with acne, is low-dose isotretinoin as effective and better tolerated than conventional-dose isotretinoin?',
    p: 'People with acne vulgaris', i: 'Isotretinoin at a dose the authors call low dose',
    c: 'Conventional-dose isotretinoin, or another acne treatment', o: 'Lesion count change, relapse, or adverse events',
    designs: 'Randomised controlled trials or comparative cohort studies', incl: 'Human studies', excl: 'Single-arm studies without a comparator\nReviews and case reports' }
];
function project(o) {
  o = o || {};
  return { id: 'sp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: clip(o.title || 'New review', 160), q: clip(o.q, 600), p: clip(o.p, 400), i: clip(o.i, 400), c: clip(o.c, 400),
    o: clip(o.o, 400), designs: clip(o.designs, 300), incl: clip(o.incl, 800), excl: clip(o.excl, 800), pv: 'v3', blind: true, records: [], searches: [], created: new Date().toISOString() };
}
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);

/* ---------- Prompt versions: the changelog is part of the method (shown in the app and to judges) ---------- */
function criteriaBlock(pj) {
  return 'Review question: ' + (pj.q || pj.title) + '\nEligibility criteria:\n' +
    '- P (population): ' + (pj.p || 'any') + '\n- I (intervention or exposure): ' + (pj.i || 'any') + '\n- C (comparator): ' + (pj.c || 'any') + '\n- O (outcomes): ' + (pj.o || 'any') +
    '\n- Study design: ' + (pj.designs || 'any') + (lines(pj.incl).length ? '\n- Also required: ' + lines(pj.incl).join('; ') : '') + (lines(pj.excl).length ? '\n- Exclude: ' + lines(pj.excl).join('; ') : '');
}
const recordBlock = r => 'RECORD\nTitle: ' + r.title + '\nAbstract: ' + (r.abs ? clip(r.abs, 6000) : '(no abstract available)');
const EXAMPLES = 'Worked examples (invented, for format only):\n' +
  'A) Title "Topical ruxolitinib vs vehicle in adults with vitiligo: a randomised trial", abstract reports F-VASI75 at week 24 -> all criteria yes -> include.\n' +
  'B) Title "Vitiligo after dupilumab: a case report" -> design no (case report) -> exclude, failed "design".\n' +
  'C) Title "Baricitinib plus phototherapy in vitiligo", abstract gives no study design or comparator -> design unclear, comparator unclear, none no -> unsure.';
const JSON_SHAPE = '{"criteria":{"P":"yes|no|unclear","I":"yes|no|unclear","C":"yes|no|unclear","O":"yes|no|unclear","design":"yes|no|unclear"},"decision":"include|exclude|unsure","failed":"P|I|C|O|design|","reason":"<one sentence, max 25 words>","quote":"<one sentence copied exactly from the title or abstract>","confidence":<0-100>}';
const PROMPTS = {
  v1: { label: 'v1 · plain question', note: 'Baseline: asks for include/exclude and a reason. No criteria breakdown, no quote, no rule for missing information.',
    build: (pj, r) => 'Should this paper be included in a systematic review on: ' + (pj.q || pj.title) + '?\n' + recordBlock(r) +
      '\nReturn only JSON: {"decision":"include|exclude","reason":"<one sentence>"}' },
  v2: { label: 'v2 · criteria + quote', note: 'Adds the PICO and design criteria one by one, a required evidence quote and a confidence score.',
    build: (pj, r) => 'You screen records for a systematic review at the title-and-abstract stage.\n' + criteriaBlock(pj) + '\n\nFor each criterion answer yes, no or unclear. ' +
      'Give a decision, a one-sentence reason, and quote the sentence that supports it.\n' + recordBlock(r) + '\nReturn only JSON: ' + JSON_SHAPE },
  v3: { label: 'v3 · grounded, missing info never excludes', note: 'Adds: judge only from the text given; "unclear" when the abstract is silent; exclude only when a criterion is clearly not met; worked examples; exact-quote rule.',
    build: (pj, r) => 'You are the second reviewer for a dermatology systematic review. You screen ONE record at the title-and-abstract stage.\n' + criteriaBlock(pj) + '\n\n' +
      'Rules:\n1. Use only the title and abstract below. Do not use outside knowledge about this paper or its authors.\n' +
      '2. For each criterion answer "yes", "no" or "unclear". Use "unclear" when the abstract does not say.\n' +
      '3. Decide "exclude" only if at least one criterion is clearly "no". If none is "no" but any is "unclear", decide "unsure". If all are "yes", decide "include". Missing information is never a reason to exclude.\n' +
      '4. "quote": copy word for word the one sentence from the title or abstract that best supports your decision (for an exclusion, the sentence showing the failed criterion). Do not paraphrase.\n' +
      '5. "failed": the key of the first criterion that is "no", or empty.\n\n' + EXAMPLES + '\n\n' + recordBlock(r) + '\n\nReturn only JSON, no markdown: ' + JSON_SHAPE }
};
const hasPv = pv => Object.prototype.hasOwnProperty.call(PROMPTS, pv);
const buildPrompt = (pj, r, pv) => (hasPv(pv) ? PROMPTS[pv] : PROMPTS.v3).build(pj, r);

/* ---------- Parse the model's answer, then apply the decision rule in code ---------- */
const yn = v => { v = String(v || '').toLowerCase().trim(); return /^(yes|y|true|met)$/.test(v) ? 'yes' : /^(no|n|false|not met)$/.test(v) ? 'no' : 'unclear'; };
function decisionWord(v) { v = String(v || '').toLowerCase(); return /exclu/.test(v) ? 'exclude' : /inclu/.test(v) ? 'include' : 'unsure'; }
function parseAI(text, pv) {
  let o = null; const t = String(text || '').replace(/```(json)?/gi, '');
  try { o = JSON.parse(t); } catch (e) { const m = t.match(/\{[\s\S]*\}/); if (m) { try { o = JSON.parse(m[0]); } catch (e2) { o = null; } } }
  if (!o || typeof o !== 'object') throw new Error('The AI did not return JSON');
  const crit = {}; let hasCrit = false;
  if (o.criteria && typeof o.criteria === 'object') for (const [k] of CRIT) { if (k in o.criteria) hasCrit = true; crit[k] = yn(o.criteria[k]); }
  let conf = Number(o.confidence); if (!isFinite(conf)) conf = null; else { if (conf > 0 && conf <= 1) conf *= 100; conf = Math.max(0, Math.min(100, Math.round(conf))); }
  const dModel = decisionWord(o.decision), out = { d: dModel, dModel, reason: clip(o.reason, 300), quote: clip(o.quote, 600), crit: hasCrit ? crit : null,
    failed: CRIT.some(c => c[0] === o.failed) ? o.failed : '', conf, pv: pv || 'v3', rule: '' };
  /* Rule check (v2+): the decision must follow from the criteria. Excluding with no "no" criterion becomes "unsure". */
  if (hasCrit) {
    const no = CRIT.find(c => crit[c[0]] === 'no'), unclear = CRIT.some(c => crit[c[0]] === 'unclear');
    const ruled = no ? 'exclude' : unclear ? 'unsure' : 'include';
    if (ruled !== dModel) { out.rule = 'AI said ' + dModel + ' but its own criteria give ' + ruled; out.d = pv === 'v3' ? ruled : dModel; }
    if (no && !out.failed) out.failed = no[0];
  }
  return out;
}

/* ---------- Quote check: is the evidence really in the record? ---------- */
function verifyQuote(quote, r) {
  const q = norm(quote); if (!q) return 'none';
  const src = norm((r.title || '') + ' ' + (r.abs || ''));
  if (q.split(' ').length >= 3 && src.includes(q)) return 'ok';
  const w = q.split(' '); if (w.length < 3) return src.includes(q) ? 'ok' : 'fail';
  let hit = 0; for (let i = 0; i + 2 < w.length; i++) if (src.includes(w[i] + ' ' + w[i + 1] + ' ' + w[i + 2])) hit++;
  const f = hit / (w.length - 2);
  return f >= 0.8 ? 'close' : 'fail';
}

/* ---------- Network (fetch injected) ---------- */
const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
async function pubmedSearch(term, max, fetchImpl) {
  max = Math.max(1, Math.min(500, max || 200));
  const r = await fetchImpl(EUTILS + 'esearch.fcgi?db=pubmed&retmode=json&tool=pgderma&retmax=' + max + '&term=' + encodeURIComponent(term));
  if (!r.ok) throw new Error('PubMed search failed (HTTP ' + r.status + ')');
  const j = await r.json(), ids = ((j.esearchresult || {}).idlist || []).map(String), count = +((j.esearchresult || {}).count || ids.length);
  const recs = [];
  for (let i = 0; i < ids.length; i += 100) {
    const f = await fetchImpl(EUTILS + 'efetch.fcgi?db=pubmed&retmode=xml&tool=pgderma&id=' + ids.slice(i, i + 100).join(','));
    if (!f.ok) throw new Error('PubMed fetch failed (HTTP ' + f.status + ')');
    recs.push(...parsePubmedXML(await f.text()));
  }
  return { count, records: recs };
}
async function geminiCall(key, model, prompt, fetchImpl) {
  if (!key) throw new Error('Add your Gemini API key first');
  const r = await fetchImpl('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model || 'gemini-2.5-flash') + ':generateContent', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } }) });
  if (!r.ok) { let m = ''; try { m = ((await r.json()).error || {}).message || ''; } catch (e) {} const err = new Error('AI error ' + r.status + (m ? ': ' + clip(m, 160) : '')); err.status = r.status; throw err; }
  const j = await r.json(), parts = ((((j.candidates || [])[0] || {}).content || {}).parts) || [];
  return parts.map(p => p.text || '').join('');
}
/* Screen one record: build prompt → call → parse → rule check → quote check. Errors are kept on the record, never thrown. */
async function screenOne(pj, r, opts) {
  const pv = opts.pv || pj.pv || 'v3', at = new Date().toISOString(), model = opts.model || 'gemini-2.5-flash';
  try {
    const text = await opts.call(buildPrompt(pj, r, pv));
    const a = parseAI(text, pv); a.qv = verifyQuote(a.quote, r); a.model = model; a.at = at;
    return a;
  } catch (e) { return { d: null, err: clip(e.message || String(e), 200), status: e.status || 0, pv, model, at }; }
}

/* ---------- Decisions, conflicts, PRISMA ---------- */
const active = rs => rs.filter(r => !r.dup);
const humanD = h => h && DECISIONS.includes(h.d) ? h.d : null;
/* Final title-and-abstract decision: resolved > both reviewers agree > single reviewer (no second reviewer yet). */
function finalOf(r, pj) {
  if (r.final && DECISIONS.includes(r.final.d)) return r.final.d;
  const a = humanD(r.me), b = humanD(r.other);
  if (a && b) return a === b ? a : null;
  return pj && pj.other ? null : a;
}
const isConflict = r => { const a = humanD(r.me), b = humanD(r.other); return !!(a && b && a !== b && !(r.final && r.final.d)); };
const aiOf = (r, pv) => r.ai && r.ai[pv] && r.ai[pv].d ? r.ai[pv] : null;
function prisma(pj) {
  const all = pj.records, act = active(all), bySrc = {};
  all.forEach(r => { bySrc[r.src] = (bySrc[r.src] || 0) + 1; });
  const fin = act.map(r => [r, finalOf(r, pj)]), why = {};
  fin.filter(([, d]) => d === 'exclude').forEach(([r]) => { const w = (r.final && r.final.why) || (r.me && r.me.why) || 'Not given'; why[w] = (why[w] || 0) + 1; });
  return { identified: all.length, bySrc, duplicates: all.length - act.length, screened: act.length,
    excluded: fin.filter(x => x[1] === 'exclude').length, why,
    toFullText: fin.filter(x => x[1] === 'include' || x[1] === 'unsure').length,
    pending: fin.filter(x => !x[1]).length, conflicts: act.filter(isConflict).length,
    aiDone: act.filter(r => aiOf(r, pj.pv)).length };
}

/* ---------- Accuracy: AI vs humans. Positive = "goes on to full text" (include or unsure). ---------- */
function wilson(k, n) { if (!n) return [null, null]; const z = 1.959964, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; }
function agree2x2(pairs) {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  pairs.forEach(([t, r]) => { const T = t !== 'exclude', R = r !== 'exclude'; if (R && T) tp++; else if (T && !R) fn++; else if (!T && R) fp++; else tn++; });
  const n = tp + fp + fn + tn, po = n ? (tp + tn) / n : null, pe = n ? ((tp + fn) * (tp + fp) + (fp + tn) * (fn + tn)) / (n * n) : null;
  const kappa = n && pe < 1 ? (po - pe) / (1 - pe) : null;
  return { n, tp, fp, fn, tn, sens: tp + fn ? tp / (tp + fn) : null, sensCI: wilson(tp, tp + fn), spec: fp + tn ? tn / (fp + tn) : null, specCI: wilson(tn, fp + tn), agree: po, kappa,
    saved: n ? tn / n : null };
}
/* Reference = final human decision; for the practice set, the answer key. */
const refOf = (r, pj) => finalOf(r, pj) || r.gold || null;
function accuracy(pj, pv) {
  const pairs = active(pj.records).map(r => [refOf(r, pj), aiOf(r, pv || pj.pv)]).filter(([t, a]) => t && a).map(([t, a]) => [t, a.d]);
  const m = agree2x2(pairs), missed = active(pj.records).filter(r => { const t = refOf(r, pj), a = aiOf(r, pv || pj.pv); return t && a && t !== 'exclude' && a.d === 'exclude'; });
  const ai = active(pj.records).map(r => aiOf(r, pv || pj.pv)).filter(Boolean);
  return Object.assign(m, { missed: missed.map(r => r.id), quoteFail: ai.filter(a => a.qv === 'fail').length, ruleFix: ai.filter(a => a.rule).length, aiN: ai.length });
}
const byVersion = pj => Object.keys(PROMPTS).map(pv => Object.assign({ pv, label: PROMPTS[pv].label }, accuracy(pj, pv))).filter(x => x.aiN);
function humanAgreement(pj) { return agree2x2(active(pj.records).filter(r => humanD(r.me) && humanD(r.other)).map(r => [r.me.d, r.other.d])); }

/* ---------- Exports and reviewer exchange ---------- */
const csvCell = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function decisionsCSV(pj) {
  const head = ['pmid', 'doi', 'title', 'year', 'journal', 'duplicate', 'ai_decision', 'ai_failed_criterion', 'ai_reason', 'ai_quote', 'quote_check', 'ai_confidence', 'ai_rule_note', 'prompt_version', 'model', 'reviewer_1', 'reviewer_1_reason', 'reviewer_2', 'final', 'final_reason'];
  const rows = pj.records.map(r => { const a = aiOf(r, pj.pv) || {}; return [r.pmid, r.doi, r.title, r.yr, r.j, r.dup ? 'yes' : '', a.d || '', a.failed || '', a.reason || '', a.quote || '', a.qv || '', a.conf == null ? '' : a.conf, a.rule || '', a.d ? (a.pv || pj.pv) : '', a.model || '',
    humanD(r.me) || '', (r.me && r.me.why) || '', humanD(r.other) || '', r.dup ? '' : (finalOf(r, pj) || ''), (r.final && r.final.why) || (r.me && r.me.why) || '']; });
  return [head, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');
}
function prismaCSV(pj) {
  const p = prisma(pj), rows = [['box', 'n'], ['Records identified', p.identified], ...Object.entries(p.bySrc).map(([k, v]) => ['  from ' + k, v]), ['Duplicates removed', p.duplicates], ['Records screened (title and abstract)', p.screened],
    ['Records excluded', p.excluded], ...Object.entries(p.why).map(([k, v]) => ['  excluded: ' + k, v]), ['Reports sought for full text', p.toFullText], ['Awaiting decision', p.pending]];
  return rows.map(r => r.map(csvCell).join(',')).join('\r\n');
}
/* Share the same record set with reviewer 2 (criteria + records, no decisions, no AI output). */
function shareProject(pj) {
  return { kind: 'pgderma-screen-project', v: 1, project: Object.assign({}, pj, { records: pj.records.map(r => ({ id: r.id, src: r.src, pmid: r.pmid, doi: r.doi, title: r.title, abs: r.abs, au: r.au, yr: r.yr, j: r.j, dup: r.dup, dupOf: r.dupOf, ai: {}, me: null, other: null, final: null, gold: r.gold })), other: null }) };
}
function importProject(o) {
  if (!o || o.kind !== 'pgderma-screen-project' || !o.project || !Array.isArray(o.project.records)) throw new Error('Not a screening project file');
  const base = project(o.project); base.id = clip(String(o.project.id || base.id).replace(/[^\w-]/g, ''), 40) || base.id; base.pv = hasPv(o.project.pv) ? o.project.pv : 'v3';
  base.records = o.project.records.slice(0, 20000).map(x => { const r = record(x); r.id = clip(String(x.id || r.id).replace(/[^\w-]/g, ''), 40) || r.id; r.dup = !!x.dup; if (x.dupOf) r.dupOf = clip(String(x.dupOf), 40); return r; });
  return base;
}
function exportDecisions(pj, reviewer) {
  const decisions = {}; pj.records.forEach(r => { if (humanD(r.me)) decisions[recKey(r)] = { d: r.me.d, why: r.me.why || '' }; });
  return { kind: 'pgderma-screen-decisions', v: 1, pid: pj.id, title: pj.title, reviewer: clip(reviewer || 'Reviewer', 80), at: new Date().toISOString(), decisions };
}
function importDecisions(pj, o) {
  if (!o || o.kind !== 'pgderma-screen-decisions' || typeof o.decisions !== 'object') throw new Error('Not a decisions file');
  const map = new Map(pj.records.map(r => [recKey(r), r])); let n = 0;
  for (const [k, v] of Object.entries(o.decisions)) { const r = map.get(k); if (r && v && DECISIONS.includes(v.d)) { r.other = { d: v.d, why: clip(v.why, 40) }; n++; } }
  pj.other = { name: clip(o.reviewer, 80), at: clip(o.at, 30) };
  return n;
}

/* ---------- Practice set: INVENTED abstracts with an answer key, for learning and offline demos ---------- */
const PRACTICE = [
  ['Topical ruxolitinib cream versus vehicle for facial vitiligo: a randomised, double-blind trial', 'Background: Vitiligo causes depigmented patches. Methods: In this randomised, double-blind trial, 240 adults and adolescents with non-segmental vitiligo were assigned to 1.5% ruxolitinib cream or vehicle twice daily. Results: At week 24, F-VASI75 was achieved by 31% with ruxolitinib versus 10% with vehicle. Application-site acne was the commonest adverse event. Conclusion: Ruxolitinib cream improved facial repigmentation.', 'include'],
  ['Oral ritlecitinib for active non-segmental vitiligo: a placebo-controlled phase 2b randomised trial', 'We randomised 180 adults with active non-segmental vitiligo to oral ritlecitinib or placebo for 24 weeks. The primary outcome was percentage change in F-VASI. Ritlecitinib produced a greater reduction in F-VASI than placebo. Headache and nasopharyngitis were reported.', 'include'],
  ['Vitiligo developing during dupilumab therapy: a case report', 'We describe a 34-year-old woman with atopic dermatitis who developed generalised vitiligo four months after starting dupilumab. Repigmentation began after stopping the drug.', 'exclude'],
  ['Narrow-band UVB alone versus combined with topical tacrolimus in vitiligo: a randomised trial', 'Ninety patients with stable vitiligo were randomised to narrow-band UVB alone or with tacrolimus 0.1% ointment for 6 months. Repigmentation above 50% occurred more often with the combination.', 'exclude'],
  ['JAK inhibitors in vitiligo: a narrative review', 'This review summarises the role of the JAK-STAT pathway in vitiligo and discusses published and ongoing trials of topical and oral JAK inhibitors, their safety and future directions.', 'exclude'],
  ['Tofacitinib restores melanocyte function in a mouse model of vitiligo', 'Using a CD8+ T-cell-mediated mouse model, we show that tofacitinib reduced interferon-gamma signalling and restored epidermal pigmentation in treated mice compared with untreated controls.', 'exclude'],
  ['Baricitinib combined with phototherapy in generalised vitiligo', 'Patients with generalised vitiligo received baricitinib together with narrow-band UVB. Repigmentation was assessed with T-VASI at baseline and after treatment, and adverse events were recorded.', 'unsure'],
  ['Upadacitinib in adults with non-segmental vitiligo: 52-week results of a randomised, placebo-controlled dose-ranging study', 'Adults with non-segmental vitiligo were randomised to upadacitinib 6 mg, 11 mg or 22 mg or placebo. F-VASI and T-VASI improved with the higher doses at week 52. Acne and raised creatine kinase were more common with upadacitinib.', 'include'],
  ['Quality of life in Indian patients with vitiligo: a cross-sectional survey', 'We surveyed 300 patients attending a vitiligo clinic using the DLQI and VitiQoL. Facial involvement and female sex were associated with worse quality of life.', 'exclude'],
  ['Topical ruxolitinib in children with vitiligo: an open-label extension', 'Children aged 2 to 11 years who completed a randomised trial continued open-label ruxolitinib cream for 52 weeks. F-VASI improved over time and no new safety signals were seen.', 'exclude']
];
const practiceRecords = () => PRACTICE.map(([t, a, g], i) => record({ src: 'practice', title: '[Practice] ' + t, abs: a, au: 'Invented example', yr: '2026', j: 'Practice set', gold: g }));

return { TEMPLATES, PROMPTS, hasPv, CRIT, WHY, DECISIONS, record, recKey, norm, parsePubmedXML, parseRIS, parseCSV, csvRows, parseAny, dedupe, project, criteriaBlock, buildPrompt, parseAI,
  verifyQuote, pubmedSearch, geminiCall, screenOne, finalOf, isConflict, aiOf, active, prisma, agree2x2, accuracy, byVersion, humanAgreement, wilson, csvCell, decisionsCSV, prismaCSV,
  shareProject, importProject, exportDecisions, importDecisions, practiceRecords };
})();
if (typeof module !== 'undefined') module.exports = ScreenCore;
