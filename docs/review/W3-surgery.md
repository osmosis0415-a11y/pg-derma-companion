# W3 General Surgery (MS): clinical data review

**For:** Sriram. **Files:** `web/src/depts/surgery-data.js` (diagnoses, investigations, drugs, thesis scales, patient messages, OT-log classifications), `web/src/depts/surgery-calc.js` (7 calculators) and `web/test/surgery.test.js` (all checks passing).

**Counts:** 86 diagnoses, 41 investigations, 37 drugs, 7 calculators, 17 thesis scales, 4 patient message templates, 4 classifications (ASA, wound class, Clavien-Dindo, NCEPOD).

**How to read this**
- Every ICD-10 code is a WHO ICD-10 (2019) code, which Indian hospitals use. I checked each one against the US ICD-10-CM FY2027 code set with the ICD-10 tool. "same" means the code is valid as it stands in both. Where CM needs more characters or a different code, that is in the last column. The app stores the WHO code.
- Drug doses are **adult doses only**, each with a source. "Max (per)" now says whether the maximum is per **dose**, per **day** or a **total** per procedure (the open follow-up from Medicine, issue #31). If I was not sure of a dose I left the drug out and listed it under Open questions.
- The calculators are separate from the Dermatology scores, so Derma users do not see them.
- Nothing here is Verified. Only you mark items Verified.

---

## 1. Diagnoses with ICD-10

| Diagnosis | Category | ICD-10 (WHO) | ICD-10-CM difference |
|---|---|---|---|
| Acute appendicitis | Acute abdomen / GI | K35.8 | K35.80 |
| Acute appendicitis with localised peritonitis (incl. perforation) | Acute abdomen / GI | K35.3 | K35.30–K35.33 (by gangrene / perforation / abscess) |
| Perforated duodenal ulcer | Acute abdomen / GI | K26.5 | same |
| Perforated gastric ulcer | Acute abdomen / GI | K25.5 | same |
| Adhesive small bowel obstruction | Acute abdomen / GI | K56.5 | K56.50 (K56.51 partial, K56.52 complete) |
| Intestinal obstruction, unspecified | Acute abdomen / GI | K56.6 | K56.609 (K56.600 partial, K56.601 complete) |
| Sigmoid volvulus | Acute abdomen / GI | K56.2 | same |
| Acute mesenteric ischaemia | Acute abdomen / GI | K55.0 | K55.0xx (split by small/large bowel, ischaemia vs infarction, extent; e.g. K55.019, K55.029) |
| Abdominal (intestinal / peritoneal) tuberculosis | Acute abdomen / GI | A18.3 | A18.31 peritonitis / A18.32 enteritis / A18.39 retroperitoneal |
| Generalised peritonitis | Acute abdomen / GI | K65.0 | same |
| Ileal perforation (enteric / non-traumatic) | Acute abdomen / GI | K63.1 | same |
| Symptomatic gallstones (cholelithiasis) | Hepatobiliary & pancreas | K80.2 | K80.20 |
| Acute calculous cholecystitis | Hepatobiliary & pancreas | K80.0 | K80.00 |
| Chronic calculous cholecystitis | Hepatobiliary & pancreas | K80.1 | K80.10 |
| Choledocholithiasis (CBD stones) | Hepatobiliary & pancreas | K80.5 | K80.50 |
| Acute cholangitis | Hepatobiliary & pancreas | K83.0 | K83.09 (with CBD stones: K80.3x) |
| Acute pancreatitis | Hepatobiliary & pancreas | K85.9 | K85.90 |
| Acute biliary (gallstone) pancreatitis | Hepatobiliary & pancreas | K85.1 | K85.10 |
| Chronic pancreatitis | Hepatobiliary & pancreas | K86.1 | same |
| Pyogenic liver abscess | Hepatobiliary & pancreas | K75.0 | same |
| Amoebic liver abscess | Hepatobiliary & pancreas | A06.4 | same |
| Hydatid cyst of liver | Hepatobiliary & pancreas | B67.0 | same |
| Inguinal hernia, unilateral (uncomplicated) | Hernia & abdominal wall | K40.9 | K40.90 (K40.91 recurrent) |
| Inguinal hernia, bilateral (uncomplicated) | Hernia & abdominal wall | K40.2 | K40.20 (K40.21 recurrent) |
| Obstructed inguinal hernia (no gangrene) | Hernia & abdominal wall | K40.3 | K40.30 (K40.31 recurrent) |
| Strangulated inguinal hernia (with gangrene) | Hernia & abdominal wall | K40.4 | K40.40 (K40.41 recurrent) |
| Femoral hernia, unilateral (uncomplicated) | Hernia & abdominal wall | K41.9 | K41.90 |
| Umbilical / paraumbilical hernia | Hernia & abdominal wall | K42.9 | same |
| Incisional hernia (uncomplicated) | Hernia & abdominal wall | K43.2 | same |
| Fibroadenoma of breast | Breast | D24 | D24.9 (D24.1 right, D24.2 left) |
| Fibroadenosis / fibrocystic breast disease | Breast | N60.1 | N60.19 (N60.11 right, N60.12 left) |
| Breast abscess | Breast | N61 | N61.1 |
| Gynaecomastia | Breast | N62 | same |
| Mammary duct ectasia | Breast | N60.4 | N60.49 (N60.41 right, N60.42 left) |
| Multinodular goitre (non-toxic) | Thyroid / endocrine / head & neck | E04.2 | same |
| Solitary thyroid nodule (non-toxic) | Thyroid / endocrine / head & neck | E04.1 | same |
| Toxic multinodular goitre | Thyroid / endocrine / head & neck | E05.2 | E05.20 |
| Thyroglossal cyst | Thyroid / endocrine / head & neck | Q89.2 | same |
| Tuberculous cervical lymphadenitis | Thyroid / endocrine / head & neck | A18.2 | same |
| Pleomorphic adenoma of parotid | Thyroid / endocrine / head & neck | D11.0 | same |
| Haemorrhoids | Colorectal & anorectal | K64.9 | same |
| Chronic anal fissure | Colorectal & anorectal | K60.1 | same |
| Fistula-in-ano | Colorectal & anorectal | K60.3 | K60.30 (since FY2025 CM splits simple/complex and initial/persistent/recurrent: K60.311–K60.329) |
| Perianal abscess | Colorectal & anorectal | K61.0 | same |
| Ischiorectal abscess | Colorectal & anorectal | K61.3 | K61.39 (K61.31 horseshoe) |
| Pilonidal sinus (without abscess) | Colorectal & anorectal | L05.9 | L05.92 (L05.91 pilonidal cyst) |
| Rectal prolapse | Colorectal & anorectal | K62.3 | same |
| Varicose veins of lower limb | Vascular | I83.9 | I83.90 (CM wording "asymptomatic"; symptomatic I83.8xx) |
| Varicose veins with venous ulcer | Vascular | I83.0 | I83.009 (side and ulcer site add characters) |
| Deep vein thrombosis of lower limb | Vascular | I80.2 | I80.209 (side and vein add characters) |
| Peripheral arterial disease (atherosclerosis of limb arteries) | Vascular | I70.2 | I70.209 (stage and side add characters, e.g. I70.26x gangrene) |
| Thromboangiitis obliterans (Buerger's disease) | Vascular | I73.1 | same |
| Acute limb ischaemia (embolism / thrombosis of leg arteries) | Vascular | I74.3 | same |
| Diabetic foot (type 2 DM with peripheral circulatory complication) | Vascular | E11.5 | E11.51 (PAD without gangrene) / E11.52 (with gangrene) / E11.621 (foot ulcer) |
| Renal calculus | Urology (general surgery) | N20.0 | same |
| Ureteric calculus | Urology (general surgery) | N20.1 | same |
| Benign prostatic hyperplasia | Urology (general surgery) | N40 | N40.0 (N40.1 with LUTS) |
| Hydrocele | Urology (general surgery) | N43.3 | same |
| Undescended testis | Urology (general surgery) | Q53.9 | same |
| Phimosis | Urology (general surgery) | N47 | N47.1 |
| Testicular torsion | Urology (general surgery) | N44 | N44.00 (WHO 4th character: see Open questions) |
| Splenic injury (blunt abdominal trauma) | Trauma & burns | S36.0 | S36.00XA (grade + 7th character for encounter) |
| Liver injury | Trauma & burns | S36.1 | S36.119A |
| Burn (code site T20–T25 and extent T31.x as well) | Trauma & burns | T30.0 | same |
| Head injury (intracranial injury, unspecified) | Trauma & burns | S06.9 | S06.9X0A (LOC status + 7th character) |
| Traumatic haemothorax | Trauma & burns | S27.1 | S27.1XXA |
| Traumatic pneumothorax | Trauma & burns | S27.0 | S27.0XXA |
| Cellulitis of limb | Skin & soft tissue | L03.1 | L03.119 (site/side add characters) |
| Cutaneous abscess | Skin & soft tissue | L02.9 | L02.91 |
| Necrotising fasciitis | Skin & soft tissue | M72.6 | same |
| Fournier's gangrene | Skin & soft tissue | N49.3 | same |
| Lipoma | Skin & soft tissue | D17.9 | same |
| Epidermal (sebaceous) cyst | Skin & soft tissue | L72.0 | same |
| Surgical site infection | Skin & soft tissue | T81.4 | T81.40XA (since FY2022 CM splits by depth: T81.41–T81.49) |
| Carcinoma oesophagus | Surgical oncology | C15.9 | same |
| Carcinoma stomach | Surgical oncology | C16.9 | same |
| Carcinoma head of pancreas | Surgical oncology | C25.0 | same |
| Carcinoma gallbladder | Surgical oncology | C23 | same |
| Hepatocellular carcinoma | Surgical oncology | C22.0 | same |
| Carcinoma breast | Surgical oncology | C50.9 | C50.919 (sex, side and quadrant add characters) |
| Carcinoma thyroid | Surgical oncology | C73 | same |
| Carcinoma tongue | Surgical oncology | C02.9 | same |
| Carcinoma colon | Surgical oncology | C18.9 | same |
| Carcinoma rectum | Surgical oncology | C20 | same |
| Carcinoma urinary bladder | Surgical oncology | C67.9 | same |
| Malignant melanoma of skin | Surgical oncology | C43.9 | same |

## 2. Calculators

Empty or non-numeric inputs count as 0 or "absent". A calculator never shows NaN. Every calculator has a hand-checked worked example in `web/test/surgery.test.js`.

### Alvarado score (MANTRELS)
| Item | Points |
|---|---|
| **M**igration of pain to the right iliac fossa | 1 |
| **A**norexia (or acetone in urine) | 1 |
| **N**ausea / vomiting | 1 |
| **T**enderness in the right iliac fossa | 2 |
| **R**ebound tenderness | 1 |
| **E**levated temperature ≥ 37.3 °C (99.1 °F) | 1 |
| **L**eucocytosis > 10,000/mm³ | 2 |
| **S**hift to the left (neutrophils > 75%) | 1 |

Range 0–10. **5–6 compatible, 7–8 probable, 9–10 very probable** (Alvarado 1986). 0–4 is shown as "unlikely" (common convention; not a rule-out on its own).
Worked: migration + anorexia + nausea + RIF tenderness = 1+1+1+2 = **5 (compatible)**; add leucocytosis = **7 (probable)**.
Source: Alvarado A, Ann Emerg Med 1986;15:557, PMID 3963537. WSES Jerusalem guidelines 2020 (Di Saverio, PMID 32295644): use scores to exclude, not to confirm, appendicitis.

### ASA physical status (classification, not a score)
Select I–VI, tick E for emergency. The app shows the class text (e.g. "ASA III: severe systemic disease — E (emergency)"). It does not add anything up. Definitions are in section 6. Source: ASA Physical Status Classification System (amended 13 Dec 2020); Mayhew D, Anaesthesia 2019;74:373, PMID 30648259.

### BISAP (acute pancreatitis, first 24 h)
| Item | Points |
|---|---|
| **B**UN > 25 mg/dL (= blood urea > 53.5 mg/dL; urea > 8.9 mmol/L) | 1 |
| **I**mpaired mental status (GCS < 15) | 1 |
| **S**IRS (≥ 2 of: temp < 36 or > 38 °C; HR > 90; RR > 20 or PaCO2 < 32 mmHg; WBC < 4000 or > 12,000 or > 10% bands) | 1 |
| **A**ge > 60 | 1 |
| **P**leural effusion | 1 |

Range 0–5. **≥ 3 = higher mortality risk.** Worked: BUN 30 + age 65 + effusion = **3 (higher risk)**; age + SIRS = **2 (lower risk)**. Source: Wu BU, Gut 2008;57:1698, PMID 18519429.

### Modified Glasgow (Imrie) score for pancreatitis (within 48 h)
One point each: PaO2 < 8 kPa (60 mmHg); age > 55; WBC > 15 × 10⁹/L; calcium < 2 mmol/L (8 mg/dL); urea > 16 mmol/L (blood urea > 96 mg/dL, BUN > 45 mg/dL); LDH > 600 U/L; albumin < 32 g/L (3.2 g/dL); glucose > 10 mmol/L (180 mg/dL) with no known diabetes. Range 0–8. **≥ 3 = predicted severe.** Worked: age + WBC = **2 (mild)**; age + WBC + low calcium = **3 (severe)**. Source: Blamey SL, Imrie CW et al, Gut 1984;25:1340, PMID 6510766 (8-factor system).

### Glasgow-Blatchford bleeding score (upper GI bleed)
The original uses urea in **mmol/L**. The app also takes blood urea or BUN in mg/dL (choose the unit). The mg/dL cut-offs are the mmol/L values converted (blood urea mg/dL = mmol/L × 6.006, rounded; BUN mg/dL = mmol/L × 2.801).

| Urea mmol/L | Blood urea mg/dL | BUN mg/dL | Points |
|---|---|---|---|
| < 6.5 | < 39 | < 18.2 | 0 |
| 6.5 – < 8.0 | 39 – < 48 | 18.2 – < 22.4 | 2 |
| 8.0 – < 10.0 | 48 – < 60 | 22.4 – < 28 | 3 |
| 10.0 – < 25.0 | 60 – < 150 | 28 – < 70 | 4 |
| ≥ 25.0 | ≥ 150 | ≥ 70 | 6 |

| Haemoglobin (g/dL) | Men | Women |
|---|---|---|
| ≥ 13 (men) / ≥ 12 (women) | 0 | 0 |
| 12 – < 13 | 1 | 0 |
| 10 – < 12 | 3 | 1 |
| < 10 | 6 | 6 |

| Other | Points |
|---|---|
| Systolic BP 100–109 / 90–99 / < 90 mmHg | 1 / 2 / 3 |
| Pulse ≥ 100/min | 1 |
| Melaena | 1 |
| Syncope | 2 |
| Hepatic disease | 2 |
| Cardiac failure | 2 |

Range 0–23. Band: **0–1 very low risk** (ESGE 2021: may be managed as an outpatient with outpatient endoscopy; the original paper used 0), **≥ 2 not low risk** (admit). If urea, Hb or SBP is empty the app says "Incomplete" instead of a band. If sex is not chosen, the male Hb bands are used (they give equal or higher points).
Worked: man, urea 9 mmol/L (3), Hb 11 (3), SBP 95 (2), pulse 110 (1), melaena (1) = **10**. Same patient with blood urea 54 mg/dL or BUN 25.2 mg/dL = **10**.
Sources: Blatchford O, Lancet 2000;356:1318, PMID 11073021; ESGE NVUGIH guideline 2021 (Gralnek, PMID 33567467).

### Burns %TBSA: Rule of Nines (adults)
| Region | % of body |
|---|---|
| Head & neck | 9 |
| Each upper limb | 9 |
| Front of trunk | 18 |
| Back of trunk | 18 |
| Each lower limb | 18 |
| Perineum / genitalia | 1 |

For each region you enter **what % of that region is burned** (0–100). The app adds region weight × that %. Count only partial- and full-thickness burns, **not** simple erythema (superficial). Capped at 100%.
Bands: ≥ 20% "major burn: formal IV resuscitation"; 15–19% "some guidelines start at 15% — senior decision"; < 15% oral / maintenance fluid usually enough.
Worked: whole head (9) + whole front of trunk (18) + half of left arm (4.5) = **31.5%**.
Sources: Wallace AB, Lancet 1951;1:501, PMID 14805109; ISBI Practice Guidelines 2016, PMID 27542292. Not for children: Lund-Browder is not built yet (see Open questions).

### Parkland formula (adult)
**24-h volume (Ringer's lactate) = 4 mL × weight (kg) × %TBSA.** Half in the first 8 h **from the time of the burn** (not from arrival); the other half over the next 16 h. If the patient arrives late, the first half is given over the hours left of the first 8 (the app asks "hours since the burn"). Titrate to urine output 0.5 mL/kg/h in adults; the formula is only a starting point.
Worked (as asked): **70 kg, 30% → 4 × 70 × 30 = 8400 mL / 24 h; 4200 mL in the first 8 h = 525 mL/h; then 4200 mL over 16 h = 262.5 mL/h.** Same patient arriving 2 h after the burn: 4200 mL over 6 h = **700 mL/h**. 80 kg, 50% → 16,000 mL; 1000 mL/h then 500 mL/h.
Sources: Baxter CR, Shires T, Ann N Y Acad Sci 1968;150:874, PMID 4973463; ISBI 2016, PMID 27542292. **Note:** ATLS 10th edition (2018) starts adult thermal burns at **2 mL/kg/%TBSA** (4 mL for electrical burns). The app uses the classic 4 mL. See Open questions.

---

**QA note (16 Dec):** weight is held to 0–350 kg. Above 350 the result stops at 350 kg and says to check the weight is in kg, not grams.

## 3. Drug doses (adult)

"Weight rule" is what the app multiplies by the patient's weight. "Max (per)" caps that result.

| Drug | Adult dose | Weight rule | Max (per) | Monitoring | Source |
|---|---|---|---|---|---|
| Cefazolin (surgical prophylaxis) | 2 g IV within 60 min before incision (3 g if weight ≥ 120 kg). Redose every 4 h during long surgery or if blood loss > 1500 mL. Stop within 24 h | — | — | Allergy history | ASHP/IDSA/SIS/SHEA Clinical practice guidelines for antimicrobial prophylaxis in surgery 2013 (Bratzler, Am J Health Syst Pharm 2013;70:195-283, PMID 23327981) |
| Cefuroxime (surgical prophylaxis) | 1.5 g IV within 60 min before incision. Redose every 4 h during long surgery. Stop within 24 h | — | — | — | ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981) |
| Clindamycin (prophylaxis, β-lactam allergy) | 900 mg IV within 60 min before incision. Redose every 6 h during long surgery | — | — | Diarrhoea (C. difficile) | ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981) |
| Vancomycin (prophylaxis) | 15 mg/kg IV, infusion started within 120 min before incision (infuse over ≥ 60 min). No routine redose | 15 mg/kg single IV dose (prophylaxis) | — | Infusion reaction (slow the rate), RFT | ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981) |
| Gentamicin | Prophylaxis: 5 mg/kg IV single dose (dosing weight if > 20% above ideal). Treatment: 5–7 mg/kg IV once daily, then by levels | 5–7 mg/kg once daily | — | Levels (trough), creatinine, hearing | ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981) for prophylaxis; BNF (current) for once-daily treatment |
| Metronidazole (IV) | Prophylaxis: 500 mg IV within 60 min before incision (with cefazolin) for colorectal / appendix surgery. Treatment: 500 mg IV every 8 h | — | — | LFT if prolonged; neuropathy on long courses | ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981); BNF (current) |
| Ceftriaxone | Treatment: 1–2 g IV once daily. Prophylaxis (e.g. biliary): 2 g IV single dose | — | — | — | BNF (current); ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981) |
| Piperacillin-tazobactam | 4.5 g IV every 8 h; every 6 h in severe infection | — | — | RFT | BNF (current); ICMR Treatment Guidelines for Antimicrobial Use in Common Syndromes 2019 |
| Meropenem | 1 g IV every 8 h | — | — | RFT | BNF (current); ICMR Treatment Guidelines for Antimicrobial Use 2019 |
| Amoxicillin-clavulanate | Oral 625 mg every 8 h; IV 1.2 g every 8 h | — | — | — | BNF (current) |
| Ciprofloxacin | Oral 500 mg every 12 h (250–750 mg); IV 400 mg every 8–12 h | — | — | ECG if QT risk | BNF (current); MHRA Drug Safety Update March 2019 (fluoroquinolones) |
| Paracetamol (oral / IV) | 1 g every 4–6 h; max 4 g/day (adult ≥ 50 kg). IV in adults < 50 kg: 15 mg/kg per dose, max 60 mg/kg/day | — | 4000 mg per day | — | BNF (current) |
| Diclofenac | Oral 75–150 mg/day in 2–3 divided doses. IM / IV 75 mg once daily (twice daily if severe) for max 2 days. Max 150 mg/day by all routes | — | 150 mg per day | Creatinine, BP | BNF (current) |
| Ketorolac | IV / IM: 10 mg first, then 10–30 mg every 4–6 h (every 2 h in the early post-op period if needed). Max 90 mg/day (60 mg/day in elderly, < 50 kg or renal impairment). Max 2 days | — | 90 mg per day | Creatinine, bleeding | BNF (current) |
| Ibuprofen | 300–400 mg 3–4 times daily with food; max 2.4 g/day | — | 2400 mg per day | Creatinine, BP | BNF (current) |
| Tramadol | 50–100 mg every 4–6 h (oral, IM or slow IV); max 400 mg/day (300 mg/day over 75 years) | — | 400 mg per day | Sedation, respiratory rate | BNF (current) |
| Morphine (acute post-op pain) | SC / IM 5–10 mg every 4 h as needed (lower dose in elderly / frail). IV: small increments titrated to effect under monitoring, per local acute pain protocol | — | — | Sedation score, respiratory rate, SpO2 | BNF (current) — IV titration step: verify against local acute pain protocol (see Open questions) |
| Naloxone (opioid respiratory depression) | Post-operative respiratory depression: 100–200 micrograms IV (1.5–3 micrograms/kg), then 100 micrograms every 2 min until breathing is adequate | — | — | Respiratory rate, sedation, SpO2 | BNF (current) |
| Enoxaparin | Prophylaxis: 40 mg SC once daily, first dose 6–12 h after surgery (or 12 h before); continue ≥ 7 days or until mobile; 28 days after major abdominal / pelvic cancer surgery. Treatment: 1 mg/kg SC every 12 h | 1 mg/kg/dose every 12 h (treatment) | — | Platelets (HIT), creatinine | NICE NG89 Venous thromboembolism in over 16s (2018, updated 2019); BNF (current) |
| Unfractionated heparin (SC prophylaxis) | 5000 units SC 2 h before surgery, then every 8–12 h until mobile | — | — | Platelets (HIT) | BNF (current); NICE NG89 (2018) |
| Pantoprazole | 40 mg IV or oral once daily | — | — | — | BNF (current) |
| Ondansetron | PONV prevention: 4 mg IV at end of surgery. Treatment: 4 mg IV | — | — | ECG if QT risk | Fourth Consensus Guidelines for PONV 2020 (Gan, Anesth Analg 2020;131:411-48, PMID 32467512); BNF (current) |
| Dexamethasone (PONV prophylaxis) | 4–5 mg IV at induction | — | — | Glucose in diabetics | Fourth Consensus Guidelines for PONV 2020 (Gan, PMID 32467512) |
| Metoclopramide | 10 mg up to 3 times daily (oral / IM / slow IV); max 30 mg/day; max 5 days | — | 30 mg per day | — | BNF (current); EMA / MHRA 2013 restriction |
| Hyoscine butylbromide | 20 mg IM or slow IV, repeat after 30 min if needed; max 100 mg/day | — | 100 mg per day | Heart rate | BNF (current); MHRA Drug Safety Update February 2017 |
| Ringer's lactate / Hartmann's (resuscitation) | Resuscitation: 500 mL bolus over < 15 min, reassess; repeat up to 2000 mL, then seek senior help | — | — | HR, BP, capillary refill, urine output, lactate | NICE CG174 Intravenous fluid therapy in adults in hospital (2013, updated 2017) |
| Sodium chloride 0.9% (normal saline) | Resuscitation bolus as for Ringer’s lactate (500 mL over < 15 min). Replacement of GI losses (e.g. vomiting, NG aspirate) with potassium as needed | — | — | Na+, K+, Cl−, fluid balance | NICE CG174 (2013, updated 2017) |
| Maintenance IV fluids (routine) | 25–30 mL/kg/day water + about 1 mmol/kg/day each of Na+, K+ and Cl− + 50–100 g/day glucose | — | — | Daily weight, fluid balance, electrolytes | NICE CG174 (2013, updated 2017) |
| Td vaccine (tetanus-diphtheria) for wounds | 0.5 mL IM. Clean minor wound: give if < 3 doses / unknown, or > 10 years since last dose. All other wounds: give if < 3 doses / unknown, or > 5 years since last dose | — | — | — | WHO Tetanus vaccines position paper (Wkly Epidemiol Rec 2017;92:53-76); MoHFW Td guidance 2018 |
| Human tetanus immunoglobulin (TIG) | 250 IU IM (different site from Td) for tetanus-prone wounds when immunisation is incomplete or unknown | — | — | — | WHO Tetanus vaccines position paper 2017 (Wkly Epidemiol Rec 2017;92:53-76) |
| Lignocaine (lidocaine) plain – infiltration | Max 3 mg/kg, not more than 200 mg in total (1% = 10 mg/mL, so 200 mg = 20 mL of 1%) | 3 mg/kg total per procedure | 200 mg total per procedure | Talk to the patient; ECG / SpO2 for large volumes | BNF (current) for the 200 mg ceiling; 3 mg/kg as commonly taught (verify — see Open questions) |
| Lignocaine with adrenaline – infiltration | Max 7 mg/kg, not more than 500 mg in total | 7 mg/kg total per procedure | 500 mg total per procedure | As above | BNF (current) for the 500 mg ceiling; 7 mg/kg as commonly taught (verify — see Open questions) |
| Bupivacaine – infiltration / blocks | Max 2 mg/kg, not more than 150 mg in any 4 hours (0.5% = 5 mg/mL, so 150 mg = 30 mL of 0.5%) | 2 mg/kg total per procedure | 150 mg total per procedure | ECG for large volumes | BNF (current) for the 150 mg / 4 h ceiling; 2 mg/kg as commonly taught (verify) |
| Tranexamic acid (trauma haemorrhage) | 1 g IV over 10 min, then 1 g IV over 8 h. Start within 3 h of injury | — | — | — | CRASH-2 trial (Lancet 2010;376:23-32, PMID 20554319) |
| Albendazole (hydatid disease) | 400 mg twice daily with a fatty meal (10–15 mg/kg/day). Peri-operatively: start before surgery / PAIR and continue after (duration: see Open questions) | 10–15 mg/kg/day in 2 divided doses | 800 mg per day | LFT and CBC every 2–4 weeks | WHO-IWGE expert consensus on echinococcosis 2010 (Brunetti, Acta Trop 2010;114:1-16, PMID 19931502) |
| Silver sulfadiazine 1% cream (burns) | Apply a thick layer (3–5 mm) to the cleaned burn once daily, more often if exudate is heavy | — | — | CBC with large burns | BNF (current); ISBI Practice Guidelines for Burn Care 2016 (Burns 2016;42:953-1021, PMID 27542292) |
| Glyceryl trinitrate 0.4% rectal ointment (anal fissure) | 2.5 cm of ointment (about 1.5 mg GTN) to the anal canal every 12 h for up to 8 weeks | — | — | Headache, BP | BNF (current); ACPGBI position statement on anal fissure 2008 (Cross, Colorectal Dis 2008;10 Suppl 3:1-7, PMID 18954306) |

## 4. Thesis scales

No item text is bundled for any scale. "permission needed" scales appear only as named placeholders.

| Scale | Range | Licence | Note | Source |
|---|---|---|---|---|
| Visual Analogue Scale (VAS) for pain | 0–100 | **free** | Free; a 100 mm line. State the anchors and whether you use mm or cm. | Huskisson EC. Measurement of pain. Lancet. 1974;2(7889):1127-31. PMID 4139420; Hawker GA et al. Arthritis Care Res. 2011;63 Suppl 11:S240-52. PMID 22588748 |
| Numeric Rating Scale (NRS 0–10) for pain | 0–10 | **free** | Free to use. | Hawker GA et al. Measures of adult pain. Arthritis Care Res (Hoboken). 2011;63 Suppl 11:S240-52. PMID 22588748 |
| Clavien-Dindo classification of complications | — | **free** | Published classification; free to use. Grades I–V (see Classifications). | Dindo D et al. Ann Surg. 2004;240(2):205-13. PMID 15273542; Clavien PA et al. Ann Surg. 2009;250(2):187-96. PMID 19638912 |
| Comprehensive Complication Index (CCI) | 0–100 | **verify** | Formula published; the official calculator is at assessurgery.com. Check its terms of use for research before relying on it. | Slankamenac K et al. Ann Surg. 2013;258(1):1-7. PMID 23728278 |
| Southampton wound assessment scale | — | **free** | Published grading (0–V); free to use with citation. | Bailey IS et al. Community surveillance of complications after hernia surgery. BMJ. 1992;304(6825):469-71. PMID 1547415 |
| ASEPSIS wound score | — | **free** | Published scoring method; free to use with citation. | Wilson AP et al. Lancet. 1986;1(8476):311-3. PMID 2868173 |
| POSSUM | — | **free** | Published equations; free to use with citation. | Copeland GP et al. Br J Surg. 1991;78(3):355-60. PMID 2021856 |
| P-POSSUM (Portsmouth) | — | **free** | Published equation; free to use with citation. | Prytherch DR et al. Br J Surg. 1998;85(9):1217-20. PMID 9752863 |
| Mannheim Peritonitis Index | 0–47 | **free** | Published index; free to use with citation. | Linder MM et al. Chirurg. 1987;58(2):84-92. PMID 3568820 |
| Boey score (perforated peptic ulcer) | 0–3 | **free** | Published score; free to use with citation. | Boey J et al. Ann Surg. 1987;205(1):22-6. PMID 3800459 |
| Carolinas Comfort Scale (hernia mesh QoL) | 0–115 | **verify** | Copyrighted by the developers (Carolinas Medical Center / Atrium Health). Use is reported to need a licence agreement; confirm with the copyright holder before use. No items bundled. | Heniford BT et al. J Am Coll Surg. 2008;206(4):638-44. PMID 18387468 |
| Quality of Recovery-15 (QoR-15) | 0–150 | **verify** | Widely used in published trials; copyright status not confirmed. Check with the authors / journal before printing the items. Validated Indian-language versions needed. | Stark PA et al. Anesthesiology. 2013;118(6):1332-40. PMID 23411725 |
| Cleveland Clinic (Wexner) faecal incontinence score | 0–20 | **free** | Published score; free to use with citation. | Jorge JM, Wexner SD. Dis Colon Rectum. 1993;36(1):77-97. PMID 8416784 |
| Vancouver Scar Scale | 0–13 | **free** | Published scale; free to use with citation. State which modified version you use (ranges differ). | Sullivan T et al. Rating the burn scar. J Burn Care Rehabil. 1990;11(3):256-60. PMID 2373734 |
| Patient and Observer Scar Assessment Scale (POSAS) | — | **verify** | Free to download from posas.nl; check current terms (version 2.0 vs 3.0) and use an official translation. | Draaijers LJ et al. Plast Reconstr Surg. 2004;113(7):1960-5. PMID 15253184 |
| EQ-5D-5L | — | **permission needed** | EuroQol instrument: register the study with EuroQol (euroqol.org) and use the official Hindi/Telugu versions. No items bundled. | Herdman M et al. Qual Life Res. 2011;20(10):1727-36. PMID 21479777 |
| SF-36 Health Survey | 0–100 | **permission needed** | SF-36v2 is licensed (QualityMetric). The RAND 36-Item Health Survey 1.0 is a free alternative with the same items; verify RAND terms. | Ware JE Jr, Sherbourne CD. Med Care. 1992;30(6):473-83. PMID 1593914 |

## 5. Investigations and patient messages

Turnaround days are typical values (0 = same day).

| Investigation | Usual days |
|---|---|
| CBC | 0 |
| RFT (urea, creatinine) | 0 |
| Serum electrolytes | 0 |
| LFT | 0 |
| Blood glucose (RBS/FBS) | 0 |
| HbA1c | 1 |
| PT / INR, aPTT | 0 |
| Blood group & cross-match | 0 |
| Serum amylase / lipase | 0 |
| CRP | 0 |
| Serum lactate | 0 |
| ABG | 0 |
| HIV / HBsAg / anti-HCV | 1 |
| Urine routine & microscopy | 0 |
| Urine culture | 3 |
| Pus / tissue culture & sensitivity | 3 |
| Blood culture | 5 |
| Thyroid function (TSH / FT4) | 1 |
| Serum calcium / PTH | 1 |
| Tumour markers (CEA / CA 19-9 / AFP) | 2 |
| FNAC | 2 |
| Core (Trucut) biopsy | 5 |
| Histopathology of operative specimen | 7 |
| Frozen section | 0 |
| Immunohistochemistry (e.g. ER / PR / HER2) | 7 |
| ECG | 0 |
| 2D echocardiography | 1 |
| Chest X-ray | 0 |
| X-ray abdomen (erect / supine) | 0 |
| USG abdomen | 0 |
| FAST / eFAST | 0 |
| USG neck / thyroid | 0 |
| Mammography | 1 |
| CECT abdomen & pelvis | 1 |
| CT angiography | 1 |
| MRCP | 2 |
| MRI pelvis (fistula / rectal staging) | 2 |
| Venous / arterial Doppler | 1 |
| Upper GI endoscopy | 1 |
| Colonoscopy | 2 |
| ERCP | 2 |

| Template | Source |
|---|---|
| After your operation: wound care | NICE NG125 Surgical site infections: prevention and treatment (2019, updated 2020); WHO Global guidelines for the prevention of SSI (2nd ed, 2018) |
| Going home with a drain | Unit practice; general principles from Bailey & Love’s Short Practice of Surgery 28th ed (surgical drains) — verify against your unit protocol |
| After hernia repair | HerniaSurge Group. International guidelines for groin hernia management. Hernia 2018;22:1-165 (PMID 29330835) — post-operative activity section |
| After discharge: warning signs | NICE NG125 (2019, updated 2020) for wound signs; NICE NG89 (2018) for VTE symptoms — verify list with your unit |

---

## 6. OT-log classifications (for Saturday)

Stored in `SURG_DATA.classifications` as `{ name, src, items: [{ id, label, desc }], suffix? }`.

### ASA Physical Status Classification
| Code | Meaning |
|---|---|
| ASA I | A normal healthy patient |
| ASA II | A patient with mild systemic disease (e.g. well-controlled DM / HTN, current smoker, BMI 30–40, pregnancy) |
| ASA III | A patient with severe systemic disease (substantive functional limitation; e.g. poorly controlled DM / HTN, COPD, BMI ≥ 40, ESRD on dialysis, MI / stroke > 3 months ago) |
| ASA IV | A patient with severe systemic disease that is a constant threat to life (e.g. MI / stroke < 3 months, ongoing cardiac ischaemia, severe valve disease, sepsis, DIC) |
| ASA V | A moribund patient who is not expected to survive without the operation (e.g. ruptured AAA, massive trauma) |
| ASA VI | A declared brain-dead patient whose organs are being removed for donor purposes |
| Suffix E (emergency) | Added when delay in treatment would lead to a significant increase in threat to life or body part (e.g. ASA III-E) |

Source: American Society of Anesthesiologists. ASA Physical Status Classification System (approved 2014, last amended 13 Dec 2020). History: Saklad 1941; Dripps RD et al. JAMA 1961;178:261-6 (PMID 13887881); Mayhew D et al. Anaesthesia 2019;74:373-9 (PMID 30648259)

### Surgical wound class (CDC / NHSN)
| Code | Meaning |
|---|---|
| Class I – Clean | Uninfected wound, no inflammation; respiratory, alimentary, genital and uninfected urinary tracts not entered. Primarily closed (closed drainage if any). Includes incisions after blunt trauma. E.g. hernia repair, thyroidectomy, breast surgery |
| Class II – Clean-contaminated | Respiratory, alimentary, genital or urinary tract entered under controlled conditions without unusual contamination. Includes biliary tract, appendix, vagina and oropharynx if no infection or major break in technique. E.g. cholecystectomy, elective bowel resection |
| Class III – Contaminated | Open, fresh, accidental wounds; major break in sterile technique; gross spillage from the GI tract; or incisions with acute non-purulent inflammation |
| Class IV – Dirty / infected | Old traumatic wounds with devitalised tissue, or existing clinical infection or perforated viscera (organisms present before the operation). E.g. perforation peritonitis, abscess drainage |

Source: CDC Guideline for Prevention of Surgical Site Infection 1999 (Mangram, Infect Control Hosp Epidemiol 1999;20:250-78, PMID 10219875); CDC/NHSN Patient Safety Component Manual, ch. 9 Surgical Site Infection (current edition)

### Clavien-Dindo classification of surgical complications
| Code | Meaning |
|---|---|
| Grade I | Any deviation from the normal post-operative course without need for drugs (other than those allowed), surgical, endoscopic or radiological intervention. Allowed: antiemetics, antipyretics, analgesics, diuretics, electrolytes, physiotherapy; wound infections opened at the bedside |
| Grade II | Requires drugs other than those allowed for grade I. Includes blood transfusion and total parenteral nutrition |
| Grade IIIa | Requires surgical, endoscopic or radiological intervention NOT under general anaesthesia |
| Grade IIIb | Requires intervention UNDER general anaesthesia |
| Grade IVa | Life-threatening complication (incl. CNS complications) needing HDU/ICU care: single-organ dysfunction (incl. dialysis) |
| Grade IVb | Life-threatening complication needing HDU/ICU care: multi-organ dysfunction |
| Grade V | Death of the patient |
| Suffix d (disability) | Added to the grade if the patient still has the complication at discharge (e.g. IIIa-d); means follow-up is needed |

Source: Dindo D, Demartines N, Clavien PA. Ann Surg 2004;240(2):205-13 (PMID 15273542); Clavien PA et al. Ann Surg 2009;250(2):187-96 (PMID 19638912)

### NCEPOD Classification of Intervention (urgency)
| Code | Meaning |
|---|---|
| 1 – Immediate | Immediate life-, limb- or organ-saving intervention; resuscitation at the same time. Usually within minutes of the decision to operate. 1A life-saving, 1B limb- or organ-saving |
| 2 – Urgent | Acute onset or deterioration of conditions that may threaten life, limb or organ survival; fixation of many fractures; relief of pain or other distressing symptoms. Usually within hours of the decision |
| 3 – Expedited | Needs early treatment but the condition is not an immediate threat to life, limb or organ. Usually within days of the decision |
| 4 – Elective | Planned or booked in advance of routine admission. Timing to suit patient, hospital and staff |

Source: National Confidential Enquiry into Patient Outcome and Death (NCEPOD). The NCEPOD Classification of Intervention, 2004 (ncepod.org.uk)

---

## 7. Open questions

**ICD-10**
1. **Testicular torsion**: I stored WHO `N44`. I am not sure whether WHO ICD-10 2019 splits N44 into N44.0 (torsion) / N44.1 etc. as CM does (CM uses N44.00). Please check in the WHO browser (icd.who.int/browse10/2019/en) or with your MRD.
2. **Fournier's gangrene** `N49.3`: valid in CM. I believe WHO also has N49.3 but could not confirm with the tool (it only has CM). Please confirm.
3. **Diabetic foot**: I used WHO `E11.5` (type 2 DM with peripheral circulatory complications). A neuropathic ulcer would be `E11.4` and multiple complications `E11.7`, often with `L97` for the ulcer. Which does your MRD use?
4. **Appendicitis**: WHO 2019 has K35.2 (generalised peritonitis), K35.3 (localised peritonitis) and K35.8 (other / unspecified). I listed K35.8 and K35.3. Add K35.2?
5. **Burns**: I stored `T30.0` (burn, unspecified region). Proper coding adds the site (T20–T25) and the extent (`T31.x`, e.g. T31.3 for 30–39%). Should the app ask for the T31 code from the %TBSA calculator?
6. **Trauma (S/T codes)**: WHO coding also adds an external-cause code (e.g. V-codes for road traffic accidents, X00–X19 for burns). Store a second code?

**Calculators**
7. **Parkland vs ATLS 2018**: the app uses 4 mL/kg/%TBSA (classic Parkland). ATLS 10th ed (2018) starts adults at 2 mL/kg/%TBSA. Which does your unit use? I can add a 2 mL / 4 mL switch.
8. **Lund-Browder chart** for children: not built. I know the usual table (head 19% at birth falling to 7% in adults, thighs and legs rising with age), but I could not check it against the 1944 paper. Build it in the Paediatrics pack, or now with a textbook table you give me?
9. **Formal resuscitation threshold**: ATLS / ISBI use ≥ 20% TBSA in adults; some UK burn networks use ≥ 15%. The band shows both. Which one should the app use?
10. **Glasgow-Blatchford low-risk cut-off**: the original paper used 0; ESGE 2021 uses ≤ 1. The app shows ≤ 1 with a note. OK?
11. **Glasgow-Imrie**: some textbook mnemonics (PANCREAS) also list AST > 200 U/L alongside LDH > 600. Blamey 1984 (the 8-factor system) uses LDH. I kept LDH only. OK?
12. **Alvarado 0–4 "unlikely"**: not in the original paper (which describes 5–6 / 7–8 / 9–10). Keep the 0–4 label?

**Drugs: left out or marked "verify"**
13. **Lignocaine maximum**: BNF gives fixed ceilings (200 mg plain, 500 mg with adrenaline). The mg/kg values (3 mg/kg plain, 7 mg/kg with adrenaline) are as commonly taught; some sources give 4.5 mg/kg (max 300 mg) for plain lignocaine. Which source does your department follow?
14. **Bupivacaine**: 2 mg/kg is as commonly taught; BNF gives 150 mg in any 4 h. Please confirm.
15. **Morphine IV titration**: BNF wording differs between editions. I gave SC/IM 5–10 mg every 4 h and "IV titration per local acute pain protocol". Please give me your unit's IV protocol.
16. **Tetanus immunoglobulin**: 250 IU is the usual dose; some guidance uses 500 IU for heavily contaminated or late (> 24 h) wounds. Which do you use? Also confirm your hospital follows the WHO 2017 table for Td boosters.
17. **Albendazole for hydatid**: dose confirmed (400 mg twice daily / 10–15 mg/kg/day, max 800 mg/day). The peri-operative duration (how many days before and how many weeks after surgery) and continuous vs cyclical courses vary between sources. Please give the duration your unit uses.
18. **Not included** (please give a source if you want them): diltiazem 2% ointment for fissure (unlicensed in many places), amikacin, cefoperazone-sulbactam (common in Indian wards but not in BNF), peri-operative insulin / sliding scale, potassium replacement, pethidine, fentanyl / PCA, octreotide for fistula, iron sucrose.
19. **Gentamicin**: prophylaxis 5 mg/kg (Bratzler) and treatment 5–7 mg/kg once daily (BNF). Your hospital may use a nomogram (e.g. Hartford). Confirm.

**Other**
20. **Thesis scale licences** marked "verify": Carolinas Comfort Scale (reported to need a licence agreement), QoR-15, POSAS, CCI calculator. EQ-5D and SF-36 need permission and carry no item text.
21. **Drain care template**: there is no single guideline for drain care at home; I wrote it from general principles (Bailey & Love). Please check against your unit's practice.
22. **Patient messages** are in English only. Hindi and Telugu versions need a native speaker and the IEC to check them; nothing is machine-translated.
23. **Investigation turnaround days** are typical teaching-hospital values. Please change any that do not fit your lab.
24. **NCEPOD**: the 2004 classification is UK-based. Does your OT register use it, or "emergency / elective" only?
