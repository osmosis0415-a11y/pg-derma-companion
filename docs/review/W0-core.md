# W0 Core: compliance rules review

**For:** Sriram. **Files:** `web/src/depts/compliance.js` (rules as data and helpers) and `web/test/compliance.test.js` (44 checks, all passing).

**Status meanings**
- **cited**: I read the rule text in the source named. Some clause numbers come from a university's scanned copy of the gazette, so check those against the gazette itself.
- **verify with curriculum**: I could not confirm this against the official document. Please check it.

Nothing here is marked Verified. Only you mark items Verified, in the tracker.

---

## 1. NMC: PGMER-2023 (MD/MS)

Source: NMC Post-Graduate Medical Education Regulations, 2023. Gazette notification F. No. CDN-19012/5/2023-Coord-NMC, dated 29 Dec 2023. I read it through a university's reproduction of the gazette, because nmc.org.in could not be reached from the build machine.

| Rule | How the app will handle it | Source | Status |
|---|---|---|---|
| Dynamic e-logbook, updated weekly. The guide assesses and authenticates it (the copy I read says "monthly"). | Weekly logbook. Each week shows empty, pending sign-off, or signed (locked). Locking a signed entry is an app rule, not a regulation. | PGMER-2023 cl. 5.2(vii) | cited (check clause no.) |
| Procedure role: Performed / Assisted / Observed | Every procedure carries one role tag. MS packs log every surgical procedure. The regulation only says "assisted or done independently", so the three-way tag is our convention. | PGMER-2023 cl. 5.2(vii) | verify |
| Competency-based training per specialty curriculum | Competency tracker per department | NMC PG curricula page | cited |
| District Residency Programme: 3 months, in the 3rd, 4th or 5th semester, at a District Hospital (public, at least 50 beds) or in the District Health System. A PG institution or super-speciality hospital does not count. Satisfactory completion is essential before the final exam. | DRP card with posting dates, an overlap-safe day count against 90, and a flag if incomplete | PGMER-2023, DRP clause | cited (clause no. to verify) |
| 80% attendance to appear in the exam. Leave: 20 days paid leave a year, plus 5 days academic leave, plus a weekly holiday subject to exigencies. Excess leave extends the course. | Attendance meter, leave counter, and a weekly-off reminder | PGMER-2023 cl. 5.5 | cited |
| Thesis is compulsory. Submit it at least 6 months before the exam. | Thesis timeline: submission date = exam date minus 6 months | PGMER-2023 cl. 5.2(iv); MD DVL guideline | cited |
| Protocol and ethics committee deadline | The user enters the date their university sets ("as per your university") | Not in the PGMER text I read | verify |
| Online Research Methodology course, 1st year. Required to appear in the exam. | Required-courses checklist | PGMER-2023 cl. 5.2(xi) | cited, **mandated** |
| Ethics course incl. GCP/GLP, 1st year. Required to appear in the exam. | Required-courses checklist | PGMER-2023 cl. 5.2(xii) | cited, **mandated** |
| BCLS + ACLS, 1st year. Required to appear in the exam. | Required-courses checklist | PGMER-2023 cl. 5.2(xiii) | cited, **mandated** |
| At least one of: a poster at a national/zonal/state conference, a podium presentation, or a first-author paper published or accepted | Academic log ticks "exam eligibility" once one is recorded | PGMER-2023 cl. 5.2(x) | cited |
| Academic activity log. The MD DVL guideline asks for at least 5 case presentations and at least 4 journal presentations a year. | Academic log with counts per year | MD DVL guideline | verify |
| Formative assessment is run by the college; the summative exam by the university | Formative assessment log (format as per your university) | PGMER-2023 cl. 8.1 | cited |
| Certified logbook as an exam-eligibility condition | Eligibility checklist | Not confirmed in the text I read | verify |

Other courses such as BLS-only, infection control or NABH training are **college-dependent**. The app lists them as optional.

## 2. NDC: MDS

The National Dental Commission replaced the DCI when the NDC Act, 2023 came into force on **19 Mar 2026**. That date comes from press reports; I still need the gazette reference. For MDS, the DCI's MDS Course Regulations, 2017 still apply.

| Rule | How the app will handle it | Source | Status |
|---|---|---|---|
| 80% attendance in each academic year. NDC circulars (2026) say a student with biometric attendance below 80% cannot appear in the exam. | Attendance meter per year, with the same bands as NMC | MDS Regs 2017, Reg 18(a)(i); NDC circulars, Jul and Sep 2026 | cited |
| Work diary and log book (Annexure-I), certified by the HoD | Logbook with HoD sign-off, then lock | MDS Regs 2017, Reg 18(a)(iii) | cited |
| Case quota per specialty | Quota counters per specialty pack | Specialty syllabus (not read) | verify |
| Basic Course in Biomedical Research (BCBR): for students admitted from 2026-27. Register within 3 months of admission and finish before synopsis submission. The certificate is needed for the 1st-year MDS university exam. | Required-courses checklist | NDC UG-PG Dental Education Board circular, Jul/Aug 2026 (number to verify) | cited |
| Dissertation: 4 copies, at least 6 months before the exam. Acceptance is needed before the written exam. | Dissertation timeline | MDS Regs 2017, Reg 18(c) | cited |
| Synopsis deadline and library dissertation | Dates as per your university | Not found | verify |
| **No DRP for MDS** | DRP card hidden for NDC packs | Nothing found in the MDS 2017 regulations or the NDC circulars I read | verify |

## 3. MD DVL competencies

Source: *NMC Guidelines for Competency Based Training Programme for MD Dermatology, Venereology and Leprosy*. I read the text through a secondary reproduction because the official PDF was unreachable, so I have no page numbers. **Every item is marked verify.**

The guideline uses only one level, "perform independently", for lab and dermatosurgery skills. It does not have Performed / Assisted / Observed levels.

| ID | Domain | Competency | Level |
|---|---|---|---|
| dvl-c1–c22 | Cognitive | Skin structure and ultrastructure; pathologic patterns; dermatopathology stains, IF and IP; microbiology; papulosquamous and VB disorders; appendages; dermal inflammatory and neoplastic disorders; nutritional, metabolic and heritable disorders; topical and systemic therapy; drug reactions; systemic disease in skin; STD/HIV; leprosy; emergencies; fluids and transfusion; cutaneous malignancy; ECG, CXR and lab reports; lasers; research methodology; self-directed learning and EBM; uncommon diseases | — |
| dvl-p1 | Psychomotor | BLS | independent |
| dvl-p2 | Psychomotor | History, examination and management in DVL | independent |
| dvl-p3 | Psychomotor | Emergencies: angioedema, SJS/TEN, pemphigus, drug reaction, necrotic ENL | independent |
| dvl-p4 | Psychomotor | KOH, Gram, Giemsa, AFB, Wood's lamp | independent |
| dvl-p5 | Psychomotor | Dermatopathology of common diseases | independent |
| dvl-p6 | Psychomotor | Incisions, sutures | independent |
| dvl-p7 | Psychomotor | Skin and nail biopsy | independent |
| dvl-p8 | Psychomotor | Chemical peels, manual dermabrasion, punch grafting, dressing | independent |
| dvl-p9 | Psychomotor | Cryosurgery, nail surgery, acne surgery | independent |
| dvl-p10 | Psychomotor | Chemical cautery, cryotherapy, patch/photopatch test, slit-skin and tissue smears | independent |
| dvl-p11 | Psychomotor | DGI, Gram stain, bubo aspiration | not stated |
| dvl-p12 | Psychomotor | Syndromic STD management | not stated |
| dvl-p13 | Psychomotor | AFB smear; lepra reactions | not stated |
| dvl-p14 | Psychomotor | Medicine posting, 2–4 weeks | posting |
| dvl-a1–a11 | Affective | Self-awareness; discipline; initiative; integrity; interpersonal skills and leadership; confidentiality; determinants of health; empathy; communication and counselling; teamwork; ethics and patients' rights | — |

The full wording of every item is in `COMPETENCIES.derma`.

## 4. Helper thresholds, with worked examples

| Helper | Rule | Example → result |
|---|---|---|
| `attendancePct(p, w)` | p ÷ w × 100, to 1 decimal. Days present are capped at working days. Returns null when there are 0 working days or the input is blank or not a number. | 2 of 3 → 66.7. 80 of 100 → 80. 0 of 0 → null |
| `attendanceStatus(pct)` | ok ≥ 85; warn from 80 up to 84.9; below < 80 | 80 → **warn** (eligible, but no margin). 79.9 → below. 85 → ok. null → warn |
| `drpProgress(postings)` | Inclusive days. Overlapping ranges are merged; reversed or invalid ranges are ignored. 3 months counts as **90 days** (calendar months give 89–92; the DRP Coordinator's certificate decides). | 1 Jan–31 Mar 2026 → 90, complete. 1 Jan–31 Jan plus 20 Jan–14 Feb → 45, not 57. 1 Jan–30 Mar → 89, incomplete |
| `logbookWeekStatus(entries, weekStart)` | A week runs from its start day through the next 6 days | No entries → empty. All signed → signed (locked). Any unsigned → pending sign-off |
| `isLocked(entry)` | Locked when it has both signedBy and signedAt, or has locked set to true | signedBy without signedAt → not locked |

## 5. Open questions for Sriram

1. **Logbook format.** Does your college or university use its own logbook or the NMC e-logbook portal? Weekly entries with monthly guide sign-off, or weekly sign-off?
2. **Performed / Assisted / Observed.** Do you want these three tags for DVL procedures, or "independent / under supervision" to match the curriculum wording?
3. **DRP.** Your DRP posting dates and hospital, and which semester. Should the DRP card show 90 days, or the dates on your DRP Coordinator's certificate?
4. **Courses.** Has your university accepted a particular RM course (e.g. the NMC/ICMR online course), and a particular BCLS/ACLS provider? Does it require any other courses?
5. **Thesis.** What are your university's deadlines for protocol submission and ethics committee approval?
6. **Clause numbers.** Could you check 5.2(vii), the DRP clause, 5.5 and 8.1 against the official PGMER-2023 gazette?
7. **MD DVL curriculum.** Please confirm the competency list and page numbers against the official NMC PDF. Is anything specific to your university missing, such as lasers, phototherapy, or minimum procedure counts?
8. **Attendance bands.** Is a warn band from 80 to below 85% useful, or would you prefer a different margin?

## ICD-10 codes for Dermatology diagnoses (for Sriram to check)

File: `web/src/depts/derma-icd10.js`. Each of the 102 diagnosis names in the app has one code.

**Code set.** WHO ICD-10, 2019 edition (icd.who.int/browse10/2019/en). This is what Indian hospitals use. Each code was checked against the **ICD-10-CM FY2027** code set (US version, in effect 1 Oct 2026 to 30 Sep 2027) through a code lookup tool. 100 of 102 codes exist in ICD-10-CM with the same meaning. The other 2 (B23.8, R61.9) are WHO-only and are marked below. Where ICD-10-CM needs more characters than WHO has, the table gives the WHO code and lists the CM code in the next column.

**Not checked against the WHO browser line by line.** The WHO codes are from the ICD-10 2019 tabular list as I know it. Please spot-check a few of them in the WHO browser.

### Dermatology (D)

| Diagnosis | Category | ICD-10 (WHO) | ICD-10-CM if different | Note |
|---|---|---|---|---|
| Psoriasis | D | L40.0 | | Psoriasis vulgaris. Pustular L40.1, arthropathic L40.5 (CM L40.5x), unspecified L40.9 |
| Atopic dermatitis | D | L20.9 | | Unspecified |
| Seborrheic dermatitis | D | L21.9 | | Unspecified |
| Allergic contact dermatitis | D | L23.9 | | Cause unspecified |
| Irritant contact dermatitis | D | L24.9 | | Cause unspecified |
| Hand eczema | D | L30.9 | | Dermatitis, unspecified. See Open question 1 |
| Lichen planus | D | L43.9 | | |
| Lichen planus pigmentosus | D | L43.8 | | Other lichen planus. See Open question 2 |
| Vitiligo | D | L80 | | |
| Melasma | D | L81.1 | | Chloasma |
| Acne vulgaris | D | L70.0 | | |
| Rosacea | D | L71.9 | | |
| Alopecia areata | D | L63.9 | | |
| Androgenetic alopecia | D | L64.9 | | |
| Telogen effluvium | D | L65.0 | | |
| Urticaria | D | L50.9 | | |
| Angioedema | D | T78.3 | T78.3XXA | Angioneurotic oedema. CM needs the 7th character (A = initial encounter). Hereditary angioedema is D84.1 |
| Dermatophytosis (Tinea) | D | B35.9 | | Unspecified site. Corporis B35.4, cruris B35.6, capitis B35.0 |
| Pityriasis versicolor | D | B36.0 | | |
| Cutaneous candidiasis | D | B37.2 | | Skin and nail |
| Onychomycosis | D | B35.1 | | Tinea unguium |
| Scabies | D | B86 | | |
| Pediculosis | D | B85.2 | | Unspecified. Capitis B85.0, corporis B85.1, pubis B85.3 |
| Impetigo | D | L01.0 | L01.00 | |
| Furunculosis | D | L02.9 | L02.92 | WHO L02.9 covers abscess, furuncle and carbuncle |
| Cellulitis | D | L03.9 | L03.90 | |
| Herpes zoster | D | B02.9 | | Without complications |
| Herpes labialis | D | B00.1 | | Herpesviral vesicular dermatitis |
| Viral warts | D | B07 | B07.9 | |
| Molluscum contagiosum | D | B08.1 | | |
| Pemphigus vulgaris | D | L10.0 | | |
| Pemphigus foliaceus | D | L10.2 | | |
| Bullous pemphigoid | D | L12.0 | | |
| Dermatitis herpetiformis | D | L13.0 | | |
| SJS / TEN | D | L51.1 | | SJS. TEN is L51.2, SJS-TEN overlap L51.3 (CM). See Open question 3 |
| DRESS | D | D72.1 | D72.12 | WHO has no DRESS code. D72.1 is eosinophilia, and CM D72.12 is DRESS. See Open question 4 |
| Fixed drug eruption | D | L27.1 | | Localised drug eruption. Add a T-code (CM: T36–T50) for the drug |
| Maculopapular drug rash | D | L27.0 | | Generalised drug eruption |
| DLE | D | L93.0 | | |
| SLE | D | M32.9 | | |
| Morphea | D | L94.0 | | |
| Systemic sclerosis | D | M34.9 | | |
| Dermatomyositis | D | M33.1 | M33.10 | Adult (other) dermatomyositis. Juvenile is M33.0 (CM M33.00) |
| Pityriasis rosea | D | L42 | | |
| Prurigo nodularis | D | L28.1 | | |
| Lichen simplex chronicus | D | L28.0 | | |
| Ichthyosis | D | Q80.9 | | Congenital, unspecified. Ichthyosis vulgaris Q80.0. Acquired ichthyosis L85.0 |
| Keloid / Hypertrophic scar | D | L91.0 | | WHO and CM both put keloid under L91.0 (CM has no separate keloid code) |
| Hidradenitis suppurativa | D | L73.2 | | |
| PMLE | D | L56.4 | | |
| Seborrheic keratosis | D | L82 | L82.1 | CM: L82.0 inflamed, L82.1 other |
| Melanocytic nevus | D | D22.9 | | Unspecified site |
| BCC | D | C44.9 | C44.91 | WHO has no separate code for BCC vs SCC; add morphology M8090/3. See Open question 5 |
| SCC | D | C44.9 | C44.92 | Morphology M8070/3. See Open question 5 |
| Melanoma | D | C43.9 | | Unspecified site |
| Cutaneous TB | D | A18.4 | | |
| Mycetoma | D | B47.9 | | Eumycetoma B47.0, actinomycetoma B47.1 |
| Chromoblastomycosis | D | B43.0 | | |
| Sporotrichosis | D | B42.9 | | Lymphocutaneous B42.1 |
| Xerosis | D | L85.3 | | |
| Intertrigo | D | L30.4 | | |
| Periorbital hyperpigmentation | D | L81.4 | | Other melanin hyperpigmentation. See Open question 6 |
| Pityriasis alba | D | L30.5 | | |
| Lichen sclerosus | D | L90.0 | | Vulval lichen sclerosus may instead be coded N90.4 (WHO) |

### Venereology (V)

| Diagnosis | Category | ICD-10 (WHO) | ICD-10-CM if different | Note |
|---|---|---|---|---|
| Syphilis – primary | V | A51.0 | | Primary genital |
| Syphilis – secondary | V | A51.3 | A51.39 | Skin and mucous membranes |
| Latent syphilis | V | A53.0 | | Not specified as early or late. Early latent is A51.5, late latent A52.8 |
| Gonorrhoea | V | A54.9 | | Unspecified. Lower genitourinary is A54.0 (CM A54.0x) |
| Non-gonococcal urethritis | V | N34.1 | | Nonspecific urethritis. Chlamydial is A56.0 (CM A56.01) |
| Chancroid | V | A57 | | |
| LGV | V | A55 | | |
| Donovanosis | V | A58 | | Granuloma inguinale |
| Genital herpes | V | A60.0 | A60.00 | |
| Genital warts | V | A63.0 | | |
| Genital molluscum | V | B08.1 | | Same code as molluscum contagiosum |
| Candidal balanoposthitis | V | B37.4 | B37.42 | CM B37.42 is candidal balanitis |
| Vaginal discharge syndrome | V | N89.8 | | Leukorrhoea NOS. See Open question 7 |
| Genital scabies | V | B86 | | Same code as scabies |
| HIV-associated dermatosis | V | B23.8 | B20 | **Not in ICD-10-CM.** WHO B23.8 = HIV disease resulting in other specified conditions. CM uses B20 for all HIV disease. See Open question 8 |

### Leprosy (L)

| Diagnosis | Category | ICD-10 (WHO) | ICD-10-CM if different | Note |
|---|---|---|---|---|
| Leprosy – TT | L | A30.1 | | |
| Leprosy – BT | L | A30.2 | | |
| Leprosy – BB | L | A30.3 | | |
| Leprosy – BL | L | A30.4 | | |
| Leprosy – LL | L | A30.5 | | |
| Leprosy – Pure neuritic | L | A30.8 | | Other forms. See Open question 9 |
| Leprosy – Indeterminate | L | A30.0 | | |
| Type 1 lepra reaction | L | A30.9 | | No ICD-10 code for lepra reactions. See Open question 9 |
| Type 2 lepra reaction (ENL) | L | A30.9 | | Same as above |
| Lucio phenomenon | L | A30.5 | | Occurs in diffuse LL |
| Trophic ulcer | L | L98.4 | L98.499 | Chronic skin ulcer NEC. CM needs site and severity. Add B92 (sequelae of leprosy) if the disease is inactive |
| Post-MDT relapse | L | A30.9 | | Active leprosy. Re-code to the A30.x type once it is classified |

### Aesthetics (A)

| Diagnosis | Category | ICD-10 (WHO) | ICD-10-CM if different | Note |
|---|---|---|---|---|
| Acne scars | A | L90.5 | | Scar conditions of skin |
| Post-inflammatory hyperpigmentation | A | L81.0 | | |
| Photoaging | A | L57.8 | | Other changes due to chronic UV exposure |
| Hair loss consult | A | L65.9 | | Nonscarring hair loss, unspecified. Re-code once the type of hair loss is known |
| Laser hair reduction | A | Z41.1 | | This is a procedure, not a diagnosis. Z41.1 covers cosmetic procedures (CM: "Encounter for cosmetic surgery"). If it is for hirsutism, use L68.0 |
| Chemical peel | A | Z41.1 | | Procedure. Use the underlying diagnosis (melasma, acne scars, etc.) when there is one |
| Tattoo removal | A | Z41.1 | | Procedure |
| Skin tag / DPN removal | A | L91.8 | | Skin tag (acrochordon) is L91.8. DPN is indexed to L82 (seborrheic keratosis) |
| Hyperhidrosis | A | R61.9 | R61 or L74.51x | **Not in ICD-10-CM.** WHO: R61.0 localised, R61.1 generalised, R61.9 unspecified. CM: R61 is generalised, L74.510–L74.519 primary focal. See Open question 10 |
| Striae | A | L90.6 | | Striae atrophicae |
| Dark circles | A | L81.4 | | Same code as periorbital hyperpigmentation |

No diagnosis is left without a code (no nulls). The aesthetic procedures (laser hair reduction, chemical peel, tattoo removal) are coded Z41.1, not left blank.

### Sources
- WHO. International Statistical Classification of Diseases and Related Health Problems, 10th Revision, 2019 edition. icd.who.int/browse10/2019/en
- CMS/NCHS. ICD-10-CM FY2027 code set (1 Oct 2026 – 30 Sep 2027). Used to check every code; 100 of 102 found.

### Open questions (ICD-10)
1. **Hand eczema**: is L30.9 (dermatitis, unspecified) acceptable? The cause-specific code (L23.x allergic, L24.x irritant, L20.8 atopic, L30.1 dyshidrosis) is more precise once the cause is known.
2. **Lichen planus pigmentosus**: L43.8 (other lichen planus) or L81.x (pigmentation)? Your hospital MRD may prefer one.
3. **SJS / TEN** is one entry in the app, but ICD-10 has SJS L51.1 and TEN L51.2 (CM also has overlap L51.3). Should the app split this into two or three diagnoses?
4. **DRESS**: WHO ICD-10 2019 has no DRESS code. I used D72.1 (eosinophilia), which matches the CM parent of D72.12 (DRESS). The other option is L27.0 (generalised drug eruption). Which does your MRD use?
5. **BCC / SCC**: both are C44.9 in WHO ICD-10. CM tells them apart (C44.91 / C44.92). Should the app store the morphology code (M8090/3, M8070/3) or the CM code as well?
6. **Periorbital hyperpigmentation / Dark circles**: L81.4 (other melanin hyperpigmentation) or L81.9 (pigmentation disorder, unspecified)?
7. **Vaginal discharge syndrome** is a syndromic (NACO) label with no ICD-10 code. I used N89.8 (leukorrhoea NOS). Should it be N76.0 (acute vaginitis) or the cause-specific code (B37.3, A59.0, N76.0 for bacterial vaginosis)?
8. **HIV-associated dermatosis**: WHO B23.8 is not in ICD-10-CM, so this code could not be checked with the tool. Some hospitals code the dermatosis itself plus B24 (unspecified HIV disease). Please confirm.
9. **Lepra reactions and pure neuritic leprosy**: ICD-10 has no codes for type 1 reaction, ENL, or pure neuritic leprosy. I used A30.9 for reactions and A30.8 for pure neuritic. Alternatively, a reaction can take the code of the underlying type (e.g. ENL in LL as A30.5). Which do you prefer?
10. **Hyperhidrosis**: R61.9 is WHO-only and not in ICD-10-CM, so it could not be checked with the tool. If most of your patients have primary focal hyperhidrosis, WHO R61.0 (localised) may fit better.
