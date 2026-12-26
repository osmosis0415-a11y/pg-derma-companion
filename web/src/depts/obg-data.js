/* ===== Obstetrics & Gynaecology (MS OBG) pack: seed data (W4, Session A draft for review) =====
   Plain data, no DOM, no network. Reviewed by Sriram (and an OBG PG) in docs/review/W4-obg.md before merge.
   ICD-10: WHO ICD-10 (2019 edition) codes, which Indian hospitals use, stored at the level that is valid in WHO
   ICD-10. Every code was checked with the ICD-10-CM FY2027 code set. Where CM needs more characters (trimester,
   fetus, side) or uses another code, the CM code is in `cm` (shown only in the review doc), as in surgery-data.js.
   Formulary: adult / pregnancy doses only, each with a source in `src`; `maxPer` says whether `max` is per dose,
   per day or a total. Anything uncertain is marked "verify" and listed under Open questions in the review doc.
   Logbook procedures and NMC competencies are NOT here (compliance owns them: obg-nmc.js). */
const OBG_DATA = {
  dxCategories: {
    ANC: 'Antenatal', EARLY: 'Early pregnancy', LAB: 'Labour & delivery', PUER: 'Third stage & puerperium',
    MENS: 'Menstrual, reproductive endocrine & infertility', BEN: 'Benign gynaecology', INF: 'Genital tract infection',
    PF: 'Pelvic floor & urogynaecology', ONC: 'Gynaecological oncology & pre-invasive disease'
  },

  diagnoses: [
    /* Antenatal */
    { name: 'Anaemia in pregnancy', cat: 'ANC', icd10: 'O99.0', cm: 'O99.01x (trimester); add D50–D64 for the type of anaemia' },
    { name: 'Gestational diabetes mellitus (GDM)', cat: 'ANC', icd10: 'O24.4', cm: 'O24.41x (O24.410 diet, O24.414 insulin, O24.415 oral drugs, O24.419 unspecified control)' },
    { name: 'Pre-existing type 2 diabetes in pregnancy', cat: 'ANC', icd10: 'O24.1', cm: 'O24.11x (trimester)' },
    { name: 'Chronic (pre-existing essential) hypertension in pregnancy', cat: 'ANC', icd10: 'O10.0', cm: 'O10.01x (trimester)' },
    { name: 'Gestational hypertension', cat: 'ANC', icd10: 'O13', cm: 'O13.1–O13.9 (trimester / childbirth / puerperium)' },
    { name: 'Pre-eclampsia without severe features', cat: 'ANC', icd10: 'O14.0', cm: 'O14.0x (CM wording "mild to moderate pre-eclampsia"; trimester character)' },
    { name: 'Pre-eclampsia with severe features', cat: 'ANC', icd10: 'O14.1', cm: 'O14.1x (trimester)' },
    { name: 'HELLP syndrome', cat: 'ANC', icd10: 'O14.2', cm: 'O14.2x (trimester)' },
    { name: 'Chronic hypertension with superimposed pre-eclampsia', cat: 'ANC', icd10: 'O11', cm: 'O11.x (trimester)' },
    { name: 'Eclampsia', cat: 'ANC', icd10: 'O15.9', cm: 'same (WHO and CM both split by timing: O15.0 pregnancy, O15.1 labour, O15.2 puerperium)' },
    { name: 'Placenta praevia with haemorrhage', cat: 'ANC', icd10: 'O44.1', cm: 'O44.1x means COMPLETE praevia with haemorrhage in CM; partial O44.3x, low-lying O44.5x' },
    { name: 'Placenta praevia without haemorrhage', cat: 'ANC', icd10: 'O44.0', cm: 'O44.0x means COMPLETE praevia in CM; partial O44.2x, low-lying O44.4x' },
    { name: 'Abruptio placentae', cat: 'ANC', icd10: 'O45.9', cm: 'O45.9x (trimester)' },
    { name: 'Premature rupture of membranes (PROM) at term', cat: 'ANC', icd10: 'O42.9', cm: 'O42.92 full-term (O42.0x / O42.1x if time to labour is known)' },
    { name: 'Preterm premature rupture of membranes (PPROM)', cat: 'ANC', icd10: 'O42.9', cm: 'O42.91x (trimester); WHO uses the same O42 codes for term and preterm' },
    { name: 'Preterm labour (undelivered)', cat: 'ANC', icd10: 'O60.0', cm: 'O60.0x (trimester)' },
    { name: 'Fetal growth restriction (FGR)', cat: 'ANC', icd10: 'O36.5', cm: 'O36.59xx (trimester + 7th character for the fetus)' },
    { name: 'Oligohydramnios', cat: 'ANC', icd10: 'O41.0', cm: 'O41.0xx0 (trimester + fetus)' },
    { name: 'Polyhydramnios', cat: 'ANC', icd10: 'O40', cm: 'O40.xxx0 (trimester + fetus)' },
    { name: 'Rh isoimmunisation', cat: 'ANC', icd10: 'O36.0', cm: 'O36.01xx anti-D / O36.09xx other rhesus antibodies (trimester + fetus)' },
    { name: 'Twin pregnancy', cat: 'ANC', icd10: 'O30.0', cm: 'O30.0xx (chorionicity / amnionicity + trimester)' },
    { name: 'Breech presentation', cat: 'ANC', icd10: 'O32.1', cm: 'O32.1XX0' },
    { name: 'Previous caesarean section (uterine scar)', cat: 'ANC', icd10: 'O34.2', cm: 'O34.21x (O34.211 low transverse, O34.212 vertical, O34.219 unspecified); O34.22 scar defect (isthmocele)' },
    { name: 'Post-term / prolonged pregnancy', cat: 'ANC', icd10: 'O48', cm: 'O48.0 post-term / O48.1 prolonged (> 42 weeks)' },
    { name: 'Intrauterine fetal death (IUFD)', cat: 'ANC', icd10: 'O36.4', cm: 'O36.4XX0' },
    { name: 'Intrahepatic cholestasis of pregnancy', cat: 'ANC', icd10: 'O26.6', cm: 'O26.64x (CM now has a specific ICP code; WHO O26.6 = liver disorders in pregnancy)' },
    { name: 'Hypothyroidism in pregnancy', cat: 'ANC', icd10: 'O99.2', cm: 'O99.28x (trimester); add E03.9 for the thyroid disorder' },
    { name: 'Urinary tract infection in pregnancy', cat: 'ANC', icd10: 'O23.4', cm: 'O23.4x (trimester)' },
    { name: 'Pyelonephritis in pregnancy', cat: 'ANC', icd10: 'O23.0', cm: 'O23.0x (trimester)' },
    { name: 'Heart disease in pregnancy', cat: 'ANC', icd10: 'O99.4', cm: 'O99.41x (trimester); add the I-code for the lesion' },
    /* Early pregnancy */
    { name: 'Hyperemesis gravidarum (with dehydration / ketosis / electrolyte disturbance)', cat: 'EARLY', icd10: 'O21.1' },
    { name: 'Tubal ectopic pregnancy', cat: 'EARLY', icd10: 'O00.1', cm: 'O00.10x (side; O00.11x if with intrauterine pregnancy)' },
    { name: 'Threatened miscarriage', cat: 'EARLY', icd10: 'O20.0' },
    { name: 'Incomplete miscarriage', cat: 'EARLY', icd10: 'O03.4' },
    { name: 'Complete miscarriage', cat: 'EARLY', icd10: 'O03.9', cm: 'same (CM wording "complete or unspecified")' },
    { name: 'Missed miscarriage', cat: 'EARLY', icd10: 'O02.1' },
    { name: 'Septic miscarriage (incomplete, with genital tract infection)', cat: 'EARLY', icd10: 'O03.0' },
    { name: 'Recurrent pregnancy loss', cat: 'EARLY', icd10: 'N96', cm: 'same (WHO wording "habitual aborter")' },
    { name: 'Complete hydatidiform mole', cat: 'EARLY', icd10: 'O01.0', cm: 'same (wording "classical hydatidiform mole")' },
    { name: 'Partial hydatidiform mole', cat: 'EARLY', icd10: 'O01.1' },
    /* Labour & delivery */
    { name: 'Obstructed labour, unspecified', cat: 'LAB', icd10: 'O66.9' },
    { name: 'Obstructed labour due to cephalopelvic disproportion', cat: 'LAB', icd10: 'O65.4' },
    { name: 'Prolonged first stage of labour', cat: 'LAB', icd10: 'O63.0' },
    { name: 'Prolonged second stage of labour', cat: 'LAB', icd10: 'O63.1' },
    { name: 'Fetal distress in labour (abnormal fetal heart rate)', cat: 'LAB', icd10: 'O68.0', cm: 'O76 (CM has no O68.0; CM O68 = abnormal fetal acid-base balance)' },
    { name: 'Shoulder dystocia', cat: 'LAB', icd10: 'O66.0' },
    { name: 'Cord prolapse', cat: 'LAB', icd10: 'O69.0', cm: 'O69.0XX0' },
    { name: 'Perineal tear, first degree', cat: 'LAB', icd10: 'O70.0' },
    { name: 'Perineal tear, second degree', cat: 'LAB', icd10: 'O70.1' },
    { name: 'Perineal tear, third degree (OASI)', cat: 'LAB', icd10: 'O70.2', cm: 'O70.20 (O70.21 3a, O70.22 3b, O70.23 3c)' },
    { name: 'Perineal tear, fourth degree (OASI)', cat: 'LAB', icd10: 'O70.3' },
    { name: 'Cervical tear (obstetric)', cat: 'LAB', icd10: 'O71.3' },
    { name: 'Rupture of uterus during labour', cat: 'LAB', icd10: 'O71.1' },
    /* Third stage & puerperium */
    { name: 'Atonic postpartum haemorrhage', cat: 'PUER', icd10: 'O72.1' },
    { name: 'Third-stage haemorrhage (retained / adherent placenta with bleeding)', cat: 'PUER', icd10: 'O72.0' },
    { name: 'Secondary (delayed) postpartum haemorrhage', cat: 'PUER', icd10: 'O72.2' },
    { name: 'Acute uterine inversion', cat: 'PUER', icd10: 'O71.2' },
    { name: 'Puerperal sepsis', cat: 'PUER', icd10: 'O85' },
    { name: 'Puerperal mastitis (non-purulent)', cat: 'PUER', icd10: 'O91.2', cm: 'O91.22 (puerperium) / O91.23 (lactation)' },
    { name: 'Caesarean wound infection', cat: 'PUER', icd10: 'O86.0', cm: 'O86.00 (O86.01 superficial, O86.02 deep, O86.03 organ / space)' },
    { name: 'Postpartum depression', cat: 'PUER', icd10: 'F53.0', cm: 'same code; WHO wording "mild mental and behavioural disorders associated with the puerperium"' },
    /* Menstrual, reproductive endocrine & infertility */
    { name: 'Heavy menstrual bleeding, regular cycle', cat: 'MENS', icd10: 'N92.0' },
    { name: 'Postmenopausal bleeding', cat: 'MENS', icd10: 'N95.0' },
    { name: 'Primary amenorrhoea', cat: 'MENS', icd10: 'N91.0' },
    { name: 'Secondary amenorrhoea', cat: 'MENS', icd10: 'N91.1' },
    { name: 'Primary dysmenorrhoea', cat: 'MENS', icd10: 'N94.4' },
    { name: 'Secondary dysmenorrhoea', cat: 'MENS', icd10: 'N94.5' },
    { name: 'Polycystic ovary syndrome (PCOS)', cat: 'MENS', icd10: 'E28.2' },
    { name: 'Female infertility, unspecified', cat: 'MENS', icd10: 'N97.9' },
    { name: 'Menopausal symptoms (climacteric)', cat: 'MENS', icd10: 'N95.1' },
    /* Benign gynaecology */
    { name: 'Uterine fibroid (leiomyoma)', cat: 'BEN', icd10: 'D25.9' },
    { name: 'Adenomyosis', cat: 'BEN', icd10: 'N80.0', cm: 'N80.03 (CM now splits N80.0 into N80.00–N80.03)' },
    { name: 'Endometriosis of ovary (endometrioma)', cat: 'BEN', icd10: 'N80.1', cm: 'N80.10x (side and depth add characters)' },
    { name: 'Endometrial polyp', cat: 'BEN', icd10: 'N84.0' },
    { name: 'Ovarian cyst (functional / simple)', cat: 'BEN', icd10: 'N83.2', cm: 'N83.20x / N83.29x (side)' },
    { name: 'Ovarian torsion', cat: 'BEN', icd10: 'N83.5', cm: 'N83.51x (side)' },
    { name: 'Benign ovarian tumour (e.g. dermoid, serous / mucinous cystadenoma)', cat: 'BEN', icd10: 'D27', cm: 'D27.0 right / D27.1 left / D27.9 unspecified' },
    { name: "Bartholin's cyst", cat: 'BEN', icd10: 'N75.0' },
    { name: "Bartholin's abscess", cat: 'BEN', icd10: 'N75.1' },
    /* Genital tract infection */
    { name: 'Pelvic inflammatory disease (PID)', cat: 'INF', icd10: 'N73.9' },
    { name: 'Bacterial vaginosis', cat: 'INF', icd10: 'N76.0', cm: 'same (coded as acute vaginitis; see Open questions)' },
    { name: 'Vulvovaginal candidiasis', cat: 'INF', icd10: 'B37.3', cm: 'B37.31 acute / B37.32 chronic (CM split from FY2023)' },
    { name: 'Trichomonal vaginitis', cat: 'INF', icd10: 'A59.0', cm: 'A59.01 (trichomonal vulvovaginitis)' },
    /* Pelvic floor & urogynaecology */
    { name: 'Uterovaginal prolapse, incomplete', cat: 'PF', icd10: 'N81.2' },
    { name: 'Uterovaginal prolapse, complete (procidentia)', cat: 'PF', icd10: 'N81.3' },
    { name: 'Cystocele', cat: 'PF', icd10: 'N81.1', cm: 'N81.10 (N81.11 midline, N81.12 lateral)' },
    { name: 'Stress urinary incontinence', cat: 'PF', icd10: 'N39.3' },
    /* Oncology & pre-invasive */
    { name: 'CIN 1 (mild dysplasia)', cat: 'ONC', icd10: 'N87.0' },
    { name: 'CIN 3 / carcinoma in situ of cervix', cat: 'ONC', icd10: 'D06.9' },
    { name: 'Endometrial hyperplasia without atypia', cat: 'ONC', icd10: 'N85.0', cm: 'N85.01 (benign) / N85.00 (unspecified)' },
    { name: 'Atypical endometrial hyperplasia (EIN)', cat: 'ONC', icd10: 'N85.1', cm: 'N85.02 (CM has no N85.1; WHO N85.1 = adenomatous / atypical hyperplasia: see Open questions)' },
    { name: 'Carcinoma cervix', cat: 'ONC', icd10: 'C53.9' },
    { name: 'Carcinoma endometrium', cat: 'ONC', icd10: 'C54.1' },
    { name: 'Carcinoma ovary', cat: 'ONC', icd10: 'C56', cm: 'C56.1 right / C56.2 left / C56.3 bilateral / C56.9 unspecified' },
    { name: 'Gestational trophoblastic neoplasia (choriocarcinoma)', cat: 'ONC', icd10: 'C58' }
  ],

  /* Usual turnaround in days (0 = same day). Typical teaching-hospital values; each unit edits its own. */
  investigations: [
    { name: 'ANC profile (CBC, blood group & Rh, RBS, HIV, HBsAg, VDRL/RPR, urine R/M)', days: 1 },
    { name: 'CBC / haemoglobin', days: 0 }, { name: 'Blood group & Rh typing', days: 0 },
    { name: 'Indirect Coombs test (ICT) with titre', days: 1 }, { name: 'Direct Coombs test (cord blood)', days: 1 },
    { name: 'Kleihauer-Betke test (fetomaternal haemorrhage)', days: 1 },
    { name: 'OGTT 75 g single-step, 2-h value (DIPSI / MoHFW)', days: 0 }, { name: 'OGTT 75 g, fasting / 1 h / 2 h (IADPSG)', days: 0 },
    { name: 'HbA1c', days: 1 }, { name: 'TSH (± free T4)', days: 1 }, { name: 'Serum ferritin', days: 1 },
    { name: 'HPLC / Hb electrophoresis (thalassaemia screen)', days: 3 },
    { name: 'HIV / HBsAg / VDRL (RPR) / anti-HCV', days: 1 }, { name: 'Point-of-care HIV & syphilis test', days: 0 },
    { name: 'Urine routine & microscopy', days: 0 }, { name: 'Urine culture & sensitivity', days: 3 },
    { name: 'Urine dipstick for protein', days: 0 }, { name: 'Urine protein:creatinine ratio', days: 1 },
    { name: 'PIH profile (CBC + platelets, LFT, RFT, uric acid, LDH, urine protein)', days: 0 },
    { name: 'Coagulation profile (PT/INR, aPTT, fibrinogen)', days: 0 }, { name: 'Peripheral smear (haemolysis, schistocytes)', days: 0 },
    { name: 'Urine pregnancy test', days: 0 }, { name: 'Serum β-hCG, quantitative (repeat after 48 h)', days: 0 },
    { name: 'Dating scan (CRL, first trimester)', days: 0 }, { name: 'NT scan (11+0 to 13+6 weeks)', days: 0 },
    { name: 'First-trimester combined screening (NT + PAPP-A + free β-hCG)', days: 3 }, { name: 'Quadruple marker test', days: 3 },
    { name: 'Anomaly scan (18–22 weeks)', days: 0 }, { name: 'Fetal echocardiography', days: 1 },
    { name: 'Growth scan with umbilical artery / MCA Doppler', days: 0 }, { name: 'NST / CTG', days: 0 },
    { name: 'Biophysical profile (BPP)', days: 0 }, { name: 'Vaginal swab for group B streptococcus (culture)', days: 3 },
    { name: 'High vaginal swab culture', days: 3 }, { name: 'Wet mount / KOH / Gram stain (Nugent / Amsel)', days: 0 },
    { name: 'Cervical / vaginal NAAT for chlamydia and gonorrhoea', days: 3 },
    { name: 'Pap smear (conventional cytology)', days: 7 }, { name: 'Liquid-based cytology (LBC)', days: 7 },
    { name: 'HPV DNA test', days: 7 }, { name: 'VIA / VILI', days: 0 }, { name: 'Colposcopy ± directed biopsy (histology)', days: 7 },
    { name: 'Endometrial biopsy / curettage (histopathology)', days: 7 }, { name: 'Histopathology of products of conception', days: 7 },
    { name: 'Histopathology of hysterectomy / ovarian specimen', days: 7 },
    { name: 'CA-125', days: 1 }, { name: 'Germ-cell tumour markers (AFP, LDH, β-hCG)', days: 2 },
    { name: 'Day 2–3 FSH / LH / oestradiol', days: 1 }, { name: 'Serum prolactin', days: 1 }, { name: 'AMH', days: 2 },
    { name: 'Semen analysis (WHO 2021 manual)', days: 1 }, { name: 'Hysterosalpingography (HSG)', days: 0 },
    { name: 'Transvaginal ultrasound (TVS)', days: 0 }, { name: 'MRI pelvis', days: 2 }
  ],

  /* Adult / pregnancy doses. Shape follows SURG_DATA.formulary: kg/per/max only where the adult dose itself is
     weight-based in mg (drugDose() caps kg × weight at `max`). maxPer: 'dose' | 'day' | 'total'.
     Microgram-dosed drugs keep max = null (the dose and limit are in the text) to avoid unit confusion. */
  formulary: [
    /* Anaemia & supplements */
    { id: 'o_ifa', name: 'Iron + folic acid tablet (IFA)', cls: 'Oral iron', kg: null, per: '', max: null, maxPer: null,
      adult: 'Prophylaxis in pregnancy: 1 tablet (60 mg elemental iron + 500 micrograms folic acid) daily from 14–16 weeks for at least 180 days, and for 180 days after delivery. Treatment of mild / moderate anaemia: 2 tablets daily', notes: 'Take on an empty stomach or between meals with water or lemon juice; not with tea, coffee, milk or calcium tablets. Black stools are expected.', monitor: 'Hb after 4 weeks of treatment',
      src: 'MoHFW Anemia Mukt Bharat operational guidelines 2018 (I-NIPI); WHO Recommendations on antenatal care for a positive pregnancy experience 2016 (30–60 mg elemental iron + 400 micrograms folic acid daily)' },
    { id: 'o_ironsuc', name: 'Iron sucrose (IV)', cls: 'Parenteral iron', kg: null, per: '', max: 200, maxPer: 'dose',
      adult: '200 mg in 100 mL 0.9% saline IV over 15–30 min, on alternate days; total dose from the iron-deficit calculator (Ganzoni). Not in the first trimester', notes: 'For moderate / severe anaemia in the 2nd and 3rd trimester or oral iron intolerance. Resuscitation equipment at hand; observe for 30 min.', monitor: 'Hypersensitivity, BP during infusion; Hb after 2–4 weeks',
      src: 'MoHFW Anemia Mukt Bharat operational guidelines 2018 (verify current IV iron protocol); BNF (current) for the 200 mg single-dose ceiling' },
    { id: 'o_fcm', name: 'Ferric carboxymaltose (IV)', cls: 'Parenteral iron', kg: [20, 20], per: 'mg/kg maximum single dose', max: 1000, maxPer: 'dose',
      adult: 'Up to 20 mg/kg (maximum 1000 mg) as a single IV infusion over at least 15 min; not more than 1000 mg in one week. Total dose by iron deficit. Not in the first trimester', notes: 'Observe for 30 min. Can cause hypophosphataemia, especially with repeat doses.', monitor: 'Hypersensitivity; serum phosphate if repeated; Hb after 3–4 weeks',
      src: 'BNF (current); MoHFW guidance on IV FCM in pregnancy under Anemia Mukt Bharat (verify edition — see Open questions)' },
    { id: 'o_fa', name: 'Folic acid (periconceptional)', cls: 'Vitamin', kg: null, per: '', max: null, maxPer: null,
      adult: '400 micrograms daily from at least 1 month before conception until 12 weeks. High risk (previous NTD-affected pregnancy, antiepileptic drugs, diabetes, BMI ≥ 30): 5 mg daily', notes: 'In India the IFA tablet (500 micrograms) continues it after the first trimester.', monitor: '',
      src: 'WHO Recommendations on antenatal care 2016; NICE PH11 Maternal and child nutrition (2008, updated 2014) and BNF for the 5 mg high-risk dose' },
    { id: 'o_ca', name: 'Calcium (elemental) supplementation', cls: 'Mineral supplement', kg: null, per: '', max: null, maxPer: null,
      adult: 'MoHFW: 500 mg elemental calcium twice daily (1 g/day) from 14 weeks to 6 months after delivery. WHO: 1.5–2.0 g elemental calcium/day in divided doses from 20 weeks where dietary calcium is low', notes: 'Give at least 2 h apart from iron tablets.', monitor: '',
      src: 'MoHFW National guidelines for calcium supplementation during pregnancy and lactation 2014; WHO Guideline: calcium supplementation in pregnant women 2013 (dose differs — see Open questions)' },
    /* Hypertension */
    { id: 'o_asp', name: 'Aspirin, low dose (pre-eclampsia prophylaxis)', cls: 'Antiplatelet', kg: null, per: '', max: null, maxPer: null,
      adult: '75–150 mg once daily at night from 12 weeks (ideally before 16 weeks) until 36 weeks or birth, for women at high risk of pre-eclampsia', notes: 'ASPRE used 150 mg at night from 11–14 weeks to 36 weeks. Guidelines differ on dose (75, 81, 150 mg) and stop time.', monitor: 'Bleeding',
      src: 'NICE NG133 Hypertension in pregnancy (2019, updated 2023); Rolnik DL et al. N Engl J Med 2017;377:613-22 (ASPRE, PMID 28657417); ACOG Committee Opinion 743 (2018) — see Open questions' },
    { id: 'o_lab', name: 'Labetalol', cls: 'α/β-blocker', kg: null, per: '', max: 2400, maxPer: 'day',
      adult: 'Oral: 100 mg twice daily, increase as needed up to 2.4 g/day in 2–4 divided doses. Acute severe hypertension (≥ 160/110): 20 mg IV over 2 min, then 40 mg after 10 min, then 80 mg every 10 min to a cumulative 300 mg; or infusion 1–2 mg/min', notes: 'Avoid in asthma. Neonatal bradycardia / hypoglycaemia possible: inform paediatrician.', monitor: 'BP every 10–15 min during IV doses, HR',
      src: 'BNF (current) for oral dosing; ACOG Committee Opinion 767 (Obstet Gynecol 2019;133:e174-80, PMID 30575639) for the IV regimen; NICE NG133 (2019)' },
    { id: 'o_nif', name: 'Nifedipine', cls: 'Calcium-channel blocker', kg: null, per: '', max: null, maxPer: null,
      adult: 'Acute severe hypertension: immediate-release 10 mg orally; if BP still ≥ 160/110 after 20 min give 20 mg; repeat 20 mg after another 20 min, then switch drug. Maintenance: modified-release 10–40 mg twice daily (per product). Tocolysis: 20 mg orally, then 10–20 mg 3–4 times daily for up to 48 h', notes: 'Oral only — never sublingual or bitten capsules. Headache, flushing. Use with MgSO4 is accepted but watch for hypotension.', monitor: 'BP, HR; fetal heart rate',
      src: 'ACOG Committee Opinion 767 (2019, PMID 30575639) for acute dosing; NICE NG133 (2019) for maintenance; RCOG Green-top 1b Tocolysis for women in preterm labour (2011) and NICE NG25 (2015, updated 2022) for tocolysis' },
    { id: 'o_mdopa', name: 'Methyldopa', cls: 'Central α2-agonist', kg: null, per: '', max: 3000, maxPer: 'day',
      adult: '250 mg 2–3 times daily, increased every 2 days as needed; max 3 g/day', notes: 'Depression and sedation; stop within 2 days after birth and change to another drug (NICE).', monitor: 'BP; LFT (hepatitis), Coombs-positive haemolysis',
      src: 'BNF (current); NICE NG133 (2019)' },
    { id: 'o_hyd', name: 'Hydralazine (IV)', cls: 'Vasodilator', kg: null, per: '', max: null, maxPer: null,
      adult: 'Acute severe hypertension: 5 or 10 mg IV over 2 min; if BP still ≥ 160/110 after 20 min give 10 mg; if still high after 20 min switch to labetalol', notes: 'Maternal hypotension and fetal distress if BP falls fast. Consider up to 500 mL crystalloid before or with the first dose (NICE).', monitor: 'BP every 5–15 min, CTG',
      src: 'ACOG Committee Opinion 767 (2019, PMID 30575639); NICE NG133 (2019)' },
    { id: 'o_mgso4', name: 'Magnesium sulphate (pre-eclampsia / eclampsia)', cls: 'Anticonvulsant', kg: null, per: '', max: null, maxPer: null,
      adult: 'PRITCHARD (IM) regimen: loading 4 g of 20% solution IV over 5–10 min + 10 g of 50% solution deep IM (5 g in each buttock); maintenance 5 g of 50% deep IM every 4 h in alternate buttocks, for 24 h after delivery or the last fit (whichever is later). ZUSPAN (IV) regimen: loading 4 g IV over 5–15 min, then 1 g/h IV infusion for 24 h. Recurrent fit: further 2 g IV over 5 min', notes: 'Before each maintenance dose: respiratory rate ≥ 16/min, patellar reflexes present, urine output ≥ 30 mL/h (≥ 100 mL in 4 h). Antidote: calcium gluconate 1 g (10 mL of 10%) IV over 10 min.', monitor: 'RR, knee jerk, urine output (hourly), SpO2',
      src: 'WHO Recommendations for prevention and treatment of pre-eclampsia and eclampsia 2011; WHO Managing complications in pregnancy and childbirth (MCPC, 2nd ed 2017); MoHFW Guidance note on use of magnesium sulphate (verify edition)' },
    { id: 'o_cagluc', name: 'Calcium gluconate 10% (magnesium toxicity)', cls: 'Antidote', kg: null, per: '', max: null, maxPer: null,
      adult: '1 g (10 mL of 10%) IV slowly over 10 min if respiratory depression or arrest from magnesium', notes: 'Stop the magnesium infusion. Support breathing.', monitor: 'RR, ECG',
      src: 'WHO MCPC (2nd ed 2017)' },
    /* Labour & PPH */
    { id: 'o_oxy', name: 'Oxytocin', cls: 'Uterotonic', kg: null, per: '', max: null, maxPer: null,
      adult: 'PPH prevention (AMTSL): 10 IU IM (or slow IV) within 1 min of birth. PPH treatment: 10 IU IV slowly or IM, then 20 IU in 1 L crystalloid at 60 drops/min; maintenance 20 IU in 1 L at 40 drops/min. Induction / augmentation: low-dose infusion starting at 1–2 milliunits/min, increased by 1–2 milliunits/min every 30 min; usual max 20 milliunits/min (licensed max 32)', notes: 'No more than 3 L of oxytocin-containing IV fluid in 24 h (water intoxication). Stop if more than 4–5 contractions in 10 min or abnormal CTG.', monitor: 'Contractions, CTG, fluid balance, Na+',
      src: 'WHO Recommendations for the prevention and treatment of PPH 2012 (updated 2018); WHO MCPC (2017); NICE NG207 Inducing labour (2021) and BNF (current) for infusion rates — see Open questions for the max rate' },
    { id: 'o_carb', name: 'Carbetocin (heat-stable)', cls: 'Long-acting oxytocin analogue', kg: null, per: '', max: null, maxPer: null,
      adult: '100 micrograms IV (slowly over 1 min) or IM as a single dose immediately after birth, for PPH PREVENTION only', notes: 'Not for treatment of established PPH. Not for induction.', monitor: 'Uterine tone, blood loss, BP',
      src: 'WHO Recommendations: uterotonics for the prevention of PPH 2018' },
    { id: 'o_miso', name: 'Misoprostol', cls: 'Prostaglandin E1 analogue', kg: null, per: '', max: null, maxPer: null,
      adult: 'PPH prevention (no oxytocin): 600 micrograms orally. PPH treatment: 800 micrograms sublingually. Induction at term (live fetus): 25 micrograms orally every 2 h OR 25 micrograms vaginally every 6 h. Incomplete miscarriage < 14 weeks: 600 micrograms orally or 400 micrograms sublingually. Missed miscarriage < 14 weeks: 800 micrograms vaginally / sublingually / buccally, 1–2 days after mifepristone 200 mg. Medical abortion ≤ 12 weeks: 800 micrograms buccal / sublingual / vaginal 1–2 days after mifepristone 200 mg', notes: 'Shivering and fever common. Avoid for induction with a uterine scar. Medical abortion in India: within MTP Act limits (see Open questions).', monitor: 'Uterine hyperstimulation, CTG (induction); bleeding',
      src: 'WHO Recommendations for prevention and treatment of PPH 2012; WHO Recommendations on induction of labour 2022; WHO Abortion care guideline 2022; MTP (Amendment) Act 2021' },
    { id: 'o_pge2', name: 'Dinoprostone (PGE2) gel', cls: 'Prostaglandin E2', kg: null, per: '', max: null, maxPer: null,
      adult: 'Intracervical gel 0.5 mg, may be repeated every 6 h; max 1.5 mg (3 doses) in 24 h. Vaginal gel (NICE): 1 mg (2 mg in nulliparous women with unfavourable cervix), second dose of 1–2 mg after 6 h if needed; max 4 mg (3 mg in multiparous women)', notes: 'Do not start oxytocin within 6 h of the last dose. Caution with uterine scar.', monitor: 'CTG before and after, contractions',
      src: 'Product information (intracervical 0.5 mg gel); NICE NG207 Inducing labour (2021); BNF (current)' },
    { id: 'o_15m', name: 'Carboprost (15-methyl PGF2α)', cls: 'Prostaglandin F2α analogue', kg: null, per: '', max: null, maxPer: null,
      adult: 'Atonic PPH: 250 micrograms deep IM, repeated every 15 min if needed, to a maximum of 8 doses (2 mg)', notes: 'Contraindicated in asthma. Diarrhoea, vomiting, fever, bronchospasm.', monitor: 'Blood loss, SpO2, BP',
      src: 'RCOG Green-top 52 Prevention and management of PPH (BJOG 2017;124:e106-49, PMID 27981719); BNF (current)' },
    { id: 'o_mer', name: 'Methylergometrine (methylergonovine)', cls: 'Ergot alkaloid', kg: null, per: '', max: 1, maxPer: 'total',
      adult: 'PPH: 0.2 mg IM or slow IV; repeat 0.2 mg IM after 15 min if needed, then 0.2 mg IM or IV slowly every 4 h; maximum 5 doses (1 mg in total)', notes: 'Contraindicated in hypertension, pre-eclampsia, heart disease. Not with retained placenta.', monitor: 'BP',
      src: 'WHO MCPC (2nd ed 2017); RCOG Green-top 52 (PMID 27981719)' },
    { id: 'o_txapph', name: 'Tranexamic acid (PPH)', cls: 'Antifibrinolytic', kg: null, per: '', max: null, maxPer: null,
      adult: '1 g (100 mg/mL) IV over 10 min, as soon as PPH is diagnosed and within 3 h of birth; a second 1 g if bleeding continues after 30 min or restarts within 24 h', notes: 'Give with standard PPH care (uterotonics). No benefit if started more than 3 h after birth.', monitor: '',
      src: 'WOMAN trial (Lancet 2017;389:2105-16, PMID 28456509); WHO Recommendation on tranexamic acid for the treatment of PPH 2017' },
    /* Preterm birth & Rh */
    { id: 'o_beta', name: 'Betamethasone (antenatal corticosteroid)', cls: 'Corticosteroid', kg: null, per: '', max: null, maxPer: null,
      adult: '12 mg IM, 2 doses 24 h apart', notes: 'WHO 2022: 24+0 to 34+0 weeks when preterm birth is likely within 7 days, GA is accurate, no infection and adequate newborn care is available.', monitor: 'Blood glucose in diabetics',
      src: 'WHO Recommendations on antenatal corticosteroids for improving preterm birth outcomes 2022' },
    { id: 'o_dexa', name: 'Dexamethasone (antenatal corticosteroid)', cls: 'Corticosteroid', kg: null, per: '', max: null, maxPer: null,
      adult: '6 mg IM, 4 doses 12 h apart', notes: 'Used in the Indian public system (MoHFW). Same eligibility as betamethasone.', monitor: 'Blood glucose in diabetics',
      src: 'WHO ACS recommendations 2022; MoHFW Operational guidelines: use of antenatal corticosteroids in preterm labour 2014' },
    { id: 'o_antid', name: 'Anti-D immunoglobulin', cls: 'Immunoglobulin', kg: null, per: '', max: null, maxPer: null,
      adult: 'Rh-negative, non-sensitised woman. Routine antenatal: 1500 IU (300 micrograms) at 28 weeks, or 500 IU at 28 and 34 weeks. After birth of an Rh-positive baby: at least 500 IU within 72 h (dose by Kleihauer); 1500 IU (300 micrograms) is the common Indian practice. Sensitising events: before 12 weeks 250 IU; 12–20 weeks 250 IU; after 20 weeks 500 IU + Kleihauer', notes: 'Give IM (deltoid) within 72 h of the event. ICT before giving.', monitor: 'ICT / Kleihauer',
      src: 'BSH Guideline for the use of anti-D immunoglobulin (Qureshi et al., Transfus Med 2014); RCOG Green-top 22 (2011) — Indian dosing practice: see Open questions' },
    { id: 'o_prog', name: 'Progesterone, micronised vaginal', cls: 'Progestogen', kg: null, per: '', max: null, maxPer: null,
      adult: 'Threatened miscarriage with a previous miscarriage: 400 mg vaginally twice daily until 16 weeks. Preterm birth prevention (short cervix ≤ 25 mm at 16–24 weeks, or previous preterm birth): 200 mg vaginally at night until 34 weeks', notes: 'Luteal support in IVF follows unit protocol.', monitor: '',
      src: 'NICE NG126 Ectopic pregnancy and miscarriage (2019, updated 2023; PRISM trial); NICE NG25 Preterm labour and birth (2015, updated 2022)' },
    /* Diabetes */
    { id: 'o_ins', name: 'Insulin (GDM / diabetes in pregnancy)', cls: 'Insulin', kg: null, per: '', max: null, maxPer: null,
      adult: 'Dose individualised (basal and / or prandial human insulin or analogues), titrated every 2–3 days to targets: fasting < 95 mg/dL, 1-h post-meal < 140 mg/dL, 2-h post-meal < 120 mg/dL', notes: 'Start when targets are not met after 2 weeks of diet and exercise (MoHFW 2018). Hypoglycaemia teaching.', monitor: 'SMBG 4–7 times a day, hypoglycaemia',
      src: 'MoHFW National guidelines for diagnosis & management of GDM 2018; ACOG Practice Bulletin 190 (2018) for glucose targets' },
    { id: 'o_met', name: 'Metformin', cls: 'Biguanide', kg: null, per: '', max: 2000, maxPer: 'day',
      adult: '500 mg once daily with food, increase weekly in 500 mg steps; usual max 2 g/day in divided doses in pregnancy', notes: 'Crosses the placenta. Add insulin if targets not met. Some sources allow 2.5–3 g/day (verify).', monitor: 'Glucose, GI side effects, B12 on long use',
      src: 'NICE NG3 Diabetes in pregnancy (2015, updated 2020); BNF (current) — max in pregnancy: see Open questions' },
    /* Antibiotics */
    { id: 'o_cfz', name: 'Cefazolin (caesarean prophylaxis)', cls: 'Cephalosporin (1st gen)', kg: null, per: '', max: null, maxPer: null,
      adult: '2 g IV (3 g if weight ≥ 120 kg) within 60 min BEFORE skin incision; single dose', notes: 'Give before incision, not after cord clamping. Redose if surgery > 4 h or blood loss > 1500 mL.', monitor: 'Allergy history',
      src: 'ACOG Practice Bulletin 199 Use of prophylactic antibiotics in labor and delivery (2018); NICE NG192 Caesarean birth (2021)' },
    { id: 'o_azi', name: 'Azithromycin (adjunct, non-elective caesarean)', cls: 'Macrolide', kg: null, per: '', max: null, maxPer: null,
      adult: '500 mg IV over 1 h, before incision, added to cefazolin for caesarean in labour or after membrane rupture', notes: 'Reduced endometritis and wound infection in the C/SOAP trial.', monitor: '',
      src: 'Tita ATN et al. N Engl J Med 2016;375:1231-41 (C/SOAP, PMID 27682034); ACOG Practice Bulletin 199 (2018)' },
    { id: 'o_ery', name: 'Erythromycin (PPROM)', cls: 'Macrolide', kg: null, per: '', max: null, maxPer: null,
      adult: '250 mg orally every 6 h for 10 days or until established labour (whichever is sooner)', notes: 'Avoid co-amoxiclav in PPROM (necrotising enterocolitis).', monitor: '',
      src: 'NICE NG25 Preterm labour and birth (2015, updated 2022); RCOG Green-top 73 Care of women presenting with suspected PPROM (2019)' },
    { id: 'o_amp', name: 'Ampicillin (PPROM latency, US regimen)', cls: 'Penicillin', kg: null, per: '', max: null, maxPer: null,
      adult: 'Ampicillin 2 g IV every 6 h + erythromycin 250 mg IV every 6 h for 48 h, then amoxicillin 250 mg orally every 8 h + erythromycin 333 mg orally every 8 h for 5 days', notes: 'Alternative to the NICE erythromycin-only regimen. Choose one regimen per unit.', monitor: 'Allergy',
      src: 'ACOG Practice Bulletin 217 Prelabor rupture of membranes (2020)' },
    { id: 'o_bpen', name: 'Benzylpenicillin (intrapartum GBS prophylaxis)', cls: 'Penicillin', kg: null, per: '', max: null, maxPer: null,
      adult: '3 g IV as soon as possible after onset of labour, then 1.5 g IV every 4 h until birth', notes: 'Penicillin allergy: clindamycin 900 mg IV every 8 h (if sensitive).', monitor: 'Allergy',
      src: 'RCOG Green-top 36 Prevention of early-onset group B streptococcal disease (2017)' },
    { id: 'o_clot', name: 'Clotrimazole (vulvovaginal candidiasis)', cls: 'Imidazole antifungal', kg: null, per: '', max: null, maxPer: null,
      adult: 'Non-pregnant: 500 mg vaginal pessary once at night. Pregnancy: 100 mg vaginal pessary at night for 7 days (topical azole, 7-day course)', notes: 'Oral fluconazole avoided in pregnancy.', monitor: '',
      src: 'BNF (current); CDC Sexually Transmitted Infections Treatment Guidelines 2021 (7-day topical azole in pregnancy)' },
    { id: 'o_metro', name: 'Metronidazole (BV / trichomoniasis)', cls: 'Nitroimidazole', kg: null, per: '', max: null, maxPer: null,
      adult: 'Bacterial vaginosis: 500 mg orally twice daily for 7 days, or 0.75% gel 5 g vaginally once daily for 5 days. Trichomoniasis (women): 500 mg orally twice daily for 7 days (2 g single dose is an alternative); treat partner', notes: 'No alcohol during and for 48 h after. Safe in all trimesters at these doses (CDC 2021).', monitor: '',
      src: 'CDC Sexually Transmitted Infections Treatment Guidelines 2021; BNF (current)' },
    /* Gynaecology & fertility */
    { id: 'o_letro', name: 'Letrozole (ovulation induction)', cls: 'Aromatase inhibitor', kg: null, per: '', max: 7.5, maxPer: 'day',
      adult: '2.5 mg daily for 5 days from day 2–5 of the cycle (or after induced bleed); if no ovulation increase to 5 mg then 7.5 mg daily in later cycles', notes: 'First-line for anovulatory PCOS (ESHRE / ASRM 2023). Off-label for infertility in India (DCGI 2011 notice): document consent.', monitor: 'Follicle tracking (TVS), ovulation',
      src: 'Legro RS et al. N Engl J Med 2014;371:119-29 (PMID 25006718); International evidence-based guideline for PCOS 2023 (ESHRE / ASRM) — max dose and Indian licence status: see Open questions' },
    { id: 'o_cc', name: 'Clomiphene citrate', cls: 'Selective oestrogen-receptor modulator', kg: null, per: '', max: 150, maxPer: 'day',
      adult: '50 mg daily for 5 days starting on day 2–5 of the cycle; increase by 50 mg in later cycles if no ovulation, to max 150 mg/day. Usually not more than 6 cycles', notes: 'Multiple pregnancy risk; visual symptoms — stop.', monitor: 'Follicle tracking (TVS) at least in the first cycle',
      src: 'NICE CG156 Fertility problems (2013, updated 2017); BNF (current)' },
    { id: 'o_mife', name: 'Mifepristone', cls: 'Antiprogestogen', kg: null, per: '', max: null, maxPer: null,
      adult: '200 mg orally, followed 1–2 days later by misoprostol (medical abortion, missed miscarriage, IUFD per unit protocol)', notes: 'Medical abortion only within MTP Act limits and by an approved provider. Rule out ectopic pregnancy first.', monitor: 'Bleeding; confirm completion',
      src: 'WHO Abortion care guideline 2022; MTP (Amendment) Act 2021 and Rules' },
    { id: 'o_txahmb', name: 'Tranexamic acid (heavy menstrual bleeding)', cls: 'Antifibrinolytic', kg: null, per: '', max: 4000, maxPer: 'day',
      adult: '1 g orally three times daily (up to 1.5 g three or four times daily) for up to 4 days during menstruation; max 4 g/day', notes: 'Start at onset of heavy bleeding. Avoid with history of thromboembolism.', monitor: '',
      src: 'NICE NG88 Heavy menstrual bleeding (2018, updated 2021); BNF (current)' },
    { id: 'o_net', name: 'Norethisterone', cls: 'Progestogen', kg: null, per: '', max: null, maxPer: null,
      adult: 'To stop heavy bleeding: 5 mg three times daily for 10 days. To prevent heavy bleeding: 5 mg twice daily from day 19 to 26 of the cycle (cyclical: 5 mg three times daily from day 5 to 26)', notes: 'Not a contraceptive at these doses. VTE caution.', monitor: '',
      src: 'BNF (current); NICE NG88 (2018, updated 2021)' },
    { id: 'o_mpa', name: 'Medroxyprogesterone acetate (oral)', cls: 'Progestogen', kg: null, per: '', max: null, maxPer: null,
      adult: 'Dysfunctional uterine bleeding: 2.5–10 mg daily for 5–10 days starting on day 16–21 of the cycle, repeated for 2 cycles. Endometrial protection / hyperplasia: per unit protocol', notes: 'For hyperplasia without atypia the LNG-IUS is preferred (RCOG GTG 67).', monitor: '',
      src: 'BNF (current); RCOG / BSGE Green-top 67 Management of endometrial hyperplasia (2016)' },
    { id: 'o_coc', name: 'Combined oral contraceptive (EE 30 micrograms + levonorgestrel 150 micrograms)', cls: 'Hormonal contraceptive', kg: null, per: '', max: null, maxPer: null,
      adult: '1 tablet daily for 21 days, then 7 tablet-free (or placebo / iron) days', notes: 'Check WHO MEC: not in migraine with aura, smokers ≥ 35, < 21 days postpartum, breastfeeding < 6 months (MEC 4/3), VTE history.', monitor: 'BP before starting and yearly',
      src: 'WHO Medical eligibility criteria for contraceptive use, 5th ed 2015; WHO Family planning handbook 2018; MoHFW Reference manual for oral contraceptive pills 2016' },
    { id: 'o_lngec', name: 'Levonorgestrel emergency contraception', cls: 'Emergency contraceptive', kg: null, per: '', max: null, maxPer: null,
      adult: '1.5 mg single dose as soon as possible, within 72 h of unprotected sex (some effect up to 120 h)', notes: 'FSRH suggests 3 mg if BMI > 26 or weight > 70 kg (unlicensed); a copper IUD is the most effective option.', monitor: '',
      src: 'WHO Family planning handbook 2018; FSRH Emergency contraception guideline (2017, amended)' },
    { id: 'o_dmpa', name: 'DMPA (depot medroxyprogesterone acetate)', cls: 'Injectable contraceptive', kg: null, per: '', max: null, maxPer: null,
      adult: '150 mg deep IM every 3 months (12 weeks); repeat injection can be given up to 4 weeks late. (DMPA-SC 104 mg every 3 months)', notes: 'MoHFW Antara programme. Delay in return of fertility; bone density concern with long use in adolescents.', monitor: 'Bleeding pattern, weight',
      src: 'WHO Family planning handbook 2018; MoHFW Reference manual for injectable contraceptive (DMPA) 2016' },
    { id: 'o_mtx', name: 'Methotrexate (ectopic pregnancy, single-dose)', cls: 'Antimetabolite', kg: null, per: '', max: null, maxPer: null,
      adult: '50 mg/m² IM on day 1 (BSA from height and weight: see the methotrexate calculator). β-hCG on day 4 and day 7: if the fall between day 4 and 7 is < 15%, give a second dose', notes: 'Criteria: haemodynamically stable, no significant pain, unruptured mass < 35 mm, no fetal heartbeat, β-hCG < 1500 IU/L (NICE offers up to 5000 IU/L). No folate-containing supplements, NSAIDs or alcohol; avoid pregnancy for 3 months.', monitor: 'CBC, LFT, RFT before; β-hCG days 4 and 7 then weekly until negative',
      src: 'RCOG Green-top 21 Diagnosis and management of ectopic pregnancy (BJOG 2016;123:e15-55, PMID 27813249); NICE NG126 (2019, updated 2023); ACOG Practice Bulletin 193 (2018)' }
  ],

  /* Same shape as SCALE_LIBRARY in thesis-studio.js. No item text is bundled for any scale here. */
  thesisScales: [
    { id: 'epds', name: 'Edinburgh Postnatal Depression Scale (EPDS)', items: null, range: [0, 30], licence: 'free',
      licenceNote: 'Free to reproduce with full citation of the authors, title and source (Cox, Holden & Sagovsky 1987). Use a validated Hindi / Telugu translation and state the cut-off used.',
      source: 'Cox JL, Holden JM, Sagovsky R. Br J Psychiatry. 1987;150:782-6. PMID 3651732. doi:10.1192/bjp.150.6.782' },
    { id: 'popq', name: 'Pelvic Organ Prolapse Quantification (POP-Q)', items: null, range: null, licence: 'free',
      licenceNote: 'Published measurement system (ICS / AUGS / SGS); free to use with citation. Stages 0–IV from 9 points.',
      source: 'Bump RC et al. Am J Obstet Gynecol. 1996;175(1):10-7. PMID 8694033. doi:10.1016/s0002-9378(96)70243-0' },
    { id: 'pfdi20', name: 'Pelvic Floor Distress Inventory-20 (PFDI-20)', items: null, range: [0, 300], licence: 'verify',
      licenceNote: 'Widely used in trials; copyright status for research use not confirmed. Check with the developers before printing items. No items bundled.',
      source: 'Barber MD, Walters MD, Bump RC. Am J Obstet Gynecol. 2005;193(1):103-13. PMID 16021067. doi:10.1016/j.ajog.2004.12.025' },
    { id: 'pfiq7', name: 'Pelvic Floor Impact Questionnaire-7 (PFIQ-7)', items: null, range: [0, 300], licence: 'verify',
      licenceNote: 'As PFDI-20 (same paper). Check permission before use. No items bundled.',
      source: 'Barber MD, Walters MD, Bump RC. Am J Obstet Gynecol. 2005;193(1):103-13. PMID 16021067' },
    { id: 'iciqsf', name: 'ICIQ-UI Short Form', items: null, range: [0, 21], licence: 'permission needed',
      licenceNote: 'Register on iciq.net and accept the licence (free for non-commercial academic research); use official translations. No items bundled.',
      source: 'Avery K et al. Neurourol Urodyn. 2004;23(4):322-30. PMID 15227649. doi:10.1002/nau.20041' },
    { id: 'fsfi', name: 'Female Sexual Function Index (FSFI)', items: null, range: [2, 36], licence: 'verify',
      licenceNote: 'Copyright of the developers; terms for research use not confirmed here. Check before use. Sensitive topic: IEC approval and private administration. No items bundled.',
      source: 'Rosen R et al. J Sex Marital Ther. 2000;26(2):191-208. PMID 10782451. doi:10.1080/009262300278597' },
    { id: 'mrs', name: 'Menopause Rating Scale (MRS)', items: null, range: [0, 44], licence: 'verify',
      licenceNote: 'Reported as free to use (developers, Berlin); confirm current terms and use an official translation. No items bundled yet.',
      source: 'Heinemann K et al. Health Qual Life Outcomes. 2004;2:45. PMID 15345062. doi:10.1186/1477-7525-2-45' },
    { id: 'bishop', name: 'Bishop score (cervical favourability)', items: null, range: [0, 13], licence: 'free',
      licenceNote: 'Published score; free to use. Built as a calculator (OBG_CALC.Bishop).',
      source: 'Bishop EH. Obstet Gynecol. 1964;24:266-8. PMID 14199536' },
    { id: 'apgar', name: 'APGAR score', items: null, range: [0, 10], licence: 'free',
      licenceNote: 'Published score; free to use. Built as a calculator (OBG_CALC.APGAR).',
      source: 'Apgar V. Curr Res Anesth Analg. 1953;32(4):260-7. PMID 13083014' },
    { id: 'vas', name: 'Visual Analogue Scale (VAS) for pain', items: null, range: [0, 100], licence: 'free',
      licenceNote: 'Free; a 100 mm line. State the anchors and whether you use mm or cm.',
      source: 'Hawker GA et al. Arthritis Care Res (Hoboken). 2011;63 Suppl 11:S240-52. PMID 22588748' },
    { id: 'nrs', name: 'Numeric Rating Scale (NRS 0–10) for pain', items: null, range: [0, 10], licence: 'free',
      licenceNote: 'Free to use.',
      source: 'Hawker GA et al. Arthritis Care Res (Hoboken). 2011;63 Suppl 11:S240-52. PMID 22588748' },
    { id: 'whoqolbref', name: 'WHOQOL-BREF', items: null, range: [0, 100], licence: 'permission needed',
      licenceNote: 'WHO instrument: free of charge but WHO asks users to request permission / register; use the official Indian-language version. No items bundled.',
      source: 'The WHOQOL Group. Psychol Med. 1998;28(3):551-8. PMID 9626712. doi:10.1017/s0033291798006667' },
    { id: 'pcosq', name: 'PCOS Health-Related Quality of Life Questionnaire (PCOSQ)', items: null, range: null, licence: 'permission needed',
      licenceNote: 'Copyrighted (McMaster University developers). Ask permission before use. No items bundled.',
      source: 'Cronin L et al. J Clin Endocrinol Metab. 1998;83(6):1976-87. PMID 9626128. doi:10.1210/jcem.83.6.4990' },
    { id: 'ehp30', name: 'Endometriosis Health Profile-30 (EHP-30)', items: null, range: [0, 100], licence: 'permission needed',
      licenceNote: 'Licensed (University of Oxford, via Oxford University Innovation). A licence is needed even for academic use. No items bundled.',
      source: 'Jones G et al. Obstet Gynecol. 2001;98(2):258-64. PMID 11506842. doi:10.1016/s0029-7844(01)01433-8' },
    { id: 'menqol', name: 'Menopause-Specific Quality of Life (MENQOL)', items: null, range: null, licence: 'permission needed',
      licenceNote: 'Copyrighted; permission from the copyright holder is needed. No items bundled.',
      source: 'Hilditch JR et al. Maturitas. 1996;24(3):161-75. PMID 8844630. doi:10.1016/s0378-5122(96)82006-8' },
    { id: 'ufsqol', name: 'Uterine Fibroid Symptom and QoL questionnaire (UFS-QOL)', items: null, range: [0, 100], licence: 'verify',
      licenceNote: 'Copyrighted by the developers; check licence terms for research use before printing items. No items bundled.',
      source: 'Spies JB et al. Obstet Gynecol. 2002;99(2):290-300. PMID 11814511. doi:10.1016/s0029-7844(01)01702-1' }
  ],

  /* Patient messages. English only for now: Hindi and Telugu to be written and checked by a native speaker. */
  templates: [
    { id: 'obg_anc', title: 'Antenatal check-up reminder',
      en: `Dear {name}, your next antenatal check-up is on {date}.
• Bring your Mother and Child Protection (MCP) card and all reports.
• Keep taking your iron-folic acid and calcium tablets every day.
• Eat a balanced diet with green vegetables, pulses, milk and fruit; rest on your left side.
• You should have at least 4 check-ups (WHO advises 8 contacts) during pregnancy.
Come AT ONCE, without waiting for this date, if you have any danger sign: bleeding, severe headache, blurred vision, fits, high fever, leaking of water, or the baby moving less.
— Dept. of Obstetrics & Gynaecology`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'WHO Recommendations on antenatal care for a positive pregnancy experience 2016 (8 contacts); MoHFW Mother and Child Protection card (2018) / PMSMA guidance' },
    { id: 'obg_danger', title: 'Danger signs in pregnancy',
      en: `Dear {name}, go to the hospital IMMEDIATELY (day or night) if you have:
• Bleeding from the vagina
• Severe headache, blurred vision, or swelling of face and hands
• Fits (convulsions) or fainting
• Fever, or foul-smelling discharge
• Severe pain in the abdomen
• Water leaking from the vagina
• Baby moving less than usual or not moving
• Fast or difficult breathing
Free ambulance: dial 108 / 102.
— Dept. of Obstetrics & Gynaecology`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'WHO Pregnancy, childbirth, postpartum and newborn care: a guide for essential practice (3rd ed 2015) — danger signs; MoHFW MCP card (2018) — verify the ambulance numbers for your state' },
    { id: 'obg_pnc', title: 'After delivery: care for mother',
      en: `Dear {name}, congratulations. After delivery:
• Breastfeed your baby within 1 hour and then on demand, only breast milk for 6 months.
• Continue iron-folic acid and calcium tablets for 6 months.
• Keep the perineum clean; change pads often; wash hands before and after.
• Eat well and drink plenty of water.
• Talk to us about family planning before you leave.
• Postnatal visits: {date}.
Come AT ONCE if: heavy bleeding (soaking a pad in an hour), fever, foul-smelling discharge, severe headache or fits, pain or swelling in one leg, breathlessness, painful red breast, or you feel very low or think of harming yourself.
— Dept. of Obstetrics & Gynaecology`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'WHO Recommendations on maternal and newborn care for a positive postnatal experience 2022; MoHFW Home-Based Newborn Care / MCP card (2018)' },
    { id: 'obg_lscs', title: 'After caesarean section',
      en: `Dear {name}, after your caesarean operation:
• Walk a little several times a day from the first day; this prevents clots in the legs.
• Keep the wound clean and dry. Stitches / clips removal: {date}.
• Do not lift heavy weights for about 6 weeks. You can do light housework when comfortable.
• Breastfeed as usual; ask for help with positions that do not press on the wound.
• Take pain tablets and iron tablets as advised.
• Ask us about the gap before the next pregnancy and the type of delivery next time.
Come AT ONCE if: fever, the wound becomes red, swollen, painful or discharges pus, heavy vaginal bleeding, pain or swelling in one leg, chest pain or breathlessness, or difficulty passing urine.
— Dept. of Obstetrics & Gynaecology`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'NICE NG192 Caesarean birth (2021) — recovery and information sections; NICE NG194 Postnatal care (2021) for warning symptoms' },
    { id: 'obg_iron', title: 'How to take iron tablets',
      en: `Dear {name}, about your iron tablets:
• Take 1 tablet every day (or as advised) with water or lemon water, 1 hour before a meal or at bedtime.
• Do NOT take it with tea, coffee, milk or the calcium tablet; keep a 2-hour gap.
• Black stools are normal with iron. Constipation: drink more water, eat fruit and vegetables.
• If you feel sick, take it after food or at night rather than stopping.
• Eat iron-rich foods: green leafy vegetables, jaggery, pulses, dates, meat or eggs if you eat them.
• Keep tablets away from children.
Next Hb test: {date}.
— Dept. of Obstetrics & Gynaecology`,
      hi: '', te: '', translation: 'pending: native speaker / IEC check',
      src: 'MoHFW Anemia Mukt Bharat operational guidelines 2018 (IEC messages); WHO ANC recommendations 2016' }
  ],

  /* Reference classifications for the labour-room / OT log. items: {id, label, desc}. */
  classifications: {
    robson: {
      name: 'Robson Ten-Group Classification System (caesarean audit)',
      src: 'WHO. Robson Classification: Implementation Manual. Geneva: World Health Organization; 2017. Robson MS. Fetal Matern Med Rev 2001;12:23-39. Built as a calculator (OBG_CALC.Robson)',
      items: [
        { id: '1', label: 'Group 1', desc: 'Nulliparous, single cephalic, ≥ 37 weeks, spontaneous labour' },
        { id: '2', label: 'Group 2', desc: 'Nulliparous, single cephalic, ≥ 37 weeks, induced labour (2a) or caesarean before labour (2b)' },
        { id: '3', label: 'Group 3', desc: 'Multiparous without a previous uterine scar, single cephalic, ≥ 37 weeks, spontaneous labour' },
        { id: '4', label: 'Group 4', desc: 'Multiparous without a previous uterine scar, single cephalic, ≥ 37 weeks, induced labour (4a) or caesarean before labour (4b)' },
        { id: '5', label: 'Group 5', desc: 'All multiparous with at least one previous uterine scar, single cephalic, ≥ 37 weeks (5.1 one scar, 5.2 two or more)' },
        { id: '6', label: 'Group 6', desc: 'All nulliparous with a single breech' },
        { id: '7', label: 'Group 7', desc: 'All multiparous with a single breech, including previous uterine scar' },
        { id: '8', label: 'Group 8', desc: 'All multiple pregnancies, including previous uterine scar' },
        { id: '9', label: 'Group 9', desc: 'All women with a single pregnancy in transverse or oblique lie, including previous uterine scar' },
        { id: '10', label: 'Group 10', desc: 'All single cephalic < 37 weeks, including previous uterine scar' }
      ]
    },
    tear: {
      name: 'Perineal tear classification (incl. obstetric anal sphincter injury)',
      src: 'RCOG Green-top Guideline 29: The management of third- and fourth-degree perineal tears (2015) — Sultan classification',
      items: [
        { id: '1', label: 'First degree', desc: 'Injury to perineal skin and / or vaginal mucosa only' },
        { id: '2', label: 'Second degree', desc: 'Injury to perineum involving perineal muscles but not the anal sphincter' },
        { id: '3a', label: 'Third degree 3a', desc: 'Less than 50% of external anal sphincter (EAS) thickness torn' },
        { id: '3b', label: 'Third degree 3b', desc: 'More than 50% of EAS thickness torn' },
        { id: '3c', label: 'Third degree 3c', desc: 'Both EAS and internal anal sphincter (IAS) torn' },
        { id: '4', label: 'Fourth degree', desc: 'Injury to the anal sphincter complex (EAS and IAS) and the anorectal mucosa' }
      ],
      suffix: { id: 'BH', label: 'Rectal buttonhole', desc: 'Tear of the rectal mucosa with an intact anal sphincter: not a fourth-degree tear; record separately' }
    },
    pphStage: {
      name: 'Postpartum haemorrhage severity (by blood loss)',
      src: 'RCOG Green-top Guideline 52: Prevention and management of postpartum haemorrhage (BJOG 2017;124:e106-49, PMID 27981719). Primary PPH = loss of ≥ 500 mL within 24 h of birth',
      items: [
        { id: 'none', label: 'Not PPH (< 500 mL)', desc: 'Blood loss below 500 mL — still act on clinical signs of shock' },
        { id: 'minor', label: 'Minor PPH (500–1000 mL)', desc: 'Blood loss 500–1000 mL without clinical shock' },
        { id: 'moderate', label: 'Major PPH, moderate (1001–2000 mL)', desc: 'Blood loss more than 1000 mL and up to 2000 mL' },
        { id: 'severe', label: 'Major PPH, severe (> 2000 mL)', desc: 'Blood loss more than 2000 mL, or continuing bleeding / clinical shock' }
      ]
    },
    csUrgency: {
      name: 'Urgency of caesarean section (Lucas / NICE four categories)',
      src: 'Lucas DN et al. Urgency of caesarean section: a new classification. J R Soc Med 2000;93:346-50 (PMID 10928020); NICE NG192 Caesarean birth (2021): category 1 within 30 min and category 2 within 75 min of the decision as audit standards',
      items: [
        { id: '1', label: 'Category 1', desc: 'Immediate threat to the life of the woman or fetus (e.g. abruption, cord prolapse, uterine rupture, fetal bradycardia). Aim: within 30 min of decision' },
        { id: '2', label: 'Category 2', desc: 'Maternal or fetal compromise that is not immediately life-threatening. Aim: within 75 min of decision' },
        { id: '3', label: 'Category 3', desc: 'No maternal or fetal compromise but needs early delivery' },
        { id: '4', label: 'Category 4', desc: 'Delivery timed to suit the woman and the maternity team (elective)' }
      ]
    },
    figo_aub: {
      name: 'FIGO PALM-COEIN classification of causes of abnormal uterine bleeding',
      src: 'Munro MG et al. Int J Gynaecol Obstet 2011;113:3-13 (PMID 21345435); 2018 revision: Munro MG et al. Int J Gynaecol Obstet 2018;143:393-408 (PMID 30198563)',
      items: [
        { id: 'P', label: 'AUB-P Polyp', desc: 'Endometrial or endocervical polyp' },
        { id: 'A', label: 'AUB-A Adenomyosis', desc: 'Adenomyosis (by imaging criteria)' },
        { id: 'L', label: 'AUB-L Leiomyoma', desc: 'Fibroid: submucous (L-SM) or other (L-O); FIGO subtypes 0–8' },
        { id: 'M', label: 'AUB-M Malignancy & hyperplasia', desc: 'Premalignant (atypical hyperplasia) or malignant lesion' },
        { id: 'C', label: 'AUB-C Coagulopathy', desc: 'Systemic disorder of haemostasis (e.g. von Willebrand disease)' },
        { id: 'O', label: 'AUB-O Ovulatory dysfunction', desc: 'Anovulation / oligo-ovulation (e.g. PCOS, thyroid, hyperprolactinaemia, extremes of reproductive age)' },
        { id: 'E', label: 'AUB-E Endometrial', desc: 'Primary endometrial disorder (disturbed local haemostasis, endometritis)' },
        { id: 'I', label: 'AUB-I Iatrogenic', desc: 'Medicines or devices (e.g. hormones, anticoagulants, IUD). 2018: anticoagulants moved here from C' },
        { id: 'N', label: 'AUB-N Not otherwise classified', desc: 'Rare or poorly defined causes (e.g. AV malformation, isthmocele / niche)' }
      ]
    },
    mode: {
      name: 'Mode of delivery',
      src: 'Labour-room register categories (MoHFW HMIS delivery reporting); instrumental birth definitions per RCOG Green-top 26 Assisted vaginal birth (2020)',
      items: [
        { id: 'svd', label: 'Spontaneous vaginal delivery', desc: 'Normal vertex vaginal birth without instruments (with or without episiotomy)' },
        { id: 'vbac', label: 'VBAC', desc: 'Vaginal birth after a previous caesarean (record instruments, if used, as well)' },
        { id: 'vacuum', label: 'Assisted vaginal: vacuum', desc: 'Ventouse / vacuum-assisted birth' },
        { id: 'forceps', label: 'Assisted vaginal: forceps', desc: 'Outlet, low or mid-cavity forceps' },
        { id: 'breech', label: 'Assisted vaginal breech', desc: 'Vaginal breech delivery' },
        { id: 'lscs_el', label: 'LSCS – elective', desc: 'Planned caesarean before labour (urgency category 4)' },
        { id: 'lscs_em', label: 'LSCS – emergency', desc: 'Unplanned caesarean (urgency category 1–3)' }
      ]
    }
  }
};

if (typeof module !== 'undefined') module.exports = { OBG_DATA };
