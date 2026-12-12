# W2 General Medicine (MD): clinical data review

**For:** Sriram. **Files:** `web/src/depts/medicine-data.js` (diagnoses, investigations, drugs, thesis scales, patient messages), `web/src/depts/medicine-calc.js` (11 calculators) and `web/test/medicine.test.js` (all checks passing).

**Counts:** 83 diagnoses, 38 investigations, 39 drugs, 11 calculators, 13 thesis scales, 4 patient message templates.

**How to read this**
- Every ICD-10 code is a WHO ICD-10 (2019) code, which Indian hospitals use. I checked each one against the US ICD-10-CM FY2027 code set with the ICD-10 tool. "same" means the code is valid as it stands in both. Where CM needs more characters or a different code, that is in the last column. The app stores the WHO code.
- Drug doses are **adult doses only**, each with a source. Paediatric doses come with the Paediatrics pack (W5). If I was not sure of a dose I left the drug out and listed it under Open questions.
- The calculators are separate from the Dermatology scores, so Derma users do not see them.
- Nothing here is Verified. Only you mark items Verified.

---

## 1. Diagnoses with ICD-10

| Diagnosis | Category | ICD-10 (WHO) | ICD-10-CM difference |
|---|---|---|---|
| Essential hypertension | Cardiology | I10 | same |
| Acute STEMI | Cardiology | I21.3 | same |
| Acute NSTEMI | Cardiology | I21.4 | same |
| Unstable angina | Cardiology | I20.0 | same |
| Heart failure | Cardiology | I50.9 | same |
| Atrial fibrillation | Cardiology | I48.9 | I48.91 |
| Rheumatic mitral stenosis | Cardiology | I05.0 | same |
| Infective endocarditis | Cardiology | I33.0 | same |
| Dilated cardiomyopathy | Cardiology | I42.0 | I42.00 |
| Acute pericarditis | Cardiology | I30.9 | same |
| COPD | Respiratory | J44.9 | same |
| Bronchial asthma | Respiratory | J45.9 | J45.909 |
| Community-acquired pneumonia | Respiratory | J18.9 | same |
| Pulmonary tuberculosis | Respiratory | A15.0 | same |
| Pleural effusion | Respiratory | J90 | same |
| Pulmonary embolism | Respiratory | I26.9 | I26.99 |
| Bronchiectasis | Respiratory | J47 | J47.9 |
| Interstitial lung disease | Respiratory | J84.9 | same |
| Alcoholic liver cirrhosis | GI / Hepatology | K70.3 | K70.30 |
| Chronic hepatitis B | GI / Hepatology | B18.1 | same |
| Acute hepatitis A | GI / Hepatology | B15.9 | same |
| Acute hepatitis E | GI / Hepatology | B17.2 | same |
| Upper GI bleed | GI / Hepatology | K92.2 | same |
| Peptic ulcer disease | GI / Hepatology | K27.9 | same |
| Acute pancreatitis | GI / Hepatology | K85.9 | K85.90 |
| Hepatic encephalopathy | GI / Hepatology | K72.9 | K76.82 |
| Amoebic liver abscess | GI / Hepatology | A06.4 | same |
| Acute gastroenteritis | GI / Hepatology | A09 | same |
| Acute kidney injury | Nephrology & electrolytes | N17.9 | same |
| Chronic kidney disease | Nephrology & electrolytes | N18.9 | same |
| Nephrotic syndrome | Nephrology & electrolytes | N04.9 | same |
| Urinary tract infection | Nephrology & electrolytes | N39.0 | same |
| Hyponatraemia | Nephrology & electrolytes | E87.1 | same |
| Hyperkalaemia | Nephrology & electrolytes | E87.5 | same |
| Type 2 diabetes mellitus | Endocrine & metabolic | E11.9 | same |
| Type 1 diabetes mellitus | Endocrine & metabolic | E10.9 | same |
| Diabetic ketoacidosis (type 1) | Endocrine & metabolic | E10.1 | E10.10 |
| Hypoglycaemia | Endocrine & metabolic | E16.2 | same |
| Hypothyroidism | Endocrine & metabolic | E03.9 | same |
| Graves' disease (thyrotoxicosis) | Endocrine & metabolic | E05.0 | E05.00 |
| Primary adrenal insufficiency | Endocrine & metabolic | E27.1 | same |
| Ischaemic stroke | Neurology | I63.9 | same |
| Intracerebral haemorrhage | Neurology | I61.9 | same |
| Epilepsy | Neurology | G40.9 | G40.909 |
| Status epilepticus | Neurology | G41.9 | no G41 in CM; coded G40.x01 (e.g. G40.901) |
| Guillain-Barré syndrome | Neurology | G61.0 | same |
| Myasthenia gravis | Neurology | G70.0 | G70.00 |
| Bacterial meningitis | Neurology | G00.9 | same |
| Tuberculous meningitis | Neurology | A17.0 | same |
| Viral encephalitis | Neurology | A86 | same |
| Parkinson's disease | Neurology | G20 | G20.A1 (G20 is a header in CM since FY2024) |
| Dengue fever | Infectious / Tropical | A90 | same |
| Dengue haemorrhagic fever / severe dengue | Infectious / Tropical | A91 | same |
| Falciparum malaria | Infectious / Tropical | B50.9 | same |
| Severe (cerebral) falciparum malaria | Infectious / Tropical | B50.0 | same |
| Vivax malaria | Infectious / Tropical | B51.9 | same |
| Scrub typhus | Infectious / Tropical | A75.3 | same |
| Enteric (typhoid) fever | Infectious / Tropical | A01.0 | A01.00 |
| Leptospirosis | Infectious / Tropical | A27.9 | same |
| Chikungunya | Infectious / Tropical | A92.0 | same |
| HIV disease | Infectious / Tropical | B24 | B20 (CM has no B24; WHO B20–B23 also need the manifestation) |
| Sepsis | Infectious / Tropical | A41.9 | same |
| COVID-19 | Infectious / Tropical | U07.1 | same |
| Tetanus | Infectious / Tropical | A35 | same |
| Iron deficiency anaemia | Haematology | D50.9 | same |
| Vitamin B12 deficiency anaemia | Haematology | D51.9 | same |
| Aplastic anaemia | Haematology | D61.9 | same |
| Immune thrombocytopenia (ITP) | Haematology | D69.3 | same |
| Sickle cell disease | Haematology | D57.1 | same |
| Rheumatoid arthritis | Rheumatology | M06.9 | same |
| Systemic lupus erythematosus | Rheumatology | M32.9 | same |
| Gout | Rheumatology | M10.9 | same |
| Ankylosing spondylitis | Rheumatology | M45 | M45.9 |
| Organophosphate / carbamate poisoning | Toxicology & envenomation | T60.0 | T60.0X1A (7th character for encounter + intent) |
| Snake bite envenomation | Toxicology & envenomation | T63.0 | T63.001A |
| Paracetamol overdose | Toxicology & envenomation | T39.1 | T39.1X1A |
| Scorpion sting | Toxicology & envenomation | T63.2 | T63.2X1A |
| Alcohol withdrawal state | Toxicology & envenomation | F10.3 | F10.239 |
| Septic shock | Critical care | R57.2 | R65.21 (R57.2 is WHO-only) |
| ARDS | Critical care | J80 | same |
| Acute respiratory failure | Critical care | J96.0 | J96.00 |
| Cardiac arrest | Critical care | I46.9 | same |
| Anaphylaxis | Critical care | T78.2 | T78.2XXA |

## 2. Calculators

Empty or non-numeric inputs count as 0 or "absent". A calculator never shows NaN.

### qSOFA
| Item | Points |
|---|---|
| Respiratory rate ≥ 22/min | 1 |
| Altered mentation (GCS < 15) | 1 |
| Systolic BP ≤ 100 mmHg | 1 |

Range 0–3. **≥ 2 = positive** (higher risk; assess SOFA). Source: Seymour CW, JAMA 2016;315:762, PMID 26903335. Surviving Sepsis Campaign 2021 advises against qSOFA alone as a screening tool, and the app says so.

### CURB-65
| Item | Points |
|---|---|
| Confusion (new) | 1 |
| Urea > 7 mmol/L (= blood urea > 42 mg/dL, BUN > 19 mg/dL) | 1 |
| Respiratory rate ≥ 30/min | 1 |
| SBP < 90 or DBP ≤ 60 mmHg | 1 |
| Age ≥ 65 | 1 |

0–1 low (consider home), 2 moderate (consider admission), 3–5 high (admit; ICU review at 4–5). Source: Lim WS, Thorax 2003;58:377, PMID 12728155; BTS CAP guideline 2009.

### CHA₂DS₂-VASc
| Item | Points |
|---|---|
| CHF / LV dysfunction | 1 |
| Hypertension | 1 |
| Age 65–74 / ≥ 75 | 1 / 2 |
| Diabetes | 1 |
| Prior stroke / TIA / thromboembolism | 2 |
| Vascular disease (MI, PAD, aortic plaque) | 1 |
| Female sex | 1 |

Range 0–9. Band uses the score **without** the sex point: 0 low (no OAC), 1 consider OAC, ≥ 2 OAC recommended. Source: Lip GY, Chest 2010;137:263, PMID 19762550; ESC AF guideline 2020.

### HAS-BLED
One point each: uncontrolled hypertension (SBP > 160), abnormal renal function (dialysis, transplant, Cr ≥ 2.26 mg/dL), abnormal liver function (cirrhosis, or bilirubin > 2× ULN with AST/ALT > 3× ULN), stroke, bleeding history, labile INR (TTR < 60%), age > 65, antiplatelet/NSAID, alcohol ≥ 8 drinks/week. Range 0–9. **≥ 3 = high bleeding risk** (fix what can be fixed; not a reason on its own to stop anticoagulation). Source: Pisters R, Chest 2010;138:1093, PMID 20299623.

### Child-Pugh
| Measure | 1 point | 2 points | 3 points |
|---|---|---|---|
| Bilirubin (mg/dL) | < 2 | 2–3 | > 3 |
| Albumin (g/dL) | > 3.5 | 2.8–3.5 | < 2.8 |
| INR | < 1.7 | 1.7–2.3 | > 2.3 |
| Ascites | None | Mild | Moderate–severe |
| Encephalopathy | None | Grade 1–2 | Grade 3–4 |

**A 5–6, B 7–9, C 10–15.** A lab left empty scores 1 so it cannot inflate the score. Source: Pugh RN, Br J Surg 1973;60:646, PMID 4541913 (the original used prothrombin time in seconds; INR cut-offs are the ones in current use).

### MELD (version used: OPTN/UNOS MELD(i), the version before MELD 3.0)
MELD(i) = 10 × [0.957 × ln(creatinine mg/dL) + 0.378 × ln(bilirubin mg/dL) + 1.120 × ln(INR) + 0.643], with the bracket rounded to one decimal.
- Any lab value below 1.0 is set to 1.0.
- Creatinine is capped at 4.0. Dialysis twice or more in the past week, or CVVHD for 24 h, sets creatinine to 4.0.
- Result capped at 40. Lowest possible value is 6.

Worked: bilirubin 4, INR 2, creatinine 2 → 0.663 + 0.524 + 0.776 + 0.643 = 2.607 → 2.6 → **26**.
Sources: Malinchoc M, Hepatology 2000;31:864, PMID 10733541; Kamath PS, Hepatology 2001;33:464, PMID 11172350; OPTN policy for the bounds and dialysis rule.

### MELD-Na (Kim 2008, used by OPTN from January 2016)
If MELD(i) > 11: MELD-Na = MELD(i) + 1.32 × (137 − Na) − 0.033 × MELD(i) × (137 − Na). Sodium bounded 125–137 mmol/L. Rounded, capped at 40. If MELD(i) ≤ 11 there is no sodium adjustment. An empty sodium is treated as 137 (no adjustment).

Worked: MELD(i) 26, Na 130 → 26 + 9.24 − 6.01 = 29.23 → **29**.
Source: Kim WR, N Engl J Med 2008;359:1018, PMID 18768945.

### Glasgow Coma Scale
Eye 1–4, Verbal 1–5, Motor 1–6. Total 3–15. Bands (head-injury convention): **3–8 severe, 9–12 moderate, 13–15 mild**. If any of the three components is not scored, the app shows "Incomplete" instead of a band. Source: Teasdale G, Jennett B, Lancet 1974;2:81, PMID 4136544.

### NIH Stroke Scale (15 items, 0–42)
| Item | Range |
|---|---|
| 1a LOC | 0–3 |
| 1b LOC questions | 0–2 |
| 1c LOC commands | 0–2 |
| 2 Best gaze | 0–2 |
| 3 Visual fields | 0–3 |
| 4 Facial palsy | 0–3 |
| 5a / 5b Motor arm L / R | 0–4 each |
| 6a / 6b Motor leg L / R | 0–4 each |
| 7 Limb ataxia | 0–2 |
| 8 Sensory | 0–2 |
| 9 Best language | 0–3 |
| 10 Dysarthria | 0–2 |
| 11 Extinction / inattention | 0–2 |

Bands shown: 0 none, 1–4 minor, 5–15 moderate, 16–20 moderate–severe, 21–42 severe (a common convention; see Open questions). Untestable items (amputation, intubation) are entered as 0. Source: Brott T, Stroke 1989;20:864, PMID 2749846.

### Wells score for PE
| Item | Points |
|---|---|
| Clinical signs of DVT | 3 |
| PE is the most likely diagnosis | 3 |
| Heart rate > 100 | 1.5 |
| Immobilisation ≥ 3 days or surgery in past 4 weeks | 1.5 |
| Previous DVT/PE | 1.5 |
| Haemoptysis | 1 |
| Malignancy | 1 |

Range 0–12.5. Three-tier: < 2 low, 2–6 moderate, > 6 high. Two-tier: **≤ 4 PE unlikely, > 4 PE likely**. Both shown. Source: Wells PS, Thromb Haemost 2000;83:416, PMID 10744147.

### Wells score for DVT (modified, 2003)
One point each: active cancer, paralysis/paresis/recent leg cast, bedridden ≥ 3 days or major surgery within 12 weeks, tenderness along deep veins, entire leg swollen, calf swelling ≥ 3 cm, pitting oedema in the symptomatic leg only, collateral superficial veins, previous DVT. **Minus 2** if an alternative diagnosis is at least as likely. Range −2 to 9. **≥ 2 DVT likely, < 2 DVT unlikely.** Source: Wells PS, N Engl J Med 2003;349:1227, PMID 14507948.

---

## 3. Drug doses (adult)

| Drug | Adult dose | Max / weight rule | Monitoring | Source |
|---|---|---|---|---|
| Ceftriaxone | 1–2 g IV once daily; bacterial meningitis 2 g IV every 12 h | — | — | BNF (current); IDSA bacterial meningitis guideline 2004 (Tunkel) |
| Piperacillin-tazobactam | 4.5 g IV every 8 h; every 6 h in severe infection | — | RFT | BNF (current); ICMR Treatment Guidelines for Antimicrobial Use in Common Syndromes 2019 |
| Meropenem | 1 g IV every 8 h; meningitis 2 g IV every 8 h | — | RFT | BNF (current); ICMR Treatment Guidelines for Antimicrobial Use 2019 |
| Vancomycin (IV) | 15–20 mg/kg/dose IV every 8–12 h (actual body weight), infused at ≤10 mg/min | 15–20 mg/kg/dose every 8–12 h | AUC-guided (target AUC 400–600) or trough levels; RFT | ASHP/IDSA/PIDS/SIDP vancomycin consensus 2020 (Rybak, PMID 32191793) |
| Amoxicillin-clavulanate | Oral 625 mg every 8 h; IV 1.2 g every 8 h | — | — | BNF (current) |
| Azithromycin | CAP (atypical cover): 500 mg once daily for 3 days | — | ECG if QT risk | BNF (current) |
| Doxycycline | Scrub typhus: 100 mg twice daily for 7 days. Leptospirosis (mild): 100 mg twice daily for 7 days | — | — | DHR-ICMR Guidelines for Diagnosis & Management of Rickettsial Diseases in India 2015; WHO Human Leptospirosis guidance 2003 |
| Artesunate (IV/IM) – severe malaria | 2.4 mg/kg IV/IM at 0, 12 and 24 h, then once daily until able to take oral; then complete a full course of oral ACT | 2.4–2.4 mg/kg/dose | Hb, glucose, parasitaemia | NCVBDC National Drug Policy on Malaria 2013 / Guidelines for Diagnosis & Treatment of Malaria in India; WHO Guidelines for Malaria (current) |
| ACT: Artesunate + Sulfadoxine-pyrimethamine (P. falciparum) | Artesunate 4 mg/kg/day for 3 days + SP (25 mg/kg sulfadoxine, 1.25 mg/kg pyrimethamine) single dose on day 1; plus primaquine 0.75 mg/kg single dose on day 2 | — | — | NCVBDC National Drug Policy on Malaria 2013 (verify against current NCVBDC treatment guideline) |
| Chloroquine + Primaquine (P. vivax) | Chloroquine total 25 mg/kg base over 3 days (10, 10, 5 mg/kg); primaquine 0.25 mg/kg/day for 14 days | — | Haemolysis symptoms | NCVBDC National Drug Policy on Malaria 2013 |
| HRZE fixed-dose combination (NTEP) | Daily FDC (H75/R150/Z400/E275 per tablet) by weight band: 25–34 kg 2 tabs; 35–49 kg 3; 50–64 kg 4; 65–75 kg 5; >75 kg 6. Intensive phase 2 months HRZE, continuation 4 months HRE | — | LFT if symptoms or risk; visual acuity / colour vision (ethambutol) | NTEP Training Modules 1–4 (2020) / Technical & Operational Guidelines for TB Control (verify current bands) |
| TLD (Tenofovir DF + Lamivudine + Dolutegravir) | TDF 300 mg + 3TC 300 mg + DTG 50 mg, one tablet once daily | — | Creatinine, viral load at 6 months then yearly | NACO National Guidelines for HIV Care and Treatment 2021 |
| Tenofovir disoproxil fumarate (hepatitis B) | 300 mg once daily | — | Creatinine, phosphate, HBV DNA | EASL Clinical Practice Guidelines on HBV 2017 |
| Metformin | 500 mg once or twice daily with food, titrate; max 2 g/day (immediate release) | max 2000 mg/day | eGFR, B12 on long-term use | BNF (current); ADA Standards of Care in Diabetes 2025, section 9 |
| Insulin glargine (basal) | Start 10 units/day or 0.1–0.2 units/kg/day; titrate 2 units every 3 days to fasting target | — | SMBG, HbA1c | ADA Standards of Care in Diabetes 2025, section 9 (Fig 9.4) |
| Regular insulin IV infusion (DKA) | Fixed-rate 0.1 units/kg/hour IV after fluids started and K+ ≥ 3.5 mmol/L | — | Hourly glucose, 2–4-hourly K+, VBG/ketones | ADA/EASD/JBDS/AACE/DTS consensus on hyperglycaemic crises 2024 (Umpierrez, Diabetologia 2024;67:1455-79, PMID 38907161) |
| Amlodipine | 5 mg once daily, max 10 mg | max 10 mg/day | BP | BNF (current) |
| Telmisartan | 40 mg once daily (20–80 mg) | max 80 mg/day | Creatinine, K+ at 1–2 weeks | BNF (current) |
| Atorvastatin | 10–80 mg once daily; ACS / high-intensity 40–80 mg | max 80 mg/day | Lipids, ALT at baseline | BNF (current); ESC ACS guideline 2023 |
| Aspirin | ACS: loading 150–300 mg orally (chewed), then 75–100 mg once daily | — | Bleeding | ESC Guidelines for ACS 2023 |
| Clopidogrel | Loading 300–600 mg, then 75 mg once daily | — | Bleeding | ESC Guidelines for ACS 2023 |
| Enoxaparin | VTE treatment 1 mg/kg SC every 12 h; prophylaxis 40 mg SC once daily | 1–1 mg/kg/dose every 12 h (treatment) | Platelets (HIT), creatinine; anti-Xa in obesity / renal failure | BNF (current) |
| Furosemide | Acute HF: 20–40 mg IV (or IV dose 1–2 × the usual oral dose if already on a diuretic) | — | Urine output, weight, K+, creatinine | ESC Heart Failure guideline 2021 |
| Alteplase (acute ischaemic stroke) | 0.9 mg/kg (max 90 mg): 10% IV bolus over 1 min, rest over 60 min, within 4.5 h of onset | 0.9–0.9 mg/kg total, max 90 mg | Neuro checks + BP every 15 min for 2 h | AHA/ASA Acute Ischaemic Stroke guideline 2019 (Powers) |
| Adrenaline (anaphylaxis) | 0.5 mg IM (0.5 mL of 1 mg/mL) into the anterolateral thigh; repeat after 5 min if no better | — | BP, HR, airway | Resuscitation Council UK Emergency treatment of anaphylaxis 2021 |
| Hydrocortisone (IV) | Adrenal crisis: 100 mg IV, then 200 mg/24 h. Septic shock on vasopressors: 200 mg/day | — | Glucose, Na+ | Endocrine Society primary adrenal insufficiency guideline 2016 (Bornstein); Surviving Sepsis Campaign 2021 |
| Prednisolone (COPD exacerbation) | 40 mg once daily for 5 days | — | Glucose | GOLD Report 2024 |
| Salbutamol (nebulised) | 2.5–5 mg nebulised, repeat as needed in acute asthma / COPD | — | K+, HR | BNF (current); GINA 2024 |
| Ipratropium (nebulised) | 500 micrograms nebulised every 4–6 h (acute) | — | — | BNF (current) |
| Levetiracetam (IV) | Status epilepticus (2nd line): 60 mg/kg IV, max 4500 mg, over 10–15 min. Maintenance 500–1500 mg twice daily | 60–60 mg/kg single IV load, max 4500 mg | — | American Epilepsy Society convulsive status epilepticus guideline 2016 (Glauser, PMID 26900382); ESETT (Kapur 2019) |
| Lorazepam (IV) | Status epilepticus (1st line): 0.1 mg/kg IV, max 4 mg per dose; may repeat once | 0.1–0.1 mg/kg/dose, max 4 mg | Airway, SpO2, BP | American Epilepsy Society convulsive status epilepticus guideline 2016 (Glauser, PMID 26900382) |
| Pantoprazole | PUD: 40 mg once daily. After endoscopic therapy of a high-risk bleeding ulcer: 80 mg IV bolus then 8 mg/h (or intermittent high dose) for 72 h | — | — | International Consensus Group on non-variceal UGIB 2019 (Barkun, PMID 31634917); BNF |
| Terlipressin (variceal bleed) | 2 mg IV every 4 h until bleeding controlled, then 1 mg every 4 h; total 2–5 days | — | Na+, ECG, peripheral perfusion | Baveno VII consensus 2022 (de Franchis); BNF |
| Octreotide (variceal bleed) | 50 micrograms IV bolus, then 50 micrograms/h infusion for 2–5 days | — | Glucose | AASLD Portal hypertensive bleeding guidance 2017 (Garcia-Tsao) |
| Lactulose (hepatic encephalopathy) | 25 mL every 1–2 h until a soft stool, then titrate to 2–3 soft stools per day | — | Stool frequency, Na+, K+ | AASLD/EASL Hepatic Encephalopathy guideline 2014 (Vilstrup) |
| Rifaximin | 550 mg twice daily (add-on to lactulose to prevent recurrent HE) | — | — | AASLD/EASL Hepatic Encephalopathy guideline 2014 (Vilstrup) |
| Atropine (OP / carbamate poisoning) | 1.8–3 mg IV bolus; double the dose every 5 min until atropinised (clear chest, HR > 80, SBP > 80, dry axillae, pupils no longer pinpoint); then infusion of 10–20% of the total loading dose per hour | — | Chest, HR, BP, pupils, axillae every 15 min | Eddleston M et al. Management of acute organophosphorus pesticide poisoning. Lancet 2008;371:597-607 (PMID 17706760) |
| Polyvalent anti-snake venom (ASV) | Initial 8–10 vials IV infusion over 1 h (same dose in children); repeat per 20WBCT at 6 h (haemotoxic) or at 1–2 h if neurotoxic signs worsen | — | 20WBCT 6-hourly, urine output, neuro signs | MoHFW National Snakebite Management Protocol 2009 / Standard Treatment Guidelines for snake bite (verify current edition) |
| Paracetamol | 500 mg–1 g every 4–6 h; max 4 g/day (adult ≥ 50 kg) | max 4000 mg/day | — | BNF (current); NCVBDC National Guidelines for Clinical Management of Dengue 2023 |

## 4. Thesis scales

No item text is bundled for any scale. "permission needed" scales appear only as named placeholders.

| Scale | Range | Licence | Note | Source |
|---|---|---|---|---|
| APACHE II | 0–71 | **free** | Published scoring system; no licence needed to calculate it. Cite the original paper. | Knaus WA et al. APACHE II: a severity of disease classification system. Crit Care Med. 1985;13(10):818-29. PMID 3928249 |
| SOFA score | 0–24 | **free** | Published scoring system; free to use. Cite the original paper. | Vincent JL et al. The SOFA score to describe organ dysfunction/failure. Intensive Care Med. 1996;22(7):707-10. PMID 8844239 |
| Glasgow Coma Scale | 3–15 | **free** | Free clinical scale. The Glasgow team asks users to follow the official structured approach (glasgowcomascale.org). | Teasdale G, Jennett B. Lancet. 1974;2(7872):81-4. PMID 4136544 |
| NIH Stroke Scale | 0–42 | **free** | Produced by the US NINDS and free to use. Certification training is recommended for raters (thesis Methods should state rater training). | Brott T et al. Stroke. 1989;20(7):864-70. PMID 2749846 |
| modified Rankin Scale | 0–6 | **free** | Free to use. A structured interview improves agreement; state which version you use. | van Swieten JC et al. Stroke. 1988;19(5):604-7. PMID 3363593 |
| Barthel Index (ADL) | 0–100 | **verify** | Widely stated as free for non-commercial use, but the original carries a Maryland State Medical Society copyright notice. Verify before printing the form in the thesis. | Mahoney FI, Barthel DW. Md State Med J. 1965;14:61-5. PMID 14258950 |
| NYHA functional class | 1–4 | **free** | Classification in common clinical use; no licence. | Criteria Committee of the New York Heart Association. Nomenclature and Criteria for Diagnosis of Diseases of the Heart and Great Vessels. 9th ed. Boston: Little, Brown; 1994 |
| mMRC Dyspnoea Scale | 0–4 | **free** | Free to use (as reproduced in GOLD). Note the mMRC grades 0–4, not the original MRC 1–5. | Bestall JC et al. Thorax. 1999;54(7):581-6. PMID 10377201; GOLD Report 2024 |
| COPD Assessment Test (CAT) | 0–40 | **verify** | Trademark of the GSK group. Free for clinical use; research use may need registration with the copyright holder. Verify terms (catestonline.org) and use the official Hindi/Telugu versions. | Jones PW et al. Eur Respir J. 2009;34(3):648-54. PMID 19720809 |
| Charlson Comorbidity Index | — | **free** | Published index; free. State whether you use the original weights or an updated version (e.g. age-adjusted). | Charlson ME et al. J Chronic Dis. 1987;40(5):373-83. PMID 3558716 |
| Mini-Mental State Examination (MMSE) | 0–30 | **permission needed** | Copyrighted; licensed and sold by PAR (Psychological Assessment Resources). Buy official forms or obtain permission; do not reproduce items. | Folstein MF et al. J Psychiatr Res. 1975;12(3):189-98. PMID 1202204 |
| Montreal Cognitive Assessment (MoCA) | 0–30 | **permission needed** | Copyright MoCA Cognition. Mandatory rater training/certification; research use needs permission from the owner (mocacognition.com). Use the official Hindi/Telugu versions. | Nasreddine ZS et al. J Am Geriatr Soc. 2005;53(4):695-9. PMID 15817019 |
| SF-36 Health Survey | 0–100 | **permission needed** | SF-36v2 is licensed (QualityMetric/Optum). The RAND 36-Item Health Survey 1.0 is a free alternative with the same items; verify RAND terms. | Ware JE Jr, Sherbourne CD. Med Care. 1992;30(6):473-83 |

## 5. Investigations and patient messages

Turnaround days are typical values (0 = same day).

| Investigation | Usual days |
|---|---|
| CBC | 0 |
| Peripheral smear | 1 |
| RFT (urea, creatinine) | 0 |
| Serum electrolytes | 0 |
| LFT | 0 |
| Blood glucose (RBS/FBS/PPBS) | 0 |
| HbA1c | 1 |
| Lipid profile | 1 |
| TSH / FT4 | 1 |
| PT / INR, aPTT | 0 |
| ABG | 0 |
| Serum lactate | 0 |
| Troponin | 0 |
| NT-proBNP | 1 |
| D-dimer | 0 |
| Procalcitonin | 1 |
| Urine routine & microscopy | 0 |
| Urine culture | 3 |
| Blood culture | 5 |
| ECG | 0 |
| Chest X-ray | 0 |
| USG abdomen | 0 |
| 2D echocardiography | 1 |
| CT brain | 0 |
| MRI brain | 1 |
| CSF analysis (cells, protein, glucose) | 0 |
| CSF culture | 3 |
| Dengue NS1 / IgM | 1 |
| Malaria smear / RDT | 0 |
| Scrub typhus IgM ELISA | 1 |
| Leptospira IgM | 2 |
| Sputum NAAT (CBNAAT / TrueNat) | 1 |
| HIV / HBsAg / anti-HCV | 1 |
| Ascitic / pleural fluid analysis | 0 |
| ANA / ENA | 5 |
| Serum cholinesterase | 1 |
| 20-minute whole blood clotting test | 0 |
| Spirometry (PFT) | 0 |

| Template | Source |
|---|---|
| Dengue: warning signs | NCVBDC National Guidelines for Clinical Management of Dengue Fever 2023; WHO Dengue guidelines 2009 |
| Insulin: low sugar (hypoglycaemia) | ADA Standards of Care in Diabetes 2025, section 6 (hypoglycaemia, 15–15 rule) |
| TB treatment: take every dose | NTEP Technical & Operational Guidelines / Training Modules 2020 |
| Heart failure: daily weight | ESC Guidelines for Heart Failure 2021 (self-care, section 6) |

---

## 6. Competencies and logbook procedures (compliance)

See **[W2-medicine-nmc.md](W2-medicine-nmc.md)**: 48 competencies, 32 logbook procedures with expected Performed/Assisted/Observed role, postings and Medicine-specific rules (file `web/src/depts/medicine-nmc.js`). Everything there is *verify with curriculum*: the official NMC PDF could not be reached, so it was read from a Medical Dialogues reproduction of the NMC MD General Medicine guideline.

---

## 7. Open questions

**ICD-10**
1. **Three WHO-only codes could not be checked with the tool**, because the tool only has the US ICD-10-CM set: `R57.2` Septic shock, `G41.9` Status epilepticus, `B24` HIV disease. They are in WHO ICD-10 2019 as far as I know. Please confirm in the WHO browser (icd.who.int/browse10/2019/en) or with your hospital's MRD.
2. **Hepatic encephalopathy**: WHO has no separate code. I used `K72.9` (hepatic failure, unspecified), which includes hepatic coma/encephalopathy NOS. CM has `K76.82`. Does your MRD code it this way?
3. **HIV**: `B24` is "unspecified HIV disease". Many MRDs code a disease-specific B20–B23 code or `Z21` (asymptomatic). Which does your hospital use?
4. **Poisoning and envenomation** (T codes): WHO coding also adds an external-cause code (e.g. X68 intentional OP self-poisoning, X48 accidental, X20 snake). Should the app store a second code?
5. **Status epilepticus** and **DKA** are listed separately from epilepsy and type 1 diabetes. Should they stay as separate diagnoses?

**Calculators**
6. **CHA₂DS₂-VASc vs CHA₂DS₂-VA**: the ESC 2024 AF guideline drops the sex point (CHA₂DS₂-VA). I kept CHA₂DS₂-VASc (with sex discounted in the band), as it is still in most textbooks and exams. Do you want CHA₂DS₂-VA added?
7. **MELD 3.0** (OPTN, July 2023) replaced MELD-Na in the US. I built MELD(i) and MELD-Na because those are in Harrison and Indian practice. Add MELD 3.0?
8. **NIHSS bands** (minor/moderate/severe): these are a common convention, not part of Brott 1989. I could not find a single guideline source. Keep them, or show the number only?
9. **Child-Pugh**: the original used prothrombin-time prolongation in seconds (1–4, 4–6, > 6 s). I used the INR cut-offs (< 1.7, 1.7–2.3, > 2.3) in current use. OK?
10. **GCS** bands are the head-injury convention. They are shown for any patient. OK, or show them only on a "head injury" toggle?

**Drugs: left out because I was not sure**
11. **Noradrenaline / vasopressors**: Surviving Sepsis 2021 gives the target (MAP ≥ 65) but not a dose range. Which source should the app use for the starting dose (BNF, your ICU protocol)?
12. **Pralidoxime**: the WHO regimen (30 mg/kg bolus, then 8 mg/kg/h) is widely used in India, but the Eddleston 2009 RCT showed no benefit. Include it with that warning, or leave out?
13. **Enteric fever** (azithromycin, ceftriaxone, cefixime doses and durations): I could not confirm the current ICMR 2019 numbers. Please give me the edition you use.
14. **Severe scrub typhus** (IV doxycycline or azithromycin): dose not confirmed.
15. **ASV**: the maximum total number of vials differs between sources. I kept only the initial 8–10 vials and the 20WBCT repeat rule, marked "verify current edition".
16. **NTEP weight bands**: the HRZE bands are from the 2020 Training Modules. Please confirm they match the current NTEP guidance at your centre.
17. **NCVBDC ACT**: I used AS+SP (AL in north-eastern states) from the 2013 policy. Please confirm against the current NCVBDC treatment guideline.
18. **Metformin maximum**: BNF says 2 g/day (immediate release); the US label allows 2.55 g. I kept 2 g.
19. Also left out: thiamine for Wernicke's, potassium replacement, heparin infusion nomogram, sulfonylureas. Add any you want, with your source.

**Other**
20. **Thesis scale licences** marked "verify": Barthel Index (copyright notice on the original form), CAT (GSK trademark; research use may need registration). MMSE, MoCA and SF-36 need permission and carry no item text.
21. **Patient messages** are in English only. Hindi and Telugu versions need a native speaker and the IEC to check them; nothing is machine-translated.
22. **Investigation turnaround days** are typical teaching-hospital values. Please change any that do not fit your lab.
