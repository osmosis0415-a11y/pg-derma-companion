# W5 Paediatrics (MD Paediatrics): clinical data review

**For:** Sriram, and the Paeds PG who checks it. **Files:** `web/src/depts/paeds-data.js` (diagnoses, investigations, drugs, thesis scales, patient messages, classifications), `web/src/depts/paeds-calc.js` (11 calculators) and `web/test/paeds.test.js` (all checks passing: `node web/test/paeds.test.js` prints ALL PASS).

**Counts:** 99 diagnoses, 54 investigations, 55 drugs (24 with a neonatal note), 11 calculators, 16 thesis scales, 5 patient message templates, 7 classifications (WHO / IMNCI pneumonia, WHO SAM criteria, Sarnat HIE, modified Bell NEC, WHO dehydration, ICROP3 ROP, Papile IVH).

**How to read this**
- Every ICD-10 code is a **WHO ICD-10 (2019)** code, which Indian hospitals use. I checked each one against the US **ICD-10-CM FY2027** code set with the ICD-10 tool (99 different codes: 95 found in CM; 4 are WHO-only codes that CM does not have: **J46, A09.0, B24, G41.9** — see Open question 1).
- **CM vs WHO:** CM often needs extra characters (e.g. HIE is P91.6 in WHO but P91.60–P91.63 by severity in CM; poisonings need intent and encounter, e.g. T60.0X1A). The app stores the WHO code. "same" in the last column means the code is valid as it stands in both. CM codes are kept in `cm` in the data file (not shown in the app).
- **Drug doses are WEIGHT-BASED children's doses.** "Weight-based (calculator)" is what the app multiplies by the child's weight. "Max (per)" is in the SAME unit as the dose line: per **dose**, per **day** or a **total**. The app caps the calculated dose at this number. Microgram-, unit- and mL-dosed items (adrenaline, prazosin, insulin, ORS, fluids, vitamin A / D, ASV) are "text only": no calculation, to avoid unit mix-ups. **Neonatal doses are text only** (never calculated). Anything marked "verify" is also under Open questions. **Every dose needs checking by a Paeds PG before merge.**
- The calculators are separate from the Dermatology scores, so Derma users do not see them.
- Logbook procedures and NMC competencies are not in this file.
- Nothing here is Verified. Only you mark items Verified.

---

## 1. Diagnoses with ICD-10

| Diagnosis | Category | ICD-10 (WHO) | ICD-10-CM difference |
|---|---|---|---|
| Respiratory distress syndrome of newborn (hyaline membrane disease) | Neonatal | P22.0 | same |
| Transient tachypnoea of the newborn | Neonatal | P22.1 | same |
| Meconium aspiration syndrome | Neonatal | P24.0 | P24.01 with respiratory symptoms / P24.00 without |
| Hypoxic-ischaemic encephalopathy (HIE) | Neonatal | P91.6 | P91.60 unspecified / P91.61 mild / P91.62 moderate / P91.63 severe |
| Neonatal jaundice (hyperbilirubinaemia), unspecified | Neonatal | P59.9 | same |
| Haemolytic disease of newborn due to Rh isoimmunisation | Neonatal | P55.0 | same |
| Neonatal sepsis (bacterial), unspecified | Neonatal | P36.9 | same |
| Necrotising enterocolitis (NEC) | Neonatal | P77 | P77.1 stage 1 / P77.2 stage 2 / P77.3 stage 3 / P77.9 unspecified (WHO P77 has no subcodes) |
| Neonatal hypoglycaemia | Neonatal | P70.4 | same |
| Preterm newborn (28–36 completed weeks) | Neonatal | P07.3 | P07.30–P07.39 (by completed weeks of gestation) |
| Low birth weight (1000–2499 g) | Neonatal | P07.1 | P07.10 unspecified / P07.14–P07.18 (by weight band) |
| Convulsions of newborn (neonatal seizures) | Neonatal | P90 | same |
| Hypothermia of newborn | Neonatal | P80.9 | same |
| Retinopathy of prematurity (ROP) | Neonatal | H35.1 | H35.10x–H35.17x (stage + eye: 1 right, 2 left, 3 both) |
| Pneumonia, organism unspecified | Respiratory | J18.9 | same |
| Acute bronchiolitis | Respiratory | J21.9 | same |
| Bronchial asthma | Respiratory | J45.9 | J45.909 uncomplicated / J45.901 with acute exacerbation (CM adds severity: J45.2x–J45.5x) |
| Acute severe asthma (status asthmaticus) | Respiratory | J46 | J45.902 (CM has no J46; status asthmaticus is a 6th character of J45) — WHO-only code |
| Croup (acute laryngotracheobronchitis) | Respiratory | J05.0 | same |
| Empyema thoracis | Respiratory | J86.9 | same |
| Foreign body in bronchus | Respiratory | T17.5 | T17.508A (other injury) / T17.500A (asphyxiation); 7th character A = initial encounter |
| Acute otitis media | Respiratory | H66.9 | H66.90 (H66.91 right / H66.92 left / H66.93 bilateral) |
| Dengue fever (without warning signs) | Infectious & tropical | A90 | same; see Open questions on WHO 2009 dengue classification vs A90 / A91 |
| Dengue with warning signs / severe dengue (dengue haemorrhagic fever) | Infectious & tropical | A91 | same |
| Falciparum malaria, uncomplicated | Infectious & tropical | B50.9 | same |
| Cerebral (severe falciparum) malaria | Infectious & tropical | B50.0 | same |
| Vivax malaria | Infectious & tropical | B51.9 | same |
| Enteric (typhoid) fever | Infectious & tropical | A01.0 | A01.00 unspecified (CM splits A01.0 by complication: A01.01 meningitis … A01.09) |
| Pulmonary tuberculosis | Infectious & tropical | A15.0 | same code; WHO A15.0 = bacteriologically confirmed. Clinically diagnosed TB is WHO A16.2, which CM does not have — see Open questions |
| Tuberculous meningitis | Infectious & tropical | A17.0 | same |
| Measles (without complication) | Infectious & tropical | B05.9 | same |
| Scrub typhus | Infectious & tropical | A75.3 | same |
| Diphtheria | Infectious & tropical | A36.9 | same |
| Pertussis (whooping cough) | Infectious & tropical | A37.9 | A37.90 without pneumonia / A37.91 with pneumonia |
| Japanese encephalitis | Infectious & tropical | A83.0 | same |
| HIV disease (paediatric) | Infectious & tropical | B24 | B20 (CM has no B24; WHO B20–B23 code HIV by complication) — WHO-only code |
| Acute gastroenteritis / acute watery diarrhoea (presumed infectious) | Gastrointestinal & hepatic | A09.0 | A09 (CM has no A09.0 / A09.9) — WHO-only code |
| Acute dysentery (shigellosis) | Gastrointestinal & hepatic | A03.9 | same |
| Acute hepatitis A | Gastrointestinal & hepatic | B15.9 | same |
| Acute liver failure | Gastrointestinal & hepatic | K72.0 | K72.00 without coma / K72.01 with coma |
| Extrahepatic biliary atresia | Gastrointestinal & hepatic | Q44.2 | same |
| Intussusception | Gastrointestinal & hepatic | K56.1 | same |
| Infantile hypertrophic pyloric stenosis | Gastrointestinal & hepatic | Q40.0 | same |
| Wilson's disease | Gastrointestinal & hepatic | E83.0 | E83.01 |
| Severe acute malnutrition (SAM) | Nutrition & growth | E43 | same (CM wording "unspecified severe protein-calorie malnutrition") |
| Kwashiorkor (oedematous malnutrition) | Nutrition & growth | E40 | same |
| Moderate acute malnutrition (MAM) | Nutrition & growth | E44.0 | same |
| Nutritional rickets (active) | Nutrition & growth | E55.0 | same |
| Vitamin A deficiency with Bitot's spots / conjunctival xerosis | Nutrition & growth | E50.1 | same |
| Childhood obesity | Nutrition & growth | E66.9 | same; CM adds Z68.5x BMI-for-age percentile |
| Febrile seizure | Neurology & development | R56.0 | R56.00 simple / R56.01 complex |
| Epilepsy, unspecified | Neurology & development | G40.9 | G40.909 (not intractable, without status); CM adds intractability and status characters |
| Status epilepticus | Neurology & development | G41.9 | G40.901 (CM has no G41; status is a character of G40) — WHO-only code |
| Cerebral palsy | Neurology & development | G80.9 | same |
| Acute bacterial meningitis | Neurology & development | G00.9 | same |
| Spina bifida / meningomyelocele | Neurology & development | Q05.9 | same |
| Global developmental delay | Neurology & development | F88 | same code (WHO "other disorders of psychological development"); CM also allows R62.50 — see Open questions |
| Autism spectrum disorder | Neurology & development | F84.0 | same |
| Attention-deficit hyperactivity disorder (ADHD) | Neurology & development | F90.0 | F90.9 unspecified / F90.2 combined — CM F90.0 means PREDOMINANTLY INATTENTIVE type; WHO F90.0 = disturbance of activity and attention |
| Guillain-Barré syndrome | Neurology & development | G61.0 | same |
| Ventricular septal defect (VSD) | Cardiac (congenital & acquired) | Q21.0 | same |
| Atrial septal defect (ASD) | Cardiac (congenital & acquired) | Q21.1 | Q21.10 unspecified / Q21.11 secundum / Q21.12 PFO / Q21.14–Q21.16 sinus venosus (CM split from FY2023) |
| Patent ductus arteriosus (PDA) | Cardiac (congenital & acquired) | Q25.0 | same |
| Tetralogy of Fallot | Cardiac (congenital & acquired) | Q21.3 | same |
| Acute rheumatic fever (without heart involvement) | Cardiac (congenital & acquired) | I00 | same |
| Rheumatic heart disease | Cardiac (congenital & acquired) | I09.9 | same; use I05–I08 when the valve lesion is known |
| Kawasaki disease | Cardiac (congenital & acquired) | M30.3 | same |
| Congestive heart failure | Cardiac (congenital & acquired) | I50.9 | same |
| Nephrotic syndrome (idiopathic) | Renal | N04.9 | same; N04.0 if minimal change on biopsy |
| Acute glomerulonephritis (incl. post-streptococcal) | Renal | N00.9 | same |
| Urinary tract infection | Renal | N39.0 | same |
| Acute kidney injury | Renal | N17.9 | same |
| Posterior urethral valves | Renal | Q64.2 | same |
| IgA vasculitis (Henoch-Schönlein purpura) | Renal | D69.0 | same |
| Haemolytic uraemic syndrome | Renal | D59.3 | D59.30 unspecified / D59.31 infection-associated / D59.32 hereditary / D59.39 other (CM split from FY2023) |
| Iron deficiency anaemia | Haematology & oncology | D50.9 | same |
| Beta thalassaemia major | Haematology & oncology | D56.1 | same |
| Sickle cell disease (without crisis) | Haematology & oncology | D57.1 | same |
| G6PD deficiency (haemolytic anaemia) | Haematology & oncology | D55.0 | same |
| Immune thrombocytopenia (ITP) | Haematology & oncology | D69.3 | same |
| Haemophilia A | Haematology & oncology | D66 | same |
| Acute lymphoblastic leukaemia (ALL) | Haematology & oncology | C91.0 | C91.00 not in remission / C91.01 in remission / C91.02 relapse |
| Wilms tumour (nephroblastoma) | Haematology & oncology | C64 | C64.1 right / C64.2 left / C64.9 unspecified |
| Diabetic ketoacidosis (type 1 diabetes) | Endocrine & metabolic | E10.1 | E10.10 without coma / E10.11 with coma |
| Type 1 diabetes mellitus (without complication) | Endocrine & metabolic | E10.9 | same |
| Congenital hypothyroidism | Endocrine & metabolic | E03.1 | same |
| Congenital adrenal hyperplasia (CAH) | Endocrine & metabolic | E25.0 | same |
| Precocious puberty | Endocrine & metabolic | E30.1 | same |
| Growth hormone deficiency (hypopituitarism) | Endocrine & metabolic | E23.0 | same |
| Snake bite envenomation | Emergency & poisoning | T63.0 | T63.001A (unspecified snake, accidental, initial); CM adds snake type, intent and encounter |
| Scorpion sting envenomation | Emergency & poisoning | T63.2 | T63.2X1A (accidental, initial encounter) |
| Kerosene (hydrocarbon) ingestion | Emergency & poisoning | T52.0 | T52.0X1A (accidental, initial encounter) |
| Organophosphate / carbamate poisoning | Emergency & poisoning | T60.0 | T60.0X1A (accidental, initial encounter) |
| Paracetamol poisoning | Emergency & poisoning | T39.1 | T39.1X1A (accidental, initial encounter) |
| Anaphylaxis | Emergency & poisoning | T78.2 | T78.2XXA (initial encounter); food-specific codes T78.0x |
| Down syndrome (trisomy 21) | Genetic & syndromic | Q90.9 | same |
| Turner syndrome | Genetic & syndromic | Q96.9 | same |
| Cystic fibrosis | Genetic & syndromic | E84.9 | same |
| Spinal muscular atrophy type 1 (Werdnig-Hoffmann) | Genetic & syndromic | G12.0 | same |

## 2. Investigations

Usual turnaround in days (0 = same day): typical teaching-hospital values; each unit edits its own.

| Investigation | Usual turnaround (days) |
|---|---|
| CBC with peripheral smear | 0 |
| CRP (quantitative) | 0 |
| Procalcitonin | 1 |
| Blood culture & sensitivity (automated) | 3 |
| Neonatal sepsis screen (TLC, ANC, I:T ratio, micro-ESR, CRP) | 0 |
| Serum bilirubin, total & direct | 0 |
| Transcutaneous bilirubin (TcB) | 0 |
| Blood group & Rh (baby and mother), direct Coombs test | 0 |
| G6PD screening (fluorescent spot / quantitative) | 1 |
| Bedside blood glucose (glucometer) | 0 |
| Serum electrolytes (Na, K, Cl), urea, creatinine | 0 |
| Serum calcium, phosphate, alkaline phosphatase | 1 |
| 25-hydroxy vitamin D | 2 |
| Arterial / venous blood gas | 0 |
| Liver function tests | 0 |
| PT/INR, aPTT | 0 |
| CSF analysis (cells, protein, sugar, Gram stain) | 0 |
| CSF culture | 3 |
| Urine routine & microscopy | 0 |
| Urine culture (clean catch / catheter / SPA) | 3 |
| Spot urine protein:creatinine ratio | 1 |
| Dengue NS1 antigen | 0 |
| Dengue IgM ELISA | 2 |
| Malaria rapid diagnostic test (bivalent RDT) | 0 |
| Peripheral smear for malaria parasites (thick & thin) | 0 |
| Scrub typhus IgM ELISA | 2 |
| Widal test | 1 |
| Leptospira IgM | 2 |
| Mantoux test (tuberculin skin test), read at 48–72 h | 3 |
| CBNAAT / Truenat on gastric aspirate / sputum / induced sputum | 1 |
| HIV testing (age-appropriate: DNA PCR < 18 months, antibody ≥ 18 months) | 3 |
| Serum ferritin | 1 |
| HPLC / Hb electrophoresis | 3 |
| Reticulocyte count | 0 |
| Bone marrow aspiration & biopsy | 3 |
| Flow cytometry (leukaemia immunophenotyping) | 2 |
| TSH, free T4 (incl. newborn screening recall) | 1 |
| 17-hydroxyprogesterone | 3 |
| Serum ammonia and lactate | 0 |
| Tandem mass spectrometry (TMS) for inborn errors | 7 |
| Karyotype | 14 |
| Chest X-ray | 0 |
| Abdominal X-ray (erect / lateral decubitus) | 0 |
| Cranial ultrasound (neonatal) | 0 |
| Ultrasound abdomen / KUB | 0 |
| Echocardiography | 1 |
| ECG | 0 |
| Micturating cystourethrogram (MCU) | 2 |
| DMSA renal scan | 7 |
| EEG | 1 |
| MRI brain | 2 |
| CT head | 0 |
| BERA / OAE hearing screen | 1 |
| ROP screening (indirect ophthalmoscopy) | 0 |

## 3. Formulary (weight-based children's doses)

Each drug below: what the calculator multiplies, its cap, the text doses (children, adult, neonate) and the source.


**Paracetamol (oral / IV)** (Analgesic / antipyretic) · `p_pcm`

| Field | Value |
|---|---|
| Weight-based (calculator) | 10–15 mg/kg/dose every 4–6 h |
| Max (per) | 1000 mg per dose |
| Children | 10–15 mg/kg/dose orally every 4–6 h; not more than 4 doses (60 mg/kg) in 24 h. IV: 15 mg/kg/dose every 6 h if > 10 kg; 7.5–10 mg/kg/dose if ≤ 10 kg (verify by age band) |
| Adult | 500 mg–1 g every 4–6 h; max 4 g/day |
| Neonate (text only) | Oral 10–15 mg/kg every 6–8 h depending on gestational and postnatal age; max 60 mg/kg/day at term (BNFc) — verify for preterm babies |
| Notes | Daily ceiling 60 mg/kg/day (max 4 g). Treat the child, not the thermometer. |
| Monitor | Total daily dose from all products; LFT in prolonged use |
| Source | IAP Drug Formulary (latest edition); WHO Pocket Book of Hospital Care for Children 2nd ed 2013 (Annex 2); BNF for Children (current) — daily ceiling: see Open questions |

**Ibuprofen** (NSAID) · `p_ibu`

| Field | Value |
|---|---|
| Weight-based (calculator) | 5–10 mg/kg/dose every 6–8 h |
| Max (per) | 400 mg per dose |
| Children | 5–10 mg/kg/dose orally every 6–8 h; max 40 mg/kg/day (max 400 mg/dose). Not under 3 months |
| Adult | 200–400 mg every 6–8 h; max 1.2 g/day OTC (2.4 g/day under supervision) |
| Notes | AVOID in suspected dengue, dehydration, varicella and kidney disease. Give with food. |
| Monitor | Urine output; GI bleeding |
| Source | IAP Drug Formulary; BNF for Children (current); WHO dengue guidelines 2009 (avoid NSAIDs) |

**Morphine (IV)** (Opioid (strong)) · `p_morph`

| Field | Value |
|---|---|
| Weight-based (calculator) | 0.05–0.1 mg/kg/dose IV every 4 h as needed |
| Max (per) | — |
| Children | 0.05–0.1 mg/kg/dose IV slowly over 5 min, every 4 h as needed (1–12 years; BNFc max 2.5 mg per dose — verify) |
| Adult | 2.5–10 mg IV, titrated |
| Neonate (text only) | Lower dose and longer interval (e.g. 25–50 micrograms/kg); ventilated babies per NICU protocol |
| Notes | Have naloxone and bag-mask ready. |
| Monitor | Respiratory rate, sedation score, SpO2 |
| Source | BNF for Children (current); WHO Guidelines on the management of chronic pain in children 2020 |

**Amoxicillin (oral)** (Penicillin) · `p_amox`

| Field | Value |
|---|---|
| Weight-based (calculator) | 40–45 mg/kg/dose every 12 h |
| Max (per) | 1000 mg per dose |
| Children | Pneumonia (WHO / IMNCI): 40 mg/kg/dose twice daily (80 mg/kg/day) — 3 days for fast-breathing pneumonia, 5 days for chest-indrawing pneumonia. Acute otitis media: 80–90 mg/kg/day in 2 divided doses |
| Adult | 500 mg–1 g every 8 h |
| Neonate (text only) | Young infant (0–59 days) with fast breathing only, when referral not possible: oral amoxicillin 7 days (WHO 2015 PSBI guideline) — check weight-band tables |
| Notes | Dispersible tablets 250 mg in IMNCI weight bands. |
| Monitor | Rash, diarrhoea |
| Source | WHO Revised classification and treatment of pneumonia in children at health facilities 2014; WHO Pocket Book 2013; AAP AOM guideline (Lieberthal 2013) |

**Amoxicillin-clavulanate (oral)** (Penicillin + β-lactamase inhibitor) · `p_coamox`

| Field | Value |
|---|---|
| Weight-based (calculator) | 25–45 mg/kg/day (amoxicillin part) in 2 divided doses |
| Max (per) | 1750 mg per day |
| Children | 25–45 mg/kg/day of amoxicillin in 2 divided doses (high-dose 90 mg/kg/day with 14:1 formulation for resistant AOM) |
| Adult | 625 mg every 8 h or 1 g every 12 h |
| Notes | Diarrhoea common; give with food. Check the strength (228.5 mg / 5 mL vs 457 mg / 5 mL). |
| Monitor | LFT if prolonged |
| Source | IAP Drug Formulary; BNF for Children (current) — verify the daily cap |

**Ampicillin (IV)** (Penicillin) · `p_ampi`

| Field | Value |
|---|---|
| Weight-based (calculator) | 50 mg/kg/dose IV every 6 h |
| Max (per) | 2000 mg per dose |
| Children | 50 mg/kg/dose IV / IM every 6 h (with gentamicin for severe pneumonia / very severe disease) |
| Adult | 1–2 g every 4–6 h |
| Neonate (text only) | 50 mg/kg/dose every 12 h in week 1, every 8 h at 1–4 weeks (WHO Pocket Book); meningitis: double dose — verify |
| Notes | First-line for severe pneumonia and very severe disease with gentamicin (WHO). |
| Monitor | Rash, diarrhoea |
| Source | WHO Pocket Book of Hospital Care for Children 2013 (Annex 2) |

**Gentamicin** (Aminoglycoside) · `p_genta`

| Field | Value |
|---|---|
| Weight-based (calculator) | 5–7.5 mg/kg/dose once daily |
| Max (per) | — |
| Children | 7.5 mg/kg once daily IV / IM (WHO); 5–7.5 mg/kg once daily commonly used |
| Adult | 5–7 mg/kg once daily |
| Neonate (text only) | 5 mg/kg once daily (term); 3 mg/kg once daily if < 2 kg in the first week (WHO Pocket Book) — interval varies with gestation |
| Notes | No absolute maximum dose: use levels. Avoid with other nephrotoxic drugs. |
| Monitor | Trough level, creatinine, urine output; hearing |
| Source | WHO Pocket Book 2013 (Annex 2); BNF for Children (current) |

**Ceftriaxone** (Cephalosporin (3rd gen)) · `p_ctx`

| Field | Value |
|---|---|
| Weight-based (calculator) | 50–100 mg/kg/day once daily (100 mg/kg/day for meningitis, in 1–2 doses) |
| Max (per) | 4000 mg per day |
| Children | 50–80 mg/kg/day once daily IV / IM; meningitis 100 mg/kg/day (once daily or divided every 12 h), max 4 g/day |
| Adult | 1–2 g once daily; meningitis 2 g every 12 h |
| Neonate (text only) | Avoid in jaundiced / preterm neonates (bilirubin displacement) and never with IV calcium-containing fluids; cefotaxime preferred |
| Notes | Enteric fever: 75–100 mg/kg/day (IAP) — see Open questions. |
| Monitor | Biliary sludge with long courses |
| Source | WHO Pocket Book 2013; IAP Drug Formulary; IAP Task Force enteric fever recommendations — verify |

**Cefixime (oral)** (Cephalosporin (3rd gen)) · `p_cefix`

| Field | Value |
|---|---|
| Weight-based (calculator) | 15–20 mg/kg/day in 2 divided doses (enteric fever) |
| Max (per) | — |
| Children | Enteric fever: 15–20 mg/kg/day in 2 divided doses for 14 days (IAP). UTI: 8 mg/kg/day in 1–2 doses |
| Adult | 200–400 mg twice daily |
| Notes | No agreed paediatric daily cap in the sources used: verify (adult 400 mg/day for routine infections). |
| Monitor | Defervescence (may take 5–7 days) |
| Source | IAP Task Force: Kundu R et al. Indian Pediatr 2006;43:884-7 (verify current IAP enteric fever guidance); IAP Drug Formulary |

**Azithromycin (oral)** (Macrolide) · `p_azith`

| Field | Value |
|---|---|
| Weight-based (calculator) | 10 mg/kg/dose once daily |
| Max (per) | 500 mg per dose |
| Children | 10 mg/kg once daily for 3 days (respiratory). Pertussis: 10 mg/kg day 1, then 5 mg/kg days 2–5 (10 mg/kg/day for 5 days < 6 months). Enteric fever: 10–20 mg/kg/day for 7 days, max 1 g/day |
| Adult | 500 mg once daily for 3 days |
| Neonate (text only) | Pertussis < 1 month: 10 mg/kg once daily for 5 days (preferred macrolide; infantile pyloric stenosis risk) — verify |
| Notes | Enteric fever dose exceeds the 500 mg cap shown: use the text dose. |
| Monitor | QT with interacting drugs |
| Source | CDC Pertussis treatment guidance (2005, current); IAP Drug Formulary; IAP enteric fever recommendations — verify |

**Co-trimoxazole (trimethoprim-sulfamethoxazole)** (Folate antagonist) · `p_cotri`

| Field | Value |
|---|---|
| Weight-based (calculator) | 6–8 mg/kg/day (trimethoprim part) in 2 divided doses |
| Max (per) | 320 mg per day |
| Children | Treatment: 6–8 mg/kg/day trimethoprim in 2 divided doses. HIV prophylaxis (from 6 weeks): about 5 mg/kg/day trimethoprim once daily (weight-band tablets). PCP treatment: 15–20 mg/kg/day trimethoprim in 3–4 doses |
| Adult | 160/800 mg twice daily |
| Neonate (text only) | Avoid in the first 6 weeks (kernicterus risk) |
| Notes | Rash / Stevens-Johnson: stop. |
| Monitor | CBC on long use |
| Source | WHO Pocket Book 2013; NACO / WHO paediatric HIV guidelines (co-trimoxazole prophylaxis) — verify weight bands |

**Vancomycin (IV)** (Glycopeptide) · `p_vanco`

| Field | Value |
|---|---|
| Weight-based (calculator) | 15 mg/kg/dose IV every 6 h |
| Max (per) | — |
| Children | 15 mg/kg/dose IV over at least 60 min every 6 h (MRSA, meningitis) |
| Adult | 15–20 mg/kg every 8–12 h |
| Neonate (text only) | 10–15 mg/kg every 8–24 h by postmenstrual age — per NICU protocol |
| Notes | Red-man syndrome if infused fast. |
| Monitor | Trough or AUC-guided levels, creatinine |
| Source | Liu C et al. IDSA MRSA guideline. Clin Infect Dis 2011;52:e18-55 (PMID 21208910); BNF for Children (current) |

**Meropenem** (Carbapenem) · `p_mero`

| Field | Value |
|---|---|
| Weight-based (calculator) | 20–40 mg/kg/dose IV every 8 h (40 mg/kg for meningitis) |
| Max (per) | 2000 mg per dose |
| Children | 20 mg/kg/dose IV every 8 h; meningitis 40 mg/kg/dose every 8 h; max 2 g per dose |
| Adult | 1 g every 8 h (2 g for meningitis) |
| Neonate (text only) | 20 mg/kg every 8–12 h by age; 40 mg/kg every 8 h for meningitis — per NICU protocol |
| Notes | Reserve antibiotic: follow local antibiogram / AMSP. |
| Monitor | Seizures (less than imipenem), C. difficile |
| Source | BNF for Children (current); ICMR Treatment guidelines for antimicrobial use in common syndromes 2019 |

**Metronidazole** (Nitroimidazole) · `p_metro`

| Field | Value |
|---|---|
| Weight-based (calculator) | 7.5–10 mg/kg/dose every 8 h |
| Max (per) | 500 mg per dose |
| Children | Anaerobic infection: 7.5 mg/kg/dose every 8 h. Amoebiasis: 10 mg/kg/dose every 8 h for 7–10 days. Giardiasis: 5 mg/kg/dose every 8 h for 5 days |
| Adult | 400–500 mg every 8 h (amoebic liver abscess up to 800 mg every 8 h) |
| Notes | Amoebic doses in older children may exceed the 500 mg cap shown: verify. |
| Monitor | Metallic taste, neuropathy if prolonged |
| Source | WHO Pocket Book 2013; IAP Drug Formulary — amoebiasis cap: see Open questions |

**Ciprofloxacin (oral)** (Fluoroquinolone) · `p_cipro`

| Field | Value |
|---|---|
| Weight-based (calculator) | 15 mg/kg/dose every 12 h |
| Max (per) | 500 mg per dose |
| Children | Dysentery (shigellosis): 15 mg/kg/dose twice daily for 3 days (WHO) |
| Adult | 500 mg every 12 h |
| Notes | Check local Shigella / Salmonella resistance (high quinolone resistance in India; not first-line for enteric fever). |
| Monitor | Tendon / joint pain |
| Source | WHO Pocket Book 2013 (chapter 5 dysentery); WHO Guidelines for the control of shigellosis 2005 |

**Benzathine penicillin G** (Long-acting penicillin) · `p_benz`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Rheumatic fever secondary prophylaxis: 6 lakh units (600,000 U) deep IM if weight < 27–30 kg; 12 lakh units (1.2 MU) if heavier; every 3 weeks (India / WHO for high-risk) or 4 weeks |
| Adult | 1.2 MU deep IM every 3–4 weeks |
| Notes | Test dose practice varies by unit; keep adrenaline ready. Duration depends on carditis (see Open questions). |
| Monitor | Anaphylaxis (observe 30 min) |
| Source | WHO Technical Report Series 923: Rheumatic fever and rheumatic heart disease 2004; ICMR / IAP RF-RHD guidance — verify interval and weight cut-off |

**Artesunate (IV / IM) — severe malaria** (Artemisinin) · `p_artiv`

| Field | Value |
|---|---|
| Weight-based (calculator) | 2.4–3 mg/kg/dose IV at 0, 12 and 24 h, then once daily |
| Max (per) | — |
| Children | Severe malaria: 2.4 mg/kg/dose IV or IM at 0, 12 and 24 h, then once daily; children < 20 kg: 3 mg/kg/dose. Switch to full oral ACT once oral intake is possible (after at least 24 h) |
| Adult | 2.4 mg/kg/dose as for children |
| Notes | Treat both falciparum and severe vivax. Watch for post-artesunate delayed haemolysis. |
| Monitor | Blood glucose, parasite count, Hb (days 7–30) |
| Source | WHO Guidelines for malaria (current, 2015 onwards); NVBDCP National drug policy on malaria 2013 / Guidelines for diagnosis and treatment of malaria in India 2014 |

**ACT: artesunate + sulfadoxine-pyrimethamine (AS+SP)** (Artemisinin combination) · `p_act`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Uncomplicated falciparum (rest of India): artesunate 4 mg/kg/day for 3 days + SP (sulfadoxine 25 mg/kg / pyrimethamine 1.25 mg/kg) single dose on day 1, by NVBDCP age-band blister packs; plus primaquine on day 2. North-eastern states: artemether-lumefantrine (AL) by weight band |
| Adult | Artesunate 200 mg daily × 3 days + SP 1500/75 mg on day 1 |
| Neonate (text only) | SP not in the first months of life; AS+SP not for infants < 5 kg / < 1 month — use AL per guideline (verify) |
| Notes | Use national colour-coded age blister packs; give with food. |
| Monitor | Fever and parasite clearance (smear day 3 if not improving) |
| Source | NVBDCP Guidelines for diagnosis and treatment of malaria in India 2014; National drug policy on malaria 2013 |

**Chloroquine (vivax malaria)** (4-aminoquinoline) · `p_cq`

| Field | Value |
|---|---|
| Weight-based (calculator) | 10 mg/kg base per dose on days 1 and 2 (5 mg/kg on day 3) |
| Max (per) | 600 mg per dose |
| Children | Chloroquine base 10 mg/kg on day 1, 10 mg/kg on day 2, 5 mg/kg on day 3 (total 25 mg/kg), by NVBDCP age bands |
| Adult | 600 mg base day 1, 600 mg day 2, 300 mg day 3 |
| Notes | Doses are as BASE (250 mg chloroquine phosphate = 150 mg base). Followed by primaquine. |
| Monitor | Vomiting within 30 min: repeat dose |
| Source | NVBDCP Guidelines for diagnosis and treatment of malaria in India 2014 |

**Primaquine** (8-aminoquinoline) · `p_pq`

| Field | Value |
|---|---|
| Weight-based (calculator) | 0.25 mg/kg/day once daily for 14 days (vivax radical cure) |
| Max (per) | 15 mg per day |
| Children | Vivax radical cure: 0.25 mg/kg/day for 14 days. Falciparum (gametocytocidal): single dose on day 2 — NVBDCP 0.75 mg/kg; WHO 0.25 mg/kg (see Open questions) |
| Adult | 15 mg/day for 14 days |
| Neonate (text only) | Contraindicated in infants < 1 year (NVBDCP) and in G6PD deficiency |
| Notes | Test for G6PD deficiency where possible; stop if dark urine. |
| Monitor | Dark urine, pallor (haemolysis) |
| Source | NVBDCP Guidelines 2014; WHO Guidelines for malaria (current) — single-dose falciparum regimen differs |

**Isoniazid (H)** (Anti-tuberculosis) · `p_inh`

| Field | Value |
|---|---|
| Weight-based (calculator) | 7–15 mg/kg/day once daily |
| Max (per) | 300 mg per day |
| Children | 10 mg/kg/day (range 7–15) once daily, max 300 mg. TB preventive therapy: 10 mg/kg/day for 6 months (or 3HP / 3HR per NTEP) |
| Adult | 5 mg/kg/day (max 300 mg) |
| Notes | NTEP uses weight-band dispersible FDCs (HRZ 50/75/150 + E 100). |
| Monitor | Jaundice, neuropathy (pyridoxine in malnutrition / HIV) |
| Source | WHO Guidance for national TB programmes on management of TB in children, 2nd ed 2014; NTEP Training modules / India TB guidelines (current) — weight bands: see Open questions |

**Rifampicin (R)** (Anti-tuberculosis) · `p_rif`

| Field | Value |
|---|---|
| Weight-based (calculator) | 10–20 mg/kg/day once daily |
| Max (per) | 600 mg per day |
| Children | 15 mg/kg/day (range 10–20) once daily, max 600 mg |
| Adult | 10 mg/kg/day (max 600 mg) |
| Notes | Orange urine and tears. Many drug interactions. |
| Monitor | LFT if symptoms |
| Source | WHO Guidance on TB in children 2014; NTEP (current) |

**Pyrazinamide (Z)** (Anti-tuberculosis) · `p_pza`

| Field | Value |
|---|---|
| Weight-based (calculator) | 30–40 mg/kg/day once daily |
| Max (per) | 2000 mg per day |
| Children | 35 mg/kg/day (range 30–40) once daily |
| Adult | 25 mg/kg/day |
| Notes | Intensive phase only (2 months). |
| Monitor | LFT, joint pain (uric acid) |
| Source | WHO Guidance on TB in children 2014; NTEP (current) — daily cap: verify |

**Ethambutol (E)** (Anti-tuberculosis) · `p_emb`

| Field | Value |
|---|---|
| Weight-based (calculator) | 15–25 mg/kg/day once daily |
| Max (per) | — |
| Children | 20 mg/kg/day (range 15–25) once daily |
| Adult | 15–20 mg/kg/day |
| Notes | Safe in young children at this dose (WHO 2014). Daily cap not stated in the sources used: verify. |
| Monitor | Visual acuity / colour vision where testable |
| Source | WHO Guidance on TB in children 2014; NTEP (current) |

**Aciclovir (IV)** (Antiviral) · `p_acv`

| Field | Value |
|---|---|
| Weight-based (calculator) | 10–20 mg/kg/dose IV every 8 h |
| Max (per) | — |
| Children | HSV encephalitis: 3 months–12 years 20 mg/kg/dose (or 500 mg/m²) every 8 h for 14–21 days; > 12 years 10 mg/kg every 8 h. Varicella in immunocompromised: 10 mg/kg every 8 h |
| Adult | 10 mg/kg every 8 h |
| Neonate (text only) | Neonatal HSV: 20 mg/kg every 8 h for 14 days (skin / eye / mouth) or 21 days (CNS / disseminated) |
| Notes | Hydrate well; reduce dose in renal impairment. |
| Monitor | Creatinine, urine output |
| Source | AAP Red Book (current); BNF for Children (current) |

**Albendazole** (Anthelminthic) · `p_albz`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | 1–2 years: 200 mg single dose; > 2 years: 400 mg single dose (National Deworming Day, every 6 months) |
| Adult | 400 mg single dose |
| Notes | Chew the tablet; crush for young children. Neurocysticercosis: 15 mg/kg/day for 8–28 days under specialist care. |
| Source | MoHFW National Deworming Day operational guidelines (current); WHO Guideline: preventive chemotherapy for STH 2017 |

**Oral rehydration salts (low-osmolarity ORS)** (Oral rehydration) · `p_ors`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Plan A (no dehydration): after each loose stool, < 2 years 50–100 mL, 2–10 years 100–200 mL, older as much as wanted. Plan B (some dehydration): 75 mL/kg over 4 h, then reassess |
| Adult | 200–400 mL after each loose stool |
| Notes | Give by spoon / cup, small frequent sips; continue breastfeeding and feeding. Not ReSoMal unless SAM. |
| Monitor | Signs of dehydration, urine output |
| Source | WHO The treatment of diarrhoea: a manual for physicians 2005; WHO Pocket Book 2013 (chapter 5); MoHFW IMNCI chart booklet |

**Zinc (diarrhoea)** (Mineral) · `p_zinc`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | 2–6 months: 10 mg once daily for 14 days; > 6 months: 20 mg once daily for 14 days |
| Adult | Not applicable |
| Notes | Dispersible tablet in breast milk / ORS / water. Continue the full 14 days even after diarrhoea stops. |
| Source | WHO / UNICEF Joint statement: clinical management of acute diarrhoea 2004; WHO Pocket Book 2013; MoHFW IMNCI |

**Ringer's lactate (Plan C / shock)** (Balanced crystalloid) · `p_rl`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Plan C (severe dehydration): 100 mL/kg — infants < 12 months 30 mL/kg in 1 h then 70 mL/kg in 5 h; ≥ 12 months 30 mL/kg in 30 min then 70 mL/kg in 2½ h. Shock (no SAM): 10–20 mL/kg bolus, reassess after each bolus |
| Adult | 1–2 L bolus in shock |
| Neonate (text only) | Neonatal shock: 10 mL/kg bolus, reassess |
| Notes | SAM: NO routine IV boluses — 15 mL/kg over 1 h of half-strength Darrow / RL with 5% dextrose only if shocked (WHO). Cardiac disease: smaller boluses. |
| Monitor | HR, CRT, liver span, crepitations, urine output |
| Source | WHO Pocket Book 2013 (chapters 1, 5, 7); WHO The treatment of diarrhoea 2005 |

**Dextrose 10% (hypoglycaemia)** (Carbohydrate) · `p_d10`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Hypoglycaemia (< 54 mg/dL, < 45 mg/dL in SAM): 10% dextrose 5 mL/kg IV over a few minutes (WHO), then recheck at 30 min; or 50 mL of 10% dextrose / sugar water orally or by NG tube if conscious |
| Adult | 150–200 mL of 10% dextrose IV |
| Neonate (text only) | 10% dextrose 2 mL/kg IV bolus, then infusion at a glucose infusion rate of 6–8 mg/kg/min |
| Notes | Do not use 25% / 50% dextrose in children. |
| Monitor | Blood glucose 30 min later |
| Source | WHO Pocket Book 2013 (chapter 1); AIIMS Protocols in Neonatology (latest edition) / NNF clinical practice guidelines — verify neonatal threshold |

**Calcium gluconate 10%** (Electrolyte) · `p_cagl`

| Field | Value |
|---|---|
| Weight-based (calculator) | 50–100 mg/kg/dose slow IV (0.5–1 mL/kg of 10%) |
| Max (per) | 2000 mg per dose |
| Children | Symptomatic hypocalcaemia: 0.5–1 mL/kg of 10% (50–100 mg/kg) diluted, slow IV over 5–10 min with ECG monitoring; max 20 mL (2 g) per dose |
| Adult | 10–20 mL of 10% slowly IV |
| Neonate (text only) | 1–2 mL/kg of 10% slow IV over 10 min for symptomatic hypocalcaemia — verify |
| Notes | Extravasation causes tissue necrosis. Never mix with bicarbonate or ceftriaxone. |
| Monitor | Heart rate / ECG during infusion, IV site |
| Source | BNF for Children (current); IAP Drug Formulary — verify cap |

**Iron, oral (treatment of iron deficiency anaemia)** (Oral iron) · `p_iron`

| Field | Value |
|---|---|
| Weight-based (calculator) | 3–6 mg/kg/day elemental iron in 1–2 doses |
| Max (per) | 200 mg per day |
| Children | Treatment: 3–6 mg/kg/day elemental iron for 3 months after Hb normalises (total about 3–4 months). Prophylaxis (Anemia Mukt Bharat): 6–59 months 1 mL IFA syrup (20 mg iron) twice weekly; 5–9 years 1 IFA pink tablet weekly; 10–19 years 1 IFA blue tablet weekly |
| Adult | 100–200 mg elemental iron daily |
| Notes | Give between meals; not with milk or tea. Accidental overdose is dangerous: store away from children. |
| Monitor | Hb rise ≥ 1 g/dL at 4 weeks; reticulocytes at 1 week |
| Source | IAP Guidelines on iron deficiency anaemia (verify edition); MoHFW Anemia Mukt Bharat operational guidelines 2018 |

**Vitamin A** (Vitamin) · `p_vita`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Treatment (xerophthalmia, measles, SAM with eye signs): < 6 months 50,000 IU; 6–11 months 100,000 IU; ≥ 12 months 200,000 IU orally on days 1, 2 and 14 (measles: days 1 and 2; day 14 if eye signs). Programme prophylaxis: 100,000 IU at 9 months, then 200,000 IU every 6 months to 5 years |
| Adult | 200,000 IU (treatment) |
| Notes | Use the marked spoon / dropper for 100,000 IU per mL syrup. |
| Monitor | Bulging fontanelle / vomiting (toxicity) |
| Source | WHO Pocket Book 2013 (chapters 6, 7); WHO Guideline: vitamin A supplementation in infants and children 6–59 months 2011; MoHFW UIP vitamin A schedule |

**Vitamin D (cholecalciferol) — nutritional rickets** (Vitamin) · `p_vitd`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Daily for 12 weeks: < 3 months 2000 IU; 3–12 months 2000 IU; 1–12 years 3000–6000 IU; > 12 years 6000 IU. Or single stoss dose: 3–12 months 50,000 IU; 1–12 years 150,000 IU; > 12 years 300,000 IU. Then maintenance 400 IU (< 1 y) / 600 IU daily. Plus calcium 500 mg/day |
| Adult | Not covered here |
| Neonate (text only) | Prophylaxis 400 IU/day from birth for breastfed infants |
| Notes | Stoss not for infants < 3 months. Check calcium before starting if tetany / seizures. |
| Monitor | ALP, Ca, PO4 at 3 months; X-ray healing |
| Source | Munns CF et al. Global consensus recommendations on prevention and management of nutritional rickets. J Clin Endocrinol Metab 2016;101:394-415 (PMID 26745253); IAP Guidelines on vitamin D (2017) — verify Indian doses |

**Adrenaline (epinephrine)** (Sympathomimetic) · `p_adr`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | ANAPHYLAXIS: 0.01 mg/kg IM (= 0.01 mL/kg of 1 mg/mL, i.e. 1:1000) into the anterolateral thigh, max 0.5 mg; repeat after 5 min if needed. CARDIAC ARREST: 0.01 mg/kg IV / IO (= 0.1 mL/kg of 0.1 mg/mL, i.e. 1:10,000), max 1 mg, every 3–5 min. Croup (severe): nebulised 1:1000 0.5 mL/kg (max 5 mL) |
| Adult | Anaphylaxis 0.5 mg IM; arrest 1 mg IV every 3–5 min |
| Neonate (text only) | Neonatal resuscitation (NRP / NSSK): 0.01–0.03 mg/kg IV (0.1–0.3 mL/kg of 1:10,000); ET 0.05–0.1 mg/kg while access is obtained |
| Notes | Dose in TEXT only (two strengths: 1 mg/mL vs 0.1 mg/mL). Always state mg AND mL and the strength. |
| Monitor | HR, BP, ECG |
| Source | AHA PALS 2020 (Topjian AA et al. Circulation 2020;142:S469-523, PMID 33081526); Resuscitation Council UK Emergency treatment of anaphylaxis 2021; NRP 8th ed 2021; NNF / IAP NSSK |

**Midazolam (seizures)** (Benzodiazepine) · `p_midaz`

| Field | Value |
|---|---|
| Weight-based (calculator) | 0.2–0.3 mg/kg single dose (buccal / intranasal / IM) |
| Max (per) | 10 mg per dose |
| Children | Convulsive status epilepticus, first line: buccal / intranasal 0.2–0.3 mg/kg (max 10 mg) or IM 0.2 mg/kg (max 10 mg); IV 0.1–0.15 mg/kg (max 10 mg) |
| Adult | 10 mg buccal / IM |
| Neonate (text only) | Neonatal seizures: second / third line per NICU protocol (phenobarbitone first) |
| Notes | May repeat once after 5–10 min. Apnoea risk: bag-mask ready. |
| Monitor | RR, SpO2 |
| Source | Glauser T et al. AES guideline on convulsive status epilepticus. Epilepsy Curr 2016;16:48-61 (PMID 26900382); IAP / ISPN status epilepticus guidance (verify edition) |

**Lorazepam (IV)** (Benzodiazepine) · `p_loraz`

| Field | Value |
|---|---|
| Weight-based (calculator) | 0.1 mg/kg single dose IV |
| Max (per) | 4 mg per dose |
| Children | 0.1 mg/kg IV (max 4 mg), may repeat once after 5–10 min |
| Adult | 4 mg IV |
| Notes | Needs cold chain. |
| Monitor | RR, SpO2, BP |
| Source | Glauser T et al. Epilepsy Curr 2016;16:48-61 (PMID 26900382) |

**Phenytoin / fosphenytoin (IV loading)** (Antiepileptic) · `p_pht`

| Field | Value |
|---|---|
| Weight-based (calculator) | 20 mg/kg loading dose IV (fosphenytoin in mg PE/kg) |
| Max (per) | 1500 mg per dose |
| Children | Phenytoin 20 mg/kg IV in normal saline at ≤ 1 mg/kg/min (max 50 mg/min), max 1500 mg; or fosphenytoin 20 mg PE/kg (max 1500 mg PE) |
| Adult | 20 mg/kg (max 1500 mg) |
| Neonate (text only) | Neonatal seizures: 20 mg/kg loading (second line after phenobarbitone) |
| Notes | Not in glucose (precipitates). Avoid in toxin-induced seizures. |
| Monitor | ECG and BP during infusion; IV site (purple-glove) |
| Source | Glauser T et al. Epilepsy Curr 2016;16:48-61 (PMID 26900382) |

**Levetiracetam (IV loading)** (Antiepileptic) · `p_lev`

| Field | Value |
|---|---|
| Weight-based (calculator) | 40–60 mg/kg loading dose IV |
| Max (per) | 4500 mg per dose |
| Children | 40–60 mg/kg IV over 10–15 min (ESETT: 60 mg/kg, max 4500 mg); maintenance 20–30 mg/kg/day in 2 doses, up to 60 mg/kg/day |
| Adult | 60 mg/kg (max 4500 mg) loading |
| Neonate (text only) | Used off-label (40–60 mg/kg) per NICU protocol |
| Notes | Equivalent to fosphenytoin and valproate in ESETT. |
| Monitor | Behaviour change (maintenance) |
| Source | Kapur J et al. ESETT. N Engl J Med 2019;381:2103-13 (PMID 31774955); Glauser T et al. 2016 (PMID 26900382) |

**Phenobarbitone (IV loading)** (Barbiturate antiepileptic) · `p_pb`

| Field | Value |
|---|---|
| Weight-based (calculator) | 15–20 mg/kg loading dose IV |
| Max (per) | 1000 mg per dose |
| Children | Status epilepticus (second line): 15–20 mg/kg IV over 20 min (max 1000 mg) |
| Adult | 15 mg/kg (max 1000 mg) |
| Neonate (text only) | FIRST line for neonatal seizures: 20 mg/kg IV over 20 min; further 10 mg/kg doses to a total of 40 mg/kg; maintenance 3–5 mg/kg/day (WHO 2011) |
| Notes | Respiratory depression, especially after benzodiazepines. |
| Monitor | RR, BP, sedation; levels on maintenance |
| Source | WHO Guidelines on neonatal seizures 2011; Glauser T et al. Epilepsy Curr 2016 (PMID 26900382) |

**Salbutamol (nebulised)** (Short-acting β2-agonist) · `p_salb`

| Field | Value |
|---|---|
| Weight-based (calculator) | 0.15 mg/kg/dose nebulised every 20 min for 3 doses in acute asthma |
| Max (per) | 5 mg per dose |
| Children | Acute asthma: 2.5 mg (< 5 years) or 5 mg (≥ 5 years) nebulised (about 0.15 mg/kg, min 2.5 mg, max 5 mg) every 20 min for 1 h, then as needed. MDI + spacer: 2–6 puffs (100 micrograms each) for < 6 years, up to 10 puffs for older children |
| Adult | 5 mg nebulised |
| Notes | MDI with spacer is as effective as a nebuliser for mild–moderate attacks. Minimum 2.5 mg — the calculator may show less for small children. |
| Monitor | HR, K+ with repeated doses, SpO2 |
| Source | Global Initiative for Asthma (GINA) report 2024; BNF for Children (current) |

**Prednisolone (oral)** (Corticosteroid) · `p_pred`

| Field | Value |
|---|---|
| Weight-based (calculator) | 1–2 mg/kg/day once daily |
| Max (per) | 60 mg per day |
| Children | Acute asthma: 1–2 mg/kg/day for 3–5 days (GINA: max 20 mg < 2 years, 30 mg 2–5 years, 40 mg older). Nephrotic syndrome first episode (ISPN 2021): 2 mg/kg/day (60 mg/m²) max 60 mg for 6 weeks, then 1.5 mg/kg (40 mg/m²) max 40 mg on alternate days for 6 weeks |
| Adult | 40–60 mg/day |
| Notes | Cap depends on the indication (asthma 40 mg, nephrotic 60 mg). |
| Monitor | BP, glucose, growth; infections |
| Source | Sinha A et al. ISPN Steroid sensitive nephrotic syndrome: revised guidelines. Indian Pediatr 2021;58:461-81 (PMID 33742610); GINA 2024 |

**Dexamethasone (croup)** (Corticosteroid) · `p_dexa`

| Field | Value |
|---|---|
| Weight-based (calculator) | 0.15–0.6 mg/kg single dose (oral / IM / IV) |
| Max (per) | 10 mg per dose |
| Children | Croup: 0.15–0.6 mg/kg single dose orally, IM or IV (0.15 mg/kg for mild; 0.6 mg/kg for severe) |
| Adult | Not applicable |
| Notes | Maximum single dose differs between sources (10 mg vs 16 mg) — see Open questions. Bacterial meningitis (Hib / pneumococcal): 0.15 mg/kg every 6 h for 2–4 days. |
| Source | Bjornson CL et al. N Engl J Med 2004;351:1306-13 (PMID 15385657); BNF for Children (current) |

**Magnesium sulphate (acute severe asthma)** (Bronchodilator (adjunct)) · `p_mgso4`

| Field | Value |
|---|---|
| Weight-based (calculator) | 25–50 mg/kg single dose IV over 20 min |
| Max (per) | 2000 mg per dose |
| Children | 25–50 mg/kg IV over 20 min (max 2 g), once, for acute severe asthma not responding to initial therapy |
| Adult | 1.2–2 g IV over 20 min |
| Notes | Dilute (e.g. 50% → ≤ 20%). Hypotension, flushing. |
| Monitor | BP, reflexes, RR |
| Source | GINA 2024; BTS/SIGN British guideline on the management of asthma 2019 |

**Hydrocortisone (IV)** (Corticosteroid) · `p_hc`

| Field | Value |
|---|---|
| Weight-based (calculator) | 2–4 mg/kg/dose IV every 6 h |
| Max (per) | 100 mg per dose |
| Children | Acute asthma (if oral not possible): 4 mg/kg/dose IV every 6 h (max 100 mg). Adrenal crisis / CAH: 50–100 mg/m² IV bolus, then 50–100 mg/m²/day in 4 divided doses (infants 25 mg, children 50 mg, adolescents 100 mg bolus) |
| Adult | 100 mg IV every 6 h |
| Notes | Adrenal crisis dose is by BSA, not mg/kg: use the BSA calculator. |
| Monitor | Glucose, Na/K, BP |
| Source | Speiser PW et al. Endocrine Society CAH guideline. J Clin Endocrinol Metab 2018;103:4043-88 (PMID 30272171); BNF for Children (current) — verify asthma dose |

**Atropine (organophosphate poisoning)** (Antimuscarinic antidote) · `p_atro`

| Field | Value |
|---|---|
| Weight-based (calculator) | 0.02–0.05 mg/kg/dose IV, double every 5 min until atropinised |
| Max (per) | — |
| Children | 0.02–0.05 mg/kg IV, doubled every 5 min until atropinised (clear chest, HR > 80–100 for age, dry axillae, SBP normal), then infusion 10–20% of the loading total per hour |
| Adult | 1–3 mg IV bolus, doubled every 5 min |
| Notes | Endpoint is a clear chest, not pupil size. No upper limit in severe poisoning. Pralidoxime: role uncertain — see Open questions. |
| Monitor | Chest, HR, pupils, temperature, bowel sounds (atropine toxicity) |
| Source | Eddleston M et al. Management of acute organophosphorus pesticide poisoning. Lancet 2008;371:597-607 (PMID 17706760); IAP Drug Formulary — verify paediatric start dose |

**N-acetylcysteine (IV) — paracetamol poisoning** (Antidote) · `p_nac`

| Field | Value |
|---|---|
| Weight-based (calculator) | 150 mg/kg loading dose IV over 1 h (then 50 mg/kg over 4 h, 100 mg/kg over 16 h) |
| Max (per) | — |
| Children | 21-hour regimen: 150 mg/kg over 1 h, then 50 mg/kg over 4 h, then 100 mg/kg over 16 h (total 300 mg/kg). Use smaller fluid volumes for children (per product table) |
| Adult | Same mg/kg; weight capped at 110 kg in UK guidance (verify) |
| Notes | Start if paracetamol level is above the treatment line, or > 150 mg/kg ingested with unknown level / late presentation. |
| Monitor | Anaphylactoid reaction (first bag), INR, LFT, creatinine |
| Source | BNF for Children (current); Rumack-Matthew nomogram (Rumack BH, Matthew H. Pediatrics 1975;55:871-6) — verify weight cap and the treatment line used locally |

**Anti-snake venom (polyvalent ASV, India)** (Antivenom) · `p_asv`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | SAME dose as adults (venom load is not weight-based): neurotoxic or haemotoxic envenomation — 8–10 vials IV over 1 h (low-dose regimens also used); repeat 6 vials for persistent coagulopathy after 6 h (20WBCT) or worsening neurotoxicity |
| Adult | 8–10 vials as for children |
| Notes | Give only with signs of envenomation. Treat anaphylaxis with IM adrenaline. Neurotoxic bites: neostigmine trial + atropine; ventilate if needed. |
| Monitor | 20-minute whole blood clotting test every 6 h, ptosis / neck flexion / single-breath count, urine output |
| Source | MoHFW Standard treatment guidelines: management of snake bite (2017); WHO SEARO Guidelines for the management of snakebites, 2nd ed 2016 — vial numbers: see Open questions |

**Prazosin (scorpion sting)** (α1-blocker) · `p_praz`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Autonomic storm after Indian red scorpion (Mesobuthus tamulus) sting: 30 micrograms/kg/dose orally, repeated every 3 h (then every 6 h) until extremities are warm and dry |
| Adult | 500 micrograms every 3 h |
| Notes | First dose hypotension: keep supine. Scorpion antivenom with prazosin speeds recovery (Bawaskar 2011). Microgram dose kept in text. |
| Monitor | BP, HR, perfusion, pulmonary oedema |
| Source | Bawaskar HS, Bawaskar PH. Lancet 2011 (scorpion antivenom plus prazosin RCT; PMID not confirmed — verify); IAP Drug Formulary |

**Insulin, regular (DKA)** (Insulin) · `p_ins`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | DKA: start regular insulin infusion 0.05–0.1 unit/kg/h, 1–2 h AFTER starting fluid replacement; no bolus. Add dextrose to fluids when glucose falls to about 250–300 mg/dL |
| Adult | 0.1 unit/kg/h |
| Notes | Dosed in UNITS: kept in text. Fluids per ISPAD (deficit over 24–48 h). Check K+ before insulin. |
| Monitor | Hourly glucose and neuro observations; 2–4-hourly electrolytes, gas; cerebral oedema signs |
| Source | Glaser N et al. ISPAD Clinical Practice Consensus Guidelines 2022: DKA and HHS. Pediatr Diabetes 2022;23:835-56 (PMID 36250645) |

**Ondansetron** (5-HT3 antagonist) · `p_ond`

| Field | Value |
|---|---|
| Weight-based (calculator) | 0.1–0.15 mg/kg/dose every 8 h |
| Max (per) | 4 mg per dose |
| Children | Gastroenteritis vomiting: 0.15 mg/kg single oral dose (max 4 mg; some sources 8 mg for > 40 kg); chemotherapy per oncology protocol |
| Adult | 4–8 mg every 8 h |
| Notes | Use with ORS, not instead of it. QT prolongation. |
| Monitor | ECG if cardiac risk |
| Source | Freedman SB et al. N Engl J Med 2006;354:1698-705; BNF for Children (current) — cap for older children: verify |

**Intravenous immunoglobulin (IVIG)** (Immunoglobulin) · `p_ivig`

| Field | Value |
|---|---|
| Weight-based (calculator) | 2000 mg/kg single infusion over 10–12 h (= 2 g/kg) for Kawasaki disease |
| Max (per) | — |
| Children | Kawasaki disease: 2 g/kg single infusion over 10–12 h, within 10 days of fever onset. ITP (bleeding): 0.8–1 g/kg once. GBS: 2 g/kg over 2–5 days |
| Adult | As for children (g/kg) |
| Notes | Shown in mg/kg (2000 mg/kg = 2 g/kg). Infusion reactions; aseptic meningitis. |
| Monitor | Vitals during infusion; Hb (haemolysis) |
| Source | McCrindle BW et al. AHA scientific statement on Kawasaki disease. Circulation 2017;135:e927-99 (PMID 28356445) |

**Aspirin (Kawasaki disease)** (Antiplatelet / anti-inflammatory) · `p_asa`

| Field | Value |
|---|---|
| Weight-based (calculator) | 30–50 mg/kg/day in 4 divided doses (acute phase) |
| Max (per) | 4000 mg per day |
| Children | Kawasaki acute phase: 30–50 mg/kg/day (moderate) or 80–100 mg/kg/day (high) in 4 divided doses until afebrile 48–72 h; then low dose 3–5 mg/kg once daily for 6–8 weeks (longer if aneurysms) |
| Adult | Not applicable |
| Notes | Reye syndrome risk with influenza / varicella: give influenza vaccine; avoid ibuprofen with aspirin. Not for other paediatric fever. |
| Monitor | Bleeding, LFT |
| Source | McCrindle BW et al. Circulation 2017;135:e927-99 (PMID 28356445) — acute-phase dose choice: see Open questions |

**Vitamin K1 (phytomenadione) at birth** (Vitamin) · `p_vitk`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Not routinely needed after the newborn period except for specific indications (liver disease, malabsorption) |
| Adult | Not applicable |
| Neonate (text only) | All newborns: 1 mg IM at birth; 0.5 mg IM if birth weight < 1000 g (verify the preterm dose locally) |
| Notes | Prevents vitamin K deficiency bleeding. |
| Source | MoHFW / NNF Newborn care guidelines (Navjaat Shishu Suraksha Karyakram); AAP Policy statement on vitamin K (2003, reaffirmed) |

**Caffeine citrate (apnoea of prematurity)** (Methylxanthine) · `p_caff`

| Field | Value |
|---|---|
| Weight-based (calculator) | text only |
| Max (per) | — |
| Children | Not used beyond the neonatal period for apnoea |
| Adult | Not applicable |
| Neonate (text only) | Loading 20 mg/kg caffeine citrate IV / oral, maintenance 5–10 mg/kg once daily starting 24 h later (doses as CITRATE; 2 mg citrate = 1 mg base) |
| Notes | Neonatal-only drug: no weight calculator (dose in text). |
| Monitor | HR (tachycardia), feed tolerance; levels rarely needed |
| Source | Schmidt B et al. Caffeine for Apnea of Prematurity (CAP) trial. N Engl J Med 2006;354:2112-21; BNF for Children (current) |

## 4. Calculators (`PAEDS_CALC`)

All take only number, pick-list or yes/no inputs. Blank or wrong input never shows a number that is not a number; the band text says what is missing.

| id | Formula / scoring | Cut-offs / bands shown | Source | Worked example (in the test) |
|---|---|---|---|---|
| `HollidaySegar` | mL/day: 100 mL/kg for the first 10 kg + 50 mL/kg for 10–20 kg + 20 mL/kg above 20 kg. mL/h (4-2-1): 4 + 2 + 1 mL/kg/h for the same bands | Note above 2000 mL/day (NICE: girls rarely need > 2000, boys > 2500 mL/day). Warning under 3 kg: neonates use day-of-life charts. Advises isotonic fluid with dextrose | Holliday & Segar, Pediatrics 1957, PMID 13431307; Feld (AAP), Pediatrics 2018, PMID 30478247; NICE NG29 | 8 kg → 800 mL/day, 32 mL/h. 15 kg → 1000 + 250 = 1250 mL/day; 40 + 10 = 50 mL/h. 25 kg → 1000 + 500 + 100 = 1600 mL/day; 40 + 20 + 5 = 65 mL/h |
| `PEWS` | **Brighton PEWS (Monaghan 2005).** Behaviour 0–3 + cardiovascular 0–3 + respiratory 0–3, +2 for quarter-hourly / continuous nebulisers, +2 for persistent vomiting after surgery. Range 0–13 | 0–2 routine; 3 inform nurse in charge, hourly obs; 4 medical review within 30 min; ≥ 5 **or any single parameter = 3** urgent review | Monaghan, Paediatr Nurs 2005, PMID 15751446 | Behaviour 1 + CVS 1 + resp 1 = 3 → increase obs. Same + nebulisers = 5 → urgent. Resp 3 alone (total 3) → urgent |
| `Downes` | 5 items × 0–2: respiratory rate (< 60 / 60–80 / > 80 or apnoea), cyanosis (none / in room air / in 40% O2), retractions, grunting, air entry. Range 0–10 | 0–3 mild; 4–6 moderate (oxygen, early CPAP); ≥ 7 severe / impending respiratory failure | Downes et al., Clin Pediatr 1970, PMID 5419441 | RR 60–80 (1) + no cyanosis (0) + mild retractions (1) + grunt with stethoscope (1) + decreased air entry (1) = 4 → moderate |
| `Silverman` | 5 items × 0–2: upper chest movement, lower chest retraction, xiphoid retraction, nasal flaring, expiratory grunt. Range 0–10, higher = worse | 0 none; 1–3 mild; 4–6 moderate; ≥ 7 severe | Silverman & Andersen, Pediatrics 1956, PMID 13353856 | 1 + 1 + 1 + 0 + 2 = 5 → moderate |
| `BSA` | Mosteller: √(height cm × weight kg / 3600) | Warning if height < 30 (metres entered) | Mosteller, NEJM 1987, PMID 3657876 | 110 cm, 18 kg: √(1980 / 3600) = √0.55 = 0.74 m². 50 cm, 3.5 kg → 0.22 m² |
| `Schwartz` | Bedside Schwartz (CKiD 2009): eGFR = 0.413 × height (cm) ÷ creatinine (mg/dL). µmol/L ÷ 88.4 = mg/dL | KDIGO G1 ≥ 90; G2 60–89; G3a 45–59; G3b 30–44; G4 15–29; G5 < 15. Warns: valid 1–16 years, enzymatic creatinine, not in AKI; creatinine > 20 "mg/dL" is probably µmol/L | Schwartz et al., JASN 2009, PMID 19158356; KDIGO CKD 2012 | 120 cm, 0.5 mg/dL: 0.413 × 120 / 0.5 = 99.1 → G1. 100 cm, 1.0 mg/dL → 41.3 → G3b. 140 cm, 88.4 µmol/L (= 1.0 mg/dL) → 57.8 → G3a |
| `Dehydration` | WHO / IMNCI: general condition, eyes, drinking, skin pinch. Severe = 2 or more of lethargic / unconscious, sunken eyes, drinks poorly / not able, skin pinch very slow. Some = 2 or more of restless / irritable, sunken eyes, drinks eagerly, skin pinch slow. A "severe-level" sign also counts as a "some" sign | 2 = severe (Plan C), 1 = some (Plan B), 0 = none (Plan A). Warns: different plan in SAM | WHO Treatment of diarrhoea 2005; WHO Pocket Book 2013 ch 5; IMNCI (no PubMed record) | Lethargic + skin pinch very slow → severe (Plan C). Restless + drinks eagerly → some (Plan B). Sunken eyes alone → none |
| `PGCS` | Eye 1–4 + verbal 1–5 + motor 1–6 (infant wording added to each option). Range 3–15 | 13–15 mild; 9–12 moderate; 3–8 severe (protect airway). Shows E/V/M | Teasdale & Jennett, Lancet 1974, PMID 4136544; Holmes et al., Acad Emerg Med 2005, PMID 16141014 | E2 V2 M4 = 8 → severe |
| `ETT` | Uncuffed ID = age/4 + 4; cuffed ID = age/4 + 3.5 (ages 1–12 years). Rounded DOWN to the nearest 0.5 mm; half-size above and below to be ready. Oral depth = 3 × ID (and age/2 + 12 shown) | Under 1 year: text (term 3.5 uncuffed / 3.0 cuffed; NRP preterm sizes by weight; depth weight + 6 cm). Over 12: adult sizes | AHA PALS 2020 (Topjian), PMID 33081526; APLS 6th ed 2016; Khine, Anesthesiology 1997, PMID 9066329; NRP 8th ed | Age 4 uncuffed: 4/4 + 4 = 5.0 mm, depth 15 cm (age/2 + 12 = 14 cm). Age 4 cuffed: 4.5 mm, depth 13.5 cm. Age 3 uncuffed: 4.75 → 4.5 mm |
| `APLSWeight` | 0–12 months: 0.5 × months + 4. 1–5 years: 2 × years + 8. 6–12 years: 3 × years + 7 (completed years) | Over 12 years: no estimate. Warns that UK formulas may overestimate Indian / undernourished children | APLS 6th ed 2016; Luscombe & Owens, Arch Dis Child 2007, PMID 17213259; Luscombe et al., Emerg Med J 2011, PMID 20659877 | 6 months → 7 kg. 3 years → 14 kg. 6 years → 25 kg. 10 years → 37 kg |
| `Ballard` | New Ballard Score: 6 neuromuscular (posture, square window, arm recoil, popliteal angle, scarf sign, heel to ear) + 6 physical (skin, lanugo, plantar surface, breast, eye / ear, genitals). Total −10 to 50; GA (weeks) = 24 + 0.4 × score (2 weeks per 5 points) | Score −10 = 20 weeks … 50 = 44 weeks; ± 2 weeks. Total held at −10 (the −2 columns for plantar and eye / ear can go lower) | Ballard et al., J Pediatr 1991, PMID 1880657 | All 12 items scored 2 → 24 → 24 + 9.6 = 33.6 weeks. Score 40 → 40 weeks |

Calculator ids: `HollidaySegar, PEWS, Downes, Silverman, BSA, Schwartz, Dehydration, PGCS, ETT, APLSWeight, Ballard`. `Dehydration` carries `isClassification: true` (like OBG Robson).


## 5. Classifications (pick-lists)


**WHO / IMNCI classification of cough or difficult breathing (2–59 months), 2014 revision** (`pneumonia`)

Source: WHO. Revised WHO classification and treatment of pneumonia in children at health facilities: evidence summaries. Geneva 2014; WHO Pocket Book 2013 (chapter 4). Fast breathing: ≥ 50/min at 2–11 months, ≥ 40/min at 12–59 months. India IMNCI (2009) still classes chest indrawing as severe pneumonia — see Open questions

| id | Label | Description |
|---|---|---|
| severe | Severe pneumonia or very severe disease | Cough or difficult breathing with any general danger sign (unable to drink / breastfeed, vomits everything, convulsions, lethargic / unconscious), central cyanosis or SpO2 < 90%, or severe respiratory distress: refer / admit, injectable antibiotics, oxygen |
| pneumonia | Pneumonia | Fast breathing and / or chest indrawing, no danger sign: oral amoxicillin (5 days if chest indrawing, 3 days if fast breathing only, in low-HIV settings) |
| nopneumonia | No pneumonia: cough or cold | No fast breathing, no chest indrawing, no danger sign: home care, soothe throat, return if worse |

**WHO criteria for acute malnutrition (6–59 months)** (`sam`)

Source: WHO. Guideline: updates on the management of severe acute malnutrition in infants and children. Geneva 2013; WHO / UNICEF Joint statement: WHO child growth standards and the identification of SAM 2009; MoHFW Operational guidelines on facility-based management of children with SAM 2011

| id | Label | Description |
|---|---|---|
| wfh | SAM: weight-for-height / length < −3 SD | WHZ below −3 SD of the WHO 2006 growth standards |
| muac | SAM: MUAC < 11.5 cm | Mid-upper arm circumference below 115 mm (6–59 months) |
| oedema | SAM: bilateral pitting oedema | Nutritional oedema of both feet (grade + to +++); any grade is SAM |
| complicated | Complicated SAM (admit to NRC) | SAM with failed appetite test, medical complication, or severe oedema (+++); infants < 6 months with SAM |
| mam | MAM | WHZ ≥ −3 to < −2 SD, or MUAC 11.5 to < 12.5 cm, without oedema |

**Sarnat staging of hypoxic-ischaemic encephalopathy (HIE)** (`sarnat`)

Source: Sarnat HB, Sarnat MS. Neonatal encephalopathy following fetal distress: a clinical and electroencephalographic study. Arch Neurol 1976;33:696-705 (PMID 987769). Modified Sarnat (as used in cooling trials) differs in details

| id | Label | Description |
|---|---|---|
| 1 | Stage 1 (mild) | Hyperalert, irritable; normal or increased tone; strong distal flexion; brisk reflexes; mydriasis; no seizures; usually < 24 h |
| 2 | Stage 2 (moderate) | Lethargic or obtunded; mild hypotonia; strong distal flexion; weak suck and Moro; miosis; bradycardia; seizures common |
| 3 | Stage 3 (severe) | Stuporous / comatose; flaccid; intermittent decerebration; absent suck, Moro and reflexes; poorly reactive pupils; seizures uncommon early; EEG suppressed / isoelectric |

**Modified Bell's staging of necrotising enterocolitis** (`bellNEC`)

Source: Walsh MC, Kliegman RM. Necrotizing enterocolitis: treatment based on staging criteria. Pediatr Clin North Am 1986;33:179-201 (PMID 3081865); original Bell MJ et al. Ann Surg 1978;187:1-7 (PMID 413500)

| id | Label | Description |
|---|---|---|
| IA | Stage IA (suspected) | Temperature instability, apnoea, bradycardia; gastric residuals, mild distension, occult blood in stool; X-ray normal or mild ileus |
| IB | Stage IB (suspected) | As IA with bright red blood per rectum |
| IIA | Stage IIA (definite, mildly ill) | As above plus absent bowel sounds ± tenderness; X-ray: ileus, pneumatosis intestinalis |
| IIB | Stage IIB (definite, moderately ill) | Plus mild metabolic acidosis, thrombocytopenia, definite tenderness ± cellulitis / RLQ mass; X-ray: portal venous gas ± ascites |
| IIIA | Stage IIIA (advanced, bowel intact) | Severely ill: hypotension, bradycardia, apnoea, combined acidosis, DIC, neutropenia; peritonitis; X-ray: definite ascites |
| IIIB | Stage IIIB (advanced, bowel perforated) | As IIIA with pneumoperitoneum |

**WHO / IMNCI assessment of dehydration in diarrhoea** (`dehydration`)

Source: WHO. The treatment of diarrhoea: a manual for physicians and other senior health workers, 4th rev. 2005; WHO Pocket Book 2013 (chapter 5); MoHFW IMNCI chart booklet. Built as a calculator (PAEDS_CALC.Dehydration)

| id | Label | Description |
|---|---|---|
| severe | Severe dehydration (Plan C) | Two or more of: lethargic or unconscious; sunken eyes; not able to drink or drinking poorly; skin pinch goes back very slowly (> 2 s) |
| some | Some dehydration (Plan B) | Two or more of: restless, irritable; sunken eyes; drinks eagerly, thirsty; skin pinch goes back slowly |
| none | No dehydration (Plan A) | Not enough signs to classify as some or severe dehydration |

**International Classification of Retinopathy of Prematurity, 3rd edition (ICROP3)** (`rop`)

Source: Chiang MF et al. International Classification of Retinopathy of Prematurity, Third Edition. Ophthalmology 2021;128:e51-68 (PMID 34247850). Record zone, stage, plus / pre-plus and A-ROP separately for each eye

| id | Label | Description |
|---|---|---|
| z1 | Zone I | Circle centred on the optic disc with radius twice the disc–fovea distance |
| z2p | Posterior zone II | Two disc diameters beyond zone I (new in ICROP3) |
| z2 | Zone II | From the edge of zone I to the nasal ora serrata |
| z3 | Zone III | Remaining temporal crescent |
| s1 | Stage 1 | Demarcation line |
| s2 | Stage 2 | Ridge |
| s3 | Stage 3 | Extraretinal neovascular proliferation |
| s4 | Stage 4 | Partial retinal detachment (4A extrafoveal, 4B foveal) |
| s5 | Stage 5 | Total retinal detachment (5A open funnel, 5B closed funnel, 5C with anterior segment changes) |
| plus | Plus disease | Dilatation and tortuosity of posterior pole vessels (pre-plus = abnormal but insufficient for plus) |
| arop | Aggressive ROP (A-ROP) | Rapidly progressive severe ROP with plus disease, not following the classic stages; replaces AP-ROP |

**Papile grading of germinal matrix / intraventricular haemorrhage (cranial ultrasound)** (`ivh`)

Source: Papile LA et al. Incidence and evolution of subependymal and intraventricular hemorrhage. J Pediatr 1978;92:529-34 (PMID 305471) — originally CT-based; applied to cranial ultrasound

| id | Label | Description |
|---|---|---|
| 1 | Grade I | Germinal matrix (subependymal) haemorrhage only |
| 2 | Grade II | Intraventricular haemorrhage without ventricular dilatation |
| 3 | Grade III | Intraventricular haemorrhage with ventricular dilatation |
| 4 | Grade IV | Intraventricular haemorrhage with parenchymal haemorrhage (now often called periventricular haemorrhagic infarction) |

## 6. Thesis scales (licence status)

No items or pictures are bundled for any scale. "permission needed" = do not use without the licence holder's permission; "verify" = terms not confirmed.


| Scale | Licence | Licence note | Source |
|---|---|---|---|
| Pediatric Quality of Life Inventory (PedsQL 4.0) | **permission needed** | Copyrighted (Dr J. W. Varni; distributed by Mapi Research Trust / ePROVIDE). A user agreement is required even for academic research; fees may apply. Use official Indian-language versions. No items bundled. | Varni JW, Seid M, Kurtin PS. Med Care. 2001;39(8):800-12. PMID 11468499 |
| Bayley Scales of Infant and Toddler Development (Bayley-III / Bayley-4) | **permission needed** | Commercial test (Pearson). Kits and record forms must be purchased; administration by trained examiners. No items bundled. | Bayley N. Bayley Scales of Infant and Toddler Development, 3rd ed. San Antonio: Harcourt / Pearson; 2006 (Bayley-4: 2019) |
| Denver II Developmental Screening Test | **permission needed** | Copyrighted (Denver Developmental Materials). Forms and training manual must be purchased. No items bundled. | Frankenburg WK et al. Pediatrics. 1992;89(1):91-7. PMID 1370185 |
| Trivandrum Developmental Screening Chart (TDSC, 0–2 years) | **verify** | Indian chart published in Indian Pediatrics and widely reproduced in Indian textbooks and programmes; formal licence terms not found. Confirm with the Child Development Centre, Thiruvananthapuram, before printing. No items bundled. | Nair MK et al. Indian Pediatr. 1991;28(8):869-72. PMID 1725519 |
| M-CHAT-R/F (Modified Checklist for Autism in Toddlers, Revised with Follow-Up) | **free** | Free for clinical, research and educational use with the copyright notice kept (Robins, Fein & Barton); no changes to items; permission needed for commercial use or electronic products. Use a validated translation. Items not bundled yet. | Robins DL et al. Pediatrics. 2014;133(1):37-45. PMID 24366990 |
| Childhood Autism Rating Scale (CARS / CARS-2) | **permission needed** | Copyrighted (Western Psychological Services). Forms must be purchased. No items bundled. | Schopler E et al. J Autism Dev Disord. 1980;10(1):91-103. PMID 6927682 |
| INCLEN Diagnostic Tool for Autism Spectrum Disorder (INDT-ASD) | **verify** | Developed by the INCLEN Trust (India). Terms of use for research not confirmed: request the tool and permission from INCLEN. Other INCLEN tools (ADHD, epilepsy, NMI) likewise. No items bundled. | Juneja M et al. Indian Pediatr. 2014;51(5):359-65. PMID 24953575 |
| Indian Scale for Assessment of Autism (ISAA) | **verify** | Government of India tool (NIEPID / MoSJE) used for disability certification; reported as free to use. Confirm current terms before printing. No items bundled. | National Institute for the Mentally Handicapped (now NIEPID), Ministry of Social Justice & Empowerment, Govt of India. ISAA test manual, 2009 |
| Wong-Baker FACES Pain Rating Scale | **permission needed** | Copyright Wong-Baker FACES Foundation. Free for individual clinical use, but research, publication and electronic / app use need a licence from the Foundation. No images bundled. | Wong DL, Baker CM. Pediatr Nurs. 1988;14(1):9-17. PMID 3344163 |
| FLACC behavioural pain scale (2 months–7 years) | **free** | Free to use with citation (the developers ask for acknowledgement; University of Michigan copyright notice). Can be built as a calculator later. | Merkel SI et al. Pediatr Nurs. 1997;23(3):293-7. PMID 9220806 |
| Neonatal Infant Pain Scale (NIPS) | **free** | Published scale; free to use with citation (Children's Hospital of Eastern Ontario). Confirm for publication. | Lawrence J et al. Neonatal Netw. 1993;12(6):59-66. PMID 8413140 |
| Premature Infant Pain Profile – Revised (PIPP-R) | **verify** | Copyright of the developers (Stevens et al., Toronto). Reported as free for clinical and research use on request; confirm before use. No items bundled. | Stevens BJ et al. Clin J Pain. 2014;30(3):238-43. PMID 24503979 |
| NICHQ Vanderbilt ADHD Diagnostic Rating Scales (parent / teacher) | **verify** | Distributed by AAP / NICHQ (copyright). Free clinical use is common; terms for research and publication not confirmed. No items bundled. | Wolraich ML et al. J Pediatr Psychol. 2003;28(8):559-67. PMID 14602846 |
| Strengths and Difficulties Questionnaire (SDQ) | **verify** | Copyright Youthinmind (R. Goodman). Paper copies free for non-commercial use as downloaded (no changes); electronic / app versions and commercial use need a licence. Use official translations (Hindi, Telugu available). No items bundled. | Goodman R. J Child Psychol Psychiatry. 1997;38(5):581-6. PMID 9255702 |
| Childhood Asthma Control Test (C-ACT, 4–11 years) | **permission needed** | Copyrighted (GSK; licensed via Optum / QualityMetric). Permission needed for research use and translations. No items bundled. | Liu AH et al. J Allergy Clin Immunol. 2007;119(4):817-25. PMID 17353040 |
| Gross Motor Function Classification System (GMFCS – E&R) | **verify** | Copyright CanChild (McMaster University). Free to download and use clinically; check permission terms for reproduction in theses / publications. | Palisano R et al. Dev Med Child Neurol. 1997;39(4):214-23. PMID 9183258 |

## 7. Patient message templates

English only; Hindi and Telugu pending a native speaker. Only {name} and {date} placeholders.


**Vaccination reminder** (`paeds_vacc`) — source: MoHFW Universal Immunization Programme (current schedule) and MCP card; IAP Advisory Committee on Vaccines and Immunization Practices (ACVIP) recommended schedule (current) — no dose table in this message

```
Dear parent of {name}, your child's next vaccination is due on {date}.
• Bring the Mother and Child Protection (MCP) card / vaccination card.
• Vaccines are given free at government centres under the Universal Immunisation Programme (UIP). Ask your doctor about optional vaccines in the IAP schedule.
• Mild fever, crying or a small swelling where the injection was given is common for 1–2 days. Paracetamol can be given as advised by your doctor.
• A minor cold or mild fever is usually NOT a reason to delay the vaccine — ask us.
• If a dose was missed, come anyway: the schedule can be continued without restarting.
— Dept. of Paediatrics
```

**Diarrhoea: ORS and zinc at home** (`paeds_ors`) — source: WHO The treatment of diarrhoea: a manual for physicians 2005 (Plan A); MoHFW IMNCI chart booklet; MoHFW Intensified Diarrhoea Control Fortnight (IDCF) guidelines (current)

```
Dear parent of {name}, for diarrhoea at home:
• Give ORS after every loose stool: under 2 years ½ to 1 cup (50–100 mL); 2–10 years 1 to 2 cups (100–200 mL). Give slowly with a spoon or cup; if the child vomits, wait 10 minutes and continue slowly.
• Mix one ORS packet in 1 litre of clean drinking water. Make fresh ORS every day.
• Give zinc tablet once a day for 14 days, even after the diarrhoea stops.
• Continue breastfeeding and normal food. Do not stop feeding.
• Wash hands with soap before feeding and after cleaning the child.
Come AT ONCE if: the child is not able to drink or breastfeed, is very sleepy, has blood in stool, keeps vomiting, has sunken eyes, passes very little urine, or has fever.
— Dept. of Paediatrics
```

**Fever care and danger signs** (`paeds_fever`) — source: WHO Pocket Book 2013 (general danger signs); MoHFW IMNCI chart booklet; WHO Dengue guidelines 2009 (warning signs); NICE NG143 Fever in under 5s (2019, updated 2021) — verify the infant fever age cut-offs locally

```
Dear parent of {name}, for fever at home:
• Give paracetamol only in the dose your doctor wrote, not more than 4 times in 24 hours. Do not give other fever medicines together unless advised.
• Give plenty of fluids and continue feeding. Dress the child in light clothes; sponge with plain (not cold) water if uncomfortable.
• Use a mosquito net; fever in our area can be dengue or malaria.
• Recheck at {date} or earlier if worried.
Come AT ONCE if: fits (convulsions), very sleepy or difficult to wake, not able to drink or breastfeed, vomiting everything, fast or difficult breathing, rash or bleeding from gums / nose, severe stomach pain, cold hands and feet, or fever for more than 2 days in a baby under 3 months (any fever in a baby under 2 months).
— Dept. of Paediatrics
```

**Newborn care and danger signs** (`paeds_newborn`) — source: MoHFW Home Based Newborn Care (HBNC) operational guidelines (revised 2014); WHO Recommendations on maternal and newborn care for a positive postnatal experience 2022 (newborn danger signs)

```
Dear parent of {name}, caring for your newborn:
• Breastfeed only (no water, honey, ghutti or other milk) for 6 months. Feed day and night, at least 8 times in 24 hours.
• Keep the baby warm: skin-to-skin contact with the mother (kangaroo care) helps, especially for small babies.
• Keep the cord clean and dry; do not apply anything on it.
• Wash hands before touching the baby. Keep the baby away from people with cough or cold.
• Follow-up visit: {date}. Birth-dose vaccines and vaccination card: check they are done.
Come AT ONCE if: not feeding well or unable to suck, fits, fast breathing or chest drawing in, very sleepy or less movement, fever or feels cold, yellow palms and soles, pus or redness around the cord, or many skin boils.
— Dept. of Paediatrics
```

**After discharge: follow-up** (`paeds_discharge`) — source: WHO Pocket Book 2013 (chapter 12: discharge and follow-up); MoHFW IMNCI (when to return immediately)

```
Dear parent of {name}, your child is going home today.
• Give the medicines exactly as written on the discharge card, for the full number of days. Measure syrups with the cup or syringe given, not a kitchen spoon.
• Continue feeding; give extra food for 2 weeks after recovery to help catch-up growth.
• Keep the discharge card and bring it to every visit.
• Follow-up in the paediatric OPD on {date}.
Come AT ONCE if the child has fits, difficulty breathing, is very sleepy, cannot drink or breastfeed, vomits everything, or the illness gets worse.
— Dept. of Paediatrics
```


## 8. Open questions

**Coding**
1. **WHO-only codes.** J46 (acute severe asthma), A09.0 (gastroenteritis of infectious origin), B24 (HIV disease, unspecified) and G41.9 (status epilepticus) do not exist in ICD-10-CM (CM uses J45.902, A09, B20 and G40.901). I kept the WHO codes because Indian hospitals use WHO ICD-10. Confirm this is what your hospital's medical records department uses.
2. **Dengue.** A90 / A91 are the old "dengue fever / dengue haemorrhagic fever" codes; clinicians now use the WHO 2009 classification (without warning signs / with warning signs / severe). I mapped "with warning signs / severe" to A91. I could not confirm whether your records use a newer WHO dengue code. Please check.
3. **Pulmonary TB in children.** Most children are diagnosed clinically. WHO ICD-10 codes that as A16.2 (not bacteriologically confirmed), but CM has no A16. I used A15.0 (confirmed). Should the app offer A16.2 as well?
4. **A09.0 vs A09.9** for acute watery diarrhoea (presumed infectious vs unspecified origin). I chose A09.0.
5. **Global developmental delay**: F88 (WHO wording "other disorders of psychological development"); CM also has R62.50. **ADHD**: WHO F90.0 = disturbance of activity and attention, but CM F90.0 = predominantly inattentive type. OK as stored?
6. Wilson disease stored as WHO E83.0 (disorders of copper metabolism, includes Wilson) — CM E83.01. Growth hormone deficiency stored as E23.0 (hypopituitarism; includes isolated GH deficiency in WHO). OK?

**Doses (please have a Paeds PG check every row in section 3)**
7. **Paracetamol:** daily ceiling 60 mg/kg/day (IAP) vs 75 mg/kg/day (some BNFc entries); IV dose under 10 kg (7.5 vs 10 mg/kg); neonatal doses by gestation.
8. **Enteric fever:** ceftriaxone 75–100 mg/kg/day, cefixime 15–20 mg/kg/day (no daily cap found), azithromycin 10–20 mg/kg/day (max 1 g). Is there a newer IAP enteric fever guideline than Kundu 2006 to cite?
9. **Caps to confirm:** amoxicillin-clavulanate 1750 mg/day; metronidazole 500 mg/dose (amoebic doses in older children are higher); iron 200 mg/day; calcium gluconate 2 g/dose; ondansetron 4 mg (vs 8 mg if > 40 kg); morphine 2.5 mg/dose (left uncapped in the app).
10. **Primaquine for falciparum:** NVBDCP 2014 says 0.75 mg/kg single dose; WHO now recommends 0.25 mg/kg. Which does your unit follow? Also confirm the AS+SP age limits for infants and whether NVBDCP (now NCVBDC) has newer guidelines.
11. **Anti-TB:** NTEP daily weight-band FDC tables should be added (ask whether you want them as a pick-list). Daily caps for pyrazinamide (2 g) and ethambutol (none set) — verify.
12. **Dexamethasone in croup:** maximum single dose 10 mg or 16 mg?
13. **Aspirin in Kawasaki disease:** acute phase moderate (30–50 mg/kg/day) or high (80–100 mg/kg/day)? The app calculates 30–50 with a 4 g/day cap.
14. **Anti-snake venom:** high-dose (8–10 vials) vs low-dose regimens; confirm the MoHFW STG year (2016 / 2017) you follow.
15. **Prazosin (scorpion):** the Bawaskar 2011 Lancet trial — PubMed lookup did not return a PMID; please confirm the citation. Dose 30 micrograms/kg every 3 h.
16. **N-acetylcysteine:** weight cap (UK 110 kg) and which treatment line (100 or 150) your unit uses.
17. **Hydrocortisone:** asthma 4 mg/kg/dose (max 100 mg) and CAH crisis 50–100 mg/m² — verify.
18. **Atropine in OP poisoning:** start 0.02 or 0.05 mg/kg? Pralidoxime left out (benefit uncertain) — add it?
19. **Benzathine penicillin:** weight cut-off 27 kg or 30 kg; 3-weekly vs 4-weekly; duration by carditis.
20. **Vitamin D for rickets:** I used the 2016 Global Consensus (Munns). IAP 2017 doses differ slightly (e.g. stoss doses). Which should the app show?
21. **Neonatal doses** (24 rows, text only): check against your NICU protocol (AIIMS Protocols in Neonatology / NNF), especially gentamicin intervals, ampicillin, calcium gluconate and the hypoglycaemia threshold.
22. **Salbutamol:** the calculator gives 0.15 mg/kg (e.g. 1.5 mg for 10 kg) but the minimum dose is 2.5 mg. Keep the calculator line or make it text only?

**Calculators and classifications**
23. **PEWS version:** I used **Brighton PEWS (Monaghan 2005)**. The escalation bands (3 / 4 / ≥ 5 or any single 3) are as commonly reproduced and vary between hospitals. Which chart does your unit use (Brighton, Bedside PEWS, or a local chart)?
24. **Downes and Silverman-Andersen bands** differ between sources (e.g. Downes "> 6" vs "≥ 7" for impending failure; Silverman "≥ 7" severe). Please confirm the cut-offs you teach.
25. **ETT:** cuffed formula age/4 + 3.5 (PALS / APLS) vs age/4 + 3 (Khine 1997). The app rounds DOWN to the nearest half size — OK?
26. **APLS weight estimate:** these UK-derived formulas may overestimate weight in Indian children. Would you prefer an Indian formula or length-based tape guidance?
27. **Schwartz:** many Indian labs use Jaffe (not enzymatic) creatinine, which reads higher. Add a warning line?
28. **Dehydration:** the app counts a "severe-level" sign (e.g. lethargic) also as a "some" sign. This is how the WHO chart is used in practice, but please confirm.
29. **Pneumonia classification:** WHO 2014 moved chest indrawing from "severe pneumonia" to "pneumonia" (oral amoxicillin). India's IMNCI chart (2009) still treats chest indrawing as severe. Which should the app show, or both?
30. **New Ballard:** neuromuscular items are pictures in the paper. Please check my text descriptions, especially scarf sign, heel to ear and posture.
31. **Sarnat:** original 1976 stages are listed. Do you want the modified Sarnat used in cooling trials instead?
32. **Holliday-Segar:** should the app cap the result (e.g. 2000–2500 mL/day) or only show the NICE note as now?

**Thesis scales and templates**
33. Licence status needs confirming for TDSC, INDT-ASD, ISAA, PIPP-R, Vanderbilt, SDQ and GMFCS (all marked "verify"). Wong-Baker FACES is marked "permission needed" because research / app use needs a licence.
34. Patient messages are English only. Hindi and Telugu versions need a native speaker. Check the fever message's infant age cut-offs (any fever under 2 months; more than 2 days under 3 months) against your OPD advice.
35. Holliday-Segar has no volume cap: 70 kg gives 2500 mL/day and 150 kg gives 4100 mL/day, with only a warning above 2000 mL/day. Should the app cap maintenance at 2000–2400 mL/day (adult maintenance), or only warn?
36. Nebulised salbutamol 0.15 mg/kg has no minimum dose in the app (3 kg → 0.45 mg). Many protocols use 2.5 mg as the floor. Should the app show a 2.5 mg minimum?
37. Bedside Schwartz eGFR has no upper limit (a creatinine typed as 0.0001 mg/dL gives an absurd value). Should the app refuse creatinine below about 0.1 mg/dL (≈ 9 µmol/L) as a likely typo?

**UI needs for the Lead (not clinical)**
- The formulary renderers (`med.js` / `surg.js` / `obg.js` pattern) show `adult`, `notes`, `monitor`. The Paeds rows also have **`peds`** (main children's dose text; `views2.js` already renders `d.peds`) and **`neonate`** (neonatal text, never calculated). Please render both, with `peds` first, and keep the "Adult" line second.
- Use `maxPer` (not the `per` text) to word the ceiling, as `surgMaxText` does.
- `Ballard` pick-lists use negative option values ('-1', '-2').
