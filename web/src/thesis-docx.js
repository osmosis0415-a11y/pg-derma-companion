/* Thesis Studio (part 2): data model defaults, master chart + codebook, Vancouver references, timeline,
   thesis assembly and a minimal .docx writer (OOXML + in-repo STORE zip + CRC32). Plain JS, no DOM, no network.
   The app assembles what the resident wrote; it never generates thesis prose. */

const ThesisDocs = (function () {
'use strict';
const TS = (typeof ThesisStudio !== 'undefined') ? ThesisStudio : (typeof require !== 'undefined' ? require('./thesis-studio.js') : null);

/* ---------- D.studio schema (created lazily; old vaults and restored backups work) ---------- */
const CHAPTERS = [
  { id: 'intro', title: 'Introduction' }, { id: 'aims', title: 'Aims and Objectives' }, { id: 'rol', title: 'Review of Literature' },
  { id: 'mm', title: 'Materials and Methods' }, { id: 'results', title: 'Observations and Results' }, { id: 'discussion', title: 'Discussion' },
  { id: 'conclusion', title: 'Conclusion' }, { id: 'summary', title: 'Summary' },
  { id: 'bibliography', title: 'Bibliography', auto: true }, { id: 'annexures', title: 'Annexures', auto: true }
];
const DEFAULT_DEADLINES = [['protocol', 'Protocol submission'], ['iec', 'IEC approval'], ['datacollection', 'Data collection ends'], ['thesis', 'Thesis submission']];
function normStudio(s) {
  s = (s && typeof s === 'object' && !Array.isArray(s)) ? s : {};
  ['forms', 'records', 'refs', 'deadlines', 'analyses'].forEach(k => { if (!Array.isArray(s[k])) s[k] = []; });
  ['chapters', 'meta', 'consent'].forEach(k => { if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {}; });
  return s;
}

/* ---------- XML / CSV escaping ---------- */
/* Remove characters that are illegal in XML 1.0, then escape. */
const xmlEsc = s => String(s == null ? '' : s).replace(/[^\x09\x0A\x0D\x20-퟿-�\uD800-􏰀-\uDFFF]/g, '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
function csvCell(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;   /* spreadsheet formula-injection guard */
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
const toCSV = rows => rows.map(r => r.map(csvCell).join(',')).join('\r\n');

/* ---------- Master chart ---------- */
const IDENT_COLS = [['name', 'Name'], ['uhid', 'UHID'], ['phone', 'Phone']];
const optList = f => (f.options || []).map((o, i) => (o && typeof o === 'object') ? { value: o.value, label: o.label != null ? o.label : String(o.value) } : { value: o, label: String(o), idx: i + 1 });
/* Numeric option values are used as codes; text options get codes 1..k in listed order. */
function optCodes(f) { const L = optList(f), numeric = L.every(o => o.value !== '' && isFinite(o.value)); return L.map((o, i) => ({ value: o.value, label: o.label, code: numeric ? Number(o.value) : i + 1 })); }
const safeCode = c => { let s = String(c || '').replace(/[^A-Za-z0-9_]/g, '_'); if (!/^[A-Za-z]/.test(s)) s = 'V' + s; return s.slice(0, 64); };
/* All fields across the current version and its history (current order first, retired fields appended). */
function allFields(form) {
  const seen = new Map(); (form.fields || []).forEach(f => seen.set(f.id, f));
  (form.history || []).slice().reverse().forEach(h => (h.fields || []).forEach(f => { if (!seen.has(f.id)) seen.set(f.id, f); }));
  return [...seen.values()];
}
function masterChart(form, records, opts) {
  opts = opts || {}; const withId = !!opts.includeIdentifiers;
  const fields = allFields(form).filter(f => withId || !f.identifier);
  const cols = [{ code: 'Study_ID', label: 'Participant study ID', type: 'text', kind: 'id' }];
  if (withId) IDENT_COLS.forEach(([k, l]) => cols.push({ code: l, label: l + ' (IDENTIFIABLE — remove before sharing)', type: 'text', kind: 'ident', key: k }));
  cols.push({ code: 'Form_version', label: 'Form version the record was entered on', type: 'numeric', kind: 'meta' }, { code: 'Entry_date', label: 'Date of entry (YYYY-MM-DD)', type: 'date', kind: 'meta' });
  fields.forEach(f => {
    const code = safeCode(f.code || f.id), label = f.label || f.id;
    if (f.type === 'multi') optCodes(f).forEach(o => cols.push({ code: safeCode(code + '_' + o.code), label: label + ': ' + o.label, type: 'categorical', field: f, opt: o, levels: { 0: 'No', 1: 'Yes' }, codesText: '1 = selected; 0 = not selected' }));
    else if (f.type === 'mcq') { const oc = optCodes(f), lv = {}; oc.forEach(o => lv[o.code] = o.label); cols.push({ code, label, type: 'categorical', field: f, levels: lv, codesText: oc.map(o => o.code + ' = ' + o.label).join('; ') }); }
    else if (f.type === 'likert') { const oc = optCodes(f), lv = {}; oc.forEach(o => lv[o.code] = o.label); cols.push({ code, label, type: 'numeric', ordinal: true, field: f, levels: oc.length ? lv : null, codesText: oc.length ? oc.map(o => o.code + ' = ' + o.label).join('; ') : `${f.min != null ? f.min : 1}–${f.max != null ? f.max : 5}` }); }
    else if (f.type === 'numeric') cols.push({ code, label: label + (f.unit ? ' (' + f.unit + ')' : ''), type: 'numeric', field: f, codesText: [f.min != null ? 'min ' + f.min : '', f.max != null ? 'max ' + f.max : '', f.unit || ''].filter(Boolean).join(', ') });
    else if (f.type === 'photo') cols.push({ code: safeCode(code + '_n'), label: label + ' — number of photos (images stay in the encrypted photo store)', type: 'numeric', field: f, photo: true, codesText: 'count' });
    else if (f.type === 'bodymap') cols.push({ code, label: label + ' — regions', type: 'text', field: f, codesText: 'regions separated by ;' });
    else cols.push({ code, label, type: f.type === 'date' ? 'date' : 'text', field: f, codesText: f.type === 'date' ? 'YYYY-MM-DD' : (f.identifier ? 'IDENTIFIABLE free text' : 'free text') });
  });
  if (form.scoring) cols.push({ code: safeCode(form.id + '_total'), label: (form.name || form.id) + ' score (' + (form.scoring.method || 'sum') + ')', type: 'numeric', score: 'score', codesText: 'auto-scored; blank if incomplete' },
    { code: safeCode(form.id + '_band'), label: (form.name || form.id) + ' severity band', type: 'text', score: 'band', codesText: (form.scoring.bands || []).map(b => '≤' + b.max + ' ' + b.label).join('; ') });
  /* make codes unique */
  const used = new Map(); cols.forEach(c => { const k = c.code.toLowerCase(); if (used.has(k)) { const n = used.get(k) + 1; used.set(k, n); c.code = c.code + '_' + n; } else used.set(k, 1); });

  const recs = (records || []).filter(r => r.formId === form.id).sort((a, b) => String(a.studyId || '').localeCompare(String(b.studyId || ''), undefined, { numeric: true }));
  const rows = recs.map(r => {
    const fv = (TS && TS.formForRecord(form, r)) || form;
    const vis = TS ? TS.resolveVisibility(fv, r.answers || {}) : { shown: {}, answers: r.answers || {} };
    const inVer = new Set((fv.fields || []).map(f => f.id));
    const sc = (form.scoring && TS) ? TS.scoreForm(fv, r.answers || {}) : null;
    return cols.map(c => {
      if (c.kind === 'id') return r.studyId || '';
      if (c.kind === 'ident') return (r.ident || {})[c.key] || '';
      if (c.code === 'Form_version') return r.formVersion || 1;
      if (c.code === 'Entry_date') return r.date || (r.at || '').slice(0, 10);
      if (c.score) return sc ? (c.score === 'score' ? (sc.score == null ? '' : Math.round(sc.score * 1000) / 1000) : (sc.band || '')) : '';
      const f = c.field; if (!inVer.has(f.id) || vis.shown[f.id] === false) return '';
      const v = vis.answers[f.id];
      if (c.photo) return Array.isArray(v) ? v.length : (v ? 1 : '');
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length && f.type !== 'multi')) return '';
      if (f.type === 'multi') return Array.isArray(v) ? (v.map(String).indexOf(String(c.opt.value)) >= 0 ? 1 : 0) : '';
      if (f.type === 'mcq') { const o = optCodes(f).find(o => String(o.value) === String(v)); return o ? o.code : ''; }
      if (f.type === 'numeric' || f.type === 'likert') return isFinite(Number(v)) ? Number(v) : '';
      if (f.type === 'bodymap') return (Array.isArray(v) ? v : [v]).map(x => typeof x === 'object' ? x.region : x).join(';');
      return String(v);
    });
  });
  const codebook = [['Variable', 'Label', 'Type', 'Codes / values']].concat(cols.map(c => [c.code, c.label, c.type + (c.ordinal ? ' (ordinal)' : ''), c.codesText || '']));
  return { headers: cols.map(c => c.code), rows, columns: cols.map(c => ({ code: c.code, label: c.label, type: c.type, levels: c.levels || null, ident: c.kind === 'ident' })), codebook, identifiers: withId };
}
/* CSV for Excel: UTF-8 BOM, CRLF, master chart then a blank line and the codebook section. */
function masterChartCSV(mc, withCodebook) {
  let s = '﻿' + toCSV([mc.headers].concat(mc.rows));
  if (withCodebook !== false) s += '\r\n\r\nCODEBOOK\r\n' + toCSV(mc.codebook);
  return s;
}
/* Column values for the analysis tab. */
const column = (mc, code) => { const i = mc.headers.indexOf(code); return i < 0 ? [] : mc.rows.map(r => r[i]); };

/* ---------- Vancouver (ICMJE / NLM Citing Medicine) ---------- */
function parseAuthors(t) {
  if (Array.isArray(t)) return t.map(s => String(s).trim()).filter(Boolean);
  const s = String(t || ''); return s.split(/[;\n]/.test(s) ? /[;\n]/ : /,/).map(x => x.trim().replace(/\.$/, '')).filter(Boolean);
}
function abbreviatePages(p) {
  const m = String(p || '').trim().replace(/[–—]/g, '-').match(/^([A-Za-z]*)(\d+)-([A-Za-z]*)(\d+)$/);
  if (!m || m[1] !== m[3] || m[2].length !== m[4].length) return String(p || '').trim().replace(/[–—]/g, '-');
  let i = 0; while (i < m[2].length - 1 && m[2][i] === m[4][i]) i++;
  return m[1] + m[2] + '-' + m[4].slice(i);
}
const endDot = s => { s = String(s || '').trim(); return !s ? '' : /[.?!]$/.test(s) ? s : s + '.'; };
function formatVancouver(r) {
  const au = parseAuthors(r.authors), parts = [];
  if (au.length) parts.push(endDot(au.length > 6 ? au.slice(0, 6).join(', ') + ', et al' : au.join(', ')));
  if (r.title) parts.push(endDot(r.title));
  let src = String(r.journal || '').trim().replace(/\.$/, '');
  if (src) src += '.';
  let loc = String(r.year || '').trim();
  if (r.volume) loc += ';' + String(r.volume).trim();
  if (r.issue) loc += '(' + String(r.issue).trim() + ')';
  if (r.pages) loc += ':' + abbreviatePages(r.pages);
  if (src || loc) parts.push((src + (loc ? ' ' + loc : '')).trim() + (loc ? '.' : ''));
  if (r.doi) parts.push('doi:' + String(r.doi).trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/\.$/, '') + '.');
  if (r.pmid) parts.push('PMID: ' + String(r.pmid).trim() + '.');
  return parts.join(' ');
}
function validateRef(r) {
  const e = [];
  if (!parseAuthors(r.authors).length) e.push('authors'); if (!String(r.title || '').trim()) e.push('title'); if (!String(r.journal || '').trim()) e.push('journal');
  if (!/^\d{4}$/.test(String(r.year || '').trim())) e.push('year (4 digits)');
  if (r.pmid && !/^\d{1,9}$/.test(String(r.pmid).trim())) e.push('PMID (digits only)');
  if (r.doi && !/^(https?:\/\/(dx\.)?doi\.org\/)?10\.\d{4,9}\/\S+$/i.test(String(r.doi).trim())) e.push('DOI (10.xxxx/…)');
  return e;
}

/* ---------- Timeline ---------- */
function deadlineStatus(dl, todayStr) {
  if (!dl || !/^\d{4}-\d{2}-\d{2}$/.test(dl.date || '')) return { daysLeft: null, overdue: false, soon: false, done: !!(dl && dl.done) };
  const days = Math.round((Date.parse(dl.date + 'T00:00:00Z') - Date.parse(todayStr + 'T00:00:00Z')) / 864e5);
  return { daysLeft: days, overdue: !dl.done && days < 0, soon: !dl.done && days >= 0 && days <= 30, done: !!dl.done };
}

/* ---------- CRC32 + STORE zip ---------- */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
const utf8 = s => new TextEncoder().encode(s);
/* files: [{name, data: string|Uint8Array}] → Uint8Array (.zip, no compression). */
function zipStore(files) {
  const parts = [], central = []; let off = 0;
  const DOS_TIME = 0, DOS_DATE = ((2024 - 1980) << 9) | (1 << 5) | 1;
  files.forEach(f => {
    const name = utf8(f.name), data = typeof f.data === 'string' ? utf8(f.data) : f.data, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, DOS_TIME, true); h.setUint16(12, DOS_DATE, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, DOS_TIME, true); c.setUint16(14, DOS_DATE, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
    c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), name);
    off += 30 + name.length + data.length;
  });
  const cdSize = central.reduce((a, p) => a + p.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
  const all = parts.concat(central, [new Uint8Array(e.buffer)]), out = new Uint8Array(all.reduce((a, p) => a + p.length, 0));
  let o = 0; all.forEach(p => { out.set(p, o); o += p.length; }); return out;
}

/* ---------- Minimal .docx ---------- */
/* blocks: {t:'title'|'h1'|'h2'|'p'|'center'|'note'|'table'|'pb', text, rows:[[...]], header:true} */
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
function run(text, opts) {
  opts = opts || {};
  const rpr = (opts.b ? '<w:b/>' : '') + (opts.i ? '<w:i/>' : '') + (opts.sz ? `<w:sz w:val="${opts.sz}"/>` : '');
  return String(text).split('\t').map((seg, i) => (i ? '<w:r><w:tab/></w:r>' : '') + `<w:r>${rpr ? '<w:rPr>' + rpr + '</w:rPr>' : ''}<w:t xml:space="preserve">${xmlEsc(seg)}</w:t></w:r>`).join('');
}
function para(text, style, opts) {
  opts = opts || {};
  /* CT_PPr element order (ECMA-376): pStyle, keepNext, keepLines, pageBreakBefore, …, spacing, ind, …, jc, …, outlineLvl */
  const ppr = (style ? `<w:pStyle w:val="${style}"/>` : '') + (opts.pbBefore ? '<w:pageBreakBefore/>' : '') + (opts.jc ? `<w:jc w:val="${opts.jc}"/>` : '');
  return `<w:p>${ppr ? '<w:pPr>' + ppr + '</w:pPr>' : ''}${run(text, opts)}</w:p>`;
}
function tableXml(rows, header) {
  const cols = Math.max(1, ...rows.map(r => r.length)), w = Math.floor(9000 / cols);
  const grid = '<w:tblGrid>' + Array.from({ length: cols }, () => `<w:gridCol w:w="${w}"/>`).join('') + '</w:tblGrid>';
  const tr = (r, h) => '<w:tr>' + (h ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + Array.from({ length: cols }, (_, j) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:pStyle w:val="TableText"/></w:pPr>${run(r[j] == null ? '' : r[j], { b: h })}</w:p></w:tc>`).join('') + '</w:tr>';
  return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="0" w:type="auto"/><w:tblLook w:val="04A0"/></w:tblPr>${grid}${rows.map((r, i) => tr(r, header !== false && i === 0)).join('')}</w:tbl><w:p/>`;
}
function documentXml(blocks) {
  const body = blocks.map(b => {
    switch (b.t) {
      case 'title': return para(b.text, 'Title', { jc: 'center' });
      case 'h1': return para(b.text, 'Heading1', { pbBefore: !!b.pb });
      case 'h2': return para(b.text, 'Heading2');
      case 'center': return para(b.text, null, { jc: 'center', b: b.b });
      case 'note': return para(b.text, null, { i: true, sz: 20 });
      case 'table': return tableXml(b.rows || [[]], b.header);
      case 'pb': return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
      default: return String(b.text == null ? '' : b.text).split(/\r?\n/).map(line => para(line, null)).join('');
    }
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document ${W}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="2160" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="en-IN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="1200" w:after="480"/><w:jc w:val="center"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="240"/><w:jc w:val="center"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:caps/><w:sz w:val="32"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="120"/><w:jc w:val="left"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="TableText"><w:name w:val="Table Text"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr><w:rPr><w:sz w:val="20"/></w:rPr></w:style>
<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>
<w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/></w:tblBorders></w:tblPr></w:style>
</w:styles>`;
function buildDocx(blocks, meta) {
  meta = meta || {};
  const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xmlEsc(meta.title || 'Thesis')}</dc:title><dc:creator>${xmlEsc(meta.author || '')}</dc:creator></cp:coreProperties>`;
  return zipStore([
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>' },
    { name: 'word/_rels/document.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: 'word/document.xml', data: documentXml(blocks) },
    { name: 'word/styles.xml', data: STYLES },
    { name: 'docProps/core.xml', data: core }
  ]);
}

/* ---------- Thesis assembly ---------- */
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
function proformaRows(form) {
  return [['Code', 'Question', 'Type', 'Options (code = label)']].concat((form.fields || []).map(f => [f.code || f.id, f.label || '', f.type, f.options ? optCodes(f).map(o => o.code + ' = ' + o.label).join('; ') : (f.type === 'numeric' ? [f.min, f.max].filter(x => x != null).join('–') + (f.unit ? ' ' + f.unit : '') : '')]));
}
/* studio: normalized D.studio; ctx: {name, inst, consentLangs:['en'], includeMasterChart:false}. Returns docx blocks. */
function assembleThesis(studio, ctx) {
  studio = normStudio(studio); ctx = ctx || {}; const m = studio.meta, B = [];
  B.push({ t: 'title', text: m.title || '[Thesis title]' });
  [m.degree, ctx.name ? 'Dr. ' + ctx.name : '', m.guide ? 'Guide: ' + m.guide : '', m.department, ctx.inst || m.institution, m.university, m.year].filter(Boolean).forEach(x => B.push({ t: 'center', text: x }));
  B.push({ t: 'pb' }, { t: 'h1', text: 'Contents' });
  CHAPTERS.forEach((c, i) => B.push({ t: 'p', text: (i + 1) + '.\t' + c.title }));
  let tableNo = 0;
  CHAPTERS.forEach((c, i) => {
    B.push({ t: 'h1', text: (i + 1) + '. ' + c.title, pb: true });
    if (c.id === 'bibliography') { studio.refs.forEach((r, k) => B.push({ t: 'p', text: (k + 1) + '.\t' + formatVancouver(r) })); if (!studio.refs.length) B.push({ t: 'note', text: '[No references entered yet]' }); return; }
    if (c.id === 'annexures') {
      let ax = 0;
      (ctx.consentLangs || ['en']).forEach(lang => {
        const T = TS && TS.TEMPLATES.consent[lang]; if (!T) return;
        B.push({ t: 'h2', text: `Annexure ${ROMAN[ax++]}: Participant information sheet and informed consent form (${T.lang})` });
        if (T.verify) B.push({ t: 'note', text: `Translation: verify with ${T.verify} before use.` });
        T.pis.forEach(x => B.push({ t: 'p', text: TS.fillTemplate(x.text, studio.consent) }));
        T.icf.forEach((x, k) => B.push({ t: 'p', text: (k + 1) + '. ' + TS.fillTemplate(x, studio.consent) }));
        T.signatures.forEach(x => B.push({ t: 'p', text: x + ': ______________________' }));
      });
      studio.forms.forEach(f => { B.push({ t: 'h2', text: `Annexure ${ROMAN[ax++] || ax}: Proforma / CRF — ${f.name || f.id} (version ${f.version || 1})` }, { t: 'table', rows: proformaRows(f) }); });
      studio.forms.forEach(f => {
        const mc = masterChart(f, studio.records, { includeIdentifiers: false });
        B.push({ t: 'h2', text: `Annexure ${ROMAN[ax++] || ax}: Master chart key — ${f.name || f.id}` }, { t: 'table', rows: mc.codebook });
        if (ctx.includeMasterChart && mc.rows.length) B.push({ t: 'h2', text: `Master chart — ${f.name || f.id} (de-identified)` }, { t: 'table', rows: [mc.headers].concat(mc.rows) });
      });
      return;
    }
    const txt = studio.chapters[c.id] || '';
    if (txt.trim()) B.push({ t: 'p', text: txt }); else B.push({ t: 'note', text: '[' + c.title + ': not written yet]' });
    if (c.id === 'results') studio.analyses.filter(a => a.include !== false && a.table).forEach(a => { tableNo++; B.push({ t: 'h2', text: `Table ${tableNo}: ${a.title || a.test}` }, { t: 'table', rows: a.table }); if (a.test) B.push({ t: 'note', text: a.test + (a.formula ? '. ' + a.formula : '') }); });
  });
  return B;
}

return { CHAPTERS, DEFAULT_DEADLINES, normStudio, xmlEsc, csvCell, toCSV, optCodes, safeCode, masterChart, masterChartCSV, column, parseAuthors, abbreviatePages, formatVancouver, validateRef,
  deadlineStatus, crc32, zipStore, documentXml, buildDocx, assembleThesis, proformaRows };
})();
if (typeof module !== 'undefined') module.exports = ThesisDocs;
