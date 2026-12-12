/* ===== General Medicine (MD) pack: seed data (W2, Session A draft for review) =====
   Plain data, no DOM, no network. Reviewed by Sriram in docs/review/W2-medicine.md before merge.
   ICD-10: WHO ICD-10 (2019 edition) codes, which Indian hospitals use. Every code was checked with the
   ICD-10-CM FY2027 code set. Where CM needs more characters or uses another code, the CM code is in `cm`
   (shown only in the review doc). Formulary: adult doses only, each with a source in `src`.
   Anything uncertain is left out and listed under Open questions in the review doc. */
const MED_DATA = {
  dxCategories: {
    CVS: 'Cardiology', RS: 'Respiratory', GI: 'GI / Hepatology', REN: 'Nephrology & electrolytes',
    ENDO: 'Endocrine & metabolic', CNS: 'Neurology', ID: 'Infectious / Tropical', HEM: 'Haematology',
    RHEUM: 'Rheumatology', TOX: 'Toxicology & envenomation', CC: 'Critical care'
  },

  diagnoses: [
    /* Cardiology */
    { name: 'Essential hypertension', cat: 'CVS', icd10: 'I10' },
    { name: 'Acute STEMI', cat: 'CVS', icd10: 'I21.3' },
    { name: 'Acute NSTEMI', cat: 'CVS', icd10: 'I21.4' },
    { name: 'Unstable angina', cat: 'CVS', icd10: 'I20.0' },
    { name: 'Heart failure', cat: 'CVS', icd10: 'I50.9' },
    { name: 'Atrial fibrillation', cat: 'CVS', icd10: 'I48.9', cm: 'I48.91' },
    { name: 'Rheumatic mitral stenosis', cat: 'CVS', icd10: 'I05.0' },
    { name: 'Infective endocarditis', cat: 'CVS', icd10: 'I33.0' },
    { name: 'Dilated cardiomyopathy', cat: 'CVS', icd10: 'I42.0', cm: 'I42.00' },
    { name: 'Acute pericarditis', cat: 'CVS', icd10: 'I30.9' },
    /* Respiratory */
    { name: 'COPD', cat: 'RS', icd10: 'J44.9' },
    { name: 'Bronchial asthma', cat: 'RS', icd10: 'J45.9', cm: 'J45.909' },
    { name: 'Community-acquired pneumonia', cat: 'RS', icd10: 'J18.9' },
    { name: 'Pulmonary tuberculosis', cat: 'RS', icd10: 'A15.0' },
    { name: 'Pleural effusion', cat: 'RS', icd10: 'J90' },
    { name: 'Pulmonary embolism', cat: 'RS', icd10: 'I26.9', cm: 'I26.99' },
    { name: 'Bronchiectasis', cat: 'RS', icd10: 'J47', cm: 'J47.9' },
    { name: 'Interstitial lung disease', cat: 'RS', icd10: 'J84.9' },
    /* GI / Hepatology */
    { name: 'Alcoholic liver cirrhosis', cat: 'GI', icd10: 'K70.3', cm: 'K70.30' },
    { name: 'Chronic hepatitis B', cat: 'GI', icd10: 'B18.1' },
    { name: 'Acute hepatitis A', cat: 'GI', icd10: 'B15.9' },
    { name: 'Acute hepatitis E', cat: 'GI', icd10: 'B17.2' },
    { name: 'Upper GI bleed', cat: 'GI', icd10: 'K92.2' },
    { name: 'Peptic ulcer disease', cat: 'GI', icd10: 'K27.9' },
    { name: 'Acute pancreatitis', cat: 'GI', icd10: 'K85.9', cm: 'K85.90' },
    { name: 'Hepatic encephalopathy', cat: 'GI', icd10: 'K72.9', cm: 'K76.82' },
    { name: 'Amoebic liver abscess', cat: 'GI', icd10: 'A06.4' },
    { name: 'Acute gastroenteritis', cat: 'GI', icd10: 'A09' },
    /* Nephrology & electrolytes */
    { name: 'Acute kidney injury', cat: 'REN', icd10: 'N17.9' },
    { name: 'Chronic kidney disease', cat: 'REN', icd10: 'N18.9' },
    { name: 'Nephrotic syndrome', cat: 'REN', icd10: 'N04.9' },
    { name: 'Urinary tract infection', cat: 'REN', icd10: 'N39.0' },
    { name: 'Hyponatraemia', cat: 'REN', icd10: 'E87.1' },
    { name: 'Hyperkalaemia', cat: 'REN', icd10: 'E87.5' },
    /* Endocrine & metabolic */
    { name: 'Type 2 diabetes mellitus', cat: 'ENDO', icd10: 'E11.9' },
    { name: 'Type 1 diabetes mellitus', cat: 'ENDO', icd10: 'E10.9' },
    { name: 'Diabetic ketoacidosis (type 1)', cat: 'ENDO', icd10: 'E10.1', cm: 'E10.10' },
    { name: 'Hypoglycaemia', cat: 'ENDO', icd10: 'E16.2' },
    { name: 'Hypothyroidism', cat: 'ENDO', icd10: 'E03.9' },
    { name: "Graves' disease (thyrotoxicosis)", cat: 'ENDO', icd10: 'E05.0', cm: 'E05.00' },
    { name: 'Primary adrenal insufficiency', cat: 'ENDO', icd10: 'E27.1' },
    /* Neurology */
    { name: 'Ischaemic stroke', cat: 'CNS', icd10: 'I63.9' },
    { name: 'Intracerebral haemorrhage', cat: 'CNS', icd10: 'I61.9' },
    { name: 'Epilepsy', cat: 'CNS', icd10: 'G40.9', cm: 'G40.909' },
    { name: 'Status epilepticus', cat: 'CNS', icd10: 'G41.9', cm: 'no G41 in CM; coded G40.x01 (e.g. G40.901)' },
    { name: 'Guillain-Barré syndrome', cat: 'CNS', icd10: 'G61.0' },
    { name: 'Myasthenia gravis', cat: 'CNS', icd10: 'G70.0', cm: 'G70.00' },
    { name: 'Bacterial meningitis', cat: 'CNS', icd10: 'G00.9' },
    { name: 'Tuberculous meningitis', cat: 'CNS', icd10: 'A17.0' },
    { name: 'Viral encephalitis', cat: 'CNS', icd10: 'A86' },
    { name: "Parkinson's disease", cat: 'CNS', icd10: 'G20', cm: 'G20.A1 (G20 is a header in CM since FY2024)' },
    /* Infectious / Tropical */
    { name: 'Dengue fever', cat: 'ID', icd10: 'A90' },
    { name: 'Dengue haemorrhagic fever / severe dengue', cat: 'ID', icd10: 'A91' },
    { name: 'Falciparum malaria', cat: 'ID', icd10: 'B50.9' },
    { name: 'Severe (cerebral) falciparum malaria', cat: 'ID', icd10: 'B50.0' },
    { name: 'Vivax malaria', cat: 'ID', icd10: 'B51.9' },
    { name: 'Scrub typhus', cat: 'ID', icd10: 'A75.3' },
    { name: 'Enteric (typhoid) fever', cat: 'ID', icd10: 'A01.0', cm: 'A01.00' },
    { name: 'Leptospirosis', cat: 'ID', icd10: 'A27.9' },
    { name: 'Chikungunya', cat: 'ID', icd10: 'A92.0' },
    { name: 'HIV disease', cat: 'ID', icd10: 'B24', cm: 'B20 (CM has no B24; WHO B20–B23 also need the manifestation)' },
    { name: 'Sepsis', cat: 'ID', icd10: 'A41.9' },
    { name: 'COVID-19', cat: 'ID', icd10: 'U07.1' },
    { name: 'Tetanus', cat: 'ID', icd10: 'A35' },
    /* Haematology */
    { name: 'Iron deficiency anaemia', cat: 'HEM', icd10: 'D50.9' },
    { name: 'Vitamin B12 deficiency anaemia', cat: 'HEM', icd10: 'D51.9' },
    { name: 'Aplastic anaemia', cat: 'HEM', icd10: 'D61.9' },
    { name: 'Immune thrombocytopenia (ITP)', cat: 'HEM', icd10: 'D69.3' },
    { name: 'Sickle cell disease', cat: 'HEM', icd10: 'D57.1' },
    /* Rheumatology */
    { name: 'Rheumatoid arthritis', cat: 'RHEUM', icd10: 'M06.9' },
    { name: 'Systemic lupus erythematosus', cat: 'RHEUM', icd10: 'M32.9' },
    { name: 'Gout', cat: 'RHEUM', icd10: 'M10.9' },
    { name: 'Ankylosing spondylitis', cat: 'RHEUM', icd10: 'M45', cm: 'M45.9' },
    /* Toxicology & envenomation */
    { name: 'Organophosphate / carbamate poisoning', cat: 'TOX', icd10: 'T60.0', cm: 'T60.0X1A (7th character for encounter + intent)' },
    { name: 'Snake bite envenomation', cat: 'TOX', icd10: 'T63.0', cm: 'T63.001A' },
    { name: 'Paracetamol overdose', cat: 'TOX', icd10: 'T39.1', cm: 'T39.1X1A' },
    { name: 'Scorpion sting', cat: 'TOX', icd10: 'T63.2', cm: 'T63.2X1A' },
    { name: 'Alcohol withdrawal state', cat: 'TOX', icd10: 'F10.3', cm: 'F10.239' },
    /* Critical care */
    { name: 'Septic shock', cat: 'CC', icd10: 'R57.2', cm: 'R65.21 (R57.2 is WHO-only)' },
    { name: 'ARDS', cat: 'CC', icd10: 'J80' },
    { name: 'Acute respiratory failure', cat: 'CC', icd10: 'J96.0', cm: 'J96.00' },
    { name: 'Cardiac arrest', cat: 'CC', icd10: 'I46.9' },
    { name: 'Anaphylaxis', cat: 'CC', icd10: 'T78.2', cm: 'T78.2XXA' }
  ],

  /* Usual turnaround in days (0 = same day). Typical teaching-hospital values; each unit edits its own. */
  investigations: [
    { name: 'CBC', days: 0 }, { name: 'Peripheral smear', days: 1 }, { name: 'RFT (urea, creatinine)', days: 0 },
    { name: 'Serum electrolytes', days: 0 }, { name: 'LFT', days: 0 }, { name: 'Blood glucose (RBS/FBS/PPBS)', days: 0 },
    { name: 'HbA1c', days: 1 }, { name: 'Lipid profile', days: 1 }, { name: 'TSH / FT4', days: 1 },
    { name: 'PT / INR, aPTT', days: 0 }, { name: 'ABG', days: 0 }, { name: 'Serum lactate', days: 0 },
    { name: 'Troponin', days: 0 }, { name: 'NT-proBNP', days: 1 }, { name: 'D-dimer', days: 0 },
    { name: 'Procalcitonin', days: 1 }, { name: 'Urine routine & microscopy', days: 0 }, { name: 'Urine culture', days: 3 },
    { name: 'Blood culture', days: 5 }, { name: 'ECG', days: 0 }, { name: 'Chest X-ray', days: 0 },
    { name: 'USG abdomen', days: 0 }, { name: '2D echocardiography', days: 1 }, { name: 'CT brain', days: 0 },
    { name: 'MRI brain', days: 1 }, { name: 'CSF analysis (cells, protein, glucose)', days: 0 }, { name: 'CSF culture', days: 3 },
    { name: 'Dengue NS1 / IgM', days: 1 }, { name: 'Malaria smear / RDT', days: 0 }, { name: 'Scrub typhus IgM ELISA', days: 1 },
    { name: 'Leptospira IgM', days: 2 }, { name: 'Sputum NAAT (CBNAAT / TrueNat)', days: 1 }, { name: 'HIV / HBsAg / anti-HCV', days: 1 },
    { name: 'Ascitic / pleural fluid analysis', days: 0 }, { name: 'ANA / ENA', days: 5 }, { name: 'Serum cholinesterase', days: 1 },
    { name: '20-minute whole blood clotting test', days: 0 }, { name: 'Spirometry (PFT)', days: 0 }
  ],

  /* Adult doses only. Shape follows FORMULARY_SEED in data.js plus `src`. kg/per/max only where the adult
     dose itself is weight-based in mg; insulin (units) stays as text so the mg dose helper is not misused. */
  formulary: [
    /* Antimicrobials */
    { id: 'm_ctx', name: 'Ceftriaxone', cls: 'Cephalosporin (3rd gen)', kg: null, per: '', max: null,
      adult: '1–2 g IV once daily; bacterial meningitis 2 g IV every 12 h', notes: 'Do not mix with calcium-containing IV fluids in the same line.', monitor: '',
      src: 'BNF (current); IDSA bacterial meningitis guideline 2004 (Tunkel)' },
    { id: 'm_piptaz', name: 'Piperacillin-tazobactam', cls: 'Penicillin + β-lactamase inhibitor', kg: null, per: '', max: null,
      adult: '4.5 g IV every 8 h; every 6 h in severe infection', notes: 'Reduce dose in renal impairment.', monitor: 'RFT',
      src: 'BNF (current); ICMR Treatment Guidelines for Antimicrobial Use in Common Syndromes 2019' },
    { id: 'm_mero', name: 'Meropenem', cls: 'Carbapenem', kg: null, per: '', max: null,
      adult: '1 g IV every 8 h; meningitis 2 g IV every 8 h', notes: 'Reserve drug (ICMR AMSP). Reduce in renal impairment.', monitor: 'RFT',
      src: 'BNF (current); ICMR Treatment Guidelines for Antimicrobial Use 2019' },
    { id: 'm_vanc', name: 'Vancomycin (IV)', cls: 'Glycopeptide', kg: [15, 20], per: 'mg/kg/dose every 8–12 h', max: null,
      adult: '15–20 mg/kg/dose IV every 8–12 h (actual body weight), infused at ≤10 mg/min', notes: 'Adjust to renal function and levels.', monitor: 'AUC-guided (target AUC 400–600) or trough levels; RFT',
      src: 'ASHP/IDSA/PIDS/SIDP vancomycin consensus 2020 (Rybak, PMID 32191793)' },
    { id: 'm_amc', name: 'Amoxicillin-clavulanate', cls: 'Penicillin + β-lactamase inhibitor', kg: null, per: '', max: null,
      adult: 'Oral 625 mg every 8 h; IV 1.2 g every 8 h', notes: 'Cholestatic jaundice risk.', monitor: '',
      src: 'BNF (current)' },
    { id: 'm_azi', name: 'Azithromycin', cls: 'Macrolide', kg: null, per: '', max: null,
      adult: 'CAP (atypical cover): 500 mg once daily for 3 days', notes: 'QT prolongation.', monitor: 'ECG if QT risk',
      src: 'BNF (current)' },
    { id: 'm_doxy', name: 'Doxycycline', cls: 'Tetracycline', kg: null, per: '', max: null,
      adult: 'Scrub typhus: 100 mg twice daily for 7 days. Leptospirosis (mild): 100 mg twice daily for 7 days', notes: 'Avoid in pregnancy. Take upright with water.', monitor: '',
      src: 'DHR-ICMR Guidelines for Diagnosis & Management of Rickettsial Diseases in India 2015; WHO Human Leptospirosis guidance 2003' },
    /* Antimalarials (NCVBDC) */
    { id: 'm_artiv', name: 'Artesunate (IV/IM) – severe malaria', cls: 'Artemisinin', kg: [2.4, 2.4], per: 'mg/kg/dose', max: null,
      adult: '2.4 mg/kg IV/IM at 0, 12 and 24 h, then once daily until able to take oral; then complete a full course of oral ACT', notes: 'Watch for delayed haemolysis (check Hb at 1–4 weeks).', monitor: 'Hb, glucose, parasitaemia',
      src: 'NCVBDC National Drug Policy on Malaria 2013 / Guidelines for Diagnosis & Treatment of Malaria in India; WHO Guidelines for Malaria (current)' },
    { id: 'm_assp', name: 'ACT: Artesunate + Sulfadoxine-pyrimethamine (P. falciparum)', cls: 'Artemisinin combination', kg: null, per: '', max: null,
      adult: 'Artesunate 4 mg/kg/day for 3 days + SP (25 mg/kg sulfadoxine, 1.25 mg/kg pyrimethamine) single dose on day 1; plus primaquine 0.75 mg/kg single dose on day 2', notes: 'North-eastern states: artemether-lumefantrine instead of AS+SP. Primaquine not in pregnancy or infants. Use the NCVBDC age-band blister packs.', monitor: '',
      src: 'NCVBDC National Drug Policy on Malaria 2013 (verify against current NCVBDC treatment guideline)' },
    { id: 'm_cq', name: 'Chloroquine + Primaquine (P. vivax)', cls: '4-aminoquinoline + 8-aminoquinoline', kg: null, per: '', max: null,
      adult: 'Chloroquine total 25 mg/kg base over 3 days (10, 10, 5 mg/kg); primaquine 0.25 mg/kg/day for 14 days', notes: 'Check G6PD before primaquine where possible. Primaquine not in pregnancy or infants < 6 months.', monitor: 'Haemolysis symptoms',
      src: 'NCVBDC National Drug Policy on Malaria 2013' },
    /* TB / HIV / hepatitis */
    { id: 'm_hrze', name: 'HRZE fixed-dose combination (NTEP)', cls: 'First-line anti-TB', kg: null, per: '', max: null,
      adult: 'Daily FDC (H75/R150/Z400/E275 per tablet) by weight band: 25–34 kg 2 tabs; 35–49 kg 3; 50–64 kg 4; 65–75 kg 5; >75 kg 6. Intensive phase 2 months HRZE, continuation 4 months HRE',
      bands: [[25, 35, '2 tablets'], [35, 50, '3 tablets'], [50, 65, '4 tablets'], [65, 76, '5 tablets'], [76, 999, '6 tablets']],
      notes: 'Drug-sensitive TB. Check the current NTEP weight bands before use.', monitor: 'LFT if symptoms or risk; visual acuity / colour vision (ethambutol)',
      src: 'NTEP Training Modules 1–4 (2020) / Technical & Operational Guidelines for TB Control (verify current bands)' },
    { id: 'm_tld', name: 'TLD (Tenofovir DF + Lamivudine + Dolutegravir)', cls: 'Antiretroviral', kg: null, per: '', max: null,
      adult: 'TDF 300 mg + 3TC 300 mg + DTG 50 mg, one tablet once daily', notes: 'Preferred first-line ART. DTG 50 mg twice daily with rifampicin.', monitor: 'Creatinine, viral load at 6 months then yearly',
      src: 'NACO National Guidelines for HIV Care and Treatment 2021' },
    { id: 'm_tdf', name: 'Tenofovir disoproxil fumarate (hepatitis B)', cls: 'Nucleotide analogue', kg: null, per: '', max: null,
      adult: '300 mg once daily', notes: 'Adjust interval in renal impairment; TAF 25 mg is an alternative.', monitor: 'Creatinine, phosphate, HBV DNA',
      src: 'EASL Clinical Practice Guidelines on HBV 2017' },
    /* Diabetes */
    { id: 'm_metf', name: 'Metformin', cls: 'Biguanide', kg: null, per: '', max: 2000,
      adult: '500 mg once or twice daily with food, titrate; max 2 g/day (immediate release)', notes: 'Reduce if eGFR 30–45; stop if eGFR < 30. Hold for iodinated contrast if eGFR < 60 or AKI.', monitor: 'eGFR, B12 on long-term use',
      src: 'BNF (current); ADA Standards of Care in Diabetes 2025, section 9' },
    { id: 'm_glar', name: 'Insulin glargine (basal)', cls: 'Long-acting insulin', kg: null, per: '', max: null,
      adult: 'Start 10 units/day or 0.1–0.2 units/kg/day; titrate 2 units every 3 days to fasting target', notes: 'Hypoglycaemia education (see template).', monitor: 'SMBG, HbA1c',
      src: 'ADA Standards of Care in Diabetes 2025, section 9 (Fig 9.4)' },
    { id: 'm_ivins', name: 'Regular insulin IV infusion (DKA)', cls: 'Short-acting insulin', kg: null, per: '', max: null,
      adult: 'Fixed-rate 0.1 units/kg/hour IV after fluids started and K+ ≥ 3.5 mmol/L', notes: 'Hold insulin if K+ < 3.5; add dextrose when glucose < 250 mg/dL.', monitor: 'Hourly glucose, 2–4-hourly K+, VBG/ketones',
      src: 'ADA/EASD/JBDS/AACE/DTS consensus on hyperglycaemic crises 2024 (Umpierrez, Diabetologia 2024;67:1455-79, PMID 38907161)' },
    /* Cardiovascular */
    { id: 'm_aml', name: 'Amlodipine', cls: 'Calcium channel blocker', kg: null, per: '', max: 10,
      adult: '5 mg once daily, max 10 mg', notes: 'Ankle oedema.', monitor: 'BP',
      src: 'BNF (current)' },
    { id: 'm_telmi', name: 'Telmisartan', cls: 'ARB', kg: null, per: '', max: 80,
      adult: '40 mg once daily (20–80 mg)', notes: 'Avoid in pregnancy; do not combine with ACE inhibitor.', monitor: 'Creatinine, K+ at 1–2 weeks',
      src: 'BNF (current)' },
    { id: 'm_ator', name: 'Atorvastatin', cls: 'Statin', kg: null, per: '', max: 80,
      adult: '10–80 mg once daily; ACS / high-intensity 40–80 mg', notes: 'Myalgia; interactions with clarithromycin, azoles.', monitor: 'Lipids, ALT at baseline',
      src: 'BNF (current); ESC ACS guideline 2023' },
    { id: 'm_asp', name: 'Aspirin', cls: 'Antiplatelet', kg: null, per: '', max: null,
      adult: 'ACS: loading 150–300 mg orally (chewed), then 75–100 mg once daily', notes: '', monitor: 'Bleeding',
      src: 'ESC Guidelines for ACS 2023' },
    { id: 'm_clop', name: 'Clopidogrel', cls: 'P2Y12 inhibitor', kg: null, per: '', max: null,
      adult: 'Loading 300–600 mg, then 75 mg once daily', notes: '', monitor: 'Bleeding',
      src: 'ESC Guidelines for ACS 2023' },
    { id: 'm_enox', name: 'Enoxaparin', cls: 'Low-molecular-weight heparin', kg: [1, 1], per: 'mg/kg/dose every 12 h (treatment)', max: null,
      adult: 'VTE treatment 1 mg/kg SC every 12 h; prophylaxis 40 mg SC once daily', notes: 'CrCl < 30 mL/min: treatment 1 mg/kg once daily, prophylaxis 20 mg once daily.', monitor: 'Platelets (HIT), creatinine; anti-Xa in obesity / renal failure',
      src: 'BNF (current)' },
    { id: 'm_furo', name: 'Furosemide', cls: 'Loop diuretic', kg: null, per: '', max: null,
      adult: 'Acute HF: 20–40 mg IV (or IV dose 1–2 × the usual oral dose if already on a diuretic)', notes: '', monitor: 'Urine output, weight, K+, creatinine',
      src: 'ESC Heart Failure guideline 2021' },
    { id: 'm_alte', name: 'Alteplase (acute ischaemic stroke)', cls: 'Thrombolytic', kg: [0.9, 0.9], per: 'mg/kg total', max: 90,
      adult: '0.9 mg/kg (max 90 mg): 10% IV bolus over 1 min, rest over 60 min, within 4.5 h of onset', notes: 'Keep BP < 185/110 before and < 180/105 for 24 h after. No antithrombotics for 24 h.', monitor: 'Neuro checks + BP every 15 min for 2 h',
      src: 'AHA/ASA Acute Ischaemic Stroke guideline 2019 (Powers)' },
    /* Emergencies & critical care */
    { id: 'm_adr', name: 'Adrenaline (anaphylaxis)', cls: 'Sympathomimetic', kg: null, per: '', max: null,
      adult: '0.5 mg IM (0.5 mL of 1 mg/mL) into the anterolateral thigh; repeat after 5 min if no better', notes: 'IM, not IV, outside monitored settings.', monitor: 'BP, HR, airway',
      src: 'Resuscitation Council UK Emergency treatment of anaphylaxis 2021' },
    { id: 'm_hc', name: 'Hydrocortisone (IV)', cls: 'Corticosteroid', kg: null, per: '', max: null,
      adult: 'Adrenal crisis: 100 mg IV, then 200 mg/24 h. Septic shock on vasopressors: 200 mg/day', notes: '', monitor: 'Glucose, Na+',
      src: 'Endocrine Society primary adrenal insufficiency guideline 2016 (Bornstein); Surviving Sepsis Campaign 2021' },
    { id: 'm_pred', name: 'Prednisolone (COPD exacerbation)', cls: 'Corticosteroid', kg: null, per: '', max: null,
      adult: '40 mg once daily for 5 days', notes: '', monitor: 'Glucose',
      src: 'GOLD Report 2024' },
    { id: 'm_salb', name: 'Salbutamol (nebulised)', cls: 'SABA', kg: null, per: '', max: null,
      adult: '2.5–5 mg nebulised, repeat as needed in acute asthma / COPD', notes: 'Tremor, tachycardia, hypokalaemia.', monitor: 'K+, HR',
      src: 'BNF (current); GINA 2024' },
    { id: 'm_ipra', name: 'Ipratropium (nebulised)', cls: 'SAMA', kg: null, per: '', max: null,
      adult: '500 micrograms nebulised every 4–6 h (acute)', notes: '', monitor: '',
      src: 'BNF (current)' },
    { id: 'm_lev', name: 'Levetiracetam (IV)', cls: 'Antiseizure', kg: [60, 60], per: 'mg/kg single IV load', max: 4500,
      adult: 'Status epilepticus (2nd line): 60 mg/kg IV, max 4500 mg, over 10–15 min. Maintenance 500–1500 mg twice daily', notes: 'Reduce maintenance in renal impairment.', monitor: '',
      src: 'American Epilepsy Society convulsive status epilepticus guideline 2016 (Glauser, PMID 26900382); ESETT (Kapur 2019)' },
    { id: 'm_lzp', name: 'Lorazepam (IV)', cls: 'Benzodiazepine', kg: [0.1, 0.1], per: 'mg/kg/dose', max: 4,
      adult: 'Status epilepticus (1st line): 0.1 mg/kg IV, max 4 mg per dose; may repeat once', notes: 'Alternatives: diazepam 0.15–0.2 mg/kg IV (max 10 mg), midazolam 10 mg IM (> 40 kg).', monitor: 'Airway, SpO2, BP',
      src: 'American Epilepsy Society convulsive status epilepticus guideline 2016 (Glauser, PMID 26900382)' },
    { id: 'm_pan', name: 'Pantoprazole', cls: 'Proton pump inhibitor', kg: null, per: '', max: null,
      adult: 'PUD: 40 mg once daily. After endoscopic therapy of a high-risk bleeding ulcer: 80 mg IV bolus then 8 mg/h (or intermittent high dose) for 72 h', notes: '', monitor: '',
      src: 'International Consensus Group on non-variceal UGIB 2019 (Barkun, PMID 31634917); BNF' },
    { id: 'm_terli', name: 'Terlipressin (variceal bleed)', cls: 'Vasopressin analogue', kg: null, per: '', max: null,
      adult: '2 mg IV every 4 h until bleeding controlled, then 1 mg every 4 h; total 2–5 days', notes: 'Ischaemic side effects; caution in IHD.', monitor: 'Na+, ECG, peripheral perfusion',
      src: 'Baveno VII consensus 2022 (de Franchis); BNF' },
    { id: 'm_octr', name: 'Octreotide (variceal bleed)', cls: 'Somatostatin analogue', kg: null, per: '', max: null,
      adult: '50 micrograms IV bolus, then 50 micrograms/h infusion for 2–5 days', notes: '', monitor: 'Glucose',
      src: 'AASLD Portal hypertensive bleeding guidance 2017 (Garcia-Tsao)' },
    { id: 'm_lact', name: 'Lactulose (hepatic encephalopathy)', cls: 'Osmotic laxative', kg: null, per: '', max: null,
      adult: '25 mL every 1–2 h until a soft stool, then titrate to 2–3 soft stools per day', notes: '', monitor: 'Stool frequency, Na+, K+',
      src: 'AASLD/EASL Hepatic Encephalopathy guideline 2014 (Vilstrup)' },
    { id: 'm_rifx', name: 'Rifaximin', cls: 'Non-absorbed antibiotic', kg: null, per: '', max: null,
      adult: '550 mg twice daily (add-on to lactulose to prevent recurrent HE)', notes: '', monitor: '',
      src: 'AASLD/EASL Hepatic Encephalopathy guideline 2014 (Vilstrup)' },
    /* Toxicology */
    { id: 'm_atro', name: 'Atropine (OP / carbamate poisoning)', cls: 'Antimuscarinic', kg: null, per: '', max: null,
      adult: '1.8–3 mg IV bolus; double the dose every 5 min until atropinised (clear chest, HR > 80, SBP > 80, dry axillae, pupils no longer pinpoint); then infusion of 10–20% of the total loading dose per hour', notes: 'Watch for atropine toxicity (agitation, hyperthermia, absent bowel sounds).', monitor: 'Chest, HR, BP, pupils, axillae every 15 min',
      src: 'Eddleston M et al. Management of acute organophosphorus pesticide poisoning. Lancet 2008;371:597-607 (PMID 17706760)' },
    { id: 'm_asv', name: 'Polyvalent anti-snake venom (ASV)', cls: 'Antivenom', kg: null, per: '', max: null,
      adult: 'Initial 8–10 vials IV infusion over 1 h (same dose in children); repeat per 20WBCT at 6 h (haemotoxic) or at 1–2 h if neurotoxic signs worsen', notes: 'Only for signs of envenomation. Keep adrenaline ready. Neurotoxic bite: neostigmine trial with atropine.', monitor: '20WBCT 6-hourly, urine output, neuro signs',
      src: 'MoHFW National Snakebite Management Protocol 2009 / Standard Treatment Guidelines for snake bite (verify current edition)' },
    { id: 'm_pcm', name: 'Paracetamol', cls: 'Analgesic / antipyretic', kg: null, per: '', max: 4000,
      adult: '500 mg–1 g every 4–6 h; max 4 g/day (adult ≥ 50 kg)', notes: 'Dengue: the only antipyretic to use (no NSAIDs, no aspirin). Lower ceiling in liver disease, alcohol use or weight < 50 kg.', monitor: '',
      src: 'BNF (current); NCVBDC National Guidelines for Clinical Management of Dengue 2023' }
  ],

  /* Same shape as SCALE_LIBRARY in thesis-studio.js. No item text is bundled for any scale here. */
  thesisScales: [
    { id: 'apache2', name: 'APACHE II', items: null, range: [0, 71], licence: 'free',
      licenceNote: 'Published scoring system; no licence needed to calculate it. Cite the original paper.',
      source: 'Knaus WA et al. APACHE II: a severity of disease classification system. Crit Care Med. 1985;13(10):818-29. PMID 3928249' },
    { id: 'sofa', name: 'SOFA score', items: null, range: [0, 24], licence: 'free',
      licenceNote: 'Published scoring system; free to use. Cite the original paper.',
      source: 'Vincent JL et al. The SOFA score to describe organ dysfunction/failure. Intensive Care Med. 1996;22(7):707-10. PMID 8844239' },
    { id: 'gcs', name: 'Glasgow Coma Scale', items: null, range: [3, 15], licence: 'free', calc: 'GCS',
      licenceNote: 'Free clinical scale. The Glasgow team asks users to follow the official structured approach (glasgowcomascale.org).',
      source: 'Teasdale G, Jennett B. Lancet. 1974;2(7872):81-4. PMID 4136544' },
    { id: 'nihss', name: 'NIH Stroke Scale', items: null, range: [0, 42], licence: 'free', calc: 'NIHSS',
      licenceNote: 'Produced by the US NINDS and free to use. Certification training is recommended for raters (thesis Methods should state rater training).',
      source: 'Brott T et al. Stroke. 1989;20(7):864-70. PMID 2749846' },
    { id: 'mrs', name: 'modified Rankin Scale', items: null, range: [0, 6], licence: 'free',
      licenceNote: 'Free to use. A structured interview improves agreement; state which version you use.',
      source: 'van Swieten JC et al. Stroke. 1988;19(5):604-7. PMID 3363593' },
    { id: 'barthel', name: 'Barthel Index (ADL)', items: null, range: [0, 100], licence: 'verify',
      licenceNote: 'Widely stated as free for non-commercial use, but the original carries a Maryland State Medical Society copyright notice. Verify before printing the form in the thesis.',
      source: 'Mahoney FI, Barthel DW. Md State Med J. 1965;14:61-5. PMID 14258950' },
    { id: 'nyha', name: 'NYHA functional class', items: null, range: [1, 4], licence: 'free',
      licenceNote: 'Classification in common clinical use; no licence.',
      source: 'Criteria Committee of the New York Heart Association. Nomenclature and Criteria for Diagnosis of Diseases of the Heart and Great Vessels. 9th ed. Boston: Little, Brown; 1994' },
    { id: 'mmrc', name: 'mMRC Dyspnoea Scale', items: null, range: [0, 4], licence: 'free',
      licenceNote: 'Free to use (as reproduced in GOLD). Note the mMRC grades 0–4, not the original MRC 1–5.',
      source: 'Bestall JC et al. Thorax. 1999;54(7):581-6. PMID 10377201; GOLD Report 2024' },
    { id: 'cat', name: 'COPD Assessment Test (CAT)', items: null, range: [0, 40], licence: 'verify',
      licenceNote: 'Trademark of the GSK group. Free for clinical use; research use may need registration with the copyright holder. Verify terms (catestonline.org) and use the official Hindi/Telugu versions.',
      source: 'Jones PW et al. Eur Respir J. 2009;34(3):648-54. PMID 19720809' },
    { id: 'charlson', name: 'Charlson Comorbidity Index', items: null, range: null, licence: 'free',
      licenceNote: 'Published index; free. State whether you use the original weights or an updated version (e.g. age-adjusted).',
      source: 'Charlson ME et al. J Chronic Dis. 1987;40(5):373-83. PMID 3558716' },
    { id: 'mmse', name: 'Mini-Mental State Examination (MMSE)', items: null, range: [0, 30], licence: 'permission needed',
      licenceNote: 'Copyrighted; licensed and sold by PAR (Psychological Assessment Resources). Buy official forms or obtain permission; do not reproduce items.',
      source: 'Folstein MF et al. J Psychiatr Res. 1975;12(3):189-98. PMID 1202204' },
    { id: 'moca', name: 'Montreal Cognitive Assessment (MoCA)', items: null, range: [0, 30], licence: 'permission needed',
      licenceNote: 'Copyright MoCA Cognition. Mandatory rater training/certification; research use needs permission from the owner (mocacognition.com). Use the official Hindi/Telugu versions.',
      source: 'Nasreddine ZS et al. J Am Geriatr Soc. 2005;53(4):695-9. PMID 15817019' },
    { id: 'sf36m', name: 'SF-36 Health Survey', items: null, range: [0, 100], licence: 'permission needed',
      licenceNote: 'SF-36v2 is licensed (QualityMetric/Optum). The RAND 36-Item Health Survey 1.0 is a free alternative with the same items; verify RAND terms.',
      source: 'Ware JE Jr, Sherbourne CD. Med Care. 1992;30(6):473-83' }
  ],

  /* Patient messages. English only for now: Hindi and Telugu to be written and checked by a native speaker. */
  templates: [
    { id: 'med_dengue', title: 'Dengue: warning signs',
      en: `Dear {name}, you have dengue fever. Please:
• Drink plenty of fluids (ORS, coconut water, juice, soups).
• Take only paracetamol for fever. Do NOT take painkillers like ibuprofen, diclofenac or aspirin.
• The risky days are when the fever comes down (usually day 3–7).
Come to the hospital AT ONCE if you have: severe stomach pain, repeated vomiting, bleeding from gums or nose, black stools or blood in vomit, unusual sleepiness or restlessness, cold clammy hands and feet, breathlessness, or no urine for 6 hours.
Next blood test: {date}.
— Dept. of General Medicine`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'NCVBDC National Guidelines for Clinical Management of Dengue Fever 2023; WHO Dengue guidelines 2009' },
    { id: 'med_hypo', title: 'Insulin: low sugar (hypoglycaemia)',
      en: `Dear {name}, you are on insulin. Low sugar can happen.
Signs: sweating, shaking, fast heartbeat, hunger, confusion.
If you feel this (or sugar is below 70 mg/dL):
1. Take 15 g of quick sugar: 3 teaspoons of sugar or glucose in water, or half a glass (150 mL) of fruit juice.
2. Check sugar again after 15 minutes. Repeat if still below 70.
3. Then eat your next meal or a snack.
Never skip meals after insulin. Carry sugar or glucose with you. Tell family members what to do. If you faint or have low sugar often, come to the hospital.
— Dept. of General Medicine`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'ADA Standards of Care in Diabetes 2025, section 6 (hypoglycaemia, 15–15 rule)' },
    { id: 'med_tb', title: 'TB treatment: take every dose',
      en: `Dear {name}, TB is fully curable if you take every dose.
• Take your TB tablets every day, at the same time, for the full course (usually 6 months). Do not stop when you feel better.
• Your urine may turn orange-red: this is normal.
• Come back early if you have: yellow eyes or urine, repeated vomiting, skin rash, or blurring/change in vision.
• Cover your mouth when coughing. Family members should be checked for TB.
Next visit: {date}.
— Dept. of General Medicine`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'NTEP Technical & Operational Guidelines / Training Modules 2020' },
    { id: 'med_hf', title: 'Heart failure: daily weight',
      en: `Dear {name}, for your heart:
• Weigh yourself every morning after passing urine, before breakfast, and write it down.
• If your weight goes up by more than 2 kg in 3 days, or you get more breathless, cannot lie flat or your feet swell, contact us or come to the hospital.
• Take your medicines daily; do not stop the water tablet on your own.
• Follow the salt and fluid advice your doctor gave you.
Next visit: {date}.
— Dept. of General Medicine`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'ESC Guidelines for Heart Failure 2021 (self-care, section 6)' }
  ]
};

if (typeof module !== 'undefined') module.exports = { MED_DATA };
