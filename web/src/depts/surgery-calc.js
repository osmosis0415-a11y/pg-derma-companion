/* ===== General Surgery (MS) calculators (W3, Session A draft for review) =====
   Pure functions, no DOM. Kept OUT of the shared SCORES object (that list is shown to Derma users).
   Every calc(v) is defensive: a missing or non-numeric input counts as 0 / absent, never NaN.
   Formulas, cut-offs and sources are tabled in docs/review/W3-surgery.md. */
const SURG_CALC = (() => {
  const num = x => { const n = typeof x === 'number' ? x : parseFloat(x); return Number.isFinite(n) ? n : 0; };
  const on = x => x === true || x === 1 || x === '1' || x === 'true' || x === 'yes';
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, num(x)));
  const clampInt = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(num(x))));
  const r1 = x => Math.round(x * 10) / 10;
  /* Sum of bool inputs with their points */
  const sumBools = (inputs, v) => inputs.reduce((t, i) => t + (i.type === 'bool' && on((v || {})[i.key]) ? (i.points == null ? 1 : i.points) : 0), 0);

  /* ---------- Alvarado (MANTRELS) ---------- */
  const Alvarado = {
    full: 'Alvarado score (MANTRELS) for acute appendicitis', max: 10,
    inputs: [
      { key: 'm', label: 'Migration of pain to the right iliac fossa', type: 'bool', points: 1 },
      { key: 'a', label: 'Anorexia (or acetone in urine)', type: 'bool', points: 1 },
      { key: 'n', label: 'Nausea / vomiting', type: 'bool', points: 1 },
      { key: 't', label: 'Tenderness in the right iliac fossa', type: 'bool', points: 2 },
      { key: 'r', label: 'Rebound tenderness', type: 'bool', points: 1 },
      { key: 'e', label: 'Elevated temperature ≥ 37.3 °C (99.1 °F)', type: 'bool', points: 1 },
      { key: 'l', label: 'Leucocytosis > 10,000/mm³', type: 'bool', points: 2 },
      { key: 's', label: 'Shift to the left (neutrophils > 75%)', type: 'bool', points: 1 }
    ],
    calc(v) { return sumBools(this.inputs, v); },
    band(t) {
      return t >= 9 ? 'Very probable appendicitis (9–10)' : t >= 7 ? 'Probable appendicitis (7–8)'
        : t >= 5 ? 'Compatible with appendicitis (5–6)' : 'Appendicitis unlikely (0–4) — not a rule-out on its own; reassess / image';
    },
    src: 'Alvarado A. Ann Emerg Med 1986;15(5):557-64, PMID 3963537 (bands 5–6 / 7–8 / 9–10). 0–4 "unlikely" is the common convention. WSES Jerusalem guidelines 2020 (Di Saverio, PMID 32295644) advise scores to exclude, not to confirm, appendicitis.'
  };

  /* ---------- ASA physical status (a classification, NOT a score) ---------- */
  const ASA_TXT = ['', 'ASA I: normal healthy patient', 'ASA II: mild systemic disease', 'ASA III: severe systemic disease',
    'ASA IV: severe systemic disease that is a constant threat to life', 'ASA V: moribund, not expected to survive without the operation',
    'ASA VI: declared brain-dead organ donor'];
  const ASA = {
    full: 'ASA Physical Status (classification, not a score)', max: 6, isClassification: true,
    inputs: [
      { key: 'cls', label: 'ASA class', type: 'select', options: [['1', 'I'], ['2', 'II'], ['3', 'III'], ['4', 'IV'], ['5', 'V'], ['6', 'VI']] },
      { key: 'e', label: 'Emergency (E suffix)', type: 'bool', points: 0 }
    ],
    calc(v) { return clampInt((v || {}).cls, 0, 6); },
    band(t, v) {
      const c = clampInt(t, 0, 6);
      if (c < 1) return 'Not selected: choose a class';
      return ASA_TXT[c] + (v && on(v.e) ? ' — E (emergency)' : '');
    },
    src: 'ASA Physical Status Classification System (ASA House of Delegates, amended 13 Dec 2020); Mayhew D et al. Anaesthesia 2019;74(3):373-9, PMID 30648259. A classification for communication, not a risk score.'
  };

  /* ---------- BISAP ---------- */
  const BISAP = {
    full: 'BISAP (acute pancreatitis, first 24 h)', max: 5,
    inputs: [
      { key: 'bun', label: 'BUN > 25 mg/dL (blood urea > 53.5 mg/dL; urea > 8.9 mmol/L)', type: 'bool', points: 1 },
      { key: 'ms', label: 'Impaired mental status (GCS < 15)', type: 'bool', points: 1 },
      { key: 'sirs', label: 'SIRS: ≥ 2 of temp < 36 or > 38 °C, HR > 90, RR > 20 or PaCO2 < 32 mmHg, WBC < 4000 or > 12,000 (or > 10% bands)', type: 'bool', points: 1 },
      { key: 'age', label: 'Age > 60 years', type: 'bool', points: 1 },
      { key: 'pe', label: 'Pleural effusion on imaging', type: 'bool', points: 1 }
    ],
    calc(v) { return sumBools(this.inputs, v); },
    band(t) { return t >= 3 ? 'Higher risk (≥ 3): increased in-hospital mortality — consider HDU/ICU' : 'Lower risk (0–2)'; },
    src: 'Wu BU et al. Gut 2008;57(12):1698-703, PMID 18519429'
  };

  /* ---------- Modified Glasgow (Imrie) ---------- */
  const GlasgowImrie = {
    full: 'Modified Glasgow (Imrie) score for acute pancreatitis (within 48 h)', max: 8,
    inputs: [
      { key: 'pao2', label: 'PaO2 < 8 kPa (60 mmHg)', type: 'bool', points: 1 },
      { key: 'age', label: 'Age > 55 years', type: 'bool', points: 1 },
      { key: 'wbc', label: 'WBC > 15 × 10⁹/L', type: 'bool', points: 1 },
      { key: 'ca', label: 'Calcium < 2 mmol/L (8 mg/dL)', type: 'bool', points: 1 },
      { key: 'urea', label: 'Urea > 16 mmol/L (blood urea > 96 mg/dL; BUN > 45 mg/dL)', type: 'bool', points: 1 },
      { key: 'ldh', label: 'LDH > 600 U/L', type: 'bool', points: 1 },
      { key: 'alb', label: 'Albumin < 32 g/L (3.2 g/dL)', type: 'bool', points: 1 },
      { key: 'glu', label: 'Glucose > 10 mmol/L (180 mg/dL), no known diabetes', type: 'bool', points: 1 }
    ],
    calc(v) { return sumBools(this.inputs, v); },
    band(t) { return t >= 3 ? 'Predicted severe (≥ 3)' : 'Predicted mild (0–2)'; },
    src: 'Blamey SL, Imrie CW et al. Gut 1984;25(12):1340-6, PMID 6510766 (8-factor modified Glasgow system)'
  };

  /* ---------- Glasgow-Blatchford ----------
     Urea bands are in mmol/L in the original. mg/dL thresholds below are the same values converted
     (blood urea mg/dL = mmol/L × 6.006, rounded to whole mg/dL; BUN mg/dL = mmol/L × 2.801, rounded to 0.1). */
  const UREA_CUT = { mmol: [6.5, 8, 10, 25], mgdl: [39, 48, 60, 150], bun: [18.2, 22.4, 28, 70] };
  const GBS = {
    full: 'Glasgow-Blatchford bleeding score (upper GI bleed)', max: 23,
    inputs: [
      { key: 'urea', label: 'Urea (value)', type: 'num' },
      { key: 'uunit', label: 'Urea unit', type: 'select', options: [['mmol', 'Urea mmol/L'], ['mgdl', 'Blood urea mg/dL'], ['bun', 'BUN mg/dL']] },
      { key: 'hb', label: 'Haemoglobin (g/dL)', type: 'num' },
      { key: 'sex', label: 'Sex', type: 'select', options: [['m', 'Male'], ['f', 'Female']] },
      { key: 'sbp', label: 'Systolic BP (mmHg)', type: 'num' },
      { key: 'hr', label: 'Pulse ≥ 100/min', type: 'bool', points: 1 },
      { key: 'mel', label: 'Presentation with melaena', type: 'bool', points: 1 },
      { key: 'syn', label: 'Presentation with syncope', type: 'bool', points: 2 },
      { key: 'liver', label: 'Hepatic disease (history or clinical / lab evidence)', type: 'bool', points: 2 },
      { key: 'cf', label: 'Cardiac failure (history or clinical / echo evidence)', type: 'bool', points: 2 }
    ],
    /* Points per component. Missing / zero value scores 0 (not entered). Missing sex uses the male Hb bands. */
    pts(v) {
      v = v || {};
      const cut = UREA_CUT[v.uunit] || UREA_CUT.mmol;
      const u = num(v.urea), hb = num(v.hb), sbp = num(v.sbp), female = v.sex === 'f';
      const urea = u <= 0 || u < cut[0] ? 0 : u < cut[1] ? 2 : u < cut[2] ? 3 : u < cut[3] ? 4 : 6;
      const hbp = hb <= 0 ? 0 : female ? (hb < 10 ? 6 : hb < 12 ? 1 : 0) : (hb < 10 ? 6 : hb < 12 ? 3 : hb < 13 ? 1 : 0);
      const sbpp = sbp <= 0 || sbp >= 110 ? 0 : sbp >= 100 ? 1 : sbp >= 90 ? 2 : 3;
      return { urea, hb: hbp, sbp: sbpp, other: sumBools(this.inputs, v) };
    },
    calc(v) { const p = this.pts(v); return p.urea + p.hb + p.sbp + p.other; },
    band(t, v) {
      if (v && (num(v.urea) <= 0 || num(v.hb) <= 0 || num(v.sbp) <= 0)) return 'Incomplete: enter urea, haemoglobin and systolic BP';
      return t <= 1 ? 'Very low risk (0–1): ESGE 2021 — may be managed as an outpatient with outpatient endoscopy (original paper used 0)'
        : 'Not low risk (≥ 2): admit; inpatient endoscopy. Higher score = higher chance of needing transfusion / intervention';
    },
    src: 'Blatchford O et al. Lancet 2000;356(9238):1318-21, PMID 11073021; ESGE guideline on NVUGIH 2021 (Gralnek, Endoscopy 2021;53:300-32, PMID 33567467) for the ≤ 1 cut-off'
  };

  /* ---------- Burns %TBSA: Wallace Rule of Nines (adults) ----------
     Input = percentage of that region burned (0–100). Count partial- and full-thickness burns only. */
  const NINES = [
    ['head', 'Head & neck', 9], ['armL', 'Left upper limb', 9], ['armR', 'Right upper limb', 9],
    ['front', 'Front of trunk', 18], ['back', 'Back of trunk', 18],
    ['legL', 'Left lower limb', 18], ['legR', 'Right lower limb', 18], ['peri', 'Perineum / genitalia', 1]
  ];
  const BurnsTBSA = {
    full: 'Burns %TBSA – Rule of Nines (adults)', max: 100,
    inputs: NINES.map(([key, label, w]) => ({ key, label: label + ' (' + w + '%): % of this region burned', type: 'num', weight: w })),
    calc(v) { v = v || {}; return Math.min(100, r1(NINES.reduce((t, [k, , w]) => t + w * clamp(v[k], 0, 100) / 100, 0))); },
    band(t) {
      return t >= 20 ? 'Major burn in an adult (≥ 20% TBSA): formal IV fluid resuscitation (see Parkland) and burn-unit referral'
        : t >= 15 ? '15–19% TBSA: some guidelines start formal IV resuscitation at ≥ 15% in adults — senior decision'
          : 'Below 15% TBSA: oral / maintenance fluids usually enough in adults if no other injury';
    },
    src: 'Wallace AB. Lancet 1951;1(6653):501-4, PMID 14805109 (Rule of Nines); ISBI Practice Guidelines for Burn Care 2016 (Burns 2016;42:953-1021, PMID 27542292). Do not count superficial (epidermal) burns. Not for children (use Lund-Browder).'
  };

  /* ---------- Parkland formula (adult) ----------
     24-h crystalloid (Ringer's lactate) = 4 mL × kg × %TBSA. Half in the first 8 h FROM THE TIME OF BURN, rest over 16 h.
     NOTE: ATLS 10th ed (2018) starts adults at 2 mL × kg × %TBSA (thermal burns) — kept as the classic 4 mL here; see review doc. */
  const Parkland = {
    full: 'Parkland formula (adult burns fluid, first 24 h)', max: null,
    inputs: [
      { key: 'wt', label: 'Weight (kg)', type: 'num' },
      { key: 'tbsa', label: '%TBSA (partial + full thickness only)', type: 'num' },
      { key: 'elapsed', label: 'Hours since the burn (optional)', type: 'num' }
    ],
    /* Weight held to 0–350 kg so a value typed in grams can't give millions of mL; band() then warns. */
    calc(v) { v = v || {}; return 4 * clamp(v.wt, 0, 350) * clamp(v.tbsa, 0, 100); },
    /* Breakdown for the UI: total, first-8-h volume and rates (mL/h). rate1 uses the hours left of the first 8 h. */
    split(v) {
      v = v || {};
      const total = this.calc(v), half = total / 2, el = clamp(v.elapsed, 0, 24);
      const left = 8 - el;
      return { total, first8: half, next16: half, hoursLeft: Math.max(0, left), rate1: left > 0 ? r1(half / left) : null, rate2: r1(half / 16) };
    },
    band(t, v) {
      if (!(t > 0)) return 'Enter weight and %TBSA';
      if (num((v || {}).wt) > 350) return 'Weight above 350 kg: check it is in kg (not grams). Result held at 350 kg: ' + r1(t) + ' mL in 24 h.';
      const s = this.split(v);
      const first = s.rate1 == null ? 'More than 8 h since the burn: first-half volume is overdue — senior / burn-unit review'
        : r1(s.first8) + ' mL by hour 8 after the burn (' + s.rate1 + ' mL/h over the next ' + r1(s.hoursLeft) + ' h)';
      return r1(t) + ' mL in 24 h. ' + first + '; then ' + r1(s.next16) + ' mL over 16 h (' + s.rate2 + ' mL/h). Starting point only: titrate to urine output 0.5 mL/kg/h (adult).';
    },
    src: 'Baxter CR, Shires T. Ann N Y Acad Sci 1968;150(3):874-94, PMID 4973463; ISBI Practice Guidelines for Burn Care 2016 (PMID 27542292). ATLS 10th ed (2018) uses 2 mL/kg/%TBSA for adult thermal burns (see review doc, Open questions).'
  };

  return { Alvarado, ASA, BISAP, GlasgowImrie, GBS, BurnsTBSA, Parkland };
})();

if (typeof module !== 'undefined') module.exports = { SURG_CALC };
