# W1 review: Thesis Studio, part 1 (logic and data)

Screens come Saturday. This part is the calculations, form rules, scale list, consent templates and checklists, in `web/src/thesis-studio.js`. Tests are in `web/test/thesis-studio.test.js`. Every department can use it.

The app calculates and fills in structure. It does not write thesis text. Nothing leaves the phone.

## 1. Sample-size calculators

All use a two-sided α. Z values are computed directly (Acklam's method, error below 1e-6 against SciPy); there is no lookup table. Every result is rounded **up**. Each result shows the formula, the working and the source.

| Calculator | Formula | Worked example | App result | Source |
|---|---|---|---|---|
| Single proportion | n = Z² p(1−p) / d² | p = 0.5, d = 0.05, 95% → 384.15 | **385** | Lwanga & Lemeshow, WHO 1991 |
| + finite population | n = n0 / (1 + (n0−1)/N) | as above, N = 1000 → 277.7 | **278** | Lwanga & Lemeshow 1991 |
| + non-response | n / (1 − r) | 385, r = 10% → 427.8 | **428** | standard practice |
| Single mean | n = Z² σ² / d² | σ = 15, d = 5 → 34.6 | **35** | Lwanga & Lemeshow 1991 |
| Two means | n/group = 2(Zα/2 + Zβ)² σ² / Δ² | σ = 10, Δ = 5, α .05, power .8 → 62.8 | **63 / group** (126) | Kirkwood & Sterne 2003 ch. 35; Chow, Shao & Wang 2008 |
| Two proportions, **no** CC (default) | [Zα/2 √(2p̄(1−p̄)) + Zβ √(p1q1 + p2q2)]² / (p1−p2)² | 0.6 vs 0.4, α .05, 80% → 96.9 | **97 / group** | Fleiss, Levin & Paik 2003 ch. 4 |
| Two proportions, **with** CC | n′ = n/4 (1 + √(1 + 4/(n·abs(p1−p2))))² | same → 106.7 | **107 / group** | Fleiss, Levin & Paik 2003 ch. 4 |
| Correlation | n = ((Zα/2 + Zβ)/C)² + 3, C = ½ ln((1+r)/(1−r)) | r = 0.3, α .05, 80% → 84.9 | **85** | Hulley et al., Designing Clinical Research, 4th ed., ch. 6 and App. 6C |

Notes:
- The two-proportions result always reports both numbers and says which one is used.
- Two means uses the normal approximation. G*Power (t-based) gives about 1 more per group; the app shows this note.
- Lwanga's printed tables give 384 for p = 0.5, d = 0.05 because they round to nearest. We round **up** to 385, which is the usual thesis convention. **Sriram: does your guide expect 384 or 385?**
- With finite population correction and non-response, the order is: apply the correction, round up, inflate, round up again.
- Inputs typed as text ("0.3") are converted to numbers. Blank, non-numeric or infinite values are rejected with a message instead of giving NaN or Infinity.
- Single proportion warns when d ≥ p or d ≥ 1 − p, because the interval p ± d would then reach 0 or 1.
- Not built yet: unequal group sizes (ratio k), relative precision, odds ratio, matched designs, and non-inferiority designs.

Full citations (from memory; **edition and chapter numbers still need checking against the books**):
- Lwanga SK, Lemeshow S. Sample size determination in health studies: a practical manual. Geneva: WHO; 1991.
- Fleiss JL, Levin B, Paik MC. Statistical Methods for Rates and Proportions. 3rd ed. Wiley; 2003.
- Chow SC, Shao J, Wang H. Sample Size Calculations in Clinical Research. 2nd ed. Chapman & Hall/CRC; 2008.
- Kirkwood BR, Sterne JAC. Essential Medical Statistics. 2nd ed. Blackwell; 2003.
- Hulley SB, Cummings SR, Browner WS, Grady DG, Newman TB. Designing Clinical Research. 4th ed. LWW; 2013.

## 2. Questionnaire / CRF rules

| Feature | Behaviour |
|---|---|
| Field types | likert, mcq, multi, numeric, date, text, bodymap, photo |
| Checking answers | Range, whole numbers, options, real calendar dates (YYYY-MM-DD), required fields. Photo fields store only a key to a photo saved on the phone, never the image itself or a web link. |
| Skip logic | `{field, op, value}` with `=`, `!=`, `>`, `<`, `in`. Conditions can be combined with `all` / `any`. A hidden field is not checked and is not scored, and its answer is ignored. Hiding passes down a chain: if b depends on a and c depends on b, then hiding b also hides c. Conditions that loop back on themselves hide the fields involved rather than freezing the app. |
| Scoring | Sum or mean. A reverse-scored item counts as (min + max − answer). A sum with any missing item shows no score; it does not fill the gap. A mean can set a minimum number of answered items. Score bands and flags are supported (for example, PHQ-9 item 9). |
| Versions | A form can be edited freely until data entry starts. After that, an edit creates version +1 and the old version is locked, along with every earlier version kept in its history. Each record keeps the version it was entered on. |

## 3. Scale library

| Scale | Status | Items built in? | Licence note (checked?) |
|---|---|---|---|
| PHQ-9 | free | yes | Pfizer released PHQ and GAD-7 without copyright restriction or charge in 2010 (**checked**: news-medical.net, 23 Jul 2010) |
| GAD-7 | free | yes | as above (**checked**) |
| Rosenberg Self-Esteem | public domain | yes | Univ. of Maryland Sociology: public domain, no fee or notice needed (**checked**: socy.umd.edu) |
| NRS 0–10 | public domain | single-item format | general format, not owned by anyone |
| VAS 0–100 | public domain | single-item format | general format, not owned by anyone |
| Likert 5-point (agreement, frequency) | public domain | answer choices only | your own items need content validation and a pilot |
| DLQI | permission needed | **no** | Cardiff University holds copyright; students and researchers may need a licence and fee; wording cannot be changed (**checked**: Cardiff DLQI page) |
| CDLQI | permission needed | **no** | Cardiff, same route as DLQI (**not checked**) |
| Skindex-29 | permission needed | **no** | copyright Chren; contact route via Mapi/ePROVIDE (**not checked**) |
| SF-36 | permission needed | **no** | SF-36v2 is licensed (QualityMetric/Optum). The RAND-36 version is said to be free (**not checked**) |
| EQ-5D | permission needed | **no** | EuroQol registration required (**not checked this session**) |
| WHOQOL-BREF | permission needed | **no** | WHO copyright; permission request route (**not checked**) |
| HADS | permission needed | **no** | GL Assessment (**not checked**) |

Hindi and Telugu versions of any scale must be the validated published translations. The app will not offer a do-it-yourself translation.

## 4. Consent form and patient information sheet

Templates are available in English, Telugu and Hindi. Telugu and Hindi are marked **"verify with native speaker / IEC"**. Any `{{placeholder}}` left blank shows up as `[[name]]`, so a blank cannot go unnoticed.

The elements come from ICMR National Ethical Guidelines 2017, Box 5.1 (**checked**):

| # | Element |
|---|---|
| 1 | The study is research |
| 2 | Purpose and methods in simple language |
| 3 | Duration, visits, number of participants, how data is collected |
| 4 | Expected benefits |
| 5 | Foreseeable risks and discomfort |
| 6 | How far confidentiality goes, and its limits |
| 7 | Payment or reimbursement |
| 8 | Free treatment and compensation for research-related injury |
| 9 | Participation is voluntary; you can withdraw without penalty |
| 10 | Contacts for the investigator and the IEC Member Secretary |
| 11 | Alternative treatments (where applicable) |
| 12 | Use of photographs and data, storage period, publication plan (where applicable) |

The consent form includes: tick or initial statements, optional consent for photographs, and signatures (participant or thumb impression, legally acceptable representative, impartial witness, investigator).

Template fields: studyTitle, studyPurpose, procedures, duration, visits, sampleSize, risks, benefits, alternatives, confidentialityLimits, photoUse, storagePeriod, payment, compensationPolicy, investigatorName, investigatorPhone, guideName, department, institution, iecContact, pisVersion, pisDate.

## 5. IEC submission checklist

| Item | Source |
|---|---|
| Covering letter (PI, guide, HOD) | ICMR 2017 Sec. 4 / IEC SOP |
| IEC application form | IEC SOP |
| Protocol with version and date | ICMR 2017 Sec. 4 |
| Information sheet in English and each local language | ICMR 2017 Box 5.1 |
| Consent form; assent form for ages 7–17 if children are included | ICMR 2017 Sec. 5 and 6 (section number not checked) |
| Translation / back-translation certificate | common IEC rule (check your IEC SOP) |
| CRF / questionnaires | ICMR 2017 Sec. 4 |
| Permission letters for copyrighted scales | scale owner |
| CVs; GCP or ethics training certificates | ICMR 2017 Sec. 4 / IEC SOP (not checked) |
| Conflict-of-interest declaration | ICMR 2017 (section not checked) |
| Budget and who pays | ICMR 2017 Sec. 4 |
| Undertaking (follow the protocol, report SAEs, submit reports) | ICMR 2017 Sec. 4 |
| Drug used off-label → is it an "academic clinical trial", and is CDSCO permission needed? | NDCT Rules 2019 (rule number not checked) |
| Compensation or insurance for interventional studies | ICMR 2017; NDCT Rules 2019 Ch. VI (not checked) |
| Plan to register on CTRI before the first participant is enrolled | CTRI FAQ (checked) |

## 6. CTRI registration checklist

These are the WHO Trial Registration Data Set fields plus CTRI-specific items. The CTRI FAQ was **checked**. The exact field labels in the CTRI data-set PDF were **not checked**: the page loaded, but its field list could not be read.

| Item | Source |
|---|---|
| Secondary IDs | WHO TRDS |
| Funding source | WHO TRDS |
| Primary / secondary sponsor | WHO TRDS |
| Public contact; scientific contact | WHO TRDS |
| Public title; scientific title | WHO TRDS |
| Countries; each Indian site and its site PI | WHO TRDS; CTRI FAQ |
| Condition coded with ICD-10 | WHO TRDS; CTRI FAQ |
| Intervention and comparator | WHO TRDS |
| Inclusion/exclusion criteria, age, sex | WHO TRDS |
| Study type and design | WHO TRDS |
| First enrolment date (registration must come first; prospective-only since 1 Apr 2018) | WHO TRDS; CTRI FAQ |
| Target sample size (total and India) | WHO TRDS; CTRI FAQ |
| Recruitment status | WHO TRDS |
| Primary and secondary outcomes with time points | WHO TRDS |
| Ethics approval letter upload (mandatory) | CTRI FAQ |
| DCGI/CDSCO approval if applicable | CTRI FAQ |
| Completion date; IPD sharing statement | WHO TRDS |
| Brief lay summary | CTRI form (field name not checked) |
| PI and contacts each reply to the CTRI verification email | CTRI FAQ |
| PG thesis studies are registered on CTRI; check whether your institution requires it | CTRI FAQ |

## Not yet checked (please don't rely on these until checked)

- The NDCT Rules 2019 rule, chapter and table numbers for consent, compensation and "academic clinical trial". The Rules are cited as a whole; the exact provision is marked "verify" in the code.
- ICMR 2017 section numbers for the IEC submission documents, the assent age band and conflict of interest. Only Box 5.1 was checked.
- The WHO TRDS version (1.3.1) and the exact CTRI form field labels.
- Licence routes for CDLQI, Skindex-29, SF-36/RAND-36, EQ-5D, WHOQOL-BREF and HADS.
- The Hulley App. 6C value (85 for r = 0.3): the formula gives 84.93, but the printed table was not checked. Edition and chapter numbers of the textbooks were not checked.
- The Telugu and Hindi wording. It was machine-drafted and must be checked by a native speaker and the IEC.

## Open questions for Sriram

1. Your university's thesis chapter order and formatting (font, spacing, margins, page limit, how annexures are numbered). Is there a university or college circular we can follow?
2. Your guide's or department's protocol format: are the section names and order different from Section 1 above?
3. Which questionnaire or scale do you plan to use? If it needs permission (DLQI, etc.), have you applied, and do you have the official Telugu/Hindi version?
4. Does your IEC have its own consent form and checklist format that should replace ours?
5. Sample size: do you round up (385) or to nearest (384)? Does your study need unequal groups or an odds-ratio calculation?

# Part 2: statistics, master chart, references, assembly, screens

Shown only when the "Beta departments" setting is on (`D.settings.betaDepts === true`). With it off the app is exactly as before; the old Thesis tracker and its SPSS export are unchanged. Turning it on adds a **Thesis Studio (beta)** tile on the Profile page (`#/studio`).

Files: `web/src/thesis-stats.js` (statistics), `web/src/thesis-docx.js` (master chart, Vancouver, timeline, thesis assembly, .docx writer), `web/src/studio.js` (screens). Tests: `web/test/thesis-stats.test.js` (reference values from SciPy, script `thesis-stats-ref.py`), `web/test/thesis-docx.test.js`, `web/test/e2e-studio.mjs`.

## What it does

| Tab | What you get |
|---|---|
| Forms | Your forms, a blank-form builder (field code, type, options, range, "show only if", required, "identifies the participant"), and the scale library with licence badges. Permission-needed scales have no Add button. Once a record is entered the version is locked; edits make the next version. |
| Data entry | Phone entry of one participant: Study ID, date, optional name/UHID/phone (kept encrypted, left out of exports). Skip logic and the score update as you tap; errors show under each field. |
| Paper form | Printable form with the same codes as the master chart, for wards without a phone. |
| Master chart | One row per participant, SPSS-style codes, codebook. CSV (Excel, UTF-8) with the codebook below the data, or an Excel file with two sheets. Identifiers only if you tick the box and confirm. Photos are exported as a count, never as images. |
| Analysis | Descriptive, frequencies, chi-square, Fisher exact 2×2, Student and Welch t, Mann-Whitney U, one-way ANOVA, Kruskal-Wallis, paired t, Wilcoxon signed-rank, Pearson, Spearman. Each result shows the formula and the source, a simple chart and a table. |
| Results draft | One plain sentence per saved analysis with the numbers and whether p is below your α. Labelled "Draft — edit in your own words". No interpretation. |
| References | Manual entry, formatted in Vancouver (ICMJE/NLM): first 6 authors then "et al.", page ranges shortened (606-613 → 606-13), DOI and PMID at the end. |
| Assembly | Title page fields, one text box per chapter (your writing), then .docx export or print to PDF. The app inserts the saved results tables, the bibliography and the annexures (consent/PIS in the chosen languages, proforma, master chart key). Empty chapters show "[not written yet]"; nothing is written for you. |
| Timeline | Protocol, IEC, end of data collection, thesis submission (and any you add): days left, due within 30 days, overdue. |

## Statistics choices (please check)

- Mann-Whitney and Wilcoxon choose the method the way SciPy's default (`method='auto'`) does, and the result and the draft sentence name the method used:
  - Mann-Whitney: **exact** p when there are no ties and at least one group has 8 or fewer values; otherwise the normal approximation with tie correction. Example: 10, 12.5, 11 vs 14, 13.5, 16.2 gives U = 0, exact p = 0.100 (not significant). The normal approximation would give p = 0.0495 (wrongly "significant").
  - Wilcoxon signed-rank: **exact** p when n ≤ 50 with no ties and no zero differences; with tied ranks (no zeros) and n ≤ 13, the exact distribution over all sign permutations (SciPy runs the same exhaustive permutation test); otherwise the normal approximation with tie correction.
  - The normal approximation uses **no** continuity correction (as SPSS reports). SciPy's and R's defaults use a correction, so their p-values are slightly larger. A continuity-corrected version is in the engine and tested.
- Wilcoxon drops zero differences (Wilcoxon method) by default; the Pratt method is available.
- Chi-square is Pearson without Yates correction; a warning appears when more than 20% of expected counts are below 5 (and suggests Fisher for 2×2). Yates is available in the engine.
- p-values are shown to 3 decimals (p < 0.001 below that). If rounding would put p on the other side of α, more digits are shown (for example p = 0.0495 rather than 0.050), so the number always agrees with "significant / not significant".
- Quartiles use the R / Excel QUARTILE.INC method (type 7). SPSS "Explore" uses a slightly different method (weighted average), so IQRs can differ a little from SPSS on small samples.
- Every p-value was checked against SciPy 1.18.1 on 2 to 6 datasets per test (51 reference values plus distribution spot checks, including six cases with SciPy's default method choice), matching to at least 6 significant figures; see `thesis-stats.test.js`.

## Not done yet

- PubMed look-up by PMID: needs a network call, which is not allowed in this round.
- Word table of contents with page numbers, page numbers in the footer, and citation numbering checked against the order of citation in the chapters (the resident orders the list).
- Editing a saved record (delete and re-enter for now); multi-visit (repeated) forms; chi-square for trend, McNemar, regression.
- The Beta departments toggle in Settings comes from another branch.

## Open questions for Sriram (Part 2)

6. Your university's thesis order: is it Introduction, Aims and Objectives, Review of Literature, Materials and Methods, Observations and Results, Discussion, Conclusion, Summary, Bibliography, Annexures? Some universities put Summary before Bibliography and Conclusion inside Discussion.
7. Font, spacing and margins: we use Times New Roman 12, 1.5 line spacing, A4, 1.5-inch left margin for binding. Is that what your university asks for?
8. Does your guide expect Mann-Whitney / Wilcoxon p-values from SPSS (no continuity correction) or from R (with correction)? The default is SPSS.
9. Should the master chart in the annexure be included by default, or only the master chart key?
10. Analytics: opening the Thesis Studio screen is counted like other screens in the opt-in usage count (screen name only, no content). Is that OK?

## Part 2, fix round 1 (QA and security review)

- .docx: paragraph properties are now in the order the Word schema requires. The file passes the docx skill's OOXML validator (`validate.py`), which the test runs when it is available.
- Mann-Whitney / Wilcoxon: exact p for small samples, as described above. The method used is shown on the result and in the draft.
- p-values near α: shown with enough digits to agree with the significance statement.
- "Include identifiers" in the master chart switches off again on leaving that tab, switching form, or locking the app.
- Long labels and the paper form no longer cause sideways scrolling on a 360 px phone.
- Consent / PIS (all three languages): adds that study data are stored encrypted on the investigator's device, how to withdraw (tell the investigator in person or by phone), what happens to data already collected (`{{dataOnWithdrawal}}`, e.g. "deleted" or "kept without your name"), and a grievance contact (`{{grievanceContact}}`). The new Telugu and Hindi sentences also need checking by a native speaker / the IEC.
- Form builder: a field whose code or label looks like a name, UHID, phone/mobile number, address, Aadhaar or date of birth is pre-marked "identifies the participant", with a hint.
- Sync: merging Thesis Studio data from another device ignores unsafe keys and malformed lists.

11. For data already collected when a participant withdraws: should the default be "deleted" or "kept without your name"? Does your IEC require one?
