# W4 Obstetrics & Gynaecology (MS OBG): clinical data review

**For:** Sriram, and the OBG PG who checks it. **Files:** `web/src/depts/obg-data.js` (diagnoses, investigations, drugs, thesis scales, patient messages, labour-room / OT classifications), `web/src/depts/obg-calc.js` (13 calculators) and `web/test/obg.test.js` (all checks passing: `node web/test/obg.test.js` prints ALL PASS).

**Counts:** 95 diagnoses, 53 investigations, 42 drugs, 13 calculators, 16 thesis scales, 5 patient message templates, 6 classifications (Robson, perineal tear, PPH severity, caesarean urgency, PALM-COEIN, mode of delivery).

**How to read this**
- Every ICD-10 code is a **WHO ICD-10 (2019)** code, which Indian hospitals use. I checked each one against the US **ICD-10-CM FY2027** code set with the ICD-10 tool (94 different codes: 92 found in CM; 2 are WHO-only codes that CM does not have, O68.0 and N85.1 — see Open questions 2–3).
- **CM vs WHO:** CM splits most obstetric codes by trimester, fetus or side (e.g. GDM is O24.4 in WHO but needs O24.41x in CM; gestational hypertension is O13 in WHO but O13.1–O13.9 in CM). The app stores the WHO code at the level that is valid in WHO ICD-10, the same convention as the Surgery pack. "same" in the last column means the code is valid as it stands in both. Where CM differs, the CM code is shown (and kept in `cm` in the data file, not shown in the app).
- Drug doses are **adult / pregnancy doses**, each with a source. "Max (per)" says whether the maximum is per **dose**, per **day** or a **total** course. Microgram-dosed drugs (misoprostol, carboprost, carbetocin) keep the limit in the text only. Anything marked "verify" or that I was not sure of is under Open questions.
- The calculators are separate from the Dermatology scores, so Derma users do not see them.
- Logbook procedures and NMC competencies are not in this file (the compliance pack `obg-nmc.js` has them).
- Nothing here is Verified. Only you mark items Verified.

---

## 1. Diagnoses with ICD-10

| Diagnosis | Category | ICD-10 (WHO) | ICD-10-CM difference |
|---|---|---|---|
| Anaemia in pregnancy | Antenatal | O99.0 | O99.01x (trimester); add D50–D64 for the type of anaemia |
| Gestational diabetes mellitus (GDM) | Antenatal | O24.4 | O24.41x (O24.410 diet, O24.414 insulin, O24.415 oral drugs, O24.419 unspecified control) |
| Pre-existing type 2 diabetes in pregnancy | Antenatal | O24.1 | O24.11x (trimester) |
| Chronic (pre-existing essential) hypertension in pregnancy | Antenatal | O10.0 | O10.01x (trimester) |
| Gestational hypertension | Antenatal | O13 | O13.1–O13.9 (trimester / childbirth / puerperium) |
| Pre-eclampsia without severe features | Antenatal | O14.0 | O14.0x (CM wording "mild to moderate pre-eclampsia"; trimester character) |
| Pre-eclampsia with severe features | Antenatal | O14.1 | O14.1x (trimester) |
| HELLP syndrome | Antenatal | O14.2 | O14.2x (trimester) |
| Chronic hypertension with superimposed pre-eclampsia | Antenatal | O11 | O11.x (trimester) |
| Eclampsia | Antenatal | O15.9 | same (WHO and CM both split by timing: O15.0 pregnancy, O15.1 labour, O15.2 puerperium) |
| Placenta praevia with haemorrhage | Antenatal | O44.1 | O44.1x means COMPLETE praevia with haemorrhage in CM; partial O44.3x, low-lying O44.5x |
| Placenta praevia without haemorrhage | Antenatal | O44.0 | O44.0x means COMPLETE praevia in CM; partial O44.2x, low-lying O44.4x |
| Abruptio placentae | Antenatal | O45.9 | O45.9x (trimester) |
| Premature rupture of membranes (PROM) at term | Antenatal | O42.9 | O42.92 full-term (O42.0x / O42.1x if time to labour is known) |
| Preterm premature rupture of membranes (PPROM) | Antenatal | O42.9 | O42.91x (trimester); WHO uses the same O42 codes for term and preterm |
| Preterm labour (undelivered) | Antenatal | O60.0 | O60.0x (trimester) |
| Fetal growth restriction (FGR) | Antenatal | O36.5 | O36.59xx (trimester + 7th character for the fetus) |
| Oligohydramnios | Antenatal | O41.0 | O41.0xx0 (trimester + fetus) |
| Polyhydramnios | Antenatal | O40 | O40.xxx0 (trimester + fetus) |
| Rh isoimmunisation | Antenatal | O36.0 | O36.01xx anti-D / O36.09xx other rhesus antibodies (trimester + fetus) |
| Twin pregnancy | Antenatal | O30.0 | O30.0xx (chorionicity / amnionicity + trimester) |
| Breech presentation | Antenatal | O32.1 | O32.1XX0 |
| Previous caesarean section (uterine scar) | Antenatal | O34.2 | O34.21x (O34.211 low transverse, O34.212 vertical, O34.219 unspecified); O34.22 scar defect (isthmocele) |
| Post-term / prolonged pregnancy | Antenatal | O48 | O48.0 post-term / O48.1 prolonged (> 42 weeks) |
| Intrauterine fetal death (IUFD) | Antenatal | O36.4 | O36.4XX0 |
| Intrahepatic cholestasis of pregnancy | Antenatal | O26.6 | O26.64x (CM now has a specific ICP code; WHO O26.6 = liver disorders in pregnancy) |
| Hypothyroidism in pregnancy | Antenatal | O99.2 | O99.28x (trimester); add E03.9 for the thyroid disorder |
| Urinary tract infection in pregnancy | Antenatal | O23.4 | O23.4x (trimester) |
| Pyelonephritis in pregnancy | Antenatal | O23.0 | O23.0x (trimester) |
| Heart disease in pregnancy | Antenatal | O99.4 | O99.41x (trimester); add the I-code for the lesion |
| Hyperemesis gravidarum (with dehydration / ketosis / electrolyte disturbance) | Early pregnancy | O21.1 | same |
| Tubal ectopic pregnancy | Early pregnancy | O00.1 | O00.10x (side; O00.11x if with intrauterine pregnancy) |
| Threatened miscarriage | Early pregnancy | O20.0 | same |
| Incomplete miscarriage | Early pregnancy | O03.4 | same |
| Complete miscarriage | Early pregnancy | O03.9 | same (CM wording "complete or unspecified") |
| Missed miscarriage | Early pregnancy | O02.1 | same |
| Septic miscarriage (incomplete, with genital tract infection) | Early pregnancy | O03.0 | same |
| Recurrent pregnancy loss | Early pregnancy | N96 | same (WHO wording "habitual aborter") |
| Complete hydatidiform mole | Early pregnancy | O01.0 | same (wording "classical hydatidiform mole") |
| Partial hydatidiform mole | Early pregnancy | O01.1 | same |
| Obstructed labour, unspecified | Labour & delivery | O66.9 | same |
| Obstructed labour due to cephalopelvic disproportion | Labour & delivery | O65.4 | same |
| Prolonged first stage of labour | Labour & delivery | O63.0 | same |
| Prolonged second stage of labour | Labour & delivery | O63.1 | same |
| Fetal distress in labour (abnormal fetal heart rate) | Labour & delivery | O68.0 | O76 (CM has no O68.0; CM O68 = abnormal fetal acid-base balance) |
| Shoulder dystocia | Labour & delivery | O66.0 | same |
| Cord prolapse | Labour & delivery | O69.0 | O69.0XX0 |
| Perineal tear, first degree | Labour & delivery | O70.0 | same |
| Perineal tear, second degree | Labour & delivery | O70.1 | same |
| Perineal tear, third degree (OASI) | Labour & delivery | O70.2 | O70.20 (O70.21 3a, O70.22 3b, O70.23 3c) |
| Perineal tear, fourth degree (OASI) | Labour & delivery | O70.3 | same |
| Cervical tear (obstetric) | Labour & delivery | O71.3 | same |
| Rupture of uterus during labour | Labour & delivery | O71.1 | same |
| Atonic postpartum haemorrhage | Third stage & puerperium | O72.1 | same |
| Third-stage haemorrhage (retained / adherent placenta with bleeding) | Third stage & puerperium | O72.0 | same |
| Secondary (delayed) postpartum haemorrhage | Third stage & puerperium | O72.2 | same |
| Acute uterine inversion | Third stage & puerperium | O71.2 | same |
| Puerperal sepsis | Third stage & puerperium | O85 | same |
| Puerperal mastitis (non-purulent) | Third stage & puerperium | O91.2 | O91.22 (puerperium) / O91.23 (lactation) |
| Caesarean wound infection | Third stage & puerperium | O86.0 | O86.00 (O86.01 superficial, O86.02 deep, O86.03 organ / space) |
| Postpartum depression | Third stage & puerperium | F53.0 | same code; WHO wording "mild mental and behavioural disorders associated with the puerperium" |
| Heavy menstrual bleeding, regular cycle | Menstrual, reproductive endocrine & infertility | N92.0 | same |
| Postmenopausal bleeding | Menstrual, reproductive endocrine & infertility | N95.0 | same |
| Primary amenorrhoea | Menstrual, reproductive endocrine & infertility | N91.0 | same |
| Secondary amenorrhoea | Menstrual, reproductive endocrine & infertility | N91.1 | same |
| Primary dysmenorrhoea | Menstrual, reproductive endocrine & infertility | N94.4 | same |
| Secondary dysmenorrhoea | Menstrual, reproductive endocrine & infertility | N94.5 | same |
| Polycystic ovary syndrome (PCOS) | Menstrual, reproductive endocrine & infertility | E28.2 | same |
| Female infertility, unspecified | Menstrual, reproductive endocrine & infertility | N97.9 | same |
| Menopausal symptoms (climacteric) | Menstrual, reproductive endocrine & infertility | N95.1 | same |
| Uterine fibroid (leiomyoma) | Benign gynaecology | D25.9 | same |
| Adenomyosis | Benign gynaecology | N80.0 | N80.03 (CM now splits N80.0 into N80.00–N80.03) |
| Endometriosis of ovary (endometrioma) | Benign gynaecology | N80.1 | N80.10x (side and depth add characters) |
| Endometrial polyp | Benign gynaecology | N84.0 | same |
| Ovarian cyst (functional / simple) | Benign gynaecology | N83.2 | N83.20x / N83.29x (side) |
| Ovarian torsion | Benign gynaecology | N83.5 | N83.51x (side) |
| Benign ovarian tumour (e.g. dermoid, serous / mucinous cystadenoma) | Benign gynaecology | D27 | D27.0 right / D27.1 left / D27.9 unspecified |
| Bartholin's cyst | Benign gynaecology | N75.0 | same |
| Bartholin's abscess | Benign gynaecology | N75.1 | same |
| Pelvic inflammatory disease (PID) | Genital tract infection | N73.9 | same |
| Bacterial vaginosis | Genital tract infection | N76.0 | same (coded as acute vaginitis; see Open questions) |
| Vulvovaginal candidiasis | Genital tract infection | B37.3 | B37.31 acute / B37.32 chronic (CM split from FY2023) |
| Trichomonal vaginitis | Genital tract infection | A59.0 | A59.01 (trichomonal vulvovaginitis) |
| Uterovaginal prolapse, incomplete | Pelvic floor & urogynaecology | N81.2 | same |
| Uterovaginal prolapse, complete (procidentia) | Pelvic floor & urogynaecology | N81.3 | same |
| Cystocele | Pelvic floor & urogynaecology | N81.1 | N81.10 (N81.11 midline, N81.12 lateral) |
| Stress urinary incontinence | Pelvic floor & urogynaecology | N39.3 | same |
| CIN 1 (mild dysplasia) | Gynaecological oncology & pre-invasive disease | N87.0 | same |
| CIN 3 / carcinoma in situ of cervix | Gynaecological oncology & pre-invasive disease | D06.9 | same |
| Endometrial hyperplasia without atypia | Gynaecological oncology & pre-invasive disease | N85.0 | N85.01 (benign) / N85.00 (unspecified) |
| Atypical endometrial hyperplasia (EIN) | Gynaecological oncology & pre-invasive disease | N85.1 | N85.02 (CM has no N85.1; WHO N85.1 = adenomatous / atypical hyperplasia: see Open questions) |
| Carcinoma cervix | Gynaecological oncology & pre-invasive disease | C53.9 | same |
| Carcinoma endometrium | Gynaecological oncology & pre-invasive disease | C54.1 | same |
| Carcinoma ovary | Gynaecological oncology & pre-invasive disease | C56 | C56.1 right / C56.2 left / C56.3 bilateral / C56.9 unspecified |
| Gestational trophoblastic neoplasia (choriocarcinoma) | Gynaecological oncology & pre-invasive disease | C58 | same |

*Verification: all 94 different codes were looked up in the ICD-10-CM FY2027 set with the ICD-10 tool; 92 exist in CM; O68.0 and N85.1 are WHO-only (Open questions 2–3).*

## 2. Calculators

Empty or non-numeric inputs count as 0 or "absent". A calculator never shows NaN. Every calculator has hand-checked worked examples in `web/test/obg.test.js`. The current app screens have no date picker, so dates are typed as day / month / year numbers (a Session B UI item).

### EDD (Naegele's rule) and gestational age today
**EDD = LMP + 280 days.** GA today = days from LMP to today, shown as weeks + days.
Cycle adjustment (optional): EDD + (cycle − 28) days, GA − (cycle − 28) days. Blank cycle = 28.
Warnings: LMP after today; GA ≥ 42 weeks "post-term"; > 44 weeks "check LMP"; cycle outside 21–35 days "LMP dating is unreliable — use the dating scan". The band also reminds: redate by first-trimester scan if it differs by > 5 days before 9 weeks or > 7 days at 9+0 to 13+6 weeks (ACOG).

| Worked example | Result |
|---|---|
| LMP 1 Jan 2024 (leap year), today 21 May 2024 | EDD **7 Oct 2024**, GA **20w1d** (141 days) |
| LMP 1 Jan 2023 (not a leap year) | EDD **8 Oct 2023** |
| LMP 29 May 2023 (pregnancy crosses 29 Feb 2024) | EDD **4 Mar 2024** (classic "+7 days −3 months" gives 5 Mar: see Open question 14) |
| LMP 29 Feb 2024 | EDD **5 Dec 2024**; 29 Feb 2023 is rejected as not a valid date |
| LMP 1 Jan 2024, 35-day cycle, today 21 May 2024 | EDD **14 Oct 2024**, GA **19w1d** |
| LMP 1 Jan 2024, 21-day cycle | EDD **30 Sep 2024**, GA 21w1d |
| LMP 18 Mar 2026, today 23 Dec 2026 | EDD **23 Dec 2026**, GA **40w0d** |

Source: ACOG Committee Opinion 700, Methods for estimating the due date. Obstet Gynecol 2017;129:e150-4, PMID 28426621. Cycle adjustment as commonly taught (Williams Obstetrics 26th ed, 2022) — Open question 13.

### Gestational age from crown-rump length (CRL)
**GA (days) = 8.052 × √CRL (mm) + 23.73**, rounded to the nearest day (Robinson & Fleming 1975).
Band: 45–84 mm "within the NICE dating window" (11+2 to 14+1 weeks); < 45 mm "outside the window"; > 84 mm "date by head circumference" (NICE NG201).

| CRL | GA |
|---|---|
| 10 mm | 49 days = 7w0d |
| 30 mm | 68 days = 9w5d |
| 45 mm | 77.7 → **78 days = 11w1d** |
| 60 mm | 86 days = 12w2d |
| 84 mm | 97.5 → **98 days = 14w0d** |

Source: Robinson HP, Fleming JE. Br J Obstet Gynaecol 1975;82:702-10, PMID 1182090 (doi:10.1111/j.1471-0528.1975.tb00710.x). The abstract does not print the formula; I used the formula as quoted in later reviews — Open question 12.

### Bishop score (0–13)
| Item | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Dilatation | Closed | 1–2 cm | 3–4 cm | ≥ 5 cm |
| Effacement | 0–30% | 40–50% | 60–70% | ≥ 80% |
| Station | −3 | −2 | −1 / 0 | +1 / +2 |
| Consistency | Firm | Medium | Soft | — |
| Position | Posterior | Mid | Anterior | — |

Bands: **≤ 6 unfavourable** (ripening needed); **7–8 intermediate**; **> 8 favourable** (chance of vaginal birth similar to spontaneous labour). If any item is not chosen the app says "Incomplete".
Worked: 1–2 cm (1), 40–50% (1), station −1 (2), medium (1), mid (1) = **6, unfavourable**.
Source: Bishop EH. Obstet Gynecol 1964;24:266-8, PMID 14199536; bands from ACOG Practice Bulletin 107 (2009).

### Modified Bishop score (0–13) — **verify before use**
Cervical length replaces effacement: **> 4 cm 0, 2–4 cm 1, 1–2 cm 2, < 1 cm 3**. Dilatation: **< 1 cm 0, 1–2 cm 1, 2–4 cm 2, > 4 cm 3**. Station, consistency and position as in Bishop. Same bands as Bishop.
Source: Calder AA, Embrey MP, Hillier K. J Obstet Gynaecol Br Commonw 1974;81:39-46, PMID 4818315; cut-offs as I recall them from the NICE CG70 (2008) table — Open question 15.

### MEOWS (Modified Early Obstetric Warning Score), CEMACH 2007 chart
| Parameter | Red | Yellow |
|---|---|---|
| Respiratory rate (/min) | < 10 or > 30 | 21–30 |
| SpO2 (%) | < 95 | — |
| Temperature (°C) | < 35 or > 38 | 35 to < 36 |
| Systolic BP (mmHg) | < 90 or > 160 | 150–160 or 90–100 |
| Diastolic BP (mmHg) | > 100 | 90–100 |
| Heart rate (/min) | < 40 or > 120 | 100–120 or 40–50 |
| Pain score (0–3) | — | 2–3 |
| Neurological response | Pain / unresponsive | Voice |

**Trigger rule: 1 red OR 2 yellow at the same time → urgent obstetric review.** One yellow: repeat observations more often. A 0 or blank value counts as "not recorded". A temperature above 45 is assumed to be °F and ignored with a note. The number shown is the count of abnormal parameters (0–9); the band lists which are red / yellow.
Worked: HR 105 alone = 1 yellow, **no trigger**; HR 105 + RR 22 = 2 yellow, **TRIGGER**; SpO2 93% = 1 red, **TRIGGER**.
Source: CEMACH, Saving Mothers' Lives 2003-2005 (2007) recommended MEOWS; parameters as validated by Singh S et al. Anaesthesia 2012;67:12-8, PMID 22066604 (sensitivity 89%, specificity 79%). Exact edge values are an app convention — Open question 17.

### APGAR (0–10)
| Sign | 0 | 1 | 2 |
|---|---|---|---|
| Appearance (colour) | Blue / pale all over | Body pink, extremities blue | Pink all over |
| Pulse | Absent | < 100/min | ≥ 100/min |
| Grimace (reflex irritability) | None | Grimace | Cry / cough / sneeze |
| Activity (tone) | Limp | Some flexion | Active movement |
| Respiration | Absent | Slow / irregular, weak cry | Good, crying |

Bands: **7–10 reassuring; 4–6 moderately abnormal; 0–3 low.** Not a measure of asphyxia on its own.
Source: Apgar V. Curr Res Anesth Analg 1953;32:260-7, PMID 13083014; AAP/ACOG Committee Opinion 644 (Obstet Gynecol 2015;126:e52-5, PMID 26393460).

### Shock index (obstetric)
**SI = heart rate ÷ systolic BP**, to 2 decimals.

| SI | Band | Source |
|---|---|---|
| < 0.9 | Reassuring (normal postpartum 0.7–0.9) | Nathan 2015; Le Bas 2014 |
| 0.9–1.0 | Alert: look for bleeding, reassess | Nathan 2015 (≥ 0.9 had 100% sensitivity for ICU admission) |
| > 1.0 | Significant blood loss likely: anticipate transfusion | Le Bas 2014 |
| ≥ 1.7 | Urgent: high risk of ICU admission | Nathan 2015 |

Worked: HR 110, SBP 100 → **1.1**; HR 90, SBP 100 → **0.9**; HR 150, SBP 85 → **1.76 (urgent)**.
Sources: Nathan HL et al. BJOG 2015;122:268-75, PMID 25546050 (doi:10.1111/1471-0528.13206); Le Bas A et al. Int J Gynaecol Obstet 2014;124:253-5, PMID 24373705 (doi:10.1016/j.ijgo.2013.08.020). Open question 18.

### PPH severity by blood loss
< 500 mL not PPH by volume (still act on signs of shock); **500–1000 mL minor; 1001–2000 mL major (moderate); > 2000 mL major (severe).** Primary PPH = ≥ 500 mL within 24 h of birth.
Source: RCOG Green-top 52 (BJOG 2017;124:e106-49, PMID 27981719; doi:10.1111/1471-0528.14178). Open question 19.

### BMI (WHO or Asian-Indian cut-offs)
**BMI = weight (kg) ÷ height (m)².**

| Category | WHO | Asian Indian (Misra 2009) |
|---|---|---|
| Underweight | < 18.5 | < 18.5 |
| Normal | 18.5–24.9 | 18.5–22.9 |
| Overweight | 25–29.9 (pre-obese) | 23–24.9 |
| Obese | 30–34.9 class I; 35–39.9 class II; ≥ 40 class III | ≥ 25 |

Worked: 60 kg, 160 cm → **23.4** (WHO normal; Asian-Indian overweight). 70 kg, 155 cm → **29.1** (WHO pre-obese; Asian-Indian obese). Height under 100 cm → "enter cm".
Sources: WHO Expert Consultation, Lancet 2004;363:157-63, PMID 14726171; Misra A et al. J Assoc Physicians India 2009;57:163-70, PMID 19582986. Open question 20.

### Mean arterial pressure
**MAP = (SBP + 2 × DBP) ÷ 3.** Worked: 120/80 → **93.3**; 110/70 → **83.3**. If MAP ≥ 90 the band adds: second-trimester MAP ≥ 90 mmHg is linked with pre-eclampsia (LR+ 3.5) — a screening marker, not a diagnosis.
Source: Cnossen JS et al. BMJ 2008;336:1117-20, PMID 18480117 (doi:10.1136/bmj.39540.522049.BE).

### Robson Ten-Group (classification, not a score)
Answers: number of fetuses → presentation → gestation (≥ / < 37 weeks) → parity → previous uterine scar → onset (spontaneous / induced / caesarean before labour). The app shows the group (1–10) and subgroup a/b for groups 2 and 4. Group definitions are in section 6. Worked: nulliparous, single cephalic, term, induced → **2a**; multiparous with scar, single cephalic, term → **5**; twins → **8**; single cephalic 35 weeks with scar → **10**.
Source: WHO Robson Classification Implementation Manual (2017); Betran AP et al. WHO Statement on caesarean section rates. BJOG 2016;123:667-70, PMID 26681211. Open question 22.

### Total iron deficit (Ganzoni)
**Iron deficit (mg) = weight (kg) × (target Hb − actual Hb, g/dL) × 2.4 + iron stores** (stores 500 mg; 15 mg/kg if weight < 35 kg; can be overridden). The band converts this into 200 mg iron sucrose doses (rounded up) and reminds the FCM limits.
Worked: 50 kg, Hb 8 → target 11: 50 × 3 × 2.4 + 500 = **860 mg → 5 doses of iron sucrose 200 mg**. 30 kg: 216 + 450 = **666 mg**.
Source: Ganzoni AM. Schweiz Med Wochenschr 1970;100:301-3, PMID 5413918. Open question 21 (target Hb and which weight).

### Methotrexate dose for ectopic pregnancy (Mosteller BSA)
**BSA (m²) = √(height cm × weight kg ÷ 3600); dose = 50 mg/m²**, rounded to the nearest mg.
Worked: 160 cm, 60 kg → BSA 1.63 m² → **82 mg IM**; 150 cm, 50 kg → **72 mg**.
Sources: Mosteller RD. N Engl J Med 1987;317:1098, PMID 3657876; RCOG Green-top 21 (BJOG 2016;123:e15-55, PMID 27813249).

---

## 3. Drug doses (adult / pregnancy)

"Weight rule" is what the app multiplies by the patient's weight. "Max (per)" caps that result. Notes are in *italics* after the dose.

| Drug | Dose (adult / pregnancy) | Weight rule | Max (per) | Monitoring | Source |
|---|---|---|---|---|---|
| Iron + folic acid tablet (IFA) | Prophylaxis in pregnancy: 1 tablet (60 mg elemental iron + 500 micrograms folic acid) daily from 14–16 weeks for at least 180 days, and for 180 days after delivery. Treatment of mild / moderate anaemia: 2 tablets daily — *Take on an empty stomach or between meals with water or lemon juice; not with tea, coffee, milk or calcium tablets. Black stools are expected.* | — | — | Hb after 4 weeks of treatment | MoHFW Anemia Mukt Bharat operational guidelines 2018 (I-NIPI); WHO Recommendations on antenatal care for a positive pregnancy experience 2016 (30–60 mg elemental iron + 400 micrograms folic acid daily) |
| Iron sucrose (IV) | 200 mg in 100 mL 0.9% saline IV over 15–30 min, on alternate days; total dose from the iron-deficit calculator (Ganzoni). Not in the first trimester — *For moderate / severe anaemia in the 2nd and 3rd trimester or oral iron intolerance. Resuscitation equipment at hand; observe for 30 min.* | — | 200 mg per dose | Hypersensitivity, BP during infusion; Hb after 2–4 weeks | MoHFW Anemia Mukt Bharat operational guidelines 2018 (verify current IV iron protocol); BNF (current) for the 200 mg single-dose ceiling |
| Ferric carboxymaltose (IV) | Up to 20 mg/kg (maximum 1000 mg) as a single IV infusion over at least 15 min; not more than 1000 mg in one week. Total dose by iron deficit. Not in the first trimester — *Observe for 30 min. Can cause hypophosphataemia, especially with repeat doses.* | 20 mg/kg maximum single dose | 1000 mg per dose | Hypersensitivity; serum phosphate if repeated; Hb after 3–4 weeks | BNF (current); MoHFW guidance on IV FCM in pregnancy under Anemia Mukt Bharat (verify edition — see Open questions) |
| Folic acid (periconceptional) | 400 micrograms daily from at least 1 month before conception until 12 weeks. High risk (previous NTD-affected pregnancy, antiepileptic drugs, diabetes, BMI ≥ 30): 5 mg daily — *In India the IFA tablet (500 micrograms) continues it after the first trimester.* | — | — | — | WHO Recommendations on antenatal care 2016; NICE PH11 Maternal and child nutrition (2008, updated 2014) and BNF for the 5 mg high-risk dose |
| Calcium (elemental) supplementation | MoHFW: 500 mg elemental calcium twice daily (1 g/day) from 14 weeks to 6 months after delivery. WHO: 1.5–2.0 g elemental calcium/day in divided doses from 20 weeks where dietary calcium is low — *Give at least 2 h apart from iron tablets.* | — | — | — | MoHFW National guidelines for calcium supplementation during pregnancy and lactation 2014; WHO Guideline: calcium supplementation in pregnant women 2013 (dose differs — see Open questions) |
| Aspirin, low dose (pre-eclampsia prophylaxis) | 75–150 mg once daily at night from 12 weeks (ideally before 16 weeks) until 36 weeks or birth, for women at high risk of pre-eclampsia — *ASPRE used 150 mg at night from 11–14 weeks to 36 weeks. Guidelines differ on dose (75, 81, 150 mg) and stop time.* | — | — | Bleeding | NICE NG133 Hypertension in pregnancy (2019, updated 2023); Rolnik DL et al. N Engl J Med 2017;377:613-22 (ASPRE, PMID 28657417); ACOG Committee Opinion 743 (2018) — see Open questions |
| Labetalol | Oral: 100 mg twice daily, increase as needed up to 2.4 g/day in 2–4 divided doses. Acute severe hypertension (≥ 160/110): 20 mg IV over 2 min, then 40 mg after 10 min, then 80 mg every 10 min to a cumulative 300 mg; or infusion 1–2 mg/min — *Avoid in asthma. Neonatal bradycardia / hypoglycaemia possible: inform paediatrician.* | — | 2400 mg per day | BP every 10–15 min during IV doses, HR | BNF (current) for oral dosing; ACOG Committee Opinion 767 (Obstet Gynecol 2019;133:e174-80, PMID 30575639) for the IV regimen; NICE NG133 (2019) |
| Nifedipine | Acute severe hypertension: immediate-release 10 mg orally; if BP still ≥ 160/110 after 20 min give 20 mg; repeat 20 mg after another 20 min, then switch drug. Maintenance: modified-release 10–40 mg twice daily (per product). Tocolysis: 20 mg orally, then 10–20 mg 3–4 times daily for up to 48 h — *Oral only — never sublingual or bitten capsules. Headache, flushing. Use with MgSO4 is accepted but watch for hypotension.* | — | — | BP, HR; fetal heart rate | ACOG Committee Opinion 767 (2019, PMID 30575639) for acute dosing; NICE NG133 (2019) for maintenance; RCOG Green-top 1b Tocolysis for women in preterm labour (2011) and NICE NG25 (2015, updated 2022) for tocolysis |
| Methyldopa | 250 mg 2–3 times daily, increased every 2 days as needed; max 3 g/day — *Depression and sedation; stop within 2 days after birth and change to another drug (NICE).* | — | 3000 mg per day | BP; LFT (hepatitis), Coombs-positive haemolysis | BNF (current); NICE NG133 (2019) |
| Hydralazine (IV) | Acute severe hypertension: 5 or 10 mg IV over 2 min; if BP still ≥ 160/110 after 20 min give 10 mg; if still high after 20 min switch to labetalol — *Maternal hypotension and fetal distress if BP falls fast. Consider up to 500 mL crystalloid before or with the first dose (NICE).* | — | — | BP every 5–15 min, CTG | ACOG Committee Opinion 767 (2019, PMID 30575639); NICE NG133 (2019) |
| Magnesium sulphate (pre-eclampsia / eclampsia) | PRITCHARD (IM) regimen: loading 4 g of 20% solution IV over 5–10 min + 10 g of 50% solution deep IM (5 g in each buttock); maintenance 5 g of 50% deep IM every 4 h in alternate buttocks, for 24 h after delivery or the last fit (whichever is later). ZUSPAN (IV) regimen: loading 4 g IV over 5–15 min, then 1 g/h IV infusion for 24 h. Recurrent fit: further 2 g IV over 5 min — *Before each maintenance dose: respiratory rate ≥ 16/min, patellar reflexes present, urine output ≥ 30 mL/h (≥ 100 mL in 4 h). Antidote: calcium gluconate 1 g (10 mL of 10%) IV over 10 min.* | — | — | RR, knee jerk, urine output (hourly), SpO2 | WHO Recommendations for prevention and treatment of pre-eclampsia and eclampsia 2011; WHO Managing complications in pregnancy and childbirth (MCPC, 2nd ed 2017); MoHFW Guidance note on use of magnesium sulphate (verify edition) |
| Calcium gluconate 10% (magnesium toxicity) | 1 g (10 mL of 10%) IV slowly over 10 min if respiratory depression or arrest from magnesium — *Stop the magnesium infusion. Support breathing.* | — | — | RR, ECG | WHO MCPC (2nd ed 2017) |
| Oxytocin | PPH prevention (AMTSL): 10 IU IM (or slow IV) within 1 min of birth. PPH treatment: 10 IU IV slowly or IM, then 20 IU in 1 L crystalloid at 60 drops/min; maintenance 20 IU in 1 L at 40 drops/min. Induction / augmentation: low-dose infusion starting at 1–2 milliunits/min, increased by 1–2 milliunits/min every 30 min; usual max 20 milliunits/min (licensed max 32) — *No more than 3 L of oxytocin-containing IV fluid in 24 h (water intoxication). Stop if more than 4–5 contractions in 10 min or abnormal CTG.* | — | — | Contractions, CTG, fluid balance, Na+ | WHO Recommendations for the prevention and treatment of PPH 2012 (updated 2018); WHO MCPC (2017); NICE NG207 Inducing labour (2021) and BNF (current) for infusion rates — see Open questions for the max rate |
| Carbetocin (heat-stable) | 100 micrograms IV (slowly over 1 min) or IM as a single dose immediately after birth, for PPH PREVENTION only — *Not for treatment of established PPH. Not for induction.* | — | — | Uterine tone, blood loss, BP | WHO Recommendations: uterotonics for the prevention of PPH 2018 |
| Misoprostol | PPH prevention (no oxytocin): 600 micrograms orally. PPH treatment: 800 micrograms sublingually. Induction at term (live fetus): 25 micrograms orally every 2 h OR 25 micrograms vaginally every 6 h. Incomplete miscarriage < 14 weeks: 600 micrograms orally or 400 micrograms sublingually. Missed miscarriage < 14 weeks: 800 micrograms vaginally / sublingually / buccally, 1–2 days after mifepristone 200 mg. Medical abortion ≤ 12 weeks: 800 micrograms buccal / sublingual / vaginal 1–2 days after mifepristone 200 mg — *Shivering and fever common. Avoid for induction with a uterine scar. Medical abortion in India: within MTP Act limits (see Open questions).* | — | — | Uterine hyperstimulation, CTG (induction); bleeding | WHO Recommendations for prevention and treatment of PPH 2012; WHO Recommendations on induction of labour 2022; WHO Abortion care guideline 2022; MTP (Amendment) Act 2021 |
| Dinoprostone (PGE2) gel | Intracervical gel 0.5 mg, may be repeated every 6 h; max 1.5 mg (3 doses) in 24 h. Vaginal gel (NICE): 1 mg (2 mg in nulliparous women with unfavourable cervix), second dose of 1–2 mg after 6 h if needed; max 4 mg (3 mg in multiparous women) — *Do not start oxytocin within 6 h of the last dose. Caution with uterine scar.* | — | — | CTG before and after, contractions | Product information (intracervical 0.5 mg gel); NICE NG207 Inducing labour (2021); BNF (current) |
| Carboprost (15-methyl PGF2α) | Atonic PPH: 250 micrograms deep IM, repeated every 15 min if needed, to a maximum of 8 doses (2 mg) — *Contraindicated in asthma. Diarrhoea, vomiting, fever, bronchospasm.* | — | — | Blood loss, SpO2, BP | RCOG Green-top 52 Prevention and management of PPH (BJOG 2017;124:e106-49, PMID 27981719); BNF (current) |
| Methylergometrine (methylergonovine) | PPH: 0.2 mg IM or slow IV; repeat 0.2 mg IM after 15 min if needed, then 0.2 mg IM or IV slowly every 4 h; maximum 5 doses (1 mg in total) — *Contraindicated in hypertension, pre-eclampsia, heart disease. Not with retained placenta.* | — | 1 mg per total course | BP | WHO MCPC (2nd ed 2017); RCOG Green-top 52 (PMID 27981719) |
| Tranexamic acid (PPH) | 1 g (100 mg/mL) IV over 10 min, as soon as PPH is diagnosed and within 3 h of birth; a second 1 g if bleeding continues after 30 min or restarts within 24 h — *Give with standard PPH care (uterotonics). No benefit if started more than 3 h after birth.* | — | — | — | WOMAN trial (Lancet 2017;389:2105-16, PMID 28456509); WHO Recommendation on tranexamic acid for the treatment of PPH 2017 |
| Betamethasone (antenatal corticosteroid) | 12 mg IM, 2 doses 24 h apart — *WHO 2022: 24+0 to 34+0 weeks when preterm birth is likely within 7 days, GA is accurate, no infection and adequate newborn care is available.* | — | — | Blood glucose in diabetics | WHO Recommendations on antenatal corticosteroids for improving preterm birth outcomes 2022 |
| Dexamethasone (antenatal corticosteroid) | 6 mg IM, 4 doses 12 h apart — *Used in the Indian public system (MoHFW). Same eligibility as betamethasone.* | — | — | Blood glucose in diabetics | WHO ACS recommendations 2022; MoHFW Operational guidelines: use of antenatal corticosteroids in preterm labour 2014 |
| Anti-D immunoglobulin | Rh-negative, non-sensitised woman. Routine antenatal: 1500 IU (300 micrograms) at 28 weeks, or 500 IU at 28 and 34 weeks. After birth of an Rh-positive baby: at least 500 IU within 72 h (dose by Kleihauer); 1500 IU (300 micrograms) is the common Indian practice. Sensitising events: before 12 weeks 250 IU; 12–20 weeks 250 IU; after 20 weeks 500 IU + Kleihauer — *Give IM (deltoid) within 72 h of the event. ICT before giving.* | — | — | ICT / Kleihauer | BSH Guideline for the use of anti-D immunoglobulin (Qureshi et al., Transfus Med 2014); RCOG Green-top 22 (2011) — Indian dosing practice: see Open questions |
| Progesterone, micronised vaginal | Threatened miscarriage with a previous miscarriage: 400 mg vaginally twice daily until 16 weeks. Preterm birth prevention (short cervix ≤ 25 mm at 16–24 weeks, or previous preterm birth): 200 mg vaginally at night until 34 weeks — *Luteal support in IVF follows unit protocol.* | — | — | — | NICE NG126 Ectopic pregnancy and miscarriage (2019, updated 2023; PRISM trial); NICE NG25 Preterm labour and birth (2015, updated 2022) |
| Insulin (GDM / diabetes in pregnancy) | Dose individualised (basal and / or prandial human insulin or analogues), titrated every 2–3 days to targets: fasting < 95 mg/dL, 1-h post-meal < 140 mg/dL, 2-h post-meal < 120 mg/dL — *Start when targets are not met after 2 weeks of diet and exercise (MoHFW 2018). Hypoglycaemia teaching.* | — | — | SMBG 4–7 times a day, hypoglycaemia | MoHFW National guidelines for diagnosis & management of GDM 2018; ACOG Practice Bulletin 190 (2018) for glucose targets |
| Metformin | 500 mg once daily with food, increase weekly in 500 mg steps; usual max 2 g/day in divided doses in pregnancy — *Crosses the placenta. Add insulin if targets not met. Some sources allow 2.5–3 g/day (verify).* | — | 2000 mg per day | Glucose, GI side effects, B12 on long use | NICE NG3 Diabetes in pregnancy (2015, updated 2020); BNF (current) — max in pregnancy: see Open questions |
| Cefazolin (caesarean prophylaxis) | 2 g IV (3 g if weight ≥ 120 kg) within 60 min BEFORE skin incision; single dose — *Give before incision, not after cord clamping. Redose if surgery > 4 h or blood loss > 1500 mL.* | — | — | Allergy history | ACOG Practice Bulletin 199 Use of prophylactic antibiotics in labor and delivery (2018); NICE NG192 Caesarean birth (2021) |
| Azithromycin (adjunct, non-elective caesarean) | 500 mg IV over 1 h, before incision, added to cefazolin for caesarean in labour or after membrane rupture — *Reduced endometritis and wound infection in the C/SOAP trial.* | — | — | — | Tita ATN et al. N Engl J Med 2016;375:1231-41 (C/SOAP, PMID 27682034); ACOG Practice Bulletin 199 (2018) |
| Erythromycin (PPROM) | 250 mg orally every 6 h for 10 days or until established labour (whichever is sooner) — *Avoid co-amoxiclav in PPROM (necrotising enterocolitis).* | — | — | — | NICE NG25 Preterm labour and birth (2015, updated 2022); RCOG Green-top 73 Care of women presenting with suspected PPROM (2019) |
| Ampicillin (PPROM latency, US regimen) | Ampicillin 2 g IV every 6 h + erythromycin 250 mg IV every 6 h for 48 h, then amoxicillin 250 mg orally every 8 h + erythromycin 333 mg orally every 8 h for 5 days — *Alternative to the NICE erythromycin-only regimen. Choose one regimen per unit.* | — | — | Allergy | ACOG Practice Bulletin 217 Prelabor rupture of membranes (2020) |
| Benzylpenicillin (intrapartum GBS prophylaxis) | 3 g IV as soon as possible after onset of labour, then 1.5 g IV every 4 h until birth — *Penicillin allergy: clindamycin 900 mg IV every 8 h (if sensitive).* | — | — | Allergy | RCOG Green-top 36 Prevention of early-onset group B streptococcal disease (2017) |
| Clotrimazole (vulvovaginal candidiasis) | Non-pregnant: 500 mg vaginal pessary once at night. Pregnancy: 100 mg vaginal pessary at night for 7 days (topical azole, 7-day course) — *Oral fluconazole avoided in pregnancy.* | — | — | — | BNF (current); CDC Sexually Transmitted Infections Treatment Guidelines 2021 (7-day topical azole in pregnancy) |
| Metronidazole (BV / trichomoniasis) | Bacterial vaginosis: 500 mg orally twice daily for 7 days, or 0.75% gel 5 g vaginally once daily for 5 days. Trichomoniasis (women): 500 mg orally twice daily for 7 days (2 g single dose is an alternative); treat partner — *No alcohol during and for 48 h after. Safe in all trimesters at these doses (CDC 2021).* | — | — | — | CDC Sexually Transmitted Infections Treatment Guidelines 2021; BNF (current) |
| Letrozole (ovulation induction) | 2.5 mg daily for 5 days from day 2–5 of the cycle (or after induced bleed); if no ovulation increase to 5 mg then 7.5 mg daily in later cycles — *First-line for anovulatory PCOS (ESHRE / ASRM 2023). Off-label for infertility in India (DCGI 2011 notice): document consent.* | — | 7.5 mg per day | Follicle tracking (TVS), ovulation | Legro RS et al. N Engl J Med 2014;371:119-29 (PMID 25006718); International evidence-based guideline for PCOS 2023 (ESHRE / ASRM) — max dose and Indian licence status: see Open questions |
| Clomiphene citrate | 50 mg daily for 5 days starting on day 2–5 of the cycle; increase by 50 mg in later cycles if no ovulation, to max 150 mg/day. Usually not more than 6 cycles — *Multiple pregnancy risk; visual symptoms — stop.* | — | 150 mg per day | Follicle tracking (TVS) at least in the first cycle | NICE CG156 Fertility problems (2013, updated 2017); BNF (current) |
| Mifepristone | 200 mg orally, followed 1–2 days later by misoprostol (medical abortion, missed miscarriage, IUFD per unit protocol) — *Medical abortion only within MTP Act limits and by an approved provider. Rule out ectopic pregnancy first.* | — | — | Bleeding; confirm completion | WHO Abortion care guideline 2022; MTP (Amendment) Act 2021 and Rules |
| Tranexamic acid (heavy menstrual bleeding) | 1 g orally three times daily (up to 1.5 g three or four times daily) for up to 4 days during menstruation; max 4 g/day — *Start at onset of heavy bleeding. Avoid with history of thromboembolism.* | — | 4000 mg per day | — | NICE NG88 Heavy menstrual bleeding (2018, updated 2021); BNF (current) |
| Norethisterone | To stop heavy bleeding: 5 mg three times daily for 10 days. To prevent heavy bleeding: 5 mg twice daily from day 19 to 26 of the cycle (cyclical: 5 mg three times daily from day 5 to 26) — *Not a contraceptive at these doses. VTE caution.* | — | — | — | BNF (current); NICE NG88 (2018, updated 2021) |
| Medroxyprogesterone acetate (oral) | Dysfunctional uterine bleeding: 2.5–10 mg daily for 5–10 days starting on day 16–21 of the cycle, repeated for 2 cycles. Endometrial protection / hyperplasia: per unit protocol — *For hyperplasia without atypia the LNG-IUS is preferred (RCOG GTG 67).* | — | — | — | BNF (current); RCOG / BSGE Green-top 67 Management of endometrial hyperplasia (2016) |
| Combined oral contraceptive (EE 30 micrograms + levonorgestrel 150 micrograms) | 1 tablet daily for 21 days, then 7 tablet-free (or placebo / iron) days — *Check WHO MEC: not in migraine with aura, smokers ≥ 35, < 21 days postpartum, breastfeeding < 6 months (MEC 4/3), VTE history.* | — | — | BP before starting and yearly | WHO Medical eligibility criteria for contraceptive use, 5th ed 2015; WHO Family planning handbook 2018; MoHFW Reference manual for oral contraceptive pills 2016 |
| Levonorgestrel emergency contraception | 1.5 mg single dose as soon as possible, within 72 h of unprotected sex (some effect up to 120 h) — *FSRH suggests 3 mg if BMI > 26 or weight > 70 kg (unlicensed); a copper IUD is the most effective option.* | — | — | — | WHO Family planning handbook 2018; FSRH Emergency contraception guideline (2017, amended) |
| DMPA (depot medroxyprogesterone acetate) | 150 mg deep IM every 3 months (12 weeks); repeat injection can be given up to 4 weeks late. (DMPA-SC 104 mg every 3 months) — *MoHFW Antara programme. Delay in return of fertility; bone density concern with long use in adolescents.* | — | — | Bleeding pattern, weight | WHO Family planning handbook 2018; MoHFW Reference manual for injectable contraceptive (DMPA) 2016 |
| Methotrexate (ectopic pregnancy, single-dose) | 50 mg/m² IM on day 1 (BSA from height and weight: see the methotrexate calculator). β-hCG on day 4 and day 7: if the fall between day 4 and 7 is < 15%, give a second dose — *Criteria: haemodynamically stable, no significant pain, unruptured mass < 35 mm, no fetal heartbeat, β-hCG < 1500 IU/L (NICE offers up to 5000 IU/L). No folate-containing supplements, NSAIDs or alcohol; avoid pregnancy for 3 months.* | — | — | CBC, LFT, RFT before; β-hCG days 4 and 7 then weekly until negative | RCOG Green-top 21 Diagnosis and management of ectopic pregnancy (BJOG 2016;123:e15-55, PMID 27813249); NICE NG126 (2019, updated 2023); ACOG Practice Bulletin 193 (2018) |

## 4. Thesis scales

No item text is bundled for any scale. "permission needed" scales appear only as named placeholders.

| Scale | Range | Licence | Note | Source |
|---|---|---|---|---|
| Edinburgh Postnatal Depression Scale (EPDS) | 0–30 | **free** | Free to reproduce with full citation of the authors, title and source (Cox, Holden & Sagovsky 1987). Use a validated Hindi / Telugu translation and state the cut-off used. | Cox JL, Holden JM, Sagovsky R. Br J Psychiatry. 1987;150:782-6. PMID 3651732. doi:10.1192/bjp.150.6.782 |
| Pelvic Organ Prolapse Quantification (POP-Q) | — | **free** | Published measurement system (ICS / AUGS / SGS); free to use with citation. Stages 0–IV from 9 points. | Bump RC et al. Am J Obstet Gynecol. 1996;175(1):10-7. PMID 8694033. doi:10.1016/s0002-9378(96)70243-0 |
| Pelvic Floor Distress Inventory-20 (PFDI-20) | 0–300 | **verify** | Widely used in trials; copyright status for research use not confirmed. Check with the developers before printing items. No items bundled. | Barber MD, Walters MD, Bump RC. Am J Obstet Gynecol. 2005;193(1):103-13. PMID 16021067. doi:10.1016/j.ajog.2004.12.025 |
| Pelvic Floor Impact Questionnaire-7 (PFIQ-7) | 0–300 | **verify** | As PFDI-20 (same paper). Check permission before use. No items bundled. | Barber MD, Walters MD, Bump RC. Am J Obstet Gynecol. 2005;193(1):103-13. PMID 16021067 |
| ICIQ-UI Short Form | 0–21 | **permission needed** | Register on iciq.net and accept the licence (free for non-commercial academic research); use official translations. No items bundled. | Avery K et al. Neurourol Urodyn. 2004;23(4):322-30. PMID 15227649. doi:10.1002/nau.20041 |
| Female Sexual Function Index (FSFI) | 2–36 | **verify** | Copyright of the developers; terms for research use not confirmed here. Check before use. Sensitive topic: IEC approval and private administration. No items bundled. | Rosen R et al. J Sex Marital Ther. 2000;26(2):191-208. PMID 10782451. doi:10.1080/009262300278597 |
| Menopause Rating Scale (MRS) | 0–44 | **verify** | Reported as free to use (developers, Berlin); confirm current terms and use an official translation. No items bundled yet. | Heinemann K et al. Health Qual Life Outcomes. 2004;2:45. PMID 15345062. doi:10.1186/1477-7525-2-45 |
| Bishop score (cervical favourability) | 0–13 | **free** | Published score; free to use. Built as a calculator (OBG_CALC.Bishop). | Bishop EH. Obstet Gynecol. 1964;24:266-8. PMID 14199536 |
| APGAR score | 0–10 | **free** | Published score; free to use. Built as a calculator (OBG_CALC.APGAR). | Apgar V. Curr Res Anesth Analg. 1953;32(4):260-7. PMID 13083014 |
| Visual Analogue Scale (VAS) for pain | 0–100 | **free** | Free; a 100 mm line. State the anchors and whether you use mm or cm. | Hawker GA et al. Arthritis Care Res (Hoboken). 2011;63 Suppl 11:S240-52. PMID 22588748 |
| Numeric Rating Scale (NRS 0–10) for pain | 0–10 | **free** | Free to use. | Hawker GA et al. Arthritis Care Res (Hoboken). 2011;63 Suppl 11:S240-52. PMID 22588748 |
| WHOQOL-BREF | 0–100 | **permission needed** | WHO instrument: free of charge but WHO asks users to request permission / register; use the official Indian-language version. No items bundled. | The WHOQOL Group. Psychol Med. 1998;28(3):551-8. PMID 9626712. doi:10.1017/s0033291798006667 |
| PCOS Health-Related Quality of Life Questionnaire (PCOSQ) | — | **permission needed** | Copyrighted (McMaster University developers). Ask permission before use. No items bundled. | Cronin L et al. J Clin Endocrinol Metab. 1998;83(6):1976-87. PMID 9626128. doi:10.1210/jcem.83.6.4990 |
| Endometriosis Health Profile-30 (EHP-30) | 0–100 | **permission needed** | Licensed (University of Oxford, via Oxford University Innovation). A licence is needed even for academic use. No items bundled. | Jones G et al. Obstet Gynecol. 2001;98(2):258-64. PMID 11506842. doi:10.1016/s0029-7844(01)01433-8 |
| Menopause-Specific Quality of Life (MENQOL) | — | **permission needed** | Copyrighted; permission from the copyright holder is needed. No items bundled. | Hilditch JR et al. Maturitas. 1996;24(3):161-75. PMID 8844630. doi:10.1016/s0378-5122(96)82006-8 |
| Uterine Fibroid Symptom and QoL questionnaire (UFS-QOL) | 0–100 | **verify** | Copyrighted by the developers; check licence terms for research use before printing items. No items bundled. | Spies JB et al. Obstet Gynecol. 2002;99(2):290-300. PMID 11814511. doi:10.1016/s0029-7844(01)01702-1 |

## 5. Investigations and patient messages

Turnaround days are typical values (0 = same day).

| Investigation | Usual days |
|---|---|
| ANC profile (CBC, blood group & Rh, RBS, HIV, HBsAg, VDRL/RPR, urine R/M) | 1 |
| CBC / haemoglobin | 0 |
| Blood group & Rh typing | 0 |
| Indirect Coombs test (ICT) with titre | 1 |
| Direct Coombs test (cord blood) | 1 |
| Kleihauer-Betke test (fetomaternal haemorrhage) | 1 |
| OGTT 75 g single-step, 2-h value (DIPSI / MoHFW) | 0 |
| OGTT 75 g, fasting / 1 h / 2 h (IADPSG) | 0 |
| HbA1c | 1 |
| TSH (± free T4) | 1 |
| Serum ferritin | 1 |
| HPLC / Hb electrophoresis (thalassaemia screen) | 3 |
| HIV / HBsAg / VDRL (RPR) / anti-HCV | 1 |
| Point-of-care HIV & syphilis test | 0 |
| Urine routine & microscopy | 0 |
| Urine culture & sensitivity | 3 |
| Urine dipstick for protein | 0 |
| Urine protein:creatinine ratio | 1 |
| PIH profile (CBC + platelets, LFT, RFT, uric acid, LDH, urine protein) | 0 |
| Coagulation profile (PT/INR, aPTT, fibrinogen) | 0 |
| Peripheral smear (haemolysis, schistocytes) | 0 |
| Urine pregnancy test | 0 |
| Serum β-hCG, quantitative (repeat after 48 h) | 0 |
| Dating scan (CRL, first trimester) | 0 |
| NT scan (11+0 to 13+6 weeks) | 0 |
| First-trimester combined screening (NT + PAPP-A + free β-hCG) | 3 |
| Quadruple marker test | 3 |
| Anomaly scan (18–22 weeks) | 0 |
| Fetal echocardiography | 1 |
| Growth scan with umbilical artery / MCA Doppler | 0 |
| NST / CTG | 0 |
| Biophysical profile (BPP) | 0 |
| Vaginal swab for group B streptococcus (culture) | 3 |
| High vaginal swab culture | 3 |
| Wet mount / KOH / Gram stain (Nugent / Amsel) | 0 |
| Cervical / vaginal NAAT for chlamydia and gonorrhoea | 3 |
| Pap smear (conventional cytology) | 7 |
| Liquid-based cytology (LBC) | 7 |
| HPV DNA test | 7 |
| VIA / VILI | 0 |
| Colposcopy ± directed biopsy (histology) | 7 |
| Endometrial biopsy / curettage (histopathology) | 7 |
| Histopathology of products of conception | 7 |
| Histopathology of hysterectomy / ovarian specimen | 7 |
| CA-125 | 1 |
| Germ-cell tumour markers (AFP, LDH, β-hCG) | 2 |
| Day 2–3 FSH / LH / oestradiol | 1 |
| Serum prolactin | 1 |
| AMH | 2 |
| Semen analysis (WHO 2021 manual) | 1 |
| Hysterosalpingography (HSG) | 0 |
| Transvaginal ultrasound (TVS) | 0 |
| MRI pelvis | 2 |

| Template | Source |
|---|---|
| Antenatal check-up reminder | WHO Recommendations on antenatal care for a positive pregnancy experience 2016 (8 contacts); MoHFW Mother and Child Protection card (2018) / PMSMA guidance |
| Danger signs in pregnancy | WHO Pregnancy, childbirth, postpartum and newborn care: a guide for essential practice (3rd ed 2015) — danger signs; MoHFW MCP card (2018) — verify the ambulance numbers for your state |
| After delivery: care for mother | WHO Recommendations on maternal and newborn care for a positive postnatal experience 2022; MoHFW Home-Based Newborn Care / MCP card (2018) |
| After caesarean section | NICE NG192 Caesarean birth (2021) — recovery and information sections; NICE NG194 Postnatal care (2021) for warning symptoms |
| How to take iron tablets | MoHFW Anemia Mukt Bharat operational guidelines 2018 (IEC messages); WHO ANC recommendations 2016 |

---

## 6. Labour-room / OT classifications

Stored in `OBG_DATA.classifications` as `{ name, src, items: [{ id, label, desc }], suffix? }`.

### Robson Ten-Group Classification System (caesarean audit) (`robson`)
| Code | Meaning |
|---|---|
| Group 1 | Nulliparous, single cephalic, ≥ 37 weeks, spontaneous labour |
| Group 2 | Nulliparous, single cephalic, ≥ 37 weeks, induced labour (2a) or caesarean before labour (2b) |
| Group 3 | Multiparous without a previous uterine scar, single cephalic, ≥ 37 weeks, spontaneous labour |
| Group 4 | Multiparous without a previous uterine scar, single cephalic, ≥ 37 weeks, induced labour (4a) or caesarean before labour (4b) |
| Group 5 | All multiparous with at least one previous uterine scar, single cephalic, ≥ 37 weeks (5.1 one scar, 5.2 two or more) |
| Group 6 | All nulliparous with a single breech |
| Group 7 | All multiparous with a single breech, including previous uterine scar |
| Group 8 | All multiple pregnancies, including previous uterine scar |
| Group 9 | All women with a single pregnancy in transverse or oblique lie, including previous uterine scar |
| Group 10 | All single cephalic < 37 weeks, including previous uterine scar |

Source: WHO. Robson Classification: Implementation Manual. Geneva: World Health Organization; 2017. Robson MS. Fetal Matern Med Rev 2001;12:23-39. Built as a calculator (OBG_CALC.Robson)

### Perineal tear classification (incl. obstetric anal sphincter injury) (`tear`)
| Code | Meaning |
|---|---|
| First degree | Injury to perineal skin and / or vaginal mucosa only |
| Second degree | Injury to perineum involving perineal muscles but not the anal sphincter |
| Third degree 3a | Less than 50% of external anal sphincter (EAS) thickness torn |
| Third degree 3b | More than 50% of EAS thickness torn |
| Third degree 3c | Both EAS and internal anal sphincter (IAS) torn |
| Fourth degree | Injury to the anal sphincter complex (EAS and IAS) and the anorectal mucosa |
| Rectal buttonhole | Tear of the rectal mucosa with an intact anal sphincter: not a fourth-degree tear; record separately |

Source: RCOG Green-top Guideline 29: The management of third- and fourth-degree perineal tears (2015) — Sultan classification

### Postpartum haemorrhage severity (by blood loss) (`pphStage`)
| Code | Meaning |
|---|---|
| Not PPH (< 500 mL) | Blood loss below 500 mL — still act on clinical signs of shock |
| Minor PPH (500–1000 mL) | Blood loss 500–1000 mL without clinical shock |
| Major PPH, moderate (1001–2000 mL) | Blood loss more than 1000 mL and up to 2000 mL |
| Major PPH, severe (> 2000 mL) | Blood loss more than 2000 mL, or continuing bleeding / clinical shock |

Source: RCOG Green-top Guideline 52: Prevention and management of postpartum haemorrhage (BJOG 2017;124:e106-49, PMID 27981719). Primary PPH = loss of ≥ 500 mL within 24 h of birth

### Urgency of caesarean section (Lucas / NICE four categories) (`csUrgency`)
| Code | Meaning |
|---|---|
| Category 1 | Immediate threat to the life of the woman or fetus (e.g. abruption, cord prolapse, uterine rupture, fetal bradycardia). Aim: within 30 min of decision |
| Category 2 | Maternal or fetal compromise that is not immediately life-threatening. Aim: within 75 min of decision |
| Category 3 | No maternal or fetal compromise but needs early delivery |
| Category 4 | Delivery timed to suit the woman and the maternity team (elective) |

Source: Lucas DN et al. Urgency of caesarean section: a new classification. J R Soc Med 2000;93:346-50 (PMID 10928020); NICE NG192 Caesarean birth (2021): category 1 within 30 min and category 2 within 75 min of the decision as audit standards

### FIGO PALM-COEIN classification of causes of abnormal uterine bleeding (`figo_aub`)
| Code | Meaning |
|---|---|
| AUB-P Polyp | Endometrial or endocervical polyp |
| AUB-A Adenomyosis | Adenomyosis (by imaging criteria) |
| AUB-L Leiomyoma | Fibroid: submucous (L-SM) or other (L-O); FIGO subtypes 0–8 |
| AUB-M Malignancy & hyperplasia | Premalignant (atypical hyperplasia) or malignant lesion |
| AUB-C Coagulopathy | Systemic disorder of haemostasis (e.g. von Willebrand disease) |
| AUB-O Ovulatory dysfunction | Anovulation / oligo-ovulation (e.g. PCOS, thyroid, hyperprolactinaemia, extremes of reproductive age) |
| AUB-E Endometrial | Primary endometrial disorder (disturbed local haemostasis, endometritis) |
| AUB-I Iatrogenic | Medicines or devices (e.g. hormones, anticoagulants, IUD). 2018: anticoagulants moved here from C |
| AUB-N Not otherwise classified | Rare or poorly defined causes (e.g. AV malformation, isthmocele / niche) |

Source: Munro MG et al. Int J Gynaecol Obstet 2011;113:3-13 (PMID 21345435); 2018 revision: Munro MG et al. Int J Gynaecol Obstet 2018;143:393-408 (PMID 30198563)

### Mode of delivery (`mode`)
| Code | Meaning |
|---|---|
| Spontaneous vaginal delivery | Normal vertex vaginal birth without instruments (with or without episiotomy) |
| VBAC | Vaginal birth after a previous caesarean (record instruments, if used, as well) |
| Assisted vaginal: vacuum | Ventouse / vacuum-assisted birth |
| Assisted vaginal: forceps | Outlet, low or mid-cavity forceps |
| Assisted vaginal breech | Vaginal breech delivery |
| LSCS – elective | Planned caesarean before labour (urgency category 4) |
| LSCS – emergency | Unplanned caesarean (urgency category 1–3) |

Source: Labour-room register categories (MoHFW HMIS delivery reporting); instrumental birth definitions per RCOG Green-top 26 Assisted vaginal birth (2020)

---

## 7. Open questions for Sriram / OBG PG

**ICD-10**
1. **Convention:** I stored WHO ICD-10 2019 codes at category / 4-character level (e.g. GDM `O24.4`, gestational hypertension `O13`). CM needs trimester / fetus / side characters (last column of section 1). Does your MRD code WHO 2019 like this?
2. **Fetal distress `O68.0`** ("labour and delivery complicated by fetal heart rate anomaly") is a WHO code that CM does not have (CM uses O76; CM O68 means abnormal fetal acid-base balance), so the tool could not check it. Please confirm in the WHO browser (icd.who.int/browse10/2019/en). For antenatal fetal compromise WHO also has O36.3.
3. **Atypical endometrial hyperplasia `N85.1`** (WHO: adenomatous hyperplasia of endometrium) is not in CM (CM uses N85.02 "EIN"). Please confirm in the WHO browser.
4. **Placenta praevia:** in WHO, O44.0 / O44.1 mean any praevia without / with haemorrhage; in CM they mean *complete* praevia only (partial and low-lying have their own codes). Add separate low-lying / partial entries?
5. **PROM vs PPROM:** WHO O42 is split by time to labour (O42.0 within 24 h, O42.1 after 24 h, O42.2 delayed by therapy), not by gestation, so both use `O42.9` here. OK, or code by time to labour?
6. **Bacterial vaginosis:** stored `N76.0` (acute vaginitis). Some MRDs add B96.8 (organism). Which does yours use?
7. **Eclampsia:** stored `O15.9` (timing unspecified). Prefer O15.0 (pregnancy) / O15.1 (labour) / O15.2 (puerperium) as separate entries?
8. **Cholestasis of pregnancy:** WHO has only `O26.6` (liver disorders in pregnancy); CM has a specific O26.64x. OK?
9. **Anaemia / hypothyroidism / heart disease in pregnancy** (O99.0 / O99.2 / O99.4) are normally coded with a second code for the condition (D50–D64, E03.9, I-code). Should the app store a second code?
10. **Hyperemesis:** stored `O21.1` (with metabolic disturbance). Add O21.0 (mild)?
11. **Postpartum depression `F53.0`:** valid in CM ("postpartum depression"); WHO 2019 F53.0 is "mild mental and behavioural disorders associated with the puerperium" (includes postnatal depression NOS). Please confirm.

**Calculators**
12. **CRL formula:** 8.052 × √CRL + 23.73 is the Robinson & Fleming formula as quoted in later reviews and BMUS guidance; the 1975 abstract does not print it. Please check against the paper or your scan machine. (Some machines use Hadlock instead.)
13. **Cycle-length adjustment** of the EDD (+/− cycle − 28 days) is common teaching but not in ACOG CO 700, which advises a dating scan when the cycle is irregular or unknown. Keep the adjustment, or remove it and only warn?
14. **+280 days vs classic Naegele (+7 days −3 months +1 year):** they can differ by 1–2 days (e.g. LMP 29 May 2023 → 4 Mar 2024 by +280, 5 Mar 2024 by the classic rule). The app uses +280 (ACOG). OK?
15. **Modified Bishop:** I am not certain of the dilatation bands (< 1 / 1–2 / 2–4 / > 4 cm) or whether position scores 0–2 or 0–1 in the NICE CG70 table. Please check against NICE CG70 or your unit's chart before this calculator is shown.
16. **Bishop bands:** ACOG uses > 8 favourable and ≤ 6 unfavourable. NICE NG207 uses Bishop ≤ 6 vs > 6 to choose the induction method. Which wording do you want?
17. **MEOWS edges:** the CEMACH chart prints ranges ("35–36", "150–160", "90–100", "21–30"). The app treats both ends as yellow and 36.0 °C as normal. Hospital charts differ (some add lochia, proteinuria, liquor, "looks unwell"). Please share your labour-ward chart.
18. **Shock index bands:** combined from Nathan 2015 (< 0.9 reassuring, ≥ 1.7 urgent) and Le Bas 2014 (> 1.0 transfusion likely). Some programmes (CRADLE) use ≥ 0.9 amber and ≥ 1.4 red. Which do you want?
19. **PPH definition:** RCOG 2016 (minor 500–1000, major > 1000 mL). ACOG reVITALize uses ≥ 1000 mL or loss with signs of hypovolaemia; the 2023 WHO / FIGO consensus adds ≥ 300 mL with abnormal vital signs. I did not include the 2023 criteria because I could not check the exact text. Which definition should the log use?
20. **BMI Asian cut-offs:** I used the Indian consensus (Misra 2009: 23 overweight, 25 obese). WHO 2004 Asian action points are 23 / 27.5. Which?
21. **Ganzoni in pregnancy:** which target Hb (11 g/dL is common in Indian protocols; the original used 15) and which weight (pre-pregnancy or current)? Please give your unit's / MoHFW protocol.
22. **Robson:** a nulliparous woman with a non-caesarean scar (e.g. myomectomy) is placed in group 1 / 2 here. Group 5 is not split into 5.1 / 5.2 (one vs two or more scars). Want the 5.1 / 5.2 split?
23. **Methotrexate dose** is rounded to the nearest mg with no cap. Does your pharmacy round differently?

**Drugs**
24. **Aspirin:** NICE 75–150 mg; ACOG 81 mg; ASPRE / FIGO 150 mg at night; stop at 36 weeks or at birth? What does your unit / FOGSI use?
25. **Calcium:** MoHFW 2014 is 1 g/day from 14 weeks; WHO is 1.5–2 g/day from 20 weeks. I showed both.
26. **IV iron:** please give the current MoHFW Anemia Mukt Bharat / IV FCM guidance edition and protocol (iron sucrose 200 mg alternate days; FCM dose in pregnancy) so I can cite it exactly.
27. **Oxytocin:** max infusion rate for induction (20 vs 32 milliunits/min) and the PPH infusion strength (WHO 20 IU in 1 L; RCOG uses 40 IU in 500 mL at 125 mL/h). Please give your labour-ward protocol.
28. **MgSO4:** please give the MoHFW guidance edition you follow. Low-dose ("Dhaka") regimens used in some Indian units are not included.
29. **Anti-D:** UK doses are given (500 IU postnatal, 1500 IU at 28 weeks). Indian practice is often 300 micrograms (1500 IU) postnatal and 50 micrograms before 12 weeks. Confirm your unit's doses.
30. **Metformin:** max 2 g/day in pregnancy (BNF / NICE) vs 2.5 g/day in some protocols.
31. **Letrozole:** off-label for infertility in India (DCGI 2011 notice); max 7.5 mg/day used in trials. Confirm how you want this shown.
32. **Nifedipine tocolysis** (20 mg then 10–20 mg 3–4 times daily) is from RCOG Green-top 1b (2011; check it is still current) and NICE NG25 — confirm your protocol and the maintenance product (MR vs retard).
33. **Dinoprostone:** intracervical 0.5 mg gel up to 3 doses / 24 h is from the product information. Confirm with your brand.
34. **Methylergometrine** max 1 mg (5 doses) per WHO MCPC — confirm.
35. **Insulin:** no starting dose is given (individualised). Want a weight-based starting dose? Please give the source you use.
36. **Not included** (give a source if you want them): ursodeoxycholic acid for ICP (RCOG Green-top 43 was revised recently; I could not check the current advice), doxylamine-pyridoxine for nausea, hydroxyprogesterone caproate, GnRH analogues, dienogest, LNG-IUS, copper IUD, ulipristal, cabergoline, labour analgesia, antiepileptics in pregnancy.

**Other**
37. **Thesis scale licences:** "verify" — PFDI-20 / PFIQ-7, FSFI, MRS, UFS-QOL; "permission needed" (no items bundled) — ICIQ-UI SF (registration), WHOQOL-BREF, PCOSQ, EHP-30, MENQOL. EPDS and POP-Q are free with citation, but no item text is bundled yet: say if you want EPDS items added (with the citation printed).
38. **Patient messages** are English only; Hindi and Telugu need a native speaker and IEC check. The ambulance numbers (108 / 102) vary by state.
39. **Investigation turnaround days** are typical teaching-hospital values. Change any that do not fit your lab.
40. **Mode of delivery:** VBAC overlaps with SVD / instrumental. Keep VBAC as its own option or make it a tick-box?
