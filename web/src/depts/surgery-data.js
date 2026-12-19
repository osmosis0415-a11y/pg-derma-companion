/* ===== General Surgery (MS) pack: seed data (W3, Session A draft for review) =====
   Plain data, no DOM, no network. Reviewed by Sriram in docs/review/W3-surgery.md before merge.
   ICD-10: WHO ICD-10 (2019 edition) codes, which Indian hospitals use. Every code was checked with the
   ICD-10-CM FY2027 code set. Where CM needs more characters or uses another code, the CM code is in `cm`
   (shown only in the review doc). Formulary: adult doses only, each with a source in `src`; `maxPer` says
   whether `max` is per dose, per day or a total per procedure. Anything uncertain is left out and listed
   under Open questions in the review doc. */
const SURG_DATA = {
  dxCategories: {
    GI: 'Acute abdomen / GI', HPB: 'Hepatobiliary & pancreas', HERN: 'Hernia & abdominal wall', BR: 'Breast',
    HN: 'Thyroid / endocrine / head & neck', CR: 'Colorectal & anorectal', VASC: 'Vascular',
    URO: 'Urology (general surgery)', TR: 'Trauma & burns', SST: 'Skin & soft tissue', ONC: 'Surgical oncology'
  },

  diagnoses: [
    /* Acute abdomen / GI */
    { name: 'Acute appendicitis', cat: 'GI', icd10: 'K35.8', cm: 'K35.80' },
    { name: 'Acute appendicitis with localised peritonitis (incl. perforation)', cat: 'GI', icd10: 'K35.3', cm: 'K35.30–K35.33 (by gangrene / perforation / abscess)' },
    { name: 'Perforated duodenal ulcer', cat: 'GI', icd10: 'K26.5' },
    { name: 'Perforated gastric ulcer', cat: 'GI', icd10: 'K25.5' },
    { name: 'Adhesive small bowel obstruction', cat: 'GI', icd10: 'K56.5', cm: 'K56.50 (K56.51 partial, K56.52 complete)' },
    { name: 'Intestinal obstruction, unspecified', cat: 'GI', icd10: 'K56.6', cm: 'K56.609 (K56.600 partial, K56.601 complete)' },
    { name: 'Sigmoid volvulus', cat: 'GI', icd10: 'K56.2' },
    { name: 'Acute mesenteric ischaemia', cat: 'GI', icd10: 'K55.0', cm: 'K55.0xx (split by small/large bowel, ischaemia vs infarction, extent; e.g. K55.019, K55.029)' },
    { name: 'Abdominal (intestinal / peritoneal) tuberculosis', cat: 'GI', icd10: 'A18.3', cm: 'A18.31 peritonitis / A18.32 enteritis / A18.39 retroperitoneal' },
    { name: 'Generalised peritonitis', cat: 'GI', icd10: 'K65.0' },
    { name: 'Ileal perforation (enteric / non-traumatic)', cat: 'GI', icd10: 'K63.1' },
    /* Hepatobiliary & pancreas */
    { name: 'Symptomatic gallstones (cholelithiasis)', cat: 'HPB', icd10: 'K80.2', cm: 'K80.20' },
    { name: 'Acute calculous cholecystitis', cat: 'HPB', icd10: 'K80.0', cm: 'K80.00' },
    { name: 'Chronic calculous cholecystitis', cat: 'HPB', icd10: 'K80.1', cm: 'K80.10' },
    { name: 'Choledocholithiasis (CBD stones)', cat: 'HPB', icd10: 'K80.5', cm: 'K80.50' },
    { name: 'Acute cholangitis', cat: 'HPB', icd10: 'K83.0', cm: 'K83.09 (with CBD stones: K80.3x)' },
    { name: 'Acute pancreatitis', cat: 'HPB', icd10: 'K85.9', cm: 'K85.90' },
    { name: 'Acute biliary (gallstone) pancreatitis', cat: 'HPB', icd10: 'K85.1', cm: 'K85.10' },
    { name: 'Chronic pancreatitis', cat: 'HPB', icd10: 'K86.1' },
    { name: 'Pyogenic liver abscess', cat: 'HPB', icd10: 'K75.0' },
    { name: 'Amoebic liver abscess', cat: 'HPB', icd10: 'A06.4' },
    { name: 'Hydatid cyst of liver', cat: 'HPB', icd10: 'B67.0' },
    /* Hernia & abdominal wall */
    { name: 'Inguinal hernia, unilateral (uncomplicated)', cat: 'HERN', icd10: 'K40.9', cm: 'K40.90 (K40.91 recurrent)' },
    { name: 'Inguinal hernia, bilateral (uncomplicated)', cat: 'HERN', icd10: 'K40.2', cm: 'K40.20 (K40.21 recurrent)' },
    { name: 'Obstructed inguinal hernia (no gangrene)', cat: 'HERN', icd10: 'K40.3', cm: 'K40.30 (K40.31 recurrent)' },
    { name: 'Strangulated inguinal hernia (with gangrene)', cat: 'HERN', icd10: 'K40.4', cm: 'K40.40 (K40.41 recurrent)' },
    { name: 'Femoral hernia, unilateral (uncomplicated)', cat: 'HERN', icd10: 'K41.9', cm: 'K41.90' },
    { name: 'Umbilical / paraumbilical hernia', cat: 'HERN', icd10: 'K42.9' },
    { name: 'Incisional hernia (uncomplicated)', cat: 'HERN', icd10: 'K43.2' },
    /* Breast */
    { name: 'Fibroadenoma of breast', cat: 'BR', icd10: 'D24', cm: 'D24.9 (D24.1 right, D24.2 left)' },
    { name: 'Fibroadenosis / fibrocystic breast disease', cat: 'BR', icd10: 'N60.1', cm: 'N60.19 (N60.11 right, N60.12 left)' },
    { name: 'Breast abscess', cat: 'BR', icd10: 'N61', cm: 'N61.1' },
    { name: 'Gynaecomastia', cat: 'BR', icd10: 'N62' },
    { name: 'Mammary duct ectasia', cat: 'BR', icd10: 'N60.4', cm: 'N60.49 (N60.41 right, N60.42 left)' },
    /* Thyroid / endocrine / head & neck */
    { name: 'Multinodular goitre (non-toxic)', cat: 'HN', icd10: 'E04.2' },
    { name: 'Solitary thyroid nodule (non-toxic)', cat: 'HN', icd10: 'E04.1' },
    { name: 'Toxic multinodular goitre', cat: 'HN', icd10: 'E05.2', cm: 'E05.20' },
    { name: 'Thyroglossal cyst', cat: 'HN', icd10: 'Q89.2' },
    { name: 'Tuberculous cervical lymphadenitis', cat: 'HN', icd10: 'A18.2' },
    { name: 'Pleomorphic adenoma of parotid', cat: 'HN', icd10: 'D11.0' },
    /* Colorectal & anorectal */
    { name: 'Haemorrhoids', cat: 'CR', icd10: 'K64.9' },
    { name: 'Chronic anal fissure', cat: 'CR', icd10: 'K60.1' },
    { name: 'Fistula-in-ano', cat: 'CR', icd10: 'K60.3', cm: 'K60.30 (since FY2025 CM splits simple/complex and initial/persistent/recurrent: K60.311–K60.329)' },
    { name: 'Perianal abscess', cat: 'CR', icd10: 'K61.0' },
    { name: 'Ischiorectal abscess', cat: 'CR', icd10: 'K61.3', cm: 'K61.39 (K61.31 horseshoe)' },
    { name: 'Pilonidal sinus (without abscess)', cat: 'CR', icd10: 'L05.9', cm: 'L05.92 (L05.91 pilonidal cyst)' },
    { name: 'Rectal prolapse', cat: 'CR', icd10: 'K62.3' },
    /* Vascular */
    { name: 'Varicose veins of lower limb', cat: 'VASC', icd10: 'I83.9', cm: 'I83.90 (CM wording "asymptomatic"; symptomatic I83.8xx)' },
    { name: 'Varicose veins with venous ulcer', cat: 'VASC', icd10: 'I83.0', cm: 'I83.009 (side and ulcer site add characters)' },
    { name: 'Deep vein thrombosis of lower limb', cat: 'VASC', icd10: 'I80.2', cm: 'I80.209 (side and vein add characters)' },
    { name: 'Peripheral arterial disease (atherosclerosis of limb arteries)', cat: 'VASC', icd10: 'I70.2', cm: 'I70.209 (stage and side add characters, e.g. I70.26x gangrene)' },
    { name: "Thromboangiitis obliterans (Buerger's disease)", cat: 'VASC', icd10: 'I73.1' },
    { name: 'Acute limb ischaemia (embolism / thrombosis of leg arteries)', cat: 'VASC', icd10: 'I74.3' },
    { name: 'Diabetic foot (type 2 DM with peripheral circulatory complication)', cat: 'VASC', icd10: 'E11.5', cm: 'E11.51 (PAD without gangrene) / E11.52 (with gangrene) / E11.621 (foot ulcer)' },
    /* Urology (as seen in general surgery) */
    { name: 'Renal calculus', cat: 'URO', icd10: 'N20.0' },
    { name: 'Ureteric calculus', cat: 'URO', icd10: 'N20.1' },
    { name: 'Benign prostatic hyperplasia', cat: 'URO', icd10: 'N40', cm: 'N40.0 (N40.1 with LUTS)' },
    { name: 'Hydrocele', cat: 'URO', icd10: 'N43.3' },
    { name: 'Undescended testis', cat: 'URO', icd10: 'Q53.9' },
    { name: 'Phimosis', cat: 'URO', icd10: 'N47', cm: 'N47.1' },
    { name: 'Testicular torsion', cat: 'URO', icd10: 'N44', cm: 'N44.00 (WHO 4th character: see Open questions)' },
    /* Trauma & burns */
    { name: 'Splenic injury (blunt abdominal trauma)', cat: 'TR', icd10: 'S36.0', cm: 'S36.00XA (grade + 7th character for encounter)' },
    { name: 'Liver injury', cat: 'TR', icd10: 'S36.1', cm: 'S36.119A' },
    { name: 'Burn (code site T20–T25 and extent T31.x as well)', cat: 'TR', icd10: 'T30.0' },
    { name: 'Head injury (intracranial injury, unspecified)', cat: 'TR', icd10: 'S06.9', cm: 'S06.9X0A (LOC status + 7th character)' },
    { name: 'Traumatic haemothorax', cat: 'TR', icd10: 'S27.1', cm: 'S27.1XXA' },
    { name: 'Traumatic pneumothorax', cat: 'TR', icd10: 'S27.0', cm: 'S27.0XXA' },
    /* Skin & soft tissue */
    { name: 'Cellulitis of limb', cat: 'SST', icd10: 'L03.1', cm: 'L03.119 (site/side add characters)' },
    { name: 'Cutaneous abscess', cat: 'SST', icd10: 'L02.9', cm: 'L02.91' },
    { name: 'Necrotising fasciitis', cat: 'SST', icd10: 'M72.6' },
    { name: "Fournier's gangrene", cat: 'SST', icd10: 'N49.3' },
    { name: 'Lipoma', cat: 'SST', icd10: 'D17.9' },
    { name: 'Epidermal (sebaceous) cyst', cat: 'SST', icd10: 'L72.0' },
    { name: 'Surgical site infection', cat: 'SST', icd10: 'T81.4', cm: 'T81.40XA (since FY2022 CM splits by depth: T81.41–T81.49)' },
    /* Surgical oncology */
    { name: 'Carcinoma oesophagus', cat: 'ONC', icd10: 'C15.9' },
    { name: 'Carcinoma stomach', cat: 'ONC', icd10: 'C16.9' },
    { name: 'Carcinoma head of pancreas', cat: 'ONC', icd10: 'C25.0' },
    { name: 'Carcinoma gallbladder', cat: 'ONC', icd10: 'C23' },
    { name: 'Hepatocellular carcinoma', cat: 'ONC', icd10: 'C22.0' },
    { name: 'Carcinoma breast', cat: 'ONC', icd10: 'C50.9', cm: 'C50.919 (sex, side and quadrant add characters)' },
    { name: 'Carcinoma thyroid', cat: 'ONC', icd10: 'C73' },
    { name: 'Carcinoma tongue', cat: 'ONC', icd10: 'C02.9' },
    { name: 'Carcinoma colon', cat: 'ONC', icd10: 'C18.9' },
    { name: 'Carcinoma rectum', cat: 'ONC', icd10: 'C20' },
    { name: 'Carcinoma urinary bladder', cat: 'ONC', icd10: 'C67.9' },
    { name: 'Malignant melanoma of skin', cat: 'ONC', icd10: 'C43.9' }
  ],

  /* Usual turnaround in days (0 = same day). Typical teaching-hospital values; each unit edits its own. */
  investigations: [
    { name: 'CBC', days: 0 }, { name: 'RFT (urea, creatinine)', days: 0 }, { name: 'Serum electrolytes', days: 0 },
    { name: 'LFT', days: 0 }, { name: 'Blood glucose (RBS/FBS)', days: 0 }, { name: 'HbA1c', days: 1 },
    { name: 'PT / INR, aPTT', days: 0 }, { name: 'Blood group & cross-match', days: 0 }, { name: 'Serum amylase / lipase', days: 0 },
    { name: 'CRP', days: 0 }, { name: 'Serum lactate', days: 0 }, { name: 'ABG', days: 0 },
    { name: 'HIV / HBsAg / anti-HCV', days: 1 }, { name: 'Urine routine & microscopy', days: 0 }, { name: 'Urine culture', days: 3 },
    { name: 'Pus / tissue culture & sensitivity', days: 3 }, { name: 'Blood culture', days: 5 }, { name: 'Thyroid function (TSH / FT4)', days: 1 },
    { name: 'Serum calcium / PTH', days: 1 }, { name: 'Tumour markers (CEA / CA 19-9 / AFP)', days: 2 }, { name: 'FNAC', days: 2 },
    { name: 'Core (Trucut) biopsy', days: 5 }, { name: 'Histopathology of operative specimen', days: 7 }, { name: 'Frozen section', days: 0 },
    { name: 'Immunohistochemistry (e.g. ER / PR / HER2)', days: 7 }, { name: 'ECG', days: 0 }, { name: '2D echocardiography', days: 1 },
    { name: 'Chest X-ray', days: 0 }, { name: 'X-ray abdomen (erect / supine)', days: 0 }, { name: 'USG abdomen', days: 0 },
    { name: 'FAST / eFAST', days: 0 }, { name: 'USG neck / thyroid', days: 0 }, { name: 'Mammography', days: 1 },
    { name: 'CECT abdomen & pelvis', days: 1 }, { name: 'CT angiography', days: 1 }, { name: 'MRCP', days: 2 },
    { name: 'MRI pelvis (fistula / rectal staging)', days: 2 }, { name: 'Venous / arterial Doppler', days: 1 }, { name: 'Upper GI endoscopy', days: 1 },
    { name: 'Colonoscopy', days: 2 }, { name: 'ERCP', days: 2 }
  ],

  /* Adult doses only. Shape follows FORMULARY_SEED in data.js plus `src` and `maxPer`.
     kg/per/max only where the adult dose itself is weight-based in mg (drugDose() caps kg × weight at `max`).
     maxPer: 'dose' | 'day' | 'total' (total = per procedure / single exposure). IV fluids stay as text. */
  formulary: [
    /* Surgical antibiotic prophylaxis (ASHP/IDSA/SIS/SHEA 2013): give within 60 min before incision
       (120 min for vancomycin); stop within 24 h of surgery. */
    { id: 's_cfz', name: 'Cefazolin (surgical prophylaxis)', cls: 'Cephalosporin (1st gen)', kg: null, per: '', max: null, maxPer: null,
      adult: '2 g IV within 60 min before incision (3 g if weight ≥ 120 kg). Redose every 4 h during long surgery or if blood loss > 1500 mL. Stop within 24 h', notes: 'First choice for most clean and clean-contaminated operations. Add metronidazole for colorectal / appendix.', monitor: 'Allergy history',
      src: 'ASHP/IDSA/SIS/SHEA Clinical practice guidelines for antimicrobial prophylaxis in surgery 2013 (Bratzler, Am J Health Syst Pharm 2013;70:195-283, PMID 23327981)' },
    { id: 's_cxm', name: 'Cefuroxime (surgical prophylaxis)', cls: 'Cephalosporin (2nd gen)', kg: null, per: '', max: null, maxPer: null,
      adult: '1.5 g IV within 60 min before incision. Redose every 4 h during long surgery. Stop within 24 h', notes: 'Alternative to cefazolin.', monitor: '',
      src: 'ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981)' },
    { id: 's_clin', name: 'Clindamycin (prophylaxis, β-lactam allergy)', cls: 'Lincosamide', kg: null, per: '', max: null, maxPer: null,
      adult: '900 mg IV within 60 min before incision. Redose every 6 h during long surgery', notes: 'For serious β-lactam allergy. Add gentamicin or a fluoroquinolone if Gram-negative cover is needed.', monitor: 'Diarrhoea (C. difficile)',
      src: 'ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981)' },
    { id: 's_vanp', name: 'Vancomycin (prophylaxis)', cls: 'Glycopeptide', kg: [15, 15], per: 'mg/kg single IV dose (prophylaxis)', max: null, maxPer: null,
      adult: '15 mg/kg IV, infusion started within 120 min before incision (infuse over ≥ 60 min). No routine redose', notes: 'Only for known MRSA colonisation or β-lactam allergy. Add cefazolin / gentamicin for Gram-negative cover.', monitor: 'Infusion reaction (slow the rate), RFT',
      src: 'ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981)' },
    { id: 's_gentp', name: 'Gentamicin', cls: 'Aminoglycoside', kg: [5, 7], per: 'mg/kg once daily', max: null, maxPer: null,
      adult: 'Prophylaxis: 5 mg/kg IV single dose (dosing weight if > 20% above ideal). Treatment: 5–7 mg/kg IV once daily, then by levels', notes: 'Avoid with other nephrotoxins; reduce in renal impairment.', monitor: 'Levels (trough), creatinine, hearing',
      src: 'ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981) for prophylaxis; BNF (current) for once-daily treatment' },
    { id: 's_metro', name: 'Metronidazole (IV)', cls: 'Nitroimidazole', kg: null, per: '', max: null, maxPer: null,
      adult: 'Prophylaxis: 500 mg IV within 60 min before incision (with cefazolin) for colorectal / appendix surgery. Treatment: 500 mg IV every 8 h', notes: 'No alcohol during and for 48 h after. Metallic taste.', monitor: 'LFT if prolonged; neuropathy on long courses',
      src: 'ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981); BNF (current)' },
    /* Treatment antibiotics */
    { id: 's_ctx', name: 'Ceftriaxone', cls: 'Cephalosporin (3rd gen)', kg: null, per: '', max: null, maxPer: null,
      adult: 'Treatment: 1–2 g IV once daily. Prophylaxis (e.g. biliary): 2 g IV single dose', notes: 'Complicated intra-abdominal infection: give with metronidazole. Do not mix with calcium-containing IV fluids in the same line.', monitor: '',
      src: 'BNF (current); ASHP/IDSA/SIS/SHEA 2013 (Bratzler, PMID 23327981)' },
    { id: 's_piptaz', name: 'Piperacillin-tazobactam', cls: 'Penicillin + β-lactamase inhibitor', kg: null, per: '', max: null, maxPer: null,
      adult: '4.5 g IV every 8 h; every 6 h in severe infection', notes: 'Reduce in renal impairment. Keep for severe / hospital-acquired infection (ICMR AMSP).', monitor: 'RFT',
      src: 'BNF (current); ICMR Treatment Guidelines for Antimicrobial Use in Common Syndromes 2019' },
    { id: 's_mero', name: 'Meropenem', cls: 'Carbapenem', kg: null, per: '', max: null, maxPer: null,
      adult: '1 g IV every 8 h', notes: 'Reserve drug (ICMR AMSP). Reduce in renal impairment.', monitor: 'RFT',
      src: 'BNF (current); ICMR Treatment Guidelines for Antimicrobial Use 2019' },
    { id: 's_amc', name: 'Amoxicillin-clavulanate', cls: 'Penicillin + β-lactamase inhibitor', kg: null, per: '', max: null, maxPer: null,
      adult: 'Oral 625 mg every 8 h; IV 1.2 g every 8 h', notes: 'Cholestatic jaundice risk.', monitor: '',
      src: 'BNF (current)' },
    { id: 's_cipro', name: 'Ciprofloxacin', cls: 'Fluoroquinolone', kg: null, per: '', max: null, maxPer: null,
      adult: 'Oral 500 mg every 12 h (250–750 mg); IV 400 mg every 8–12 h', notes: 'Tendon rupture, QT prolongation, aortic aneurysm risk: avoid when a safer option exists (MHRA 2019).', monitor: 'ECG if QT risk',
      src: 'BNF (current); MHRA Drug Safety Update March 2019 (fluoroquinolones)' },
    /* Analgesia */
    { id: 's_pcm', name: 'Paracetamol (oral / IV)', cls: 'Analgesic / antipyretic', kg: null, per: '', max: 4000, maxPer: 'day',
      adult: '1 g every 4–6 h; max 4 g/day (adult ≥ 50 kg). IV in adults < 50 kg: 15 mg/kg per dose, max 60 mg/kg/day', notes: 'Lower ceiling in liver disease, alcohol use, malnutrition or weight < 50 kg.', monitor: '',
      src: 'BNF (current)' },
    { id: 's_dic', name: 'Diclofenac', cls: 'NSAID', kg: null, per: '', max: 150, maxPer: 'day',
      adult: 'Oral 75–150 mg/day in 2–3 divided doses. IM / IV 75 mg once daily (twice daily if severe) for max 2 days. Max 150 mg/day by all routes', notes: 'Avoid in AKI, CKD, active peptic ulcer, heart failure, IHD; caution in elderly. Give with PPI if GI risk.', monitor: 'Creatinine, BP',
      src: 'BNF (current)' },
    { id: 's_ketor', name: 'Ketorolac', cls: 'NSAID', kg: null, per: '', max: 90, maxPer: 'day',
      adult: 'IV / IM: 10 mg first, then 10–30 mg every 4–6 h (every 2 h in the early post-op period if needed). Max 90 mg/day (60 mg/day in elderly, < 50 kg or renal impairment). Max 2 days', notes: 'Same cautions as other NSAIDs; high GI bleed risk.', monitor: 'Creatinine, bleeding',
      src: 'BNF (current)' },
    { id: 's_ibu', name: 'Ibuprofen', cls: 'NSAID', kg: null, per: '', max: 2400, maxPer: 'day',
      adult: '300–400 mg 3–4 times daily with food; max 2.4 g/day', notes: 'Lowest GI risk of the NSAIDs at low dose.', monitor: 'Creatinine, BP',
      src: 'BNF (current)' },
    { id: 's_tram', name: 'Tramadol', cls: 'Opioid (weak)', kg: null, per: '', max: 400, maxPer: 'day',
      adult: '50–100 mg every 4–6 h (oral, IM or slow IV); max 400 mg/day (300 mg/day over 75 years)', notes: 'Seizure risk; serotonin syndrome with SSRIs. Nausea common.', monitor: 'Sedation, respiratory rate',
      src: 'BNF (current)' },
    { id: 's_morph', name: 'Morphine (acute post-op pain)', cls: 'Opioid (strong)', kg: null, per: '', max: null, maxPer: null,
      adult: 'SC / IM 5–10 mg every 4 h as needed (lower dose in elderly / frail). IV: small increments titrated to effect under monitoring, per local acute pain protocol', notes: 'Prescribe naloxone and an antiemetic alongside. Reduce in renal impairment.', monitor: 'Sedation score, respiratory rate, SpO2',
      src: 'BNF (current) — IV titration step: verify against local acute pain protocol (see Open questions)' },
    { id: 's_nalox', name: 'Naloxone (opioid respiratory depression)', cls: 'Opioid antagonist', kg: null, per: '', max: null, maxPer: null,
      adult: 'Post-operative respiratory depression: 100–200 micrograms IV (1.5–3 micrograms/kg), then 100 micrograms every 2 min until breathing is adequate', notes: 'Short acting: may need repeat doses or infusion; watch for return of sedation.', monitor: 'Respiratory rate, sedation, SpO2',
      src: 'BNF (current)' },
    /* Thromboprophylaxis */
    { id: 's_enox', name: 'Enoxaparin', cls: 'Low-molecular-weight heparin', kg: [1, 1], per: 'mg/kg/dose every 12 h (treatment)', max: null, maxPer: null,
      adult: 'Prophylaxis: 40 mg SC once daily, first dose 6–12 h after surgery (or 12 h before); continue ≥ 7 days or until mobile; 28 days after major abdominal / pelvic cancer surgery. Treatment: 1 mg/kg SC every 12 h', notes: 'CrCl < 30 mL/min: prophylaxis 20 mg once daily, treatment 1 mg/kg once daily. Check timing with neuraxial anaesthesia.', monitor: 'Platelets (HIT), creatinine',
      src: 'NICE NG89 Venous thromboembolism in over 16s (2018, updated 2019); BNF (current)' },
    { id: 's_ufh', name: 'Unfractionated heparin (SC prophylaxis)', cls: 'Heparin', kg: null, per: '', max: null, maxPer: null,
      adult: '5000 units SC 2 h before surgery, then every 8–12 h until mobile', notes: 'Choice in severe renal impairment (NICE NG89).', monitor: 'Platelets (HIT)',
      src: 'BNF (current); NICE NG89 (2018)' },
    /* GI / PONV */
    { id: 's_pan', name: 'Pantoprazole', cls: 'Proton pump inhibitor', kg: null, per: '', max: null, maxPer: null,
      adult: '40 mg IV or oral once daily', notes: 'For GI protection with NSAIDs / steroids in at-risk patients; not routine for everyone.', monitor: '',
      src: 'BNF (current)' },
    { id: 's_ond', name: 'Ondansetron', cls: '5-HT3 antagonist', kg: null, per: '', max: null, maxPer: null,
      adult: 'PONV prevention: 4 mg IV at end of surgery. Treatment: 4 mg IV', notes: 'QT prolongation; caution with other QT drugs.', monitor: 'ECG if QT risk',
      src: 'Fourth Consensus Guidelines for PONV 2020 (Gan, Anesth Analg 2020;131:411-48, PMID 32467512); BNF (current)' },
    { id: 's_dexa', name: 'Dexamethasone (PONV prophylaxis)', cls: 'Corticosteroid', kg: null, per: '', max: null, maxPer: null,
      adult: '4–5 mg IV at induction', notes: 'Single dose. Transient rise in blood glucose.', monitor: 'Glucose in diabetics',
      src: 'Fourth Consensus Guidelines for PONV 2020 (Gan, PMID 32467512)' },
    { id: 's_meto', name: 'Metoclopramide', cls: 'D2 antagonist', kg: null, per: '', max: 30, maxPer: 'day',
      adult: '10 mg up to 3 times daily (oral / IM / slow IV); max 30 mg/day; max 5 days', notes: 'Extrapyramidal effects. Avoid in bowel obstruction.', monitor: '',
      src: 'BNF (current); EMA / MHRA 2013 restriction' },
    { id: 's_hbb', name: 'Hyoscine butylbromide', cls: 'Antimuscarinic antispasmodic', kg: null, per: '', max: 100, maxPer: 'day',
      adult: '20 mg IM or slow IV, repeat after 30 min if needed; max 100 mg/day', notes: 'Serious cardiac risk in heart disease (MHRA 2017): monitor. Avoid in tachyarrhythmia, glaucoma, obstruction.', monitor: 'Heart rate',
      src: 'BNF (current); MHRA Drug Safety Update February 2017' },
    /* IV fluids (text only) */
    { id: 's_rl', name: "Ringer's lactate / Hartmann's (resuscitation)", cls: 'Balanced crystalloid', kg: null, per: '', max: null, maxPer: null,
      adult: 'Resuscitation: 500 mL bolus over < 15 min, reassess; repeat up to 2000 mL, then seek senior help', notes: 'Use a crystalloid with Na 130–154 mmol/L.', monitor: 'HR, BP, capillary refill, urine output, lactate',
      src: 'NICE CG174 Intravenous fluid therapy in adults in hospital (2013, updated 2017)' },
    { id: 's_ns', name: 'Sodium chloride 0.9% (normal saline)', cls: 'Crystalloid', kg: null, per: '', max: null, maxPer: null,
      adult: 'Resuscitation bolus as for Ringer’s lactate (500 mL over < 15 min). Replacement of GI losses (e.g. vomiting, NG aspirate) with potassium as needed', notes: 'Large volumes cause hyperchloraemic acidosis.', monitor: 'Na+, K+, Cl−, fluid balance',
      src: 'NICE CG174 (2013, updated 2017)' },
    { id: 's_maint', name: 'Maintenance IV fluids (routine)', cls: 'IV fluid prescription rule', kg: null, per: '', max: null, maxPer: null,
      adult: '25–30 mL/kg/day water + about 1 mmol/kg/day each of Na+, K+ and Cl− + 50–100 g/day glucose', notes: 'Use ideal body weight in obesity. Consider 20–25 mL/kg/day in elderly, frail, renal or cardiac failure. Stop IV fluids when drinking.', monitor: 'Daily weight, fluid balance, electrolytes',
      src: 'NICE CG174 (2013, updated 2017)' },
    /* Tetanus */
    { id: 's_td', name: 'Td vaccine (tetanus-diphtheria) for wounds', cls: 'Toxoid vaccine', kg: null, per: '', max: null, maxPer: null,
      adult: '0.5 mL IM. Clean minor wound: give if < 3 doses / unknown, or > 10 years since last dose. All other wounds: give if < 3 doses / unknown, or > 5 years since last dose', notes: 'India replaced TT with Td in 2018. Tetanus-prone wound with < 3 doses or unknown: also give tetanus immunoglobulin.', monitor: '',
      src: 'WHO Tetanus vaccines position paper (Wkly Epidemiol Rec 2017;92:53-76); MoHFW Td guidance 2018' },
    { id: 's_tig', name: 'Human tetanus immunoglobulin (TIG)', cls: 'Immunoglobulin', kg: null, per: '', max: null, maxPer: null,
      adult: '250 IU IM (different site from Td) for tetanus-prone wounds when immunisation is incomplete or unknown', notes: 'Some guidance uses 500 IU for heavily contaminated or late (> 24 h) wounds (see Open questions).', monitor: '',
      src: 'WHO Tetanus vaccines position paper 2017 (Wkly Epidemiol Rec 2017;92:53-76)' },
    /* Local anaesthetics: maximum safe doses */
    { id: 's_lig', name: 'Lignocaine (lidocaine) plain – infiltration', cls: 'Amide local anaesthetic', kg: [3, 3], per: 'mg/kg total per procedure', max: 200, maxPer: 'total',
      adult: 'Max 3 mg/kg, not more than 200 mg in total (1% = 10 mg/mL, so 200 mg = 20 mL of 1%)', notes: 'Aspirate before injecting. Signs of toxicity: perioral tingling, tinnitus, confusion, seizures, arrhythmia — stop and treat (lipid emulsion).', monitor: 'Talk to the patient; ECG / SpO2 for large volumes',
      src: 'BNF (current) for the 200 mg ceiling; 3 mg/kg as commonly taught (verify — see Open questions)' },
    { id: 's_ligadr', name: 'Lignocaine with adrenaline – infiltration', cls: 'Amide local anaesthetic', kg: [7, 7], per: 'mg/kg total per procedure', max: 500, maxPer: 'total',
      adult: 'Max 7 mg/kg, not more than 500 mg in total', notes: 'Adrenaline-containing solutions are traditionally avoided in end-arteries (digits, penis) — follow local practice.', monitor: 'As above',
      src: 'BNF (current) for the 500 mg ceiling; 7 mg/kg as commonly taught (verify — see Open questions)' },
    { id: 's_bupi', name: 'Bupivacaine – infiltration / blocks', cls: 'Amide local anaesthetic', kg: [2, 2], per: 'mg/kg total per procedure', max: 150, maxPer: 'total',
      adult: 'Max 2 mg/kg, not more than 150 mg in any 4 hours (0.5% = 5 mg/mL, so 150 mg = 30 mL of 0.5%)', notes: 'More cardiotoxic than lignocaine. Never IV. Doses of different local anaesthetics add together.', monitor: 'ECG for large volumes',
      src: 'BNF (current) for the 150 mg / 4 h ceiling; 2 mg/kg as commonly taught (verify)' },
    /* Other */
    { id: 's_txa', name: 'Tranexamic acid (trauma haemorrhage)', cls: 'Antifibrinolytic', kg: null, per: '', max: null, maxPer: null,
      adult: '1 g IV over 10 min, then 1 g IV over 8 h. Start within 3 h of injury', notes: 'Not beneficial (possibly harmful) if started more than 3 h after injury.', monitor: '',
      src: 'CRASH-2 trial (Lancet 2010;376:23-32, PMID 20554319)' },
    { id: 's_alb', name: 'Albendazole (hydatid disease)', cls: 'Benzimidazole', kg: [10, 15], per: 'mg/kg/day in 2 divided doses', max: 800, maxPer: 'day',
      adult: '400 mg twice daily with a fatty meal (10–15 mg/kg/day). Peri-operatively: start before surgery / PAIR and continue after (duration: see Open questions)', notes: 'Avoid in early pregnancy.', monitor: 'LFT and CBC every 2–4 weeks',
      src: 'WHO-IWGE expert consensus on echinococcosis 2010 (Brunetti, Acta Trop 2010;114:1-16, PMID 19931502)' },
    { id: 's_ssd', name: 'Silver sulfadiazine 1% cream (burns)', cls: 'Topical antibacterial', kg: null, per: '', max: null, maxPer: null,
      adult: 'Apply a thick layer (3–5 mm) to the cleaned burn once daily, more often if exudate is heavy', notes: 'Avoid in sulfonamide allergy, late pregnancy and neonates; caution in G6PD deficiency and large areas (systemic absorption, leucopenia).', monitor: 'CBC with large burns',
      src: 'BNF (current); ISBI Practice Guidelines for Burn Care 2016 (Burns 2016;42:953-1021, PMID 27542292)' },
    { id: 's_gtn', name: 'Glyceryl trinitrate 0.4% rectal ointment (anal fissure)', cls: 'Nitrate (topical)', kg: null, per: '', max: null, maxPer: null,
      adult: '2.5 cm of ointment (about 1.5 mg GTN) to the anal canal every 12 h for up to 8 weeks', notes: 'Headache is common. Avoid with PDE-5 inhibitors (sildenafil).', monitor: 'Headache, BP',
      src: 'BNF (current); ACPGBI position statement on anal fissure 2008 (Cross, Colorectal Dis 2008;10 Suppl 3:1-7, PMID 18954306)' }
  ],

  /* Same shape as SCALE_LIBRARY in thesis-studio.js. No item text is bundled for any scale here. */
  thesisScales: [
    { id: 'vas', name: 'Visual Analogue Scale (VAS) for pain', items: null, range: [0, 100], licence: 'free',
      licenceNote: 'Free; a 100 mm line. State the anchors and whether you use mm or cm.',
      source: 'Huskisson EC. Measurement of pain. Lancet. 1974;2(7889):1127-31. PMID 4139420; Hawker GA et al. Arthritis Care Res. 2011;63 Suppl 11:S240-52. PMID 22588748' },
    { id: 'nrs', name: 'Numeric Rating Scale (NRS 0–10) for pain', items: null, range: [0, 10], licence: 'free',
      licenceNote: 'Free to use.',
      source: 'Hawker GA et al. Measures of adult pain. Arthritis Care Res (Hoboken). 2011;63 Suppl 11:S240-52. PMID 22588748' },
    { id: 'clavien', name: 'Clavien-Dindo classification of complications', items: null, range: null, licence: 'free',
      licenceNote: 'Published classification; free to use. Grades I–V (see Classifications).',
      source: 'Dindo D et al. Ann Surg. 2004;240(2):205-13. PMID 15273542; Clavien PA et al. Ann Surg. 2009;250(2):187-96. PMID 19638912' },
    { id: 'cci', name: 'Comprehensive Complication Index (CCI)', items: null, range: [0, 100], licence: 'verify',
      licenceNote: 'Formula published; the official calculator is at assessurgery.com. Check its terms of use for research before relying on it.',
      source: 'Slankamenac K et al. Ann Surg. 2013;258(1):1-7. PMID 23728278' },
    { id: 'southampton', name: 'Southampton wound assessment scale', items: null, range: null, licence: 'free',
      licenceNote: 'Published grading (0–V); free to use with citation.',
      source: 'Bailey IS et al. Community surveillance of complications after hernia surgery. BMJ. 1992;304(6825):469-71. PMID 1547415' },
    { id: 'asepsis', name: 'ASEPSIS wound score', items: null, range: null, licence: 'free',
      licenceNote: 'Published scoring method; free to use with citation.',
      source: 'Wilson AP et al. Lancet. 1986;1(8476):311-3. PMID 2868173' },
    { id: 'possum', name: 'POSSUM', items: null, range: null, licence: 'free',
      licenceNote: 'Published equations; free to use with citation.',
      source: 'Copeland GP et al. Br J Surg. 1991;78(3):355-60. PMID 2021856' },
    { id: 'ppossum', name: 'P-POSSUM (Portsmouth)', items: null, range: null, licence: 'free',
      licenceNote: 'Published equation; free to use with citation.',
      source: 'Prytherch DR et al. Br J Surg. 1998;85(9):1217-20. PMID 9752863' },
    { id: 'mpi', name: 'Mannheim Peritonitis Index', items: null, range: [0, 47], licence: 'free',
      licenceNote: 'Published index; free to use with citation.',
      source: 'Linder MM et al. Chirurg. 1987;58(2):84-92. PMID 3568820' },
    { id: 'boey', name: 'Boey score (perforated peptic ulcer)', items: null, range: [0, 3], licence: 'free',
      licenceNote: 'Published score; free to use with citation.',
      source: 'Boey J et al. Ann Surg. 1987;205(1):22-6. PMID 3800459' },
    { id: 'ccs', name: 'Carolinas Comfort Scale (hernia mesh QoL)', items: null, range: [0, 115], licence: 'verify',
      licenceNote: 'Copyrighted by the developers (Carolinas Medical Center / Atrium Health). Use is reported to need a licence agreement; confirm with the copyright holder before use. No items bundled.',
      source: 'Heniford BT et al. J Am Coll Surg. 2008;206(4):638-44. PMID 18387468' },
    { id: 'qor15', name: 'Quality of Recovery-15 (QoR-15)', items: null, range: [0, 150], licence: 'verify',
      licenceNote: 'Widely used in published trials; copyright status not confirmed. Check with the authors / journal before printing the items. Validated Indian-language versions needed.',
      source: 'Stark PA et al. Anesthesiology. 2013;118(6):1332-40. PMID 23411725' },
    { id: 'wexner', name: 'Cleveland Clinic (Wexner) faecal incontinence score', items: null, range: [0, 20], licence: 'free',
      licenceNote: 'Published score; free to use with citation.',
      source: 'Jorge JM, Wexner SD. Dis Colon Rectum. 1993;36(1):77-97. PMID 8416784' },
    { id: 'vss', name: 'Vancouver Scar Scale', items: null, range: [0, 13], licence: 'free',
      licenceNote: 'Published scale; free to use with citation. State which modified version you use (ranges differ).',
      source: 'Sullivan T et al. Rating the burn scar. J Burn Care Rehabil. 1990;11(3):256-60. PMID 2373734' },
    { id: 'posas', name: 'Patient and Observer Scar Assessment Scale (POSAS)', items: null, range: null, licence: 'verify',
      licenceNote: 'Free to download from posas.nl; check current terms (version 2.0 vs 3.0) and use an official translation.',
      source: 'Draaijers LJ et al. Plast Reconstr Surg. 2004;113(7):1960-5. PMID 15253184' },
    { id: 'eq5d', name: 'EQ-5D-5L', items: null, range: null, licence: 'permission needed',
      licenceNote: 'EuroQol instrument: register the study with EuroQol (euroqol.org) and use the official Hindi/Telugu versions. No items bundled.',
      source: 'Herdman M et al. Qual Life Res. 2011;20(10):1727-36. PMID 21479777' },
    { id: 'sf36s', name: 'SF-36 Health Survey', items: null, range: [0, 100], licence: 'permission needed',
      licenceNote: 'SF-36v2 is licensed (QualityMetric). The RAND 36-Item Health Survey 1.0 is a free alternative with the same items; verify RAND terms.',
      source: 'Ware JE Jr, Sherbourne CD. Med Care. 1992;30(6):473-83. PMID 1593914' }
  ],

  /* Patient messages. English only for now: Hindi and Telugu to be written and checked by a native speaker. */
  templates: [
    { id: 'surg_wound', title: 'After your operation: wound care',
      en: `Dear {name}, how to look after your wound:
• Keep the dressing clean and dry for the first 48 hours. After that you may bathe; pat the wound dry with a clean towel.
• Do not put powder, oil, turmeric or any home remedy on the wound.
• Wash your hands before touching the dressing.
• Stitches / clips removal: {date}.
Come back EARLY if the wound becomes red, hot, more painful or swollen, if pus or bad-smelling fluid comes out, if the wound opens, or if you get fever.
— Dept. of General Surgery`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'NICE NG125 Surgical site infections: prevention and treatment (2019, updated 2020); WHO Global guidelines for the prevention of SSI (2nd ed, 2018)' },
    { id: 'surg_drain', title: 'Going home with a drain',
      en: `Dear {name}, you are going home with a drain.
• Keep the bag BELOW the level of the wound. Do not pull on the tube; pin or tape it to your clothes.
• Empty the bag when half full. Write down the amount and colour every day (morning, same time).
• Keep the skin around the tube clean and dry.
• Bring your notes to the clinic on {date}. The drain is usually removed when the amount becomes small.
Come back AT ONCE if: the tube falls out, the fluid becomes bloody, green, cloudy or smelly, the amount suddenly rises, there is pain, redness or leakage around the tube, or you get fever.
— Dept. of General Surgery`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'Unit practice; general principles from Bailey & Love’s Short Practice of Surgery 28th ed (surgical drains) — verify against your unit protocol' },
    { id: 'surg_hernia', title: 'After hernia repair',
      en: `Dear {name}, after your hernia operation:
• Walk on the same day. You can go back to normal daily activities as soon as you feel comfortable.
• Take the pain tablets as advised for the first few days.
• Avoid constipation: drink water, eat fruit and vegetables.
• Ask your surgeon when you can drive and lift heavy weights; most people return to light work within 1–2 weeks.
• Some swelling or bruising in the groin or scrotum is common and settles.
Come back EARLY if: swelling becomes large and painful, you cannot pass urine, the wound discharges pus, or you get fever.
Follow-up: {date}.
— Dept. of General Surgery`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'HerniaSurge Group. International guidelines for groin hernia management. Hernia 2018;22:1-165 (PMID 29330835) — post-operative activity section' },
    { id: 'surg_warn', title: 'After discharge: warning signs',
      en: `Dear {name}, after your operation, come to the hospital AT ONCE (do not wait for your clinic date) if you have:
• Fever above 100.4 °F (38 °C) or shivering
• Stomach pain that is getting worse, a swollen tight abdomen, or repeated vomiting
• Not passing stool or gas
• Bleeding or pus from the wound, or the wound opening
• Pain or swelling in one leg, chest pain or sudden breathlessness
• Yellow eyes or dark urine
• Not passing urine for 8 hours
Next visit: {date}.
— Dept. of General Surgery`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'NICE NG125 (2019, updated 2020) for wound signs; NICE NG89 (2018) for VTE symptoms — verify list with your unit' }
  ],

  /* Reference classifications for the OT log (Saturday). items: {id, label, desc}. */
  classifications: {
    asa: {
      name: 'ASA Physical Status Classification',
      src: 'American Society of Anesthesiologists. ASA Physical Status Classification System (approved 2014, last amended 13 Dec 2020). History: Saklad 1941; Dripps RD et al. JAMA 1961;178:261-6 (PMID 13887881); Mayhew D et al. Anaesthesia 2019;74:373-9 (PMID 30648259)',
      items: [
        { id: 'I', label: 'ASA I', desc: 'A normal healthy patient' },
        { id: 'II', label: 'ASA II', desc: 'A patient with mild systemic disease (e.g. well-controlled DM / HTN, current smoker, BMI 30–40, pregnancy)' },
        { id: 'III', label: 'ASA III', desc: 'A patient with severe systemic disease (substantive functional limitation; e.g. poorly controlled DM / HTN, COPD, BMI ≥ 40, ESRD on dialysis, MI / stroke > 3 months ago)' },
        { id: 'IV', label: 'ASA IV', desc: 'A patient with severe systemic disease that is a constant threat to life (e.g. MI / stroke < 3 months, ongoing cardiac ischaemia, severe valve disease, sepsis, DIC)' },
        { id: 'V', label: 'ASA V', desc: 'A moribund patient who is not expected to survive without the operation (e.g. ruptured AAA, massive trauma)' },
        { id: 'VI', label: 'ASA VI', desc: 'A declared brain-dead patient whose organs are being removed for donor purposes' }
      ],
      suffix: { id: 'E', label: 'E (emergency)', desc: 'Added when delay in treatment would lead to a significant increase in threat to life or body part (e.g. ASA III-E)' }
    },
    wound: {
      name: 'Surgical wound class (CDC / NHSN)',
      src: 'CDC Guideline for Prevention of Surgical Site Infection 1999 (Mangram, Infect Control Hosp Epidemiol 1999;20:250-78, PMID 10219875); CDC/NHSN Patient Safety Component Manual, ch. 9 Surgical Site Infection (current edition)',
      items: [
        { id: 'I', label: 'Class I – Clean', desc: 'Uninfected wound, no inflammation; respiratory, alimentary, genital and uninfected urinary tracts not entered. Primarily closed (closed drainage if any). Includes incisions after blunt trauma. E.g. hernia repair, thyroidectomy, breast surgery' },
        { id: 'II', label: 'Class II – Clean-contaminated', desc: 'Respiratory, alimentary, genital or urinary tract entered under controlled conditions without unusual contamination. Includes biliary tract, appendix, vagina and oropharynx if no infection or major break in technique. E.g. cholecystectomy, elective bowel resection' },
        { id: 'III', label: 'Class III – Contaminated', desc: 'Open, fresh, accidental wounds; major break in sterile technique; gross spillage from the GI tract; or incisions with acute non-purulent inflammation' },
        { id: 'IV', label: 'Class IV – Dirty / infected', desc: 'Old traumatic wounds with devitalised tissue, or existing clinical infection or perforated viscera (organisms present before the operation). E.g. perforation peritonitis, abscess drainage' }
      ]
    },
    clavien: {
      name: 'Clavien-Dindo classification of surgical complications',
      src: 'Dindo D, Demartines N, Clavien PA. Ann Surg 2004;240(2):205-13 (PMID 15273542); Clavien PA et al. Ann Surg 2009;250(2):187-96 (PMID 19638912)',
      items: [
        { id: 'I', label: 'Grade I', desc: 'Any deviation from the normal post-operative course without need for drugs (other than those allowed), surgical, endoscopic or radiological intervention. Allowed: antiemetics, antipyretics, analgesics, diuretics, electrolytes, physiotherapy; wound infections opened at the bedside' },
        { id: 'II', label: 'Grade II', desc: 'Requires drugs other than those allowed for grade I. Includes blood transfusion and total parenteral nutrition' },
        { id: 'IIIa', label: 'Grade IIIa', desc: 'Requires surgical, endoscopic or radiological intervention NOT under general anaesthesia' },
        { id: 'IIIb', label: 'Grade IIIb', desc: 'Requires intervention UNDER general anaesthesia' },
        { id: 'IVa', label: 'Grade IVa', desc: 'Life-threatening complication (incl. CNS complications) needing HDU/ICU care: single-organ dysfunction (incl. dialysis)' },
        { id: 'IVb', label: 'Grade IVb', desc: 'Life-threatening complication needing HDU/ICU care: multi-organ dysfunction' },
        { id: 'V', label: 'Grade V', desc: 'Death of the patient' }
      ],
      suffix: { id: 'd', label: 'd (disability)', desc: 'Added to the grade if the patient still has the complication at discharge (e.g. IIIa-d); means follow-up is needed' }
    },
    ncepod: {
      name: 'NCEPOD Classification of Intervention (urgency)',
      src: 'National Confidential Enquiry into Patient Outcome and Death (NCEPOD). The NCEPOD Classification of Intervention, 2004 (ncepod.org.uk)',
      items: [
        { id: '1', label: '1 – Immediate', desc: 'Immediate life-, limb- or organ-saving intervention; resuscitation at the same time. Usually within minutes of the decision to operate. 1A life-saving, 1B limb- or organ-saving' },
        { id: '2', label: '2 – Urgent', desc: 'Acute onset or deterioration of conditions that may threaten life, limb or organ survival; fixation of many fractures; relief of pain or other distressing symptoms. Usually within hours of the decision' },
        { id: '3', label: '3 – Expedited', desc: 'Needs early treatment but the condition is not an immediate threat to life, limb or organ. Usually within days of the decision' },
        { id: '4', label: '4 – Elective', desc: 'Planned or booked in advance of routine admission. Timing to suit patient, hospital and staff' }
      ]
    }
  }
};

if (typeof module !== 'undefined') module.exports = { SURG_DATA };
