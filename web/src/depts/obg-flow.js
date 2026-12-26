/* ===== OBG workflow screens (W4): ANC visit planner, WHO Labour Care Guide, PPH bundle, delivery record =====
   Plain data, no DOM, no network. Reviewed by Sriram (and an OBG PG) in docs/review/W4-obg-flow.md before merge.
   Every item carries `src`. Items I could not confirm against the primary document in this session carry
   `verify: true` and a numbered question (F1, F2 ...) in the review doc. Doses are only quoted where they match
   OBG_DATA.formulary (`formularyId` names the entry) or a cited guideline.
   Alert objects (LCG): an item is in alert if ANY listed condition holds
   (lt / lte / gt / gte against a number, or `in` for a select value). */
const OBG_FLOW = {

  /* ---------------------------------------------------------------- Antenatal care */
  anc: {
    src: 'MoHFW Guidelines for Antenatal Care and Skilled Attendance at Birth by ANMs/LHVs/SNs (2010); ICMR-DHR Standard Treatment Workflow: Ante-natal management of normal pregnancy (Dec 2025); PMSMA operational guidelines (MoHFW 2016); WHO Recommendations on antenatal care for a positive pregnancy experience (2016); MoHFW National guidelines for diagnosis & management of GDM (2018)',
    defaultSchedule: 'india',
    /* Pregnancy register limits (W4 Session B fix round, Lead): an active pregnancy beyond `max` weeks today, or before 0,
       is refused as a dating error; at `postTerm` weeks or more the register warns. */
    gaLimitsWk: { postTerm: 42, max: 45 },
    gaLimitsSrc: 'WHO ICD-11 / ACOG post-term ≥42+0 wk',
    /* Usual cycle length accepted for LMP dating: the same range OBG_CALC.EDD uses (it clamps to 20–60 days), so the
       form refuses what the calculator would silently change. */
    cycleDays: { min: 20, max: 60 },
    cycleDaysSrc: 'Matches the cycle range of OBG_CALC.EDD (cycle-length adjustment, Williams Obstetrics 26th ed)',
    schedules: {
      india: {
        name: 'India (MoHFW): minimum 4 ANC visits',
        src: 'MoHFW ANC & Skilled Attendance at Birth guidelines (2010): 1st within 12 wk, 2nd 14–26 wk, 3rd 28–34 wk, 4th 36 wk–term; ICMR-DHR STW Ante-natal management of normal pregnancy (Dec 2025) lists 3rd 28–34 wk and 4th 36–40 wk. PMSMA (9th of every month) adds at least one doctor check-up in the 2nd/3rd trimester.',
        contacts: [
          { id: 'in1', label: '1st visit (registration)', fromWk: 0, toWk: 12, src: 'MoHFW 2010; ICMR STW 2025 ("preferably in first trimester")' },
          { id: 'in2', label: '2nd visit', fromWk: 14, toWk: 26, src: 'MoHFW 2010 (ICMR STW 2025 says "second trimester" without weeks)', verify: true },
          { id: 'in3', label: '3rd visit', fromWk: 28, toWk: 34, src: 'MoHFW 2010; ICMR STW 2025' },
          { id: 'in4', label: '4th visit', fromWk: 36, toWk: 40, src: 'MoHFW 2010 ("36 weeks to term"); ICMR STW 2025 (36–40 wk)' }
        ]
      },
      who2016: {
        name: 'WHO 2016: 8 ANC contacts',
        src: 'WHO Recommendations on antenatal care for a positive pregnancy experience (2016), rec. E.7: first contact up to 12 wk, then 20, 26, 30, 34, 36, 38, 40 wk. fromWk/toWk are the window in which each contact falls due (app convention); targetWk is the WHO week.',
        contacts: [
          { id: 'w1', label: 'Contact 1', targetWk: 12, fromWk: 0, toWk: 12, src: 'WHO ANC 2016' },
          { id: 'w2', label: 'Contact 2', targetWk: 20, fromWk: 13, toWk: 20, src: 'WHO ANC 2016' },
          { id: 'w3', label: 'Contact 3', targetWk: 26, fromWk: 21, toWk: 26, src: 'WHO ANC 2016' },
          { id: 'w4', label: 'Contact 4', targetWk: 30, fromWk: 27, toWk: 30, src: 'WHO ANC 2016' },
          { id: 'w5', label: 'Contact 5', targetWk: 34, fromWk: 31, toWk: 34, src: 'WHO ANC 2016' },
          { id: 'w6', label: 'Contact 6', targetWk: 36, fromWk: 35, toWk: 36, src: 'WHO ANC 2016' },
          { id: 'w7', label: 'Contact 7', targetWk: 38, fromWk: 37, toWk: 38, src: 'WHO ANC 2016' },
          { id: 'w8', label: 'Contact 8', targetWk: 40, fromWk: 39, toWk: 40, src: 'WHO ANC 2016' }
        ]
      }
    },
    /* when: 'every' = each visit (inside fromWk–toWk if given); 'first' = booking visit; 'once' = once inside the window */
    checks: [
      { id: 'bp', label: 'Blood pressure', when: 'every', src: 'MoHFW ANC 2010; WHO ANC 2016' },
      { id: 'wt', label: 'Weight', when: 'every', src: 'MoHFW ANC 2010' },
      { id: 'uprot', label: 'Urine albumin (protein)', when: 'every', src: 'ICMR STW 2025 (urine albumin each visit); MoHFW ANC 2010' },
      { id: 'hb', label: 'Haemoglobin', when: 'every', src: 'ICMR STW 2025 (Hb at visits 1–4); MoHFW Anemia Mukt Bharat 2018' },
      { id: 'bgrh', label: 'Blood group and Rh type', when: 'first', src: 'ICMR STW 2025 (visit 1, essential)' },
      { id: 'urm', label: 'Urine routine & microscopy', when: 'first', src: 'ICMR STW 2025 (visit 1, essential)' },
      { id: 'hiv', label: 'HIV screening', when: 'first', src: 'ICMR STW 2025 (visit 1); NACO national EMTCT guidance' },
      { id: 'syph', label: 'Syphilis screening (VDRL / RPR / point-of-care test)', when: 'first', src: 'ICMR STW 2025 (visit 1); WHO ANC 2016' },
      { id: 'hbsag', label: 'HBsAg screening', when: 'first', src: 'ICMR STW 2025 (visit 1, "desirable"); MoHFW National Viral Hepatitis Control Programme operational guidelines (2018) — universal antenatal screening', verify: true },
      { id: 'ogtt1', label: 'GDM test: 75 g oral glucose, 2-h plasma glucose (≥ 140 mg/dL = GDM), fasting or not', when: 'first', src: 'MoHFW National guidelines for diagnosis & management of GDM (2018): "first testing during first antenatal contact as early as possible"' },
      { id: 'ogtt2', label: 'Repeat GDM test (75 g, 2-h ≥ 140 mg/dL) if the first was negative', when: 'once', fromWk: 24, toWk: 28, src: 'MoHFW GDM guideline 2018: "second testing during 24–28 weeks of pregnancy if the first test is negative"' },
      { id: 'usg1', label: 'Dating / first-trimester (NT) scan', when: 'once', fromWk: 11, toWk: 14, src: 'WHO ANC 2016 (one ultrasound before 24 wk); ICMR STW 2025 (visit 1 aneuploidy USG optional); ISUOG first-trimester practice guideline (11+0 to 13+6 wk)', verify: true },
      { id: 'usg2', label: 'Anomaly scan (Level II)', when: 'once', fromWk: 18, toWk: 20, src: 'ICMR STW 2025 (Level II USG 18–20 wk). ISUOG mid-trimester guideline uses 18–22 wk — see review doc', verify: true },
      { id: 'td1', label: 'Td dose 1 (or a single booster if vaccinated within the last 3 years)', when: 'first', src: 'ICMR STW 2025; MoHFW Td for pregnant women (Universal Immunization Programme, 2018 switch from TT to Td)' },
      { id: 'td2', label: 'Td dose 2 (at least 4 weeks after dose 1)', when: 'once', src: 'ICMR STW 2025 ("at least four weeks after first dose")' },
      { id: 'fa', label: 'Folic acid 400 micrograms daily', when: 'every', fromWk: 0, toWk: 12, formularyId: 'o_fa', src: 'ICMR STW 2025 (folic acid from visit 1); OBG_DATA.formulary' },
      { id: 'ifa', label: 'IFA: 1 tablet daily (2 daily if Hb < 11 g/dL), for 180 days in pregnancy', when: 'every', fromWk: 14, formularyId: 'o_ifa', src: 'MoHFW Anemia Mukt Bharat 2018 (from 14–16 wk); ICMR STW 2025 (once if Hb > 11, twice if Hb < 11)' },
      { id: 'ca', label: 'Calcium 500 mg elemental twice daily (not with IFA)', when: 'every', fromWk: 14, formularyId: 'o_ca', src: 'MoHFW National guidelines for calcium supplementation during pregnancy and lactation (2014); OBG_DATA.formulary' },
      { id: 'deworm', label: 'Deworming: albendazole 400 mg single dose (2nd trimester)', when: 'once', fromWk: 14, toWk: 26, src: 'ICMR STW 2025 (visit 2: single dose albendazole 400 mg); MoHFW Anemia Mukt Bharat 2018 (after the first trimester)' },
      { id: 'sfh', label: 'Fundal height (abdominal examination)', when: 'every', fromWk: 12, src: 'MoHFW ANC 2010 (abdominal palpation after the first trimester)', verify: true },
      { id: 'fhr', label: 'Fetal heart rate', when: 'every', fromWk: 20, src: 'MoHFW ANC 2010 (fetal heart sounds from the second half of pregnancy)', verify: true },
      { id: 'fm', label: 'Ask about fetal movements', when: 'every', fromWk: 28, src: 'ICMR STW 2025 (decreased / absent movements after 28 wk is a danger sign)' },
      { id: 'pv', label: 'Pelvic assessment (PV) at the 4th visit', when: 'once', fromWk: 37, toWk: 40, src: 'PMSMA operational guidelines (MoHFW 2016): "4th ANC visit (37 weeks or more)"' },
      { id: 'bpcr', label: 'Birth preparedness & complication readiness (place of delivery, transport 102/108, money, blood donor, JSY/JSSK)', when: 'every', src: 'MoHFW ANC 2010; WHO MCPC (2nd ed 2017)' }
    ],
    /* Visit flags (W4 Session B, Lead): standard definitions; record-only fields stay unflagged. */
    alerts: [
      { field: 'sbp', alert: { gte: 140 }, text: 'Systolic BP ≥140 mmHg: hypertension in pregnancy, repeat and assess for pre-eclampsia', src: 'ACOG Practice Bulletin 222 (2020); NICE NG133 (2019); ISSHP 2021 (≥140/90 mmHg)' },
      { field: 'dbp', alert: { gte: 90 }, text: 'Diastolic BP ≥90 mmHg: hypertension in pregnancy, repeat and assess for pre-eclampsia', src: 'ACOG Practice Bulletin 222 (2020); NICE NG133 (2019); ISSHP 2021 (≥140/90 mmHg)' },
      { field: 'hb', alert: { lt: 11 }, text: 'Hb below 11 g/dL: anaemia in pregnancy', src: 'WHO. Haemoglobin concentrations for the diagnosis of anaemia (2011): pregnancy <11.0 g/dL; MoHFW Anemia Mukt Bharat 2018' }
    ],
    dangerSigns: [
      { id: 'bleed', label: 'Vaginal bleeding', src: 'ICMR STW 2025; WHO MCPC 2017' },
      { id: 'headache', label: 'Severe headache or blurred vision', src: 'ICMR STW 2025' },
      { id: 'fits', label: 'Convulsions (fits)', src: 'ICMR STW 2025' },
      { id: 'fm', label: 'Reduced or absent fetal movements (after 28 weeks)', src: 'ICMR STW 2025' },
      { id: 'leak', label: 'Leaking watery fluid per vaginum', src: 'ICMR STW 2025' },
      { id: 'fever', label: 'Fever', src: 'ICMR STW 2025' },
      { id: 'pain', label: 'Severe abdominal pain', src: 'WHO MCPC 2017' },
      { id: 'breath', label: 'Breathlessness or palpitations', src: 'ICMR STW 2025' },
      { id: 'vomit', label: 'Persistent vomiting', src: 'ICMR STW 2025' },
      { id: 'urine', label: 'Reduced urine or burning on passing urine', src: 'ICMR STW 2025' },
      { id: 'itch', label: 'Generalised itching', src: 'ICMR STW 2025' },
      { id: 'disch', label: 'Abnormal vaginal discharge', src: 'ICMR STW 2025' }
    ]
  },

  /* ---------------------------------------------------------------- WHO Labour Care Guide */
  lcg: {
    src: 'WHO Labour Care Guide: user\'s manual (Geneva: WHO 2020, ISBN 9789240017566) — alert column of the LCG form; active first stage from 5 cm.',
    activeFromCm: 5,
    fullDilatationCm: 10, /* second stage starts at full dilatation (10 cm) — WHO LCG 2020 user's manual */
    fields: [
      /* Section 2: supportive care (Y = yes, N = no, D = declined; alert N) */
      { id: 'companion', label: 'Companion', section: 'support', type: 'select', options: [['Y', 'Yes'], ['N', 'No'], ['D', 'Declined']], alert: { in: ['N'] }, alertText: 'No companion: offer a companion of her choice', src: 'WHO LCG manual 2020' },
      { id: 'painRelief', label: 'Pain relief', section: 'support', type: 'select', options: [['Y', 'Yes'], ['N', 'No'], ['D', 'Declined']], alert: { in: ['N'] }, alertText: 'No pain relief: offer pain relief', src: 'WHO LCG manual 2020' },
      { id: 'oralFluid', label: 'Oral fluid', section: 'support', type: 'select', options: [['Y', 'Yes'], ['N', 'No'], ['D', 'Declined']], alert: { in: ['N'] }, alertText: 'No oral fluid: encourage oral fluids', src: 'WHO LCG manual 2020' },
      { id: 'posture', label: 'Posture', section: 'support', type: 'select', options: [['SP', 'Supine'], ['MO', 'Mobile (any non-supine)']], alert: { in: ['SP'] }, alertText: 'Supine: encourage mobility / upright position', src: 'WHO LCG manual 2020' },
      /* Section 3: care of the baby */
      { id: 'fhr', label: 'Baseline FHR', section: 'baby', type: 'num', unit: 'bpm', alert: { lt: 110, gte: 160 }, alertText: 'FHR < 110 or ≥ 160: alert senior provider', src: 'WHO LCG manual 2020' },
      { id: 'fhrDecel', label: 'FHR deceleration', section: 'baby', type: 'select', options: [['N', 'None'], ['E', 'Early'], ['L', 'Late'], ['V', 'Variable']], alert: { in: ['L'] }, alertText: 'Late decelerations: alert senior provider', src: 'WHO LCG manual 2020' },
      { id: 'liquor', label: 'Amniotic fluid', section: 'baby', type: 'select', options: [['I', 'Intact'], ['C', 'Clear'], ['M+', 'Meconium + (non-significant)'], ['M++', 'Meconium ++ (medium)'], ['M+++', 'Meconium +++ (thick)'], ['B', 'Blood-stained']], alert: { in: ['M+++', 'B'] }, alertText: 'Thick meconium or blood-stained liquor', src: 'WHO LCG manual 2020' },
      { id: 'position', label: 'Fetal position', section: 'baby', type: 'select', options: [['A', 'Occiput anterior'], ['P', 'Occiput posterior'], ['T', 'Occiput transverse']], alert: { in: ['P', 'T'] }, alertText: 'Posterior or transverse: alert senior provider', src: 'WHO LCG manual 2020' },
      { id: 'caput', label: 'Caput', section: 'baby', type: 'select', options: [['0', 'None'], ['+', '+'], ['++', '++'], ['+++', '+++']], alert: { in: ['+++'] }, alertText: 'Caput +++', src: 'WHO LCG manual 2020' },
      { id: 'moulding', label: 'Moulding', section: 'baby', type: 'select', options: [['0', 'None'], ['+', '+'], ['++', '++'], ['+++', '+++']], alert: { in: ['+++'] }, alertText: 'Moulding +++', src: 'WHO LCG manual 2020' },
      /* Section 4: care of the woman */
      { id: 'pulse', label: 'Pulse', section: 'woman', type: 'num', unit: '/min', alert: { lt: 60, gte: 120 }, alertText: 'Pulse < 60 or ≥ 120', src: 'WHO LCG manual 2020' },
      { id: 'sbp', label: 'Systolic BP', section: 'woman', type: 'num', unit: 'mmHg', alert: { lt: 80, gte: 140 }, alertText: 'Systolic < 80 or ≥ 140', src: 'WHO LCG manual 2020' },
      { id: 'dbp', label: 'Diastolic BP', section: 'woman', type: 'num', unit: 'mmHg', alert: { gte: 90 }, alertText: 'Diastolic ≥ 90', src: 'WHO LCG manual 2020' },
      { id: 'temp', label: 'Temperature', section: 'woman', type: 'num', unit: '°C', alert: { lt: 35.0, gte: 37.5 }, alertText: 'Temperature < 35.0 or ≥ 37.5 °C', src: 'WHO LCG manual 2020' },
      { id: 'urineProtein', label: 'Urine protein', section: 'woman', type: 'select', options: [['0', 'Negative'], ['tr', 'Trace'], ['+', '+'], ['++', '++'], ['+++', '+++']], alert: { in: ['++', '+++'] }, alertText: 'Protein ≥ 2+ (P++)', src: 'WHO LCG manual 2020 (alert P++)' },
      { id: 'urineAcetone', label: 'Urine acetone', section: 'woman', type: 'select', options: [['0', 'Negative'], ['tr', 'Trace'], ['+', '+'], ['++', '++'], ['+++', '+++']], alert: { in: ['++', '+++'] }, alertText: 'Acetone ≥ 2+ (A++)', src: 'WHO LCG manual 2020 (alert A++)' },
      /* Section 5: labour progress */
      { id: 'contractions', label: 'Contractions per 10 min', section: 'labour', type: 'num', unit: '/10 min', alert: { lte: 2, gt: 5 }, alertText: '≤ 2 or > 5 contractions in 10 min', src: 'WHO LCG manual 2020' },
      { id: 'contractionSec', label: 'Duration of contractions', section: 'labour', type: 'num', unit: 's', alert: { lt: 20, gt: 60 }, alertText: 'Contractions < 20 s or > 60 s', src: 'WHO LCG manual 2020' },
      { id: 'cervix', label: 'Cervix', section: 'labour', type: 'num', unit: 'cm', src: 'WHO LCG manual 2020 (alert is time-based: see cervixAlertHours)' },
      { id: 'descent', label: 'Descent (fifths palpable)', section: 'labour', type: 'select', options: [['5', '5/5'], ['4', '4/5'], ['3', '3/5'], ['2', '2/5'], ['1', '1/5'], ['0', '0/5']], src: 'WHO LCG manual 2020 (no alert threshold)' },
      /* Section 6: medication */
      { id: 'oxytocinUL', label: 'Oxytocin', section: 'meds', type: 'num', unit: 'U/L', src: 'WHO LCG manual 2020 (record only)' },
      { id: 'oxytocinDrops', label: 'Oxytocin rate', section: 'meds', type: 'num', unit: 'drops/min', src: 'WHO LCG manual 2020 (record only)' },
      { id: 'medicine', label: 'Medicine', section: 'meds', type: 'text', src: 'WHO LCG manual 2020 (record only)' },
      { id: 'ivFluids', label: 'IV fluids', section: 'meds', type: 'select', options: [['Y', 'Yes'], ['N', 'No']], src: 'WHO LCG manual 2020 (record only)' }
    ],
    /* Alert if the cervix has stayed at this dilatation for ≥ the given hours */
    cervixAlertHours: { 5: 6, 6: 5, 7: 3, 8: 2.5, 9: 2 },
    cervixAlertSrc: 'WHO LCG manual 2020 / LCG form: 5 cm ≥ 6 h, 6 cm ≥ 5 h, 7 cm ≥ 3 h, 8 cm ≥ 2.5 h, 9 cm ≥ 2 h',
    /* Alert if the second stage lasts ≥ these hours */
    secondStageAlertHours: { nullip: 3, multip: 2 },
    secondStageSrc: 'WHO LCG manual 2020: second stage alert ≥ 3 h nulliparous, ≥ 2 h multiparous',
    /* Assessment intervals while values are normal (minutes); for reminders only */
    intervalsMin: { fhrFirst: 30, fhrSecond: 5, contractionsFirst: 30, contractionsSecond: 5, vitals: 240, cervix: 240, urine: 240 },
    intervalsSrc: 'WHO LCG manual 2020: FHR and contractions every 30 min (1st stage) / 5 min (2nd stage); pulse, BP, temperature, cervix, urine every 4 h when normal',
    intervalsVerify: true
  },

  /* ---------------------------------------------------------------- Postpartum haemorrhage */
  pph: {
    src: 'WHO, FIGO, ICM Consolidated guidelines for the prevention, diagnosis and treatment of postpartum haemorrhage (2025); Papageorghiou AT et al. Lancet Glob Health 2025;13(11):e1796-8 (doi:10.1016/S2214-109X(25)00404-8); E-MOTIVE: Gallos I et al. N Engl J Med 2023;389(1):11-21, PMID 37158447 (doi:10.1056/NEJMoa2303966); WHO Recommendations for prevention and treatment of PPH (2012); WHO Recommendation on tranexamic acid for the treatment of PPH (2017); WOMAN trial Lancet 2017, PMID 28456509; RCOG Green-top 52 (2017), PMID 27981719',
    triggerMl: 500,
    earlyTriggerMl: 300,
    triggerSrc: 'Traditional WHO definition: ≥ 500 mL within 24 h of vaginal birth. WHO/FIGO/ICM 2025: start the first-response bundle at objectively measured blood loss ≥ 300 mL with ANY abnormal haemodynamic sign, or ≥ 500 mL, whichever comes first, within 24 h of birth (particular vigilance in the first 2 h). E-MOTIVE used a calibrated drape.',
    /* WHO 2025 abnormal haemodynamic signs (strict inequalities as published) */
    vitalsAlert: { pulse_gt: 100, sbp_lt: 100, dbp_lt: 60, shockIndex_gt: 1 },
    vitalsAlertSrc: 'WHO/FIGO/ICM Consolidated PPH guidelines 2025: pulse > 100 bpm, shock index > 1, systolic BP < 100 mmHg or diastolic BP < 60 mmHg (any one). Consistent with OBG_CALC.ShockIndex band "> 1.0: significant blood loss likely".',
    steps: [
      /* detect */
      { id: 'drape', label: 'Measure blood loss objectively (calibrated drape) from birth', group: 'detect', timed: false, src: 'E-MOTIVE (PMID 37158447); WHO 2025 consolidated PPH guidelines' },
      { id: 'diagnose', label: 'PPH diagnosed: ≥ 300 mL + abnormal vital sign, or ≥ 500 mL', group: 'detect', timed: true, src: 'WHO 2025 consolidated PPH guidelines' },
      /* first response */
      { id: 'help', label: 'Call for help; note the time', group: 'first', timed: true, src: 'WHO MCPC (2nd ed 2017); RCOG GTG 52' },
      { id: 'iv', label: 'Two large-bore IV lines; send blood for Hb, grouping & cross-match, clotting', group: 'first', timed: false, src: 'RCOG GTG 52 (PMID 27981719); WHO MCPC 2017' },
      { id: 'bladder', label: 'Empty the bladder (catheter)', group: 'first', timed: false, src: 'WHO MCPC 2017; RCOG GTG 52' },
      /* E-MOTIVE / MOTIVE bundle */
      { id: 'massage', label: 'M — Uterine massage', group: 'bundle', timed: true, src: 'E-MOTIVE (PMID 37158447); WHO 2012 PPH rec.; WHO 2025' },
      { id: 'oxytocic', label: 'O — Oxytocic: oxytocin 10 IU IV slowly or IM, then 20 IU in 1 L crystalloid at 60 drops/min', group: 'bundle', timed: true, formularyId: 'o_oxy', src: 'WHO 2012 PPH recommendations (oxytocin first choice); dose as OBG_DATA.formulary o_oxy (WHO 2012/2018; WHO MCPC 2017)' },
      { id: 'txa', label: 'T — Tranexamic acid 1 g IV over 10 min, within 3 h of birth', group: 'bundle', timed: true, withinMin: 180, formularyId: 'o_txapph', src: 'WHO Recommendation on TXA for PPH 2017; WOMAN trial (PMID 28456509); OBG_DATA.formulary o_txapph' },
      { id: 'txa2', label: 'Tranexamic acid second 1 g IV if bleeding continues after 30 min or restarts within 24 h', group: 'bundle', timed: true, formularyId: 'o_txapph', src: 'WHO TXA recommendation 2017; WOMAN trial (PMID 28456509)' },
      { id: 'fluids', label: 'I — IV fluids: isotonic crystalloid', group: 'bundle', timed: true, src: 'WHO 2012 PPH rec. (isotonic crystalloids preferred to colloids); E-MOTIVE' },
      { id: 'exam', label: 'V — Examine: placenta complete? genital tract tears? (4 Ts: tone, trauma, tissue, thrombin)', group: 'bundle', timed: false, src: 'E-MOTIVE (PMID 37158447); RCOG GTG 52' },
      { id: 'escalate', label: 'E — Escalate if bleeding continues', group: 'bundle', timed: true, src: 'E-MOTIVE (PMID 37158447); WHO 2025' },
      /* escalation */
      { id: 'bimanual', label: 'Bimanual uterine compression', group: 'escalate', timed: true, src: 'WHO 2012 PPH rec. (temporising measure)' },
      { id: 'aortic', label: 'External aortic compression', group: 'escalate', timed: false, src: 'WHO 2012 PPH rec. (temporising measure)' },
      { id: 'mer', label: 'Methylergometrine 0.2 mg IM or slow IV (not in hypertension / heart disease); max 1 mg total', group: 'escalate', timed: true, formularyId: 'o_mer', src: 'WHO MCPC 2017; RCOG GTG 52; OBG_DATA.formulary o_mer' },
      { id: 'carboprost', label: 'Carboprost 250 micrograms deep IM every 15 min, max 8 doses (2 mg); avoid in asthma', group: 'escalate', timed: true, formularyId: 'o_15m', src: 'RCOG GTG 52 (PMID 27981719); OBG_DATA.formulary o_15m' },
      { id: 'miso', label: 'Misoprostol 800 micrograms sublingually', group: 'escalate', timed: true, formularyId: 'o_miso', src: 'WHO 2012 PPH rec.; OBG_DATA.formulary o_miso' },
      { id: 'mrp', label: 'Retained placenta: manual removal + single-dose prophylactic antibiotic', group: 'escalate', timed: true, src: 'WHO 2012 PPH rec. (single dose ampicillin or first-generation cephalosporin)' },
      { id: 'repair', label: 'Repair genital tract trauma', group: 'escalate', timed: true, src: 'RCOG GTG 52; WHO MCPC 2017' },
      { id: 'nasg', label: 'Non-pneumatic anti-shock garment (NASG) while awaiting care / transfer', group: 'escalate', timed: true, src: 'WHO 2012 PPH rec.' },
      { id: 'ubt', label: 'Uterine balloon tamponade (refractory atonic PPH after vaginal birth)', group: 'escalate', timed: true, src: 'WHO Recommendation on uterine balloon tamponade for the treatment of PPH (2021)' },
      { id: 'blood', label: 'Blood and blood products (major haemorrhage protocol)', group: 'escalate', timed: true, src: 'RCOG GTG 52 (PMID 27981719)' },
      /* refractory */
      { id: 'theatre', label: 'Shift to theatre (examination under anaesthesia)', group: 'refractory', timed: true, src: 'RCOG GTG 52; WHO 2012 PPH rec.' },
      { id: 'compression', label: 'Uterine compression sutures (e.g. B-Lynch)', group: 'refractory', timed: true, src: 'RCOG GTG 52; WHO 2012 PPH rec. (conservative surgery first)' },
      { id: 'devasc', label: 'Devascularisation: uterine / internal iliac artery ligation (or embolisation where available)', group: 'refractory', timed: true, src: 'RCOG GTG 52; WHO 2012 PPH rec.' },
      { id: 'hyst', label: 'Hysterectomy (subtotal or total)', group: 'refractory', timed: true, src: 'RCOG GTG 52; WHO 2012 PPH rec.' }
    ]
  },

  /* ---------------------------------------------------------------- Delivery record */
  delivery: {
    src: 'WHO Recommendations: intrapartum care for a positive childbirth experience (2018); WHO Recommendations for prevention and treatment of PPH (2012) and uterotonics update (2018); WHO Guideline: delayed umbilical cord clamping (2014); WHO ICD-10 definitions (birth weight); RCOG Green-top 29 (perineal tears, 2015)',
    outcome: [['live', 'Live birth'], ['sbFresh', 'Stillbirth — fresh'], ['sbMacerated', 'Stillbirth — macerated']],
    outcomeSrc: 'WHO ICD-10/ICD-11 and Every Newborn Action Plan: stillbirth = baby born with no signs of life at ≥ 28 weeks (WHO international comparison); India HMIS records fresh vs macerated',
    sex: [['M', 'Male'], ['F', 'Female'], ['I', 'Indeterminate (DSD — do not assign)']],
    sexSrc: 'Standard birth record; indeterminate genitalia: do not assign sex until assessed (Nelson Textbook of Pediatrics, DSD chapter)',
    placenta: [['complete', 'Complete (membranes complete)'], ['incomplete', 'Incomplete'], ['manual', 'Manual removal']],
    placentaSrc: 'WHO MCPC 2017; WHO 2012 PPH rec. (manual removal of retained placenta)',
    episiotomy: [['none', 'None'], ['mediolateral', 'Right mediolateral'], ['other', 'Other']],
    episiotomySrc: 'WHO intrapartum care 2018 (routine or liberal episiotomy NOT recommended); mediolateral is the recommended technique when needed (WHO MCPC 2017; RCOG GTG 29)',
    perineum: [['intact', 'Intact'], ['1', '1st degree'], ['2', '2nd degree'], ['3a', '3a'], ['3b', '3b'], ['3c', '3c'], ['4', '4th degree']],
    perineumSrc: 'RCOG Green-top 29 Third- and fourth-degree perineal tears (2015), Sultan classification',
    amtsl: [
      { id: 'uterotonic', label: 'Uterotonic within 1 min of birth: oxytocin 10 IU IM (or IV)', formularyId: 'o_oxy', src: 'WHO PPH recommendations 2012; WHO uterotonics for PPH prevention 2018; OBG_DATA.formulary o_oxy' },
      { id: 'dcc', label: 'Delayed cord clamping: not earlier than 1 min (1–3 min) after birth', src: 'WHO Guideline: delayed umbilical cord clamping (2014); WHO 2012 PPH rec.' },
      { id: 'cct', label: 'Controlled cord traction (skilled attendant)', src: 'WHO 2012 PPH rec. (CCT recommended where skilled birth attendants are available)' },
      { id: 'tone', label: 'Abdominal palpation of uterine tone after birth (every 15 min for 2 h)', src: 'WHO 2012 PPH rec. (postpartum tone assessment for all women); WHO MCPC 2017 for frequency', verify: true }
    ],
    lowBirthWeightG: 2500,
    birthWeightBands: [
      { id: 'elbw', label: 'Extremely low birth weight', maxG: 999, src: 'WHO ICD-10 (< 1000 g)' },
      { id: 'vlbw', label: 'Very low birth weight', minG: 1000, maxG: 1499, src: 'WHO ICD-10 (< 1500 g)' },
      { id: 'lbw', label: 'Low birth weight', minG: 1500, maxG: 2499, src: 'WHO ICD-10 (< 2500 g)' },
      { id: 'normal', label: 'Normal birth weight', minG: 2500, maxG: 3999, src: 'WHO ICD-10' },
      { id: 'macro', label: 'Macrosomia', minG: 4000, src: 'ACOG Practice Bulletin 216 Macrosomia (2020): ≥ 4000 g or ≥ 4500 g depending on use', verify: true }
    ]
  }
};

if (typeof module !== 'undefined') module.exports = { OBG_FLOW };
