/* ===== Paediatrics (MD Paediatrics) calculators (W5, Session A draft for review) =====
   Pure functions, no DOM, no network. Kept OUT of the shared SCORES object (that list is shown to Derma users).
   Same shape as OBG_CALC / SURG_CALC: { full, max, inputs[], calc(v), band(t, v), src }. Input types used:
   'num', 'select', 'bool' only. Every calc(v) is defensive: a missing or non-numeric input counts as 0 / absent,
   never NaN. Formulas, cut-offs, sources and worked examples are tabled in docs/review/W5-paeds.md. */
const PAEDS_CALC = (() => {
  const num = x => { const n = typeof x === 'number' ? x : parseFloat(x); return Number.isFinite(n) ? n : 0; };
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, num(x)));
  const clampInt = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(num(x))));
  const r1 = x => Math.round(x * 10) / 10;
  const r2 = x => Math.round(x * 100) / 100;
  const blank = x => x == null || String(x).trim() === '';
  const yes = x => x === true || x === 'true' || x === 1 || x === '1' || x === 'yes';
  const opts = list => list.map(([v, l]) => [String(v), l]);
  /* Selects that must all be chosen; returns the labels still missing (only when v is given). */
  const missing = (inputs, v) => (v ? inputs.filter(i => i.type === 'select' && blank(v[i.key])).map(i => i.label) : []);
  /* Sum of select inputs, each clamped to its own [min, max]; blank counts 0. */
  const sumSel = (inputs, v) => inputs.reduce((t, i) => t + (i.type === 'select' && !blank((v || {})[i.key]) ? clampInt(v[i.key], i.min || 0, i.max) : 0), 0);
  const sel3 = (key, label, l0, l1, l2) => ({ key, label, type: 'select', options: opts([[0, '0 – ' + l0], [1, '1 – ' + l1], [2, '2 – ' + l2]]), min: 0, max: 2 });

  /* ---------- Holliday-Segar maintenance fluids ----------
     Per day: 100 mL/kg for the first 10 kg + 50 mL/kg for the next 10 kg + 20 mL/kg for each kg above 20.
     Per hour ("4-2-1"): 4 mL/kg/h + 2 mL/kg/h + 1 mL/kg/h for the same bands. */
  const HollidaySegar = {
    full: 'Maintenance IV fluids (Holliday-Segar: 100/50/20 mL/kg/day and 4-2-1 mL/h)', max: null,
    inputs: [{ key: 'wt', label: 'Weight (kg)', type: 'num' }],
    perDay(w) { return w <= 10 ? 100 * w : w <= 20 ? 1000 + 50 * (w - 10) : 1500 + 20 * (w - 20); },
    perHour(w) { return w <= 10 ? 4 * w : w <= 20 ? 40 + 2 * (w - 10) : 60 + (w - 20); },
    calc(v) { const w = clamp((v || {}).wt, 0, 150); return w > 0 ? Math.round(this.perDay(w)) : 0; },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      const w = clamp((v || {}).wt, 0, 150);
      if (!(w > 0)) return 'Enter weight in kg';
      const h = r1(this.perHour(w)), d = Math.round(this.perDay(w));
      const neo = w < 3 ? ' Weight under 3 kg: if this is a neonate (< 28 days) use neonatal fluid charts (by day of life), not Holliday-Segar.' : '';
      const big = d > 2000 ? ' Above 2000 mL/day: NICE notes that girls rarely need more than 2000 mL and boys more than 2500 mL per 24 h.' : '';
      return d + ' mL/day (' + r1(d / 24) + ' mL/h); 4-2-1 rule: ' + h + ' mL/h.' + neo + big +
        ' Use isotonic fluid with dextrose (e.g. 0.9% saline or Ringer\'s lactate with 5% dextrose) and reduce to about two-thirds if at risk of ADH excess (pneumonia, meningitis, post-op). Not a deficit or resuscitation volume.';
    },
    src: 'Holliday MA, Segar WE. The maintenance need for water in parenteral fluid therapy. Pediatrics 1957;19(5):823-32, PMID 13431307. Isotonic maintenance: Feld LG et al. AAP clinical practice guideline. Pediatrics 2018;142(6):e20183083, PMID 30478247. Upper daily volumes: NICE NG29 IV fluid therapy in children (2015, updated 2020).'
  };

  /* ---------- Brighton PEWS (Monaghan 2005) ----------
     Behaviour 0–3 + cardiovascular 0–3 + respiratory 0–3, + 2 for quarter-hourly / continuous nebulisers,
     + 2 for persistent vomiting after surgery. Range 0–13. Escalation bands: see review doc (local charts vary). */
  const PEWS = {
    full: 'Paediatric Early Warning Score (Brighton PEWS, Monaghan 2005)', max: 13,
    inputs: [
      { key: 'beh', label: 'Behaviour', type: 'select', min: 0, max: 3, options: opts([[0, '0 – Playing / appropriate'], [1, '1 – Sleeping'], [2, '2 – Irritable'], [3, '3 – Lethargic / confused, or reduced response to pain']]) },
      { key: 'cvs', label: 'Cardiovascular', type: 'select', min: 0, max: 3, options: opts([[0, '0 – Pink, or capillary refill 1–2 s'], [1, '1 – Pale, or capillary refill 3 s'], [2, '2 – Grey, or capillary refill 4 s, or HR 20 above normal for age'], [3, '3 – Grey and mottled, or capillary refill ≥ 5 s, or HR 30 above normal, or bradycardia']]) },
      { key: 'resp', label: 'Respiratory', type: 'select', min: 0, max: 3, options: opts([[0, '0 – Within normal limits, no recession'], [1, '1 – RR > 10 above normal, accessory muscles, or FiO2 ≥ 30% / O2 ≥ 3 L/min'], [2, '2 – RR > 20 above normal, recession, tracheal tug, or FiO2 ≥ 40% / O2 ≥ 6 L/min'], [3, '3 – RR 5 below normal with sternal recession, tracheal tug or grunting, or FiO2 ≥ 50% / O2 ≥ 8 L/min']]) },
      { key: 'neb', label: 'Quarter-hourly or continuous nebulisers (+2)', type: 'bool' },
      { key: 'vom', label: 'Persistent vomiting after surgery (+2)', type: 'bool' }
    ],
    calc(v) { v = v || {}; return sumSel(this.inputs, v) + (yes(v.neb) ? 2 : 0) + (yes(v.vom) ? 2 : 0); },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      const miss = missing(this.inputs, v);
      if (miss.length) return 'Incomplete: score ' + miss.join(', ');
      const s = clampInt(t, 0, 13);
      const any3 = !!v && ['beh', 'cvs', 'resp'].some(k => clampInt(v[k], 0, 3) === 3);
      if (s >= 5 || any3) return 'PEWS ' + s + (any3 && s < 5 ? ' (a single parameter scores 3)' : '') + ': URGENT medical review now; consider calling the senior / PICU outreach team. Continuous monitoring.';
      if (s === 4) return 'PEWS 4: medical review within 30 min; observations every 30 min.';
      if (s === 3) return 'PEWS 3: inform nurse in charge; increase observations to hourly.';
      return 'PEWS ' + s + ' (0–2): continue routine observations.';
    },
    src: 'Monaghan A. Detecting and managing deterioration in children. Paediatr Nurs 2005;17(1):32-5, PMID 15751446 (doi:10.7748/paed2005.02.17.1.32.c964). Escalation bands are as commonly reproduced from the Brighton algorithm — check against your unit\'s chart (see review doc).'
  };

  /* ---------- Downes score (respiratory distress, neonate) ---------- */
  const Downes = {
    full: 'Downes score (neonatal respiratory distress)', max: 10,
    inputs: [
      sel3('rr', 'Respiratory rate', '< 60/min', '60–80/min', '> 80/min or apnoeic episodes'),
      sel3('cy', 'Cyanosis', 'None', 'In room air (relieved by oxygen)', 'In 40% oxygen'),
      sel3('ret', 'Retractions', 'None', 'Mild', 'Moderate to severe'),
      sel3('gr', 'Grunting', 'None', 'Audible with stethoscope', 'Audible without stethoscope'),
      sel3('ae', 'Air entry', 'Clear', 'Delayed or decreased', 'Barely audible')
    ],
    calc(v) { return sumSel(this.inputs, v); },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      const miss = missing(this.inputs, v);
      if (miss.length) return 'Incomplete: score ' + miss.join(', ');
      const s = clampInt(t, 0, 10);
      return s >= 7 ? 'Downes ' + s + ' (≥ 7): severe distress / impending respiratory failure — blood gas, consider intubation and ventilation'
        : s >= 4 ? 'Downes ' + s + ' (4–6): moderate distress — oxygen and early CPAP'
          : 'Downes ' + s + ' (0–3): mild or no distress — oxygen if needed, monitor';
    },
    src: 'Downes JJ, Vidyasagar D, Boggs TR, Morrow GM. Respiratory distress syndrome of newborn infants. I. New clinical scoring system (RDS score). Clin Pediatr (Phila) 1970;9(6):325-31, PMID 5419441 (doi:10.1177/000992287000900607). Action bands follow common Indian NICU teaching (AIIMS / NNF) — verify (see review doc).'
  };

  /* ---------- Silverman-Andersen retraction score (higher = worse) ---------- */
  const Silverman = {
    full: 'Silverman-Andersen retraction score (neonatal respiratory distress)', max: 10,
    inputs: [
      sel3('chest', 'Upper chest movement', 'Synchronised with abdomen', 'Lag on inspiration', 'See-saw movement'),
      sel3('lower', 'Lower chest (intercostal) retraction', 'None', 'Just visible', 'Marked'),
      sel3('xiph', 'Xiphoid retraction', 'None', 'Just visible', 'Marked'),
      sel3('nares', 'Nasal flaring', 'None', 'Minimal', 'Marked'),
      sel3('grunt', 'Expiratory grunt', 'None', 'Audible with stethoscope only', 'Audible with naked ear')
    ],
    calc(v) { return sumSel(this.inputs, v); },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      const miss = missing(this.inputs, v);
      if (miss.length) return 'Incomplete: score ' + miss.join(', ');
      const s = clampInt(t, 0, 10);
      return s >= 7 ? 'Silverman-Andersen ' + s + ' (≥ 7): severe distress / impending respiratory failure'
        : s >= 4 ? 'Silverman-Andersen ' + s + ' (4–6): moderate distress'
          : s >= 1 ? 'Silverman-Andersen ' + s + ' (1–3): mild distress'
            : 'Silverman-Andersen 0: no respiratory distress';
    },
    src: 'Silverman WA, Andersen DH. A controlled clinical trial of effects of water mist on obstructive respiratory signs, death rate and necropsy findings among premature infants. Pediatrics 1956;17(1):1-10, PMID 13353856. Severity bands vary between sources — verify (see review doc).'
  };

  /* ---------- Body surface area (Mosteller) ---------- */
  const BSA = {
    full: 'Body surface area (Mosteller)', max: null,
    inputs: [
      { key: 'ht', label: 'Height / length (cm)', type: 'num' },
      { key: 'wt', label: 'Weight (kg)', type: 'num' }
    ],
    exact(v) { v = v || {}; const h = clamp(v.ht, 0, 250), w = clamp(v.wt, 0, 250); return h > 0 && w > 0 ? Math.sqrt(h * w / 3600) : 0; },
    calc(v) { return r2(this.exact(v)); },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      v = v || {};
      if (!(num(v.ht) > 0) || !(num(v.wt) > 0)) return 'Enter height (cm) and weight (kg)';
      if (num(v.ht) < 30) return 'Height under 30 cm: enter height in centimetres (e.g. 110), not metres or feet';
      return 'BSA ' + t + ' m² (Mosteller). Used for chemotherapy, hydrocortisone stress dosing and steroid doses in mg/m².';
    },
    src: 'Mosteller RD. Simplified calculation of body-surface area. N Engl J Med 1987;317(17):1098, PMID 3657876: BSA (m²) = √(height cm × weight kg / 3600).'
  };

  /* ---------- Bedside Schwartz eGFR (CKiD 2009) ---------- */
  const Schwartz = {
    full: 'eGFR, bedside Schwartz (CKiD 2009): 0.413 × height / creatinine', max: null,
    inputs: [
      { key: 'ht', label: 'Height (cm)', type: 'num' },
      { key: 'cr', label: 'Serum creatinine', type: 'num' },
      { key: 'unit', label: 'Creatinine unit', type: 'select', options: [['mg', 'mg/dL'], ['umol', 'µmol/L']] }
    ],
    crMg(v) { v = v || {}; const c = clamp(v.cr, 0, 3000); return v.unit === 'umol' ? c / 88.4 : c; },
    calc(v) { v = v || {}; const h = clamp(v.ht, 0, 250), c = this.crMg(v); return h > 0 && c > 0 ? r1(0.413 * h / c) : 0; },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      v = v || {};
      if (!(num(v.ht) > 0) || !(num(v.cr) > 0)) return 'Enter height (cm) and serum creatinine';
      if (v.unit !== 'umol' && num(v.cr) > 20) return 'Creatinine above 20 mg/dL looks like µmol/L: choose the µmol/L unit';
      if (num(v.ht) < 30) return 'Height under 30 cm: enter height in centimetres';
      const g = t >= 90 ? 'G1 (≥ 90, normal or high)' : t >= 60 ? 'G2 (60–89, mildly decreased)' : t >= 45 ? 'G3a (45–59)' : t >= 30 ? 'G3b (30–44)' : t >= 15 ? 'G4 (15–29, severely decreased)' : 'G5 (< 15, kidney failure)';
      return 'eGFR ' + t + ' mL/min/1.73 m²: KDIGO ' + g + '. Valid for ages 1–16 years with an enzymatic (IDMS-traceable) creatinine; not in AKI (creatinine not at steady state) or in infants < 1 year (normal GFR is lower).';
    },
    src: 'Schwartz GJ et al. New equations to estimate GFR in children with CKD. J Am Soc Nephrol 2009;20(3):629-37, PMID 19158356 (doi:10.1681/ASN.2008030287). GFR categories: KDIGO 2012 Clinical practice guideline for CKD (Kidney Int Suppl 2013;3:1-150).'
  };

  /* ---------- WHO / IMCI dehydration assessment ---------- */
  const DEH_IN = [
    { key: 'cond', label: 'General condition', type: 'select', options: [['well', 'Well, alert'], ['restless', 'Restless, irritable'], ['lethargic', 'Lethargic or unconscious']] },
    { key: 'eyes', label: 'Eyes', type: 'select', options: [['normal', 'Normal'], ['sunken', 'Sunken']] },
    { key: 'drink', label: 'Offer fluid: drinking', type: 'select', options: [['normal', 'Drinks normally, not thirsty'], ['eager', 'Drinks eagerly, thirsty'], ['poor', 'Drinks poorly or not able to drink']] },
    { key: 'pinch', label: 'Skin pinch (abdomen)', type: 'select', options: [['quick', 'Goes back immediately'], ['slow', 'Goes back slowly'], ['vslow', 'Goes back very slowly (> 2 s)']] }
  ];
  const Dehydration = {
    full: 'Dehydration in diarrhoea (WHO / IMNCI: none / some / severe)', max: 2, isClassification: true,
    inputs: DEH_IN,
    signs(v) {
      v = v || {};
      const s = k => String(v[k] == null ? '' : v[k]);
      const severe = [s('cond') === 'lethargic', s('eyes') === 'sunken', s('drink') === 'poor', s('pinch') === 'vslow'].filter(Boolean).length;
      /* A severe-level sign also counts as a "some" sign (it is the same sign, more marked). */
      const some = [s('cond') === 'restless' || s('cond') === 'lethargic', s('eyes') === 'sunken', s('drink') === 'eager' || s('drink') === 'poor', s('pinch') === 'slow' || s('pinch') === 'vslow'].filter(Boolean).length;
      return { severe, some };
    },
    calc(v) { if (missing(this.inputs, v || {}).length) return 0; const g = this.signs(v); return g.severe >= 2 ? 2 : g.some >= 2 ? 1 : 0; },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      const miss = missing(this.inputs, v);
      if (miss.length) return 'Incomplete: assess ' + miss.join(', ');
      const c = clampInt(t, 0, 2);
      if (c === 2) return 'SEVERE DEHYDRATION: Plan C — IV Ringer\'s lactate 100 mL/kg (infants: 30 mL/kg in 1 h then 70 mL/kg in 5 h; older: 30 mL/kg in 30 min then 70 mL/kg in 2½ h). In SAM, do NOT use this plan (see SAM protocol).';
      if (c === 1) return 'SOME DEHYDRATION: Plan B — ORS 75 mL/kg over 4 h in the facility, then reassess; zinc for 14 days.';
      return 'NO DEHYDRATION: Plan A — home care with extra fluids / ORS after each stool, zinc for 14 days, continue feeding.';
    },
    src: 'WHO. The treatment of diarrhoea: a manual for physicians and other senior health workers, 4th rev. Geneva 2005 (ISBN 9241593180); WHO Pocket Book of Hospital Care for Children 2nd ed 2013 (chapter 5); MoHFW IMNCI chart booklet. Two or more signs in a row classify. No PubMed record for these WHO manuals.'
  };

  /* ---------- Paediatric Glasgow Coma Scale ---------- */
  const PGCS = {
    full: 'Paediatric Glasgow Coma Scale (verbal and motor adapted for preverbal children)', max: 15,
    inputs: [
      { key: 'e', label: 'Eye opening', type: 'select', min: 1, max: 4, options: opts([[4, '4 – Spontaneous'], [3, '3 – To voice / sound'], [2, '2 – To pain'], [1, '1 – None']]) },
      { key: 'vb', label: 'Verbal (older child / preverbal infant)', type: 'select', min: 1, max: 5, options: opts([[5, '5 – Oriented / coos, babbles, smiles'], [4, '4 – Confused / irritable cry, consolable'], [3, '3 – Inappropriate words / cries to pain'], [2, '2 – Incomprehensible sounds / moans to pain'], [1, '1 – None']]) },
      { key: 'm', label: 'Motor (older child / infant)', type: 'select', min: 1, max: 6, options: opts([[6, '6 – Obeys commands / normal spontaneous movement'], [5, '5 – Localises pain / withdraws to touch'], [4, '4 – Withdraws to pain'], [3, '3 – Abnormal flexion (decorticate)'], [2, '2 – Extension (decerebrate)'], [1, '1 – None']]) }
    ],
    calc(v) { return missing(this.inputs, v || {}).length ? 0 : sumSel(this.inputs, v); },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      const miss = missing(this.inputs, v);
      if (miss.length) return 'Incomplete: score ' + miss.join(', ');
      if (!(t >= 3)) return 'Score all three components (E, V, M)';
      const s = clampInt(t, 3, 15), parts = v ? ' (E' + clampInt(v.e, 1, 4) + ' V' + clampInt(v.vb, 1, 5) + ' M' + clampInt(v.m, 1, 6) + ')' : '';
      return 'GCS ' + s + parts + ': ' + (s <= 8 ? 'severe (3–8) — protect the airway, urgent senior / PICU review' : s <= 12 ? 'moderate (9–12)' : 'mild (13–15)') + '. Record the components, not just the total.';
    },
    src: 'Teasdale G, Jennett B. Assessment of coma and impaired consciousness. Lancet 1974;2(7872):81-4, PMID 4136544. Paediatric verbal / motor adaptation as validated by Holmes JF et al. Acad Emerg Med 2005;12(9):814-9, PMID 16141014 (doi:10.1197/j.aem.2005.04.019). Wording of the infant descriptors varies between charts (APLS / PALS).'
  };

  /* ---------- Endotracheal tube size and oral depth ---------- */
  const ETT = {
    full: 'Endotracheal tube size (age/4 + 4 uncuffed, age/4 + 3.5 cuffed) and oral depth', max: null,
    inputs: [
      { key: 'age', label: 'Age (years)', type: 'num' },
      { key: 'cuff', label: 'Tube type', type: 'select', options: [['uncuffed', 'Uncuffed'], ['cuffed', 'Cuffed']] }
    ],
    exact(v) { v = v || {}; const a = clamp(v.age, 0, 18); return v.cuff === 'cuffed' ? a / 4 + 3.5 : a / 4 + 4; },
    /* Nearest half-size at or BELOW the formula value (have half a size above and below ready). */
    calc(v) { v = v || {}; const a = num(v.age); if (blank(v.age) || a < 1 || a > 12) return 0; return Math.floor(this.exact(v) * 2) / 2; },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      v = v || {};
      if (blank(v.age)) return 'Enter age in years';
      const a = num(v.age);
      if (a < 0) return 'Age cannot be negative';
      if (a < 1) return 'Under 1 year the formula does not apply. Term newborn / infant: 3.5 mm uncuffed (3.0 mm cuffed); infant up to 1 year 3.5–4.0 uncuffed. Preterm (NRP): < 1 kg or < 28 wk 2.5 mm; 1–2 kg or 28–34 wk 3.0 mm; > 2 kg or > 34 wk 3.5 mm. Oral depth in neonates: weight (kg) + 6 cm, or by nasal-tragus length.';
      if (a > 12) return 'Over 12 years: use adolescent / adult sizes (about 6.0–7.0 mm cuffed) and check by fit';
      if (!(t > 0)) return 'Enter age in years';
      const cuffed = v.cuff === 'cuffed';
      return (cuffed ? 'Cuffed' : 'Uncuffed') + ' tube: formula ' + r2(this.exact(v)) + ' mm → choose ' + t.toFixed(1) + ' mm ID, with ' + (t - 0.5).toFixed(1) + ' and ' + (t + 0.5).toFixed(1) + ' mm ready. Oral depth at the lips about ' + r1(3 * t) + ' cm (3 × ID; or age/2 + 12 = ' + r1(a / 2 + 12) + ' cm). Confirm with capnography and chest X-ray.' + (cuffed ? ' Keep cuff pressure < 20–25 cmH2O.' : '');
    },
    src: 'AHA PALS 2020: Topjian AA et al. Circulation 2020;142(16 suppl 2):S469-523, PMID 33081526 (doi:10.1161/CIR.0000000000000901) — cuffed age/4 + 3.5; APLS (ALSG, 6th ed 2016) — uncuffed age/4 + 4 and depth formulas. Khine HH et al. Anesthesiology 1997;86(3):627-31, PMID 9066329 (cuffed tubes; used age/4 + 3). Neonatal sizes: NRP 8th ed 2021. Rounding down to the half-size is an app convention.'
  };

  /* ---------- APLS weight estimate by age ---------- */
  const APLSWeight = {
    full: 'Weight estimate from age (APLS formulas) — only when the child cannot be weighed', max: null,
    inputs: [
      { key: 'years', label: 'Age – completed years (0–12)', type: 'num' },
      { key: 'months', label: 'Age – extra months (0–11; use for infants)', type: 'num' }
    ],
    months(v) { v = v || {}; return clampInt(v.years, 0, 20) * 12 + clampInt(v.months, 0, 11); },
    calc(v) {
      v = v || {};
      if (blank(v.years) && blank(v.months)) return 0;
      const mo = this.months(v), y = Math.floor(mo / 12);
      if (mo < 12) return r1(0.5 * mo + 4);
      if (y <= 5) return 2 * y + 8;
      if (y <= 12) return 3 * y + 7;
      return 0;
    },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      v = v || {};
      if (blank(v.years) && blank(v.months)) return 'Enter age (years and / or months)';
      const mo = this.months(v), y = Math.floor(mo / 12);
      if (y > 12) return 'Over 12 years: age-based formulas are not reliable — weigh the child or use adult doses';
      const f = mo < 12 ? '(0.5 × ' + mo + ' months) + 4' : y <= 5 ? '(2 × ' + y + ' years) + 8' : '(3 × ' + y + ' years) + 7';
      return 'Estimated weight about ' + t + ' kg [' + f + ']. Estimate only: weigh the child as soon as possible. UK-derived formulas may OVERESTIMATE weight in Indian and undernourished children — use a length-based tape or parent\'s estimate if available.';
    },
    src: 'APLS (Advanced Life Support Group), Advanced Paediatric Life Support 6th ed 2016: 0–12 months (0.5 × age in months) + 4; 1–5 years (2 × age) + 8; 6–12 years (3 × age) + 7. Derivation: Luscombe M, Owens B. Arch Dis Child 2007;92(5):412-5, PMID 17213259 (doi:10.1136/adc.2006.107284); Luscombe MD et al. Emerg Med J 2011;28(7):590-3, PMID 20659877 (doi:10.1136/emj.2009.087288).'
  };

  /* ---------- New Ballard Score ----------
     12 items (6 neuromuscular + 6 physical). Total −10 … 50 maps linearly to 20 … 44 weeks: GA = 24 + 0.4 × score.
     Plantar surface and eye / ear have a −2 column (heel-toe < 40 mm; lids fused tightly): the total is held at −10. */
  const nb = (key, label, list) => ({ key, label, type: 'select', options: opts(list), min: Math.min(...list.map(x => x[0])), max: Math.max(...list.map(x => x[0])) });
  const Ballard = {
    full: 'New Ballard Score (gestational age assessment of the newborn)', max: 50,
    inputs: [
      nb('posture', 'Neuromuscular: posture', [[0, '0 – Arms and legs extended'], [1, '1 – Slight flexion of hips / knees'], [2, '2 – Moderate flexion of legs'], [3, '3 – Legs flexed, arms slightly flexed'], [4, '4 – Full flexion of arms and legs']]),
      nb('square', 'Neuromuscular: square window (wrist)', [[-1, '−1 – > 90°'], [0, '0 – 90°'], [1, '1 – 60°'], [2, '2 – 45°'], [3, '3 – 30°'], [4, '4 – 0°']]),
      nb('recoil', 'Neuromuscular: arm recoil', [[0, '0 – 180° (no recoil)'], [1, '1 – 140–180°'], [2, '2 – 110–140°'], [3, '3 – 90–110°'], [4, '4 – < 90°']]),
      nb('popliteal', 'Neuromuscular: popliteal angle', [[-1, '−1 – 180°'], [0, '0 – 160°'], [1, '1 – 140°'], [2, '2 – 120°'], [3, '3 – 100°'], [4, '4 – 90°'], [5, '5 – < 90°']]),
      nb('scarf', 'Neuromuscular: scarf sign', [[-1, '−1 – Elbow reaches past opposite axillary line (full scarf)'], [0, '0 – Elbow to opposite axillary line'], [1, '1 – Elbow between midline and opposite axillary line'], [2, '2 – Elbow at midline'], [3, '3 – Elbow does not reach midline'], [4, '4 – Elbow stays at same-side axillary line']]),
      nb('heel', 'Neuromuscular: heel to ear', [[-1, '−1 – Heel reaches ear easily'], [0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4 – Very limited (knee well flexed, see chart)']]),
      nb('skin', 'Physical: skin', [[-1, '−1 – Sticky, friable, transparent'], [0, '0 – Gelatinous, red, translucent'], [1, '1 – Smooth, pink, visible veins'], [2, '2 – Superficial peeling and / or rash, few veins'], [3, '3 – Cracking, pale areas, rare veins'], [4, '4 – Parchment, deep cracking, no vessels'], [5, '5 – Leathery, cracked, wrinkled']]),
      nb('lanugo', 'Physical: lanugo', [[-1, '−1 – None'], [0, '0 – Sparse'], [1, '1 – Abundant'], [2, '2 – Thinning'], [3, '3 – Bald areas'], [4, '4 – Mostly bald']]),
      nb('plantar', 'Physical: plantar surface', [[-2, '−2 – Heel-toe < 40 mm'], [-1, '−1 – Heel-toe 40–50 mm'], [0, '0 – > 50 mm, no crease'], [1, '1 – Faint red marks'], [2, '2 – Anterior transverse crease only'], [3, '3 – Creases over anterior two-thirds'], [4, '4 – Creases over entire sole']]),
      nb('breast', 'Physical: breast', [[-1, '−1 – Imperceptible'], [0, '0 – Barely perceptible'], [1, '1 – Flat areola, no bud'], [2, '2 – Stippled areola, 1–2 mm bud'], [3, '3 – Raised areola, 3–4 mm bud'], [4, '4 – Full areola, 5–10 mm bud']]),
      nb('eyeear', 'Physical: eye / ear', [[-2, '−2 – Lids fused tightly'], [-1, '−1 – Lids fused loosely'], [0, '0 – Lids open; pinna flat, stays folded'], [1, '1 – Slightly curved pinna, soft, slow recoil'], [2, '2 – Well-curved pinna, soft but ready recoil'], [3, '3 – Formed and firm, instant recoil'], [4, '4 – Thick cartilage, ear stiff']]),
      nb('genitals', 'Physical: genitals (male / female)', [[-1, '−1 – M: scrotum flat, smooth / F: clitoris prominent, labia flat'], [0, '0 – M: scrotum empty, faint rugae / F: prominent clitoris, small labia minora'], [1, '1 – M: testes in upper canal, rare rugae / F: prominent clitoris, enlarging minora'], [2, '2 – M: testes descending, few rugae / F: majora and minora equally prominent'], [3, '3 – M: testes down, good rugae / F: majora large, minora small'], [4, '4 – M: testes pendulous, deep rugae / F: majora cover clitoris and minora']])
    ],
    calc(v) { return Math.max(-10, Math.min(50, sumSel(this.inputs, v))); },
    weeks(score) { return r1(24 + 0.4 * clamp(score, -10, 50)); },
    band(t, v) {
      if (!Number.isFinite(parseFloat(t))) t = this.calc(v); t = num(t); /* number only, so band text stays plain */
      const miss = missing(this.inputs, v);
      if (miss.length) return 'Incomplete: ' + miss.length + ' of 12 items not scored (' + miss.slice(0, 3).join('; ') + (miss.length > 3 ? '; …' : '') + ')';
      const s = clampInt(t, -10, 50), w = this.weeks(s);
      return 'New Ballard score ' + s + ' → about ' + w + ' weeks of gestation (± 2 weeks). Most accurate at 12–20 h of age (within 96 h; within 12 h if < 26 weeks). Prefer early ultrasound dating when available.';
    },
    src: 'Ballard JL et al. New Ballard Score, expanded to include extremely premature infants. J Pediatr 1991;119(3):417-23, PMID 1880657. Maturity rating: score −10 = 20 weeks … 50 = 44 weeks, 2 weeks per 5 points. Item pictures are in the paper (not reproduced here).'
  };

  return { HollidaySegar, PEWS, Downes, Silverman, BSA, Schwartz, Dehydration, PGCS, ETT, APLSWeight, Ballard };
})();

if (typeof module !== 'undefined') module.exports = { PAEDS_CALC };
