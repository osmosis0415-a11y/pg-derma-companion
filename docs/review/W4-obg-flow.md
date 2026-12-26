# W4 OBG workflow screens: clinical values review

**For:** Sriram, and the OBG PG who checks it. **File:** `web/src/depts/obg-flow.js` (`OBG_FLOW`). **Test:** `node web/test/obg-flow.test.js` (ALL PASS).

**What this covers:** the values behind four screens: the ANC visit planner, the WHO Labour Care Guide (LCG), the PPH bundle checklist and the delivery record.

**Counts:** 2 ANC schedules (India 4 visits, WHO 8 contacts), 24 ANC checks, 12 danger signs, 24 LCG fields (18 with alert thresholds) plus cervix and second-stage time alerts, 26 PPH steps, 5 delivery pick-lists, 4 AMTSL items, 5 birth-weight bands.

**How to read this**
- Each row gives its source. Rows marked **verify** are values I could not check against the original document in this session. Each one has a question at the end (F1 onwards).
- Drug doses are copied from the existing OBG formulary (`obg-data.js`, already in review as W4-obg.md). The "Formulary" column names the entry, so the two files cannot drift apart without the test failing.
- Nothing here is Verified. Only you mark items Verified.

**Sources checked in this session**
- WHO Labour Care Guide user's manual (2020, ISBN 9789240017566), and the LCG form as printed in the FOGSI brochure.
- WHO/FIGO/ICM *Consolidated guidelines for the prevention, diagnosis and treatment of PPH* (2025): the recommendation text, read through the BIGG-Rec database, and the WHO news release of 5 Oct 2025.
- E-MOTIVE trial (PubMed): Gallos I et al., N Engl J Med 2023;389(1):11-21, PMID 37158447, doi:10.1056/NEJMoa2303966.
- WOMAN trial (PubMed): Lancet 2017, PMID 28456509, doi:10.1016/S0140-6736(17)30638-4.
- MoHFW *Diagnosis & Management of GDM: Technical and Operational Guidelines* (2018).
- ICMR-DHR *Standard Treatment Workflow: Ante-natal management of normal pregnancy* (Dec 2025).
- PMSMA operational guidelines (MoHFW).

---

## 1. ANC schedules

### India (MoHFW): minimum 4 visits (the default schedule)

| Visit | Weeks | Source |
|---|---|---|
| 1st (registration) | 0–12 | MoHFW ANC & Skilled Attendance at Birth guidelines (2010); ICMR STW 2025 ("preferably first trimester") |
| 2nd | 14–26 | MoHFW 2010. **verify** (F1): ICMR STW 2025 says only "second trimester" |
| 3rd | 28–34 | MoHFW 2010; ICMR STW 2025 |
| 4th | 36–40 | MoHFW 2010 ("36 weeks to term"); ICMR STW 2025 ("36–40 weeks") |

PMSMA: on the 9th of every month (or the next working day), every woman in the 2nd or 3rd trimester gets at least one check-up by a doctor.

### WHO 2016: 8 contacts

The window ("due between") is an app convention. WHO gives only the target week.

| Contact | Target week | Due between | Source |
|---|---|---|---|
| 1 | 12 | 0–12 | WHO ANC recommendations 2016 (rec. E.7) |
| 2 | 20 | 13–20 | same |
| 3 | 26 | 21–26 | same |
| 4 | 30 | 27–30 | same |
| 5 | 34 | 31–34 | same |
| 6 | 36 | 35–36 | same |
| 7 | 38 | 37–38 | same |
| 8 | 40 | 39–40 | same |

## 2. ANC checks

When: "every" means at each visit (only within the weeks given, if any); "first" means at the booking visit; "once" means once within the weeks given.

| Check | When | Weeks | Source |
|---|---|---|---|
| Blood pressure | every | – | MoHFW ANC 2010; WHO ANC 2016 |
| Weight | every | – | MoHFW ANC 2010 |
| Urine albumin | every | – | ICMR STW 2025; MoHFW 2010 |
| Haemoglobin | every | – | ICMR STW 2025 (visits 1–4); Anemia Mukt Bharat 2018 |
| Blood group & Rh | first | – | ICMR STW 2025 |
| Urine routine & microscopy | first | – | ICMR STW 2025 |
| HIV | first | – | ICMR STW 2025; NACO EMTCT |
| Syphilis (VDRL / RPR / point-of-care) | first | – | ICMR STW 2025; WHO ANC 2016 |
| HBsAg | first | – | ICMR STW 2025 ("desirable"); NVHCP 2018. **verify** (F2) |
| GDM test: 75 g glucose, 2-h value ≥ 140 mg/dL, fasting or not | first | – | MoHFW GDM guideline 2018 |
| Repeat GDM test if the first was negative | once | 24–28 | MoHFW GDM guideline 2018 |
| Dating / NT scan | once | 11–14 | WHO ANC 2016 (one scan before 24 wk); ISUOG (11+0 to 13+6). **verify** (F3) |
| Anomaly scan (Level II) | once | 18–20 | ICMR STW 2025. ISUOG uses 18–22. **verify** (F4) |
| Td 1 (or a single booster if vaccinated in the last 3 years) | first | – | ICMR STW 2025; UIP Td (2018) |
| Td 2 (at least 4 weeks after Td 1) | once | – | ICMR STW 2025 |
| Folic acid 400 micrograms daily (formulary o_fa) | every | 0–12 | ICMR STW 2025 |
| IFA: 1 tablet daily, 2 daily if Hb < 11 g/dL; 180 days (o_ifa) | every | from 14 | Anemia Mukt Bharat 2018; ICMR STW 2025 |
| Calcium 500 mg twice daily, not with IFA (o_ca) | every | from 14 | MoHFW calcium guidelines 2014 |
| Albendazole 400 mg single dose | once | 14–26 | ICMR STW 2025 (visit 2); Anemia Mukt Bharat 2018 |
| Fundal height | every | from 12 | MoHFW 2010. **verify** (F5) |
| Fetal heart rate | every | from 20 | MoHFW 2010. **verify** (F5) |
| Ask about fetal movements | every | from 28 | ICMR STW 2025 |
| Pelvic assessment (PV) at the 4th visit | once | 37–40 | PMSMA ("4th ANC visit, 37 weeks or more") |
| Birth preparedness (place of birth, 102/108 transport, money, blood donor, JSY/JSSK) | every | – | MoHFW 2010; WHO MCPC 2017 |

### Danger signs (taught at every visit)

Vaginal bleeding; severe headache or blurred vision; convulsions; reduced or absent fetal movements after 28 weeks; leaking fluid; fever; severe abdominal pain (WHO MCPC 2017); breathlessness or palpitations; persistent vomiting; reduced urine or burning on passing urine; generalised itching; abnormal vaginal discharge. Source: ICMR STW 2025, except where another is named.

## 3. WHO Labour Care Guide

Source for every row: **WHO Labour Care Guide user's manual (2020)** and the alert column of the LCG form. The guide starts in the active first stage, at **5 cm**. A row is in alert if **any** of its conditions is met.

| Section | Item | Codes / unit | Alert |
|---|---|---|---|
| Supportive care | Companion | Y / N / D (declined) | N |
| | Pain relief | Y / N / D | N |
| | Oral fluid | Y / N / D | N |
| | Posture | SP supine / MO mobile | SP |
| Baby | Baseline FHR | bpm | < 110 or ≥ 160 |
| | FHR deceleration | N none / E early / L late / V variable | L |
| | Amniotic fluid | I intact / C clear / M+ / M++ / M+++ / B blood | M+++ or B |
| | Fetal position | A anterior / P posterior / T transverse | P or T |
| | Caput | 0 / + / ++ / +++ | +++ |
| | Moulding | 0 / + / ++ / +++ | +++ |
| Woman | Pulse | /min | < 60 or ≥ 120 |
| | Systolic BP | mmHg | < 80 or ≥ 140 |
| | Diastolic BP | mmHg | ≥ 90 |
| | Temperature | °C | < 35.0 or ≥ 37.5 |
| | Urine protein | neg / trace / + / ++ / +++ | ++ or more |
| | Urine acetone | neg / trace / + / ++ / +++ | ++ or more |
| Labour | Contractions | per 10 min | ≤ 2 or > 5 |
| | Duration of contractions | seconds | < 20 or > 60 |
| | Cervix | cm | time-based (table below) |
| | Descent | fifths palpable 5–0 | none |
| Medication | Oxytocin (U/L, drops/min), medicine, IV fluids | – | record only |

**Cervix: alert if no change in dilatation for this long**

| Dilatation | Alert after |
|---|---|
| 5 cm | ≥ 6 h |
| 6 cm | ≥ 5 h |
| 7 cm | ≥ 3 h |
| 8 cm | ≥ 2.5 h |
| 9 cm | ≥ 2 h |

**Second stage alert:** ≥ 3 h in a nulliparous woman, ≥ 2 h in a multiparous woman (manual).

**How often to check, while values are normal** (used only for reminders): FHR and contractions every 30 min in the first stage and every 5 min in the second stage; pulse, BP, temperature, cervix and urine every 4 h. **verify** (F6): pulse frequency.

## 4. PPH

**Diagnosis and trigger**

| Item | Value | Source |
|---|---|---|
| Traditional definition | ≥ 500 mL within 24 h of birth | WHO PPH recommendations 2012 |
| Early trigger (start the bundle) | Measured loss ≥ 300 mL **plus any** abnormal sign below, **or** ≥ 500 mL, whichever comes first, within 24 h; extra vigilance in the first 2 h | WHO/FIGO/ICM consolidated PPH guidelines 2025 |
| Abnormal signs | Pulse > 100; shock index > 1; systolic < 100 mmHg; diastolic < 60 mmHg | WHO/FIGO/ICM 2025 |
| Measurement | Calibrated drape from birth | E-MOTIVE, PMID 37158447 |

The shock index cut-off (> 1) matches the existing shock index calculator, which says "> 1.0: significant blood loss likely".

**Steps** (all copied into the app as a timed checklist; "Timed" means the app records the time)

| Group | Step | Dose (formulary entry) | Timed | Source |
|---|---|---|---|---|
| Detect | Measure blood loss with a calibrated drape | – | no | E-MOTIVE; WHO 2025 |
| Detect | PPH diagnosed (trigger above) | – | yes | WHO 2025 |
| First | Call for help | – | yes | WHO MCPC 2017; RCOG GTG 52 |
| First | Two large-bore IV lines; blood for Hb, cross-match, clotting | – | no | RCOG GTG 52 (PMID 27981719) |
| First | Empty the bladder | – | no | WHO MCPC 2017; RCOG GTG 52 |
| Bundle | M: uterine massage | – | yes | E-MOTIVE; WHO 2012 |
| Bundle | O: oxytocic | Oxytocin 10 IU IV slowly or IM, then 20 IU in 1 L at 60 drops/min (o_oxy) | yes | WHO 2012/2018; WHO MCPC 2017 |
| Bundle | T: tranexamic acid | 1 g IV over 10 min, within 3 h of birth (o_txapph) | yes | WHO TXA 2017; WOMAN, PMID 28456509 |
| Bundle | Second TXA dose | 1 g IV if bleeding continues after 30 min or restarts within 24 h (o_txapph) | yes | WHO TXA 2017; WOMAN |
| Bundle | I: IV fluids | Isotonic crystalloid | yes | WHO 2012 |
| Bundle | V: examination (placenta, genital tract; tone, trauma, tissue, thrombin) | – | no | E-MOTIVE; RCOG GTG 52 |
| Bundle | E: escalate | – | yes | E-MOTIVE; WHO 2025 |
| Escalate | Bimanual uterine compression | – | yes | WHO 2012 |
| Escalate | External aortic compression | – | no | WHO 2012 |
| Escalate | Methylergometrine | 0.2 mg IM or slow IV; maximum 1 mg in total; not in hypertension or heart disease (o_mer) | yes | WHO MCPC 2017; RCOG GTG 52 |
| Escalate | Carboprost | 250 micrograms deep IM every 15 min; maximum 8 doses (2 mg); not in asthma (o_15m) | yes | RCOG GTG 52 |
| Escalate | Misoprostol | 800 micrograms sublingually (o_miso) | yes | WHO 2012 |
| Escalate | Retained placenta: manual removal + single-dose antibiotic | ampicillin or a first-generation cephalosporin (no dose given) | yes | WHO 2012 |
| Escalate | Repair genital tract trauma | – | yes | RCOG GTG 52; WHO MCPC 2017 |
| Escalate | NASG (non-pneumatic anti-shock garment) | – | yes | WHO 2012 |
| Escalate | Uterine balloon tamponade | – | yes | WHO UBT recommendation 2021 |
| Escalate | Blood and blood products | – | yes | RCOG GTG 52 |
| Refractory | Shift to theatre | – | yes | RCOG GTG 52; WHO 2012 |
| Refractory | Compression sutures (B-Lynch) | – | yes | RCOG GTG 52; WHO 2012 |
| Refractory | Uterine / internal iliac ligation (or embolisation) | – | yes | RCOG GTG 52; WHO 2012 |
| Refractory | Hysterectomy | – | yes | RCOG GTG 52; WHO 2012 |

## 5. Delivery record

| List | Options | Source |
|---|---|---|
| Outcome | Live birth; stillbirth, fresh; stillbirth, macerated | WHO ICD-10/ICD-11 (stillbirth ≥ 28 wk for international comparison); India HMIS (F7) |
| Sex | Male; female; indeterminate (do not assign) | Standard birth record; Nelson (DSD chapter) |
| Placenta | Complete; incomplete; manual removal | WHO MCPC 2017; WHO 2012 |
| Episiotomy | None; right mediolateral; other | WHO intrapartum care 2018 (no routine episiotomy); WHO MCPC 2017; RCOG GTG 29 |
| Perineum (extra list) | Intact; 1st; 2nd; 3a; 3b; 3c; 4th degree | RCOG Green-top 29 (2015), Sultan classification |

**AMTSL**

| Item | Source |
|---|---|
| Uterotonic within 1 min of birth: oxytocin 10 IU IM or IV (o_oxy) | WHO PPH 2012; WHO uterotonics 2018 |
| Delayed cord clamping: not earlier than 1 min (1–3 min) | WHO cord clamping guideline 2014; WHO 2012 |
| Controlled cord traction (skilled attendant) | WHO 2012 |
| Uterine tone by abdominal palpation, every 15 min for 2 h. **verify** (F8): the frequency | WHO 2012; WHO MCPC 2017 |

**Birth weight**

| Band | Range | Source |
|---|---|---|
| Extremely low birth weight | < 1000 g | WHO ICD-10 |
| Very low birth weight | 1000–1499 g | WHO ICD-10 |
| Low birth weight | 1500–2499 g (LBW cut-off < 2500 g) | WHO ICD-10 |
| Normal | 2500–3999 g | WHO ICD-10 |
| Macrosomia | ≥ 4000 g. **verify** (F9) | ACOG Practice Bulletin 216 (2020): ≥ 4000 g or ≥ 4500 g |

---

## Questions for Sriram

- **F1.** India 2nd ANC visit is set at **14–26 weeks** (MoHFW 2010, as taught in Park). The 2025 ICMR workflow says only "second trimester". Is 14–26 still what your unit uses? Also, should the India default move to 8 contacts? Some states have started adopting the WHO model.
- **F2.** **HBsAg at booking:** ICMR STW 2025 lists it as "desirable", not essential. I have shown it as a booking test for everyone, based on universal antenatal screening under NVHCP. Is that right for your hospital?
- **F3.** **Dating / NT scan:** I set the window at 11–14 weeks (ISUOG 11+0 to 13+6). No MoHFW document gives a fixed week. Is this the window you want?
- **F4.** **Anomaly scan:** ICMR STW 2025 says 18–20 weeks; ISUOG and FOGSI teach 18–22 weeks. Which should the planner use?
- **F5.** **Fundal height from 12 weeks and FHR from 20 weeks:** these are the commonly taught start points (fetoscope from about 20 weeks; Doppler earlier). I could not open the MoHFW 2010 text to check them. Are they right?
- **F6.** **LCG check frequency:** the manual excerpt I could read gives every 4 h for pulse, BP and temperature while normal. Many units, and the older partograph, check pulse every 30 min. Please confirm against the manual before the app sets any reminders.
- **F7.** **Stillbirth:** do you want the record to also capture gestational age and weight, to apply the India HMIS / WHO ≥ 28 weeks (or ≥ 1000 g) definition? At present it records only fresh versus macerated.
- **F8.** **Uterine tone checks every 15 min for 2 h** after birth: WHO 2012 says to check tone in all women but does not give the interval in the recommendation itself. The interval is from WHO MCPC and common practice. Keep it?
- **F9.** **Macrosomia:** ≥ 4000 g (ACOG uses ≥ 4000 g or ≥ 4500 g). Indian babies are smaller; some units use ≥ 3500 g or ≥ 4000 g. Which cut-off should be used?
- **F10.** **PPH trigger:** the app now uses the WHO/FIGO/ICM 2025 trigger (≥ 300 mL plus an abnormal sign, or ≥ 500 mL). The existing PPH severity calculator in `obg-calc.js` still uses RCOG bands (500 / 1000 / 2000 mL). Is it fine to show both, or should the calculator mention the 2025 trigger?
- **F11.** **Abnormal vital signs:** the 2025 guideline uses strict cut-offs (pulse **> 100**, shock index **> 1**, systolic **< 100**, diastolic **< 60**). These are tighter than the LCG labour alerts (pulse ≥ 120, systolic < 80). That is expected, because they apply after birth, but please confirm.

## Added in Session B (26 Dec, Lead)

| Item | Value | Source |
|---|---|---|
| ANC flag: systolic BP | ≥140 mmHg | ACOG PB 222 (2020); NICE NG133; ISSHP 2021 |
| ANC flag: diastolic BP | ≥90 mmHg | same |
| ANC flag: Hb | <11 g/dL | WHO 2011 Hb thresholds; Anemia Mukt Bharat 2018 |
| LCG second stage starts at | 10 cm (full dilatation) | WHO LCG 2020 user's manual |
| PPH tracker TXA window hint | within 180 min of birth | WHO TXA recommendation 2017; WOMAN trial (PMID 28456509) |

F12. Should the ANC screen also flag urine protein ≥2+, weight gain or fundal height–GA mismatch? (not flagged now)
