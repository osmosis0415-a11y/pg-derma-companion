/* ===== General Medicine (MD) calculators (W2, Session A draft for review) =====
   Pure functions, no DOM. Kept OUT of the shared SCORES object (that list is shown to Derma users).
   Every calc(v) is defensive: a missing or non-numeric input counts as 0 / absent, never NaN.
   Formulas, cut-offs and sources are tabled in docs/review/W2-medicine.md. */
const MED_CALC = (() => {
  const num = x => { const n = typeof x === 'number' ? x : parseFloat(x); return Number.isFinite(n) ? n : 0; };
  const on = x => x === true || x === 1 || x === '1' || x === 'true' || x === 'yes';
  const clampInt = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(num(x))));
  const opts = (lo, hi) => { const o = []; for (let i = lo; i <= hi; i++) o.push([String(i), String(i)]); return o; };
  /* Sum of bool inputs with their points */
  const sumBools = (inputs, v) => inputs.reduce((t, i) => t + (i.type === 'bool' && on((v || {})[i.key]) ? (i.points == null ? 1 : i.points) : 0), 0);

  const qSOFA = {
    full: 'quick SOFA (qSOFA)', max: 3,
    inputs: [
      { key: 'rr', label: 'Respiratory rate ≥ 22/min', type: 'bool', points: 1 },
      { key: 'ams', label: 'Altered mentation (GCS < 15)', type: 'bool', points: 1 },
      { key: 'sbp', label: 'Systolic BP ≤ 100 mmHg', type: 'bool', points: 1 }
    ],
    calc(v) { return sumBools(this.inputs, v); },
    band(t) { return t >= 2 ? 'Positive (≥ 2): higher risk of poor outcome — assess organ dysfunction (SOFA)' : 'Negative (< 2): does not rule out sepsis'; },
    src: 'Seymour CW et al. JAMA 2016;315(8):762-74, PMID 26903335 (Sepsis-3). Surviving Sepsis Campaign 2021 advises against qSOFA alone as a screening tool.'
  };

  const CURB65 = {
    full: 'CURB-65 (community-acquired pneumonia severity)', max: 5,
    inputs: [
      { key: 'c', label: 'Confusion (new)', type: 'bool', points: 1 },
      { key: 'u', label: 'Urea > 7 mmol/L (blood urea > 42 mg/dL; BUN > 19 mg/dL)', type: 'bool', points: 1 },
      { key: 'r', label: 'Respiratory rate ≥ 30/min', type: 'bool', points: 1 },
      { key: 'b', label: 'SBP < 90 or DBP ≤ 60 mmHg', type: 'bool', points: 1 },
      { key: 'a', label: 'Age ≥ 65 years', type: 'bool', points: 1 }
    ],
    calc(v) { return sumBools(this.inputs, v); },
    band(t) { return t <= 1 ? 'Low severity (0–1): consider home treatment' : t === 2 ? 'Moderate severity (2): consider hospital admission' : 'High severity (3–5): admit; assess for ICU at 4–5'; },
    src: 'Lim WS et al. Thorax 2003;58(5):377-82, PMID 12728155; BTS CAP guideline 2009'
  };

  const CHA2DS2VASc = {
    full: 'CHA₂DS₂-VASc (stroke risk in atrial fibrillation)', max: 9,
    inputs: [
      { key: 'chf', label: 'Congestive heart failure / LV dysfunction', type: 'bool', points: 1 },
      { key: 'htn', label: 'Hypertension', type: 'bool', points: 1 },
      { key: 'age', label: 'Age', type: 'select', options: [['0', '< 65'], ['1', '65–74'], ['2', '≥ 75']] },
      { key: 'dm', label: 'Diabetes mellitus', type: 'bool', points: 1 },
      { key: 'stroke', label: 'Prior stroke / TIA / thromboembolism', type: 'bool', points: 2 },
      { key: 'vasc', label: 'Vascular disease (prior MI, PAD, aortic plaque)', type: 'bool', points: 1 },
      { key: 'female', label: 'Female sex', type: 'bool', points: 1 }
    ],
    calc(v) { v = v || {}; return sumBools(this.inputs, v) + clampInt(v.age, 0, 2); },
    /* v optional: with v.female the sex point is discounted when reading the band */
    band(t, v) {
      const s = t - (v && on(v.female) ? 1 : 0);
      return s <= 0 ? 'Low risk: anticoagulation not recommended' : s === 1 ? 'Intermediate: consider oral anticoagulation' : 'High risk: oral anticoagulation recommended';
    },
    src: 'Lip GY et al. Chest 2010;137(2):263-72, PMID 19762550; ESC AF guideline 2020 (thresholds by non-sex score)'
  };

  const HASBLED = {
    full: 'HAS-BLED (bleeding risk on anticoagulation)', max: 9,
    inputs: [
      { key: 'h', label: 'Hypertension, uncontrolled (SBP > 160 mmHg)', type: 'bool', points: 1 },
      { key: 'renal', label: 'Abnormal renal function (dialysis, transplant, Cr ≥ 2.26 mg/dL / 200 µmol/L)', type: 'bool', points: 1 },
      { key: 'liver', label: 'Abnormal liver function (cirrhosis, or bilirubin > 2× ULN with AST/ALT > 3× ULN)', type: 'bool', points: 1 },
      { key: 's', label: 'Stroke history', type: 'bool', points: 1 },
      { key: 'b', label: 'Bleeding history or predisposition', type: 'bool', points: 1 },
      { key: 'l', label: 'Labile INR (TTR < 60%)', type: 'bool', points: 1 },
      { key: 'e', label: 'Elderly (age > 65)', type: 'bool', points: 1 },
      { key: 'd', label: 'Drugs: antiplatelet or NSAID', type: 'bool', points: 1 },
      { key: 'alc', label: 'Alcohol ≥ 8 drinks/week', type: 'bool', points: 1 }
    ],
    calc(v) { return sumBools(this.inputs, v); },
    band(t) { return t >= 3 ? 'High bleeding risk (≥ 3): correct modifiable factors, review more often (not a reason by itself to withhold anticoagulation)' : 'Low–moderate bleeding risk (0–2)'; },
    src: 'Pisters R et al. Chest 2010;138(5):1093-100, PMID 20299623'
  };

  const ChildPugh = {
    full: 'Child-Pugh (Child-Turcotte-Pugh) score', max: 15,
    inputs: [
      { key: 'bili', label: 'Total bilirubin (mg/dL)', type: 'num' },
      { key: 'alb', label: 'Albumin (g/dL)', type: 'num' },
      { key: 'inr', label: 'INR', type: 'num' },
      { key: 'asc', label: 'Ascites', type: 'select', options: [['1', 'None'], ['2', 'Mild (diuretic-responsive)'], ['3', 'Moderate–severe (refractory)']] },
      { key: 'he', label: 'Hepatic encephalopathy', type: 'select', options: [['1', 'None'], ['2', 'Grade 1–2'], ['3', 'Grade 3–4']] }
    ],
    /* A missing lab scores 1 (normal) so an empty field never inflates the score. */
    pts(v) {
      v = v || {};
      const b = num(v.bili), a = num(v.alb), i = num(v.inr);
      return {
        bili: b <= 0 || b < 2 ? 1 : b <= 3 ? 2 : 3,
        alb: a <= 0 || a > 3.5 ? 1 : a >= 2.8 ? 2 : 3,
        inr: i <= 0 || i < 1.7 ? 1 : i <= 2.3 ? 2 : 3,
        asc: clampInt(v.asc || 1, 1, 3),
        he: clampInt(v.he || 1, 1, 3)
      };
    },
    calc(v) { const p = this.pts(v); return p.bili + p.alb + p.inr + p.asc + p.he; },
    band(t) { return t <= 6 ? 'Class A (5–6)' : t <= 9 ? 'Class B (7–9)' : 'Class C (10–15)'; },
    src: 'Pugh RN et al. Br J Surg 1973;60(8):646-9, PMID 4541913 (INR cut-offs 1.7/2.3 as in current use)'
  };

  /* MELD per OPTN/UNOS (pre-2023 policy, used before MELD 3.0):
     MELD(i) = 10 × round1(0.957·ln Cr + 0.378·ln bilirubin + 1.120·ln INR + 0.643)
     Lab values < 1.0 are set to 1.0; creatinine capped at 4.0; dialysis ≥ 2×/week or 24 h CVVHD in the past week sets Cr = 4.0.
     Result capped at 40. */
  const meldLabs = v => {
    v = v || {};
    const lo1 = x => Math.max(1, num(x));
    const cr = on(v.dialysis) ? 4 : Math.min(4, lo1(v.cr));
    return { cr, bili: lo1(v.bili), inr: lo1(v.inr) };
  };
  const meldI = v => {
    const L = meldLabs(v);
    const raw = 0.957 * Math.log(L.cr) + 0.378 * Math.log(L.bili) + 1.120 * Math.log(L.inr) + 0.643;
    return Math.min(40, Math.round(Math.round(raw * 10 * 1e6) / 1e6)); /* round to tenth, ×10 (guard float noise) */
  };
  const meldInputs = [
    { key: 'bili', label: 'Total bilirubin (mg/dL)', type: 'num' },
    { key: 'inr', label: 'INR', type: 'num' },
    { key: 'cr', label: 'Creatinine (mg/dL)', type: 'num' },
    { key: 'dialysis', label: 'Dialysis ≥ 2× in past week (or CVVHD ≥ 24 h)', type: 'bool' }
  ];
  const meldBand = t => t < 10 ? 'MELD < 10' : t < 20 ? 'MELD 10–19' : t < 30 ? 'MELD 20–29' : t < 40 ? 'MELD 30–39' : 'MELD ≥ 40';

  const MELD = {
    full: 'MELD (OPTN/UNOS MELD(i), pre-MELD-3.0)', max: 40,
    inputs: meldInputs,
    calc(v) { return meldI(v); },
    band: meldBand,
    src: 'Kamath PS et al. Hepatology 2001;33(2):464-70, PMID 11172350; Malinchoc M et al. Hepatology 2000;31(4):864-71, PMID 10733541; OPTN policy 9 (lab bounds, Cr cap 4.0, dialysis rule)'
  };

  /* MELD-Na per Kim 2008 (adopted by OPTN in Jan 2016): if MELD(i) > 11,
     MELD = MELD(i) + 1.32 × (137 − Na) − 0.033 × MELD(i) × (137 − Na); Na bounded 125–137 mmol/L; round; cap 40. */
  const MELDNa = {
    full: 'MELD-Na (Kim 2008 / OPTN 2016)', max: 40,
    inputs: meldInputs.concat([{ key: 'na', label: 'Sodium (mmol/L)', type: 'num' }]),
    calc(v) {
      v = v || {};
      const m = meldI(v);
      if (m <= 11) return m;
      const naRaw = num(v.na), na = Math.max(125, Math.min(137, naRaw >= 100 ? naRaw : 137)); /* missing or implausible Na (<100) → 137 (no adjustment) */
      const d = 137 - na;
      return Math.min(40, Math.round(m + 1.32 * d - 0.033 * m * d));
    },
    band: meldBand,
    src: 'Kim WR et al. N Engl J Med 2008;359(10):1018-26, PMID 18768945; OPTN policy (MELD-Na, Jan 2016)'
  };

  const GCS = {
    full: 'Glasgow Coma Scale', max: 15,
    inputs: [
      { key: 'e', label: 'Eye opening', type: 'select', options: [['4', '4 Spontaneous'], ['3', '3 To sound'], ['2', '2 To pressure'], ['1', '1 None']] },
      { key: 'v', label: 'Verbal', type: 'select', options: [['5', '5 Oriented'], ['4', '4 Confused'], ['3', '3 Words'], ['2', '2 Sounds'], ['1', '1 None']] },
      { key: 'm', label: 'Motor', type: 'select', options: [['6', '6 Obeys commands'], ['5', '5 Localising'], ['4', '4 Normal flexion'], ['3', '3 Abnormal flexion'], ['2', '2 Extension'], ['1', '1 None']] }
    ],
    calc(v) { v = v || {}; return clampInt(v.e, 0, 4) + clampInt(v.v, 0, 5) + clampInt(v.m, 0, 6); },
    band(t, v) { const miss = v && ['e', 'v', 'm'].some(k => clampInt(v[k], 0, 6) < 1); return miss || t < 3 ? 'Incomplete: score all three components' : t <= 8 ? 'Severe (3–8)' : t <= 12 ? 'Moderate (9–12)' : 'Mild (13–15)'; },
    src: 'Teasdale G, Jennett B. Lancet 1974;2(7872):81-4, PMID 4136544. Severity bands are the conventional head-injury bands.'
  };

  /* NIHSS: 15 items. An untestable item (amputation, intubation) is entered as 0 and explained in notes. */
  const NIHSS_ITEMS = [
    ['i1a', '1a Level of consciousness', 3], ['i1b', '1b LOC questions', 2], ['i1c', '1c LOC commands', 2],
    ['i2', '2 Best gaze', 2], ['i3', '3 Visual fields', 3], ['i4', '4 Facial palsy', 3],
    ['i5a', '5a Motor arm – left', 4], ['i5b', '5b Motor arm – right', 4], ['i6a', '6a Motor leg – left', 4], ['i6b', '6b Motor leg – right', 4],
    ['i7', '7 Limb ataxia', 2], ['i8', '8 Sensory', 2], ['i9', '9 Best language', 3], ['i10', '10 Dysarthria', 2], ['i11', '11 Extinction / inattention', 2]
  ];
  const NIHSS = {
    full: 'NIH Stroke Scale', max: 42,
    inputs: NIHSS_ITEMS.map(([key, label, hi]) => ({ key, label, type: 'select', options: opts(0, hi), max: hi })),
    calc(v) { v = v || {}; return NIHSS_ITEMS.reduce((t, [k, , hi]) => t + clampInt(v[k], 0, hi), 0); },
    band(t) { return t === 0 ? 'No stroke symptoms' : t <= 4 ? 'Minor (1–4)' : t <= 15 ? 'Moderate (5–15)' : t <= 20 ? 'Moderate–severe (16–20)' : 'Severe (21–42)'; },
    src: 'Brott T et al. Stroke 1989;20(7):864-70, PMID 2749846. Severity bands are a common convention, not part of the original scale (see review doc).'
  };

  const WellsPE = {
    full: 'Wells score for pulmonary embolism', max: 12.5,
    inputs: [
      { key: 'dvt', label: 'Clinical signs/symptoms of DVT', type: 'bool', points: 3 },
      { key: 'alt', label: 'PE is the most likely diagnosis', type: 'bool', points: 3 },
      { key: 'hr', label: 'Heart rate > 100/min', type: 'bool', points: 1.5 },
      { key: 'immob', label: 'Immobilisation ≥ 3 days or surgery in previous 4 weeks', type: 'bool', points: 1.5 },
      { key: 'prev', label: 'Previous DVT/PE', type: 'bool', points: 1.5 },
      { key: 'haemo', label: 'Haemoptysis', type: 'bool', points: 1 },
      { key: 'cancer', label: 'Malignancy (treated within 6 months or palliative)', type: 'bool', points: 1 }
    ],
    calc(v) { return sumBools(this.inputs, v); },
    band(t) { const three = t < 2 ? 'Low' : t <= 6 ? 'Moderate' : 'High'; return three + ' probability · ' + (t <= 4 ? 'PE unlikely (≤ 4)' : 'PE likely (> 4)'); },
    src: 'Wells PS et al. Thromb Haemost 2000;83(3):416-20, PMID 10744147'
  };

  const WellsDVT = {
    full: 'Wells score for DVT (modified, 2003)', max: 9,
    inputs: [
      { key: 'cancer', label: 'Active cancer (treatment within 6 months or palliative)', type: 'bool', points: 1 },
      { key: 'paralysis', label: 'Paralysis, paresis or recent plaster cast of leg', type: 'bool', points: 1 },
      { key: 'bed', label: 'Bedridden ≥ 3 days or major surgery within 12 weeks', type: 'bool', points: 1 },
      { key: 'tender', label: 'Localised tenderness along deep veins', type: 'bool', points: 1 },
      { key: 'leg', label: 'Entire leg swollen', type: 'bool', points: 1 },
      { key: 'calf', label: 'Calf swelling ≥ 3 cm vs other leg (10 cm below tibial tuberosity)', type: 'bool', points: 1 },
      { key: 'pitting', label: 'Pitting oedema confined to the symptomatic leg', type: 'bool', points: 1 },
      { key: 'collat', label: 'Collateral superficial (non-varicose) veins', type: 'bool', points: 1 },
      { key: 'prev', label: 'Previously documented DVT', type: 'bool', points: 1 },
      { key: 'altdx', label: 'Alternative diagnosis at least as likely as DVT', type: 'bool', points: -2 }
    ],
    calc(v) { return sumBools(this.inputs, v); },
    band(t) { return t >= 2 ? 'DVT likely (≥ 2)' : 'DVT unlikely (< 2)'; },
    src: 'Wells PS et al. N Engl J Med 2003;349(13):1227-35, PMID 14507948'
  };

  return { qSOFA, CURB65, CHA2DS2VASc, HASBLED, ChildPugh, MELD, MELDNa, GCS, NIHSS, WellsPE, WellsDVT };
})();

if (typeof module !== 'undefined') module.exports = { MED_CALC };
