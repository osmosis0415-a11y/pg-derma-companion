/* ===== Obstetrics & Gynaecology (MS OBG) calculators (W4, Session A draft for review) =====
   Pure functions, no DOM, no network. Kept OUT of the shared SCORES object (that list is shown to Derma users).
   Same shape as SURG_CALC: { full, max, inputs[], calc(v), band(t, v), src }. Input types used: 'num', 'select',
   'bool' only (the renderers in surg.js / med.js support no date type). Dates are entered as day / month / year
   numbers; "today" can be passed as v.today ('YYYY-MM-DD') or v.todayY/M/D so results are deterministic in tests.
   Every calc(v) is defensive: a missing or non-numeric input counts as 0 / absent, never NaN.
   Formulas, cut-offs and sources are tabled in docs/review/W4-obg.md. */
const OBG_CALC = (() => {
  const num = x => { const n = typeof x === 'number' ? x : parseFloat(x); return Number.isFinite(n) ? n : 0; };
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, num(x)));
  const clampInt = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(num(x))));
  const r1 = x => Math.round(x * 10) / 10;
  const r2 = x => Math.round(x * 100) / 100;
  const blank = x => x == null || String(x).trim() === '';
  const opts = list => list.map(([v, l]) => [String(v), l]);
  /* Selects that must all be chosen; returns the labels still missing (only when v is given). */
  const missing = (inputs, v) => (v ? inputs.filter(i => i.type === 'select' && blank(v[i.key])).map(i => i.label) : []);

  /* ---------- Dates (UTC midnight, whole days) ---------- */
  const DAY = 86400000;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const ymd = (y, m, d) => {
    if (blank(y) || blank(m) || blank(d)) return null;
    const Y = Math.round(num(y)), M = Math.round(num(m)), Dd = Math.round(num(d));
    if (Y < 1900 || Y > 2100 || M < 1 || M > 12 || Dd < 1 || Dd > 31) return null;
    const t = Date.UTC(Y, M - 1, Dd), x = new Date(t);
    return x.getUTCFullYear() === Y && x.getUTCMonth() === M - 1 && x.getUTCDate() === Dd ? t : null;
  };
  const parseIso = s => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s == null ? '' : s).trim()); return m ? ymd(m[1], m[2], m[3]) : null; };
  const iso = t => new Date(t).toISOString().slice(0, 10);
  const pretty = t => { const x = new Date(t); return x.getUTCDate() + ' ' + MON[x.getUTCMonth()] + ' ' + x.getUTCFullYear(); };
  const wd = days => Math.floor(days / 7) + 'w' + (days % 7) + 'd';
  const todayOf = v => {
    v = v || {};
    if (!blank(v.todayY) || !blank(v.todayM) || !blank(v.todayD)) return ymd(v.todayY, v.todayM, v.todayD);
    if (v.today instanceof Date && Number.isFinite(v.today.getTime())) return Date.UTC(v.today.getFullYear(), v.today.getMonth(), v.today.getDate());
    if (!blank(v.today)) return parseIso(v.today);
    const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
  };

  /* ---------- EDD (Naegele / ACOG: LMP + 280 days) and gestational age today ----------
     Cycle adjustment: EDD + (cycle − 28) days and GA − (cycle − 28) days. Classic Naegele (+1 y −3 m +7 d)
     can differ by a day around February; the app uses +280 days (ACOG CO 700). */
  const EDD = {
    full: "EDD (Naegele's rule) and gestational age today", max: null, isDate: true,
    inputs: [
      { key: 'lmpD', label: 'LMP – day (1–31)', type: 'num' },
      { key: 'lmpM', label: 'LMP – month (1–12)', type: 'num' },
      { key: 'lmpY', label: 'LMP – year (e.g. 2026)', type: 'num' },
      { key: 'cycle', label: 'Usual cycle length in days (blank = 28)', type: 'num' }
    ],
    info(v) {
      v = v || {};
      const lmp = !blank(v.lmp) ? parseIso(v.lmp) : ymd(v.lmpY, v.lmpM, v.lmpD);
      if (lmp == null) return { ok: false, err: blank(v.lmp) && (blank(v.lmpY) || blank(v.lmpM) || blank(v.lmpD)) ? 'Enter LMP day, month and year' : 'LMP is not a valid date (check day, month and year)' };
      const today = todayOf(v);
      if (today == null) return { ok: false, err: "Today's date is not valid" };
      const cycle = blank(v.cycle) ? 28 : clampInt(v.cycle, 20, 60), adj = cycle - 28;
      if (lmp > today) return { ok: false, err: 'LMP is after today: check the date' };
      const edd = lmp + (280 + adj) * DAY, ga = Math.round((today - lmp) / DAY) - adj;
      return { ok: true, lmp: iso(lmp), edd: iso(edd), eddText: pretty(edd), gaDays: ga, ga: ga >= 0 ? wd(ga) : '', cycle, adj, daysToEdd: Math.round((edd - today) / DAY) };
    },
    calc(v) { const r = this.info(v); return r.ok ? Math.max(0, r.gaDays) : 0; },
    band(t, v) {
      if (!v) return 'Enter LMP day, month and year';
      const r = this.info(v);
      if (!r.ok) return r.err;
      const cyc = r.adj ? ' (adjusted ' + (r.adj > 0 ? '+' : '') + r.adj + ' days for a ' + r.cycle + '-day cycle)' : '';
      if (r.gaDays < 0) return 'EDD ' + r.eddText + cyc + '. Not yet 0 weeks after cycle adjustment: date by ultrasound.';
      const warn = r.gaDays > 44 * 7 ? ' More than 44 weeks since LMP: check the LMP or whether she has delivered.'
        : r.gaDays >= 42 * 7 ? ' 42 weeks or more: post-term.' : '';
      const irr = r.cycle < 21 || r.cycle > 35 ? ' Cycle outside 21–35 days: LMP dating is unreliable — use the dating scan.' : '';
      return 'EDD ' + r.eddText + cyc + '. GA today ' + r.ga + ' (' + r.gaDays + ' days).' + warn + irr + ' Redate by first-trimester scan if it differs (ACOG: > 5 days before 9 weeks, > 7 days at 9–13+6 weeks).';
    },
    src: 'ACOG Committee Opinion 700: Methods for estimating the due date. Obstet Gynecol 2017;129:e150-4, PMID 28426621 (EDD = LMP + 280 days; redating thresholds). Cycle-length adjustment as commonly taught (Williams Obstetrics 26th ed, 2022) — see review doc.'
  };

  /* ---------- Gestational age from crown-rump length ----------
     Robinson & Fleming 1975: GA (days) = 8.052 × √CRL(mm) + 23.73. */
  const CRL = {
    full: 'Gestational age from crown-rump length (Robinson & Fleming)', max: null,
    inputs: [{ key: 'crl', label: 'CRL (mm)', type: 'num' }],
    days(v) { const c = clamp((v || {}).crl, 0, 120); return c > 0 ? 8.052 * Math.sqrt(c) + 23.73 : 0; },
    calc(v) { return Math.round(this.days(v)); },
    band(t, v) {
      const c = num((v || {}).crl);
      if (!(t > 0)) return 'Enter the CRL in mm';
      const d = clampInt(t, 0, 400), txt = 'GA ' + wd(d) + ' (' + d + ' days).';
      if (c > 84) return txt + ' CRL above 84 mm: date by head circumference instead (NICE NG201).';
      if (c < 45) return txt + ' CRL below 45 mm: outside the NICE dating window (45–84 mm, 11+2 to 14+1 weeks); repeat the scan later if dates are uncertain.';
      return txt + ' Within the NICE dating window (45–84 mm).';
    },
    src: 'Robinson HP, Fleming JE. Br J Obstet Gynaecol 1975;82(9):702-10, PMID 1182090 (doi:10.1111/j.1471-0528.1975.tb00710.x). NICE NG201 Antenatal care (2021) for the 45–84 mm window. Formula as published in later reviews — verify against the paper (see review doc).'
  };

  /* ---------- Bishop score (1964) ---------- */
  const BISHOP_IN = [
    { key: 'd', label: 'Dilatation', type: 'select', options: opts([[0, 'Closed (0)'], [1, '1–2 cm (1)'], [2, '3–4 cm (2)'], [3, '≥ 5 cm (3)']]), max: 3 },
    { key: 'e', label: 'Effacement', type: 'select', options: opts([[0, '0–30% (0)'], [1, '40–50% (1)'], [2, '60–70% (2)'], [3, '≥ 80% (3)']]), max: 3 },
    { key: 's', label: 'Station', type: 'select', options: opts([[0, '−3 (0)'], [1, '−2 (1)'], [2, '−1 / 0 (2)'], [3, '+1 / +2 (3)']]), max: 3 },
    { key: 'c', label: 'Consistency', type: 'select', options: opts([[0, 'Firm (0)'], [1, 'Medium (1)'], [2, 'Soft (2)']]), max: 2 },
    { key: 'p', label: 'Position of cervix', type: 'select', options: opts([[0, 'Posterior (0)'], [1, 'Mid (1)'], [2, 'Anterior (2)']]), max: 2 }
  ];
  const sumSel = (inputs, v) => inputs.reduce((t, i) => t + (i.type === 'select' ? clampInt((v || {})[i.key], 0, i.max) : 0), 0);
  const bishopBand = (t, inputs, v) => {
    const miss = missing(inputs, v);
    if (miss.length) return 'Incomplete: score ' + miss.join(', ');
    return t <= 6 ? 'Unfavourable cervix (≤ 6): cervical ripening is usually needed before induction'
      : t <= 8 ? 'Intermediate (7–8): moderately favourable'
        : 'Favourable (> 8): chance of vaginal birth after induction similar to spontaneous labour';
  };
  const Bishop = {
    full: 'Bishop score (cervical favourability before induction)', max: 13,
    inputs: BISHOP_IN,
    calc(v) { return sumSel(this.inputs, v); },
    band(t, v) { return bishopBand(t, this.inputs, v); },
    src: 'Bishop EH. Pelvic scoring for elective induction. Obstet Gynecol 1964;24:266-8, PMID 14199536. Bands: ACOG Practice Bulletin 107 Induction of labor (2009) (> 8 favourable; ≤ 6 unfavourable).'
  };

  /* ---------- Modified Bishop score (cervical length replaces effacement) ---------- */
  const ModBishop = {
    full: 'Modified Bishop score (cervical length instead of effacement)', max: 13,
    inputs: [
      { key: 'd', label: 'Dilatation', type: 'select', options: opts([[0, '< 1 cm (0)'], [1, '1–2 cm (1)'], [2, '2–4 cm (2)'], [3, '> 4 cm (3)']]), max: 3 },
      { key: 'l', label: 'Length of cervix', type: 'select', options: opts([[0, '> 4 cm (0)'], [1, '2–4 cm (1)'], [2, '1–2 cm (2)'], [3, '< 1 cm (3)']]), max: 3 },
      BISHOP_IN[2], BISHOP_IN[3], BISHOP_IN[4]
    ],
    calc(v) { return sumSel(this.inputs, v); },
    band(t, v) { return bishopBand(t, this.inputs, v); },
    src: 'Calder AA, Embrey MP, Hillier K. J Obstet Gynaecol Br Commonw 1974;81(1):39-46, PMID 4818315 (modification); cut-offs as tabulated in NICE CG70 Induction of labour (2008). VERIFY the dilatation bands and the position item against NICE / your unit before use (see review doc).'
  };

  /* ---------- MEOWS (CEMACH 2007 recommended chart, as validated by Singh 2012) ----------
     Trigger: 1 red OR 2 yellow at the same time. 0 / blank = not recorded. */
  const MEOWS = {
    full: 'MEOWS – Modified Early Obstetric Warning Score (CEMACH 2007)', max: 8,
    inputs: [
      { key: 'rr', label: 'Respiratory rate (/min)', type: 'num' },
      { key: 'spo2', label: 'SpO2 (%)', type: 'num' },
      { key: 'temp', label: 'Temperature (°C)', type: 'num' },
      { key: 'sbp', label: 'Systolic BP (mmHg)', type: 'num' },
      { key: 'dbp', label: 'Diastolic BP (mmHg)', type: 'num' },
      { key: 'hr', label: 'Heart rate (/min)', type: 'num' },
      { key: 'pain', label: 'Pain score (0–3)', type: 'num' },
      { key: 'neuro', label: 'Neurological response', type: 'select', options: [['a', 'Alert'], ['v', 'Responds to voice'], ['p', 'Responds to pain'], ['u', 'Unresponsive']] }
    ],
    flags(v) {
      v = v || {};
      const red = [], yel = [], notes = []; let entered = 0;
      const val = k => { const x = num(v[k]); if (x > 0) entered++; return x; };
      const rr = val('rr'), sp = val('spo2'), tp = val('temp'), sbp = val('sbp'), dbp = val('dbp'), hr = val('hr');
      const pain = num(v.pain); if (!blank(v.pain)) entered++;
      if (rr > 0) { if (rr < 10 || rr > 30) red.push('RR ' + rr); else if (rr >= 21) yel.push('RR ' + rr); }
      if (sp > 0) { if (sp > 100) notes.push('SpO2 above 100% ignored'); else if (sp < 95) red.push('SpO2 ' + sp + '%'); }
      if (tp > 0) {
        if (tp > 45) notes.push('Temperature ' + tp + ' looks like °F: enter °C (ignored)');
        else if (tp < 35 || tp > 38) red.push('Temp ' + tp + ' °C'); else if (tp < 36) yel.push('Temp ' + tp + ' °C');
      }
      if (sbp > 0) { if (sbp < 90 || sbp > 160) red.push('SBP ' + sbp); else if (sbp >= 150 || sbp <= 100) yel.push('SBP ' + sbp); }
      if (dbp > 0) { if (dbp > 100) red.push('DBP ' + dbp); else if (dbp >= 90) yel.push('DBP ' + dbp); }
      if (hr > 0) { if (hr < 40 || hr > 120) red.push('HR ' + hr); else if (hr >= 100 || hr <= 50) yel.push('HR ' + hr); }
      if (pain >= 2 && pain <= 3) yel.push('Pain ' + pain); else if (pain > 3) notes.push('Pain score is 0–3 on this chart');
      const nv = String(v.neuro == null ? '' : v.neuro);
      if (nv) entered++;
      if (nv === 'p' || nv === 'u') red.push(nv === 'p' ? 'Responds to pain only' : 'Unresponsive');
      else if (nv === 'v') yel.push('Responds to voice');
      return { red, yellow: yel, notes, entered };
    },
    calc(v) { const f = this.flags(v); return f.red.length + f.yellow.length; },
    band(t, v) {
      const f = this.flags(v);
      if (!f.entered) return 'Enter at least one observation';
      const list = (f.red.length ? ' Red: ' + f.red.join(', ') + '.' : '') + (f.yellow.length ? ' Yellow: ' + f.yellow.join(', ') + '.' : '') + (f.notes.length ? ' Note: ' + f.notes.join('; ') + '.' : '');
      if (f.red.length >= 1 || f.yellow.length >= 2) return 'TRIGGER (1 red or 2 yellow): call the obstetric doctor for urgent review.' + list;
      if (f.yellow.length === 1) return 'No trigger (1 yellow): repeat observations more often.' + list;
      return 'No trigger: continue routine observations.' + list;
    },
    src: 'CEMACH. Saving Mothers\' Lives 2003-2005 (2007) recommended MEOWS; parameters as validated by Singh S et al. Anaesthesia 2012;67(1):12-8, PMID 22066604 (doi:10.1111/j.1365-2044.2011.06896.x). Boundary values (e.g. exactly 36.0 °C, 100 mmHg) are an app convention — see review doc. Local MEOWS charts vary.'
  };

  /* ---------- APGAR ---------- */
  const A3 = [['0', '0'], ['1', '1'], ['2', '2']];
  const APGAR = {
    full: 'APGAR score (newborn at 1 and 5 min)', max: 10,
    inputs: [
      { key: 'a', label: 'Appearance (colour): 0 blue / pale all over; 1 body pink, extremities blue; 2 pink all over', type: 'select', options: A3, max: 2 },
      { key: 'p', label: 'Pulse: 0 absent; 1 < 100/min; 2 ≥ 100/min', type: 'select', options: A3, max: 2 },
      { key: 'g', label: 'Grimace (reflex irritability): 0 none; 1 grimace; 2 cry / cough / sneeze', type: 'select', options: A3, max: 2 },
      { key: 'ac', label: 'Activity (tone): 0 limp; 1 some flexion; 2 active movement', type: 'select', options: A3, max: 2 },
      { key: 'r', label: 'Respiration: 0 absent; 1 slow / irregular, weak cry; 2 good, crying', type: 'select', options: A3, max: 2 }
    ],
    calc(v) { return sumSel(this.inputs, v); },
    band(t, v) {
      const miss = missing(this.inputs, v);
      if (miss.length) return 'Incomplete: score all five signs';
      return t >= 7 ? 'Reassuring (7–10)' : t >= 4 ? 'Moderately abnormal (4–6)' : 'Low (0–3): resuscitation per NRP / NSSK';
    },
    src: 'Apgar V. Curr Res Anesth Analg 1953;32(4):260-7, PMID 13083014. Bands: AAP / ACOG Committee Opinion 644 The Apgar score (Obstet Gynecol 2015;126:e52-5, PMID 26393460). Not a measure of asphyxia on its own.'
  };

  /* ---------- Shock index (obstetric) ---------- */
  const ShockIndex = {
    full: 'Shock index (HR ÷ systolic BP) in obstetric haemorrhage', max: null,
    inputs: [
      { key: 'hr', label: 'Heart rate (/min)', type: 'num' },
      { key: 'sbp', label: 'Systolic BP (mmHg)', type: 'num' }
    ],
    calc(v) { v = v || {}; const hr = clamp(v.hr, 0, 300), s = clamp(v.sbp, 0, 300); return hr > 0 && s > 0 ? r2(hr / s) : 0; },
    band(t, v) {
      if (v && (!(num(v.hr) > 0) || !(num(v.sbp) > 0))) return 'Incomplete: enter heart rate and systolic BP';
      if (!(t > 0)) return 'Enter heart rate and systolic BP';
      return t >= 1.7 ? 'SI ' + t + ' (≥ 1.7): urgent — high risk of ICU admission; senior help, blood products'
        : t > 1.0 ? 'SI ' + t + ' (> 1.0): significant blood loss likely — anticipate transfusion'
          : t >= 0.9 ? 'SI ' + t + ' (0.9–1.0): alert — look for bleeding and reassess'
            : 'SI ' + t + ' (< 0.9): reassuring (normal postpartum range about 0.7–0.9)';
    },
    src: 'Nathan HL et al. BJOG 2015;122(2):268-75, PMID 25546050 (SI < 0.9 reassuring; ≥ 1.7 urgent; doi:10.1111/1471-0528.13206); Le Bas A et al. Int J Gynaecol Obstet 2014;124(3):253-5, PMID 24373705 (normal 0.7–0.9; > 1 predicts transfusion; doi:10.1016/j.ijgo.2013.08.020).'
  };

  /* ---------- PPH severity by estimated blood loss ---------- */
  const PPH = {
    full: 'Postpartum haemorrhage severity (estimated blood loss)', max: null,
    inputs: [{ key: 'ebl', label: 'Estimated / measured blood loss in 24 h (mL)', type: 'num' }],
    calc(v) { return Math.round(clamp((v || {}).ebl, 0, 20000)); },
    band(t) {
      if (!(t > 0)) return 'Enter the estimated blood loss in mL';
      return t > 2000 ? 'Major PPH, severe (> 2000 mL)'
        : t > 1000 ? 'Major PPH, moderate (1001–2000 mL)'
          : t >= 500 ? 'Minor PPH (500–1000 mL)'
            : 'Below 500 mL: not PPH by volume — still treat clinical signs of shock (see shock index)';
    },
    src: 'RCOG Green-top Guideline 52: Prevention and management of postpartum haemorrhage. BJOG 2017;124(5):e106-49, PMID 27981719 (doi:10.1111/1471-0528.14178). Visual estimates under-estimate loss: measure (weigh / collect) where possible.'
  };

  /* ---------- BMI (WHO and Asian-Indian cut-offs) ---------- */
  const BMI = {
    full: 'Body mass index (WHO or Asian-Indian cut-offs)', max: null,
    inputs: [
      { key: 'wt', label: 'Weight (kg)', type: 'num' },
      { key: 'ht', label: 'Height (cm)', type: 'num' },
      { key: 'scale', label: 'Cut-offs', type: 'select', options: [['who', 'WHO (international)'], ['asian', 'Asian Indian (Misra 2009)']] }
    ],
    calc(v) { v = v || {}; const w = clamp(v.wt, 0, 350), h = clamp(v.ht, 0, 250) / 100; return w > 0 && h > 0 ? r1(w / (h * h)) : 0; },
    band(t, v) {
      v = v || {};
      if (!(num(v.wt) > 0) || !(num(v.ht) > 0)) return 'Enter weight (kg) and height (cm)';
      if (num(v.ht) < 100) return 'Height under 100 cm: enter height in centimetres (e.g. 155), not metres or feet';
      const asian = v.scale === 'asian';
      const c = asian
        ? (t < 18.5 ? 'Underweight (< 18.5)' : t < 23 ? 'Normal (18.5–22.9)' : t < 25 ? 'Overweight (23–24.9)' : 'Obese (≥ 25)')
        : (t < 18.5 ? 'Underweight (< 18.5)' : t < 25 ? 'Normal (18.5–24.9)' : t < 30 ? 'Pre-obese / overweight (25–29.9)' : t < 35 ? 'Obese class I (30–34.9)' : t < 40 ? 'Obese class II (35–39.9)' : 'Obese class III (≥ 40)');
      return 'BMI ' + t + ' kg/m²: ' + c + (asian ? ' — Asian-Indian cut-offs' : ' — WHO cut-offs') + '. In pregnancy use the pre-pregnancy / booking weight.';
    },
    src: 'WHO Expert Consultation. Lancet 2004;363(9403):157-63, PMID 14726171 (international cut-offs; Asian action points 23 / 27.5); Misra A et al. J Assoc Physicians India 2009;57:163-70, PMID 19582986 (Asian-Indian: 23 overweight, 25 obese).'
  };

  /* ---------- Mean arterial pressure ---------- */
  const MAP = {
    full: 'Mean arterial pressure (MAP)', max: null,
    inputs: [
      { key: 'sbp', label: 'Systolic BP (mmHg)', type: 'num' },
      { key: 'dbp', label: 'Diastolic BP (mmHg)', type: 'num' }
    ],
    calc(v) { v = v || {}; const s = clamp(v.sbp, 0, 300), d = clamp(v.dbp, 0, 300); return s > 0 && d > 0 ? r1((s + 2 * d) / 3) : 0; },
    band(t, v) {
      v = v || {};
      if (!(num(v.sbp) > 0) || !(num(v.dbp) > 0)) return 'Enter systolic and diastolic BP';
      if (num(v.dbp) >= num(v.sbp)) return 'Diastolic is not lower than systolic: check the values';
      return 'MAP ' + t + ' mmHg.' + (t >= 90 ? ' MAP ≥ 90 mmHg in the second trimester is linked with a higher risk of pre-eclampsia (LR+ 3.5); it is a screening marker, not a diagnosis.' : '');
    },
    src: 'MAP = (SBP + 2 × DBP) / 3. Cnossen JS et al. BMJ 2008;336(7653):1117-20, PMID 18480117 (second-trimester MAP ≥ 90 mmHg, LR+ 3.5; doi:10.1136/bmj.39540.522049.BE).'
  };

  /* ---------- Robson Ten-Group (classification, not a score) ---------- */
  const ROBSON_TXT = ['', 'Group 1: nulliparous, single cephalic, ≥ 37 weeks, spontaneous labour',
    'Group 2: nulliparous, single cephalic, ≥ 37 weeks, induced or caesarean before labour',
    'Group 3: multiparous without uterine scar, single cephalic, ≥ 37 weeks, spontaneous labour',
    'Group 4: multiparous without uterine scar, single cephalic, ≥ 37 weeks, induced or caesarean before labour',
    'Group 5: multiparous with previous uterine scar, single cephalic, ≥ 37 weeks',
    'Group 6: nulliparous, single breech', 'Group 7: multiparous, single breech (incl. previous scar)',
    'Group 8: multiple pregnancy (incl. previous scar)', 'Group 9: single pregnancy, transverse / oblique lie (incl. previous scar)',
    'Group 10: single cephalic, < 37 weeks (incl. previous scar)'];
  const Robson = {
    full: 'Robson Ten-Group classification (classification, not a score)', max: 10, isClassification: true,
    inputs: [
      { key: 'fet', label: 'Number of fetuses', type: 'select', options: [['1', 'Single'], ['2', 'Multiple']] },
      { key: 'pres', label: 'Presentation / lie', type: 'select', options: [['ceph', 'Cephalic'], ['breech', 'Breech'], ['trans', 'Transverse / oblique']] },
      { key: 'ga', label: 'Gestation at delivery', type: 'select', options: [['term', '≥ 37 weeks'], ['pre', '< 37 weeks']] },
      { key: 'par', label: 'Parity', type: 'select', options: [['0', 'Nulliparous'], ['1', 'Multiparous']] },
      { key: 'scar', label: 'Previous uterine scar', type: 'select', options: [['0', 'No'], ['1', 'Yes']] },
      { key: 'onset', label: 'Onset of labour', type: 'select', options: [['spont', 'Spontaneous'], ['ind', 'Induced'], ['cs', 'Caesarean before labour']] }
    ],
    /* Returns { g: 0–10, sub: '' | 'a' | 'b' }. g = 0 when a needed answer is missing. */
    group(v) {
      v = v || {};
      const s = k => String(v[k] == null ? '' : v[k]);
      if (s('fet') === '2') return { g: 8, sub: '' };
      if (s('fet') !== '1') return { g: 0, sub: '' };
      if (s('pres') === 'trans') return { g: 9, sub: '' };
      if (s('pres') === 'breech') return s('par') === '0' ? { g: 6, sub: '' } : s('par') === '1' ? { g: 7, sub: '' } : { g: 0, sub: '' };
      if (s('pres') !== 'ceph') return { g: 0, sub: '' };
      if (s('ga') === 'pre') return { g: 10, sub: '' };
      if (s('ga') !== 'term') return { g: 0, sub: '' };
      if (s('par') === '1' && s('scar') === '1') return { g: 5, sub: '' };
      if (s('par') === '1' && s('scar') !== '0') return { g: 0, sub: '' };
      if (s('par') !== '0' && s('par') !== '1') return { g: 0, sub: '' };
      const on = s('onset'), multi = s('par') === '1';
      if (on === 'spont') return { g: multi ? 3 : 1, sub: '' };
      if (on === 'ind' || on === 'cs') return { g: multi ? 4 : 2, sub: on === 'ind' ? 'a' : 'b' };
      return { g: 0, sub: '' };
    },
    calc(v) { return this.group(v).g; },
    band(t, v) {
      const g = v ? this.group(v) : { g: clampInt(t, 0, 10), sub: '' };
      if (g.g < 1) return 'Incomplete: answer the questions shown (fetuses, presentation, gestation, parity, scar, onset)';
      return ROBSON_TXT[g.g] + (g.sub ? ' — subgroup ' + g.g + g.sub + (g.sub === 'a' ? ' (induced)' : ' (caesarean before labour)') : '');
    },
    src: 'WHO. Robson Classification: Implementation Manual (2017); Betran AP et al. WHO Statement on caesarean section rates. BJOG 2016;123(5):667-70, PMID 26681211 (doi:10.1111/1471-0528.13526). Nulliparous women with a non-caesarean scar (e.g. myomectomy) are placed in groups 1–2 here — see review doc.'
  };

  /* ---------- Total iron deficit (Ganzoni) ---------- */
  const Ganzoni = {
    full: 'Total iron deficit for IV iron (Ganzoni formula)', max: null,
    inputs: [
      { key: 'wt', label: 'Body weight (kg)', type: 'num' },
      { key: 'hb', label: 'Actual Hb (g/dL)', type: 'num' },
      { key: 'target', label: 'Target Hb (g/dL)', type: 'num' },
      { key: 'stores', label: 'Iron stores (mg; blank = 500 mg, or 15 mg/kg if under 35 kg)', type: 'num' }
    ],
    calc(v) {
      v = v || {};
      const w = clamp(v.wt, 0, 350), hb = clamp(v.hb, 0, 25), tg = clamp(v.target, 0, 25);
      if (!(w > 0) || !(hb > 0) || !(tg > 0)) return 0;
      const st = blank(v.stores) ? (w < 35 ? 15 * w : 500) : clamp(v.stores, 0, 1000);
      return Math.round(w * Math.max(0, tg - hb) * 2.4 + st);
    },
    band(t, v) {
      v = v || {};
      if (!(num(v.wt) > 0) || !(num(v.hb) > 0) || !(num(v.target) > 0)) return 'Enter weight, actual Hb and target Hb';
      if (num(v.hb) > 25 || num(v.target) > 25) return 'Hb above 25 looks like g/L: enter g/dL (divide by 10)';
      const n = Math.ceil(t / 200);
      return 'Total iron need about ' + t + ' mg' + (num(v.hb) >= num(v.target) ? ' (Hb already at target: stores only)' : '') + '. Iron sucrose: ' + n + ' dose' + (n === 1 ? '' : 's') + ' of 200 mg (last may be smaller). FCM: max 1000 mg or 20 mg/kg per dose, max 1000 mg per week.';
    },
    src: 'Ganzoni AM. Schweiz Med Wochenschr 1970;100(7):301-3, PMID 5413918: deficit (mg) = weight (kg) × (target − actual Hb, g/dL) × 2.4 + iron stores (500 mg; 15 mg/kg if < 35 kg). Target Hb and weight to use in pregnancy: see review doc.'
  };

  /* ---------- Methotrexate dose by body-surface area (Mosteller) ---------- */
  const MTXdose = {
    full: 'Methotrexate single dose for ectopic pregnancy (50 mg/m², Mosteller BSA)', max: null,
    inputs: [
      { key: 'ht', label: 'Height (cm)', type: 'num' },
      { key: 'wt', label: 'Weight (kg)', type: 'num' }
    ],
    bsa(v) { v = v || {}; const h = clamp(v.ht, 0, 250), w = clamp(v.wt, 0, 350); return h > 0 && w > 0 ? Math.sqrt(h * w / 3600) : 0; },
    calc(v) { return Math.round(50 * this.bsa(v)); },
    band(t, v) {
      v = v || {};
      if (!(num(v.ht) > 0) || !(num(v.wt) > 0)) return 'Enter height (cm) and weight (kg)';
      if (num(v.ht) < 100) return 'Height under 100 cm: enter height in centimetres';
      return 'BSA ' + r2(this.bsa(v)) + ' m² → methotrexate ' + t + ' mg IM (50 mg/m²) on day 1. Check eligibility and baseline CBC, LFT, RFT; β-hCG on days 4 and 7.';
    },
    src: 'Mosteller RD. N Engl J Med 1987;317(17):1098, PMID 3657876: BSA (m²) = √(height cm × weight kg / 3600). Dose: RCOG Green-top 21 (BJOG 2016;123:e15-55, PMID 27813249).'
  };

  return { EDD, CRL, Bishop, ModBishop, MEOWS, APGAR, ShockIndex, PPH, BMI, MAP, Robson, Ganzoni, MTXdose };
})();

if (typeof module !== 'undefined') module.exports = { OBG_CALC };
