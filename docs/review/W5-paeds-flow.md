# W5 Paediatrics — workflow data review (growth, vaccines, milestones, vitals, flowsheet, resuscitation)

File: `web/src/depts/paeds-flow.js` (data only). Test: `node web/test/paeds-flow.test.js`.
Please check every row marked **verify** and answer the Open questions (F1–F13) at the end.
Tables in sections 2–6 are generated from the data file, so they match it exactly.

## 1. Growth charts (WHO)

**Where the numbers come from.** No LMS value was typed by hand. A script copied them from the official WHO tables:

| Table | Key | Range | Source file |
|---|---|---|---|
| Weight-for-age | `wfa` | 0–1826 days (0–5 y) | WHO anthro `weianthro` |
| Length/height-for-age | `lhfa` | 0–1826 days | WHO anthro `lenanthro` |
| Weight-for-length | `wfl` | 45–110 cm (under 2 y) | WHO anthro `wflanthro` |
| Weight-for-height | `wfh` | 65–120 cm (2–5 y) | WHO anthro `wfhanthro` |
| Head circumference-for-age | `hcfa` | 0–1826 days | WHO anthro `hcanthro` |
| BMI-for-age | `bfa` | 0–1826 days | WHO anthro `bmianthro` |
| Weight-for-age, 5–10 y | `wfa07` | 60–121 months | WHO anthroplus `wfawho2007` |
| Height-for-age, 5–19 y | `hfa07` | 60–229 months | WHO anthroplus `hfawho2007` |
| BMI-for-age, 5–19 y | `bfa07` | 60–229 months | WHO anthroplus `bfawho2007` |

Sources: WHO Child Growth Standards 2006 (WHO Multicentre Growth Reference Study Group; Acta Paediatr 2006 Suppl 450). De Onis M et al. Bull World Health Organ 2007;85:660-7 (WHO 2007 reference). The tables come from the WHO `anthro` and `anthroplus` R packages (github.com/WorldHealthOrganization).

**What was kept (to keep the app small).**
- 0–5 y age tables: every 7 days from day 0 to day 91, then one row a month (day = month × 30.4375, rounded) up to day 1826. The WHO files end at day 1826.
- Length/height and BMI tables also keep day 730 and day 731. This is where WHO switches from lying length to standing height.
- Weight-for-length / height: every 0.5 cm.
- 2007 reference: every month, from 60 months. Age is stored in days (month × 30.4375). The 60-month row is kept so there is no gap after day 1826.
- The screens draw a straight line between two rows (linear interpolation of L, M and S).
- File size: about 104 KB in total.

**Formula.** z = ((x / M)^L − 1) / (L × S). When L = 0: z = ln(x / M) / S.

**Beyond ±3 SD (weight-based charts only: weight-for-age, weight-for-length/height, BMI-for-age).** WHO uses a restricted formula:
- If z > 3: SD3 = M × (1 + L×S×3)^(1/L); SD2 = M × (1 + L×S×2)^(1/L); z = 3 + (x − SD3) / (SD3 − SD2).
- If z < −3: SD−3 = M × (1 − 3×L×S)^(1/L); SD−2 = M × (1 − 2×L×S)^(1/L); z = −3 + (x − SD−3) / (SD−2 − SD−3).
- Length/height and head circumference use the plain formula.

**Length vs height.** Under 731 days measure lying down (length). From 731 days measure standing (height). If a child under 2 y was measured standing, add 0.7 cm. If a child 2 y or older was measured lying, subtract 0.7 cm. This is what the WHO anthro software does.

**Worked example 1 (checked by the test).** Boy, age 365 days, weight 8.0 kg.
- WHO row for boys, day 365: L = 0.0645, M = 9.646, S = 0.10925.
- z = ((8.0 / 9.646)^0.0645 − 1) / (0.0645 × 0.10925) = **−1.70**.
- So weight-for-age is between −2 and −1 SD.

**Worked example 2 (restricted formula).** Girl, day 0, weight 1.8 kg.
- WHO row for girls, day 0: L = 0.3809, M = 3.2322, S = 0.14171.
- Plain formula gives −3.70. This is below −3, so use the restricted formula.
- SD−3 = 2.0327 kg, SD−2 = 2.3947 kg. z = −3 + (1.8 − 2.0327) / (2.3947 − 2.0327) = **−3.64**.

**Other checks in the test:** boys day 0 M = 3.3464 and girls day 0 M = 3.2322 (WHO). Boys length day 0 M = 49.8842. Every row is sorted, and L, M, S are real numbers with M > 0 and S > 0.

**Not included:** IAP 2015 growth charts for 5–18 y (see F1).

## 2. Immunisation

IAP source: IAP ACVIP Recommended Immunization Schedule (2023). Rao M IS et al. Indian Pediatr 2024;61:113-125. PMID 38243749.
UIP source: MoHFW National Immunization Schedule card (mohfw.gov.in) and the PIB UIP schedule table (17 Mar 2026).
"Min gap" = shortest gap from the previous dose of the same vaccine. 28 days is from the ACIP General Best Practice Guidelines (Table 3-1), because IAP 2023 does not give minimum gaps.
"Give by" = latest age for the dose, where the source gives one. Ages are in days from birth (6 wk = 42, 9 mo = 274, 15 mo = 457, 16 mo = 487, 18 mo = 548, 4 y = 1461, 5 y = 1826, 9 y = 3287, 10 y = 3653, 16 y = 5844).

### IAP schedule (ACVIP 2023)

| Age | Vaccine | Dose | Route | Min gap | Give by | Note | Source |
|---|---|---|---|---|---|---|---|
| Birth | BCG | Single dose | Intradermal (left upper arm) |  |  | Before discharge from the birth facility. | IAP ACVIP 2023 (PMID 38243749), Table I |
| Birth | OPV | Dose 0 | Oral |  |  | As soon as possible after birth. | IAP ACVIP 2023, Table I |
| Birth | Hepatitis B | Dose 1 (birth) | IM (anterolateral thigh) |  | 1 d | Within 24 h of birth. If missed, give at the first contact. Stable preterm / LBW babies: birth dose plus 3 more doses. | IAP ACVIP 2023, Table I and footnote |
| 6 weeks | DTwP / DTaP | Dose 1 | IM (anterolateral thigh) |  |  | Usually as a combination vaccine. | IAP ACVIP 2023, Table I |
| 10 weeks | DTwP / DTaP | Dose 2 | IM (anterolateral thigh) | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 14 weeks | DTwP / DTaP | Dose 3 | IM (anterolateral thigh) | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 6 weeks | IPV | Dose 1 | IM (full dose) |  |  | Can be part of a combination vaccine. | IAP ACVIP 2023, Table I |
| 10 weeks | IPV | Dose 2 | IM (full dose) | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 14 weeks | IPV | Dose 3 | IM (full dose) | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 6 weeks | Hib | Dose 1 | IM |  |  | Usually as a combination vaccine. | IAP ACVIP 2023, Table I |
| 10 weeks | Hib | Dose 2 | IM | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 14 weeks | Hib | Dose 3 | IM | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 6 weeks | Hepatitis B | Dose 2 | IM | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 10 weeks | Hepatitis B | Dose 3 | IM | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 14 weeks | Hepatitis B | Dose 4 (optional) | IM | 28 d |  | An extra (4th) dose is safe and permitted when it comes as part of a combination vaccine. Not a required dose. | IAP ACVIP 2023, Table I footnote b |
| 6 weeks | Rotavirus | Dose 1 | Oral |  |  | RV1 is a 2-dose series (6 and 10 wk); other brands 3 doses. | IAP ACVIP 2023, Table I and footnote |
| 10 weeks | Rotavirus | Dose 2 | Oral | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 14 weeks | Rotavirus | Dose 3 (3-dose brands only) | Oral | 28 d | 243 d | Not needed after a 2-dose RV1 series. Upper age for the last dose (8 months 0 days) is from ACIP; IAP 2023 gives none. | IAP ACVIP 2023, Table I; upper age ACIP (verify) **verify F3** |
| 6 weeks | PCV | Dose 1 | IM |  |  |  | IAP ACVIP 2023, Table I |
| 10 weeks | PCV | Dose 2 | IM | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 14 weeks | PCV | Dose 3 | IM | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 6 months | Influenza (inactivated) | Dose 1 | IM |  |  | Two doses 4 weeks apart in the first season, ideally before the monsoon. | IAP ACVIP 2023, Table I and footnote |
| 7 months | Influenza (inactivated) | Dose 2 | IM | 28 d |  |  | IAP ACVIP 2023, Table I and footnote |
| Every year to 5 y | Influenza (inactivated) | Yearly dose | IM |  | 1826 d | One dose every year up to 5 y; yearly to 18 y in high-risk children. 2025 update: trivalent replaces quadrivalent (F2). | IAP ACVIP 2023, footnote; IAP ACVIP 2025 (PMID 41954836) abstract |
| 6–9 months | Typhoid conjugate (TCV) | Single dose | IM |  |  | No booster recommended. | IAP ACVIP 2023, Table I |
| 9 months | MMR | Dose 1 | Subcutaneous |  |  |  | IAP ACVIP 2023, Table I |
| 12 months | Hepatitis A | Dose 1 | IM (inactivated) / SC (live) |  |  | Live vaccine: single dose only. | IAP ACVIP 2023, Table I and footnote |
| 15 months | MMR | Dose 2 | Subcutaneous | 28 d |  |  | IAP ACVIP 2023, Table I; minimum interval ACIP Table 3-1 |
| 15 months | Varicella | Dose 1 | Subcutaneous |  |  |  | IAP ACVIP 2023, Table I |
| 15 months | PCV | Booster | IM |  |  |  | IAP ACVIP 2023, Table I |
| 16–18 months | DTwP / DTaP | Booster 1 | IM |  |  |  | IAP ACVIP 2023, Table I |
| 16–18 months | Hib | Booster 1 | IM |  |  |  | IAP ACVIP 2023, Table I |
| 16–18 months | IPV | Booster 1 | IM |  |  | A child who had the 3 NIP fractional IPV doses does not need this dose, but still needs the 4–6 y IM IPV booster. | IAP ACVIP 2023, text on changing from NIP to IAP schedule |
| 18–19 months | Hepatitis A | Dose 2 (inactivated only) | IM |  |  | Only for the inactivated vaccine. | IAP ACVIP 2023, Table I and footnote |
| 18–19 months | Varicella | Dose 2 | Subcutaneous | 90 d |  | 3–6 months after dose 1. Catch-up over 12 y: 4 weeks after dose 1. | IAP ACVIP 2023, Table I and footnote g |
| 4–6 years | DTwP / DTaP | Booster 2 | IM |  |  | Do not use Tdap as this booster. If delayed past 7 y, Tdap may be used. | IAP ACVIP 2023, Table I and footnote h |
| 4–6 years | IPV | Booster 2 | IM |  |  |  | IAP ACVIP 2023, Table I |
| 4–6 years | MMR | Dose 3 | Subcutaneous |  |  |  | IAP ACVIP 2023, Table I |
| 9–14 years | HPV | Dose 1 | IM |  |  | Boys and girls. 9–14 y: 2 doses 6 months apart. From 15 y or if immunocompromised: 3 doses (0, 2, 6 months). 2025 update: single dose allowed for immunocompetent girls 9–15 y (F4). | IAP ACVIP 2023, Table I and footnote; IAP ACVIP 2025 abstract (PMID 41954836) **verify F4** |
| 6 months after dose 1 | HPV | Dose 2 | IM | 180 d |  |  | IAP ACVIP 2023, footnote (0 and 6 months) |
| 10–12 years | Tdap | Single dose | IM |  |  | Give even if Tdap was used earlier for DTP booster 2; not needed if Tdap was given at 9 y or older. Td if Tdap not available. | IAP ACVIP 2023, Table I and footnote h |
| 16–18 years | Td | Single dose | IM |  |  | New in 2023. | IAP ACVIP 2023 (abstract: "a dose of Td vaccine at 16-18 y") |

### Government of India UIP schedule

| Age | Vaccine | Dose | Route | Min gap | Give by | Note | Source |
|---|---|---|---|---|---|---|---|
| Birth | BCG | Single dose | Intradermal (left upper arm) |  | 365 d | At birth or as early as possible, up to 1 year. | MoHFW NIS card |
| Birth | Hepatitis B | Birth dose | IM (anterolateral thigh) |  | 1 d | Within 24 hours of birth. | MoHFW NIS card |
| Birth | OPV | Dose 0 | Oral |  | 15 d | Within the first 15 days. | MoHFW NIS card |
| 6 weeks | OPV (bOPV) | Dose 1 | Oral |  | 1826 d | OPV can be given up to 5 years. | MoHFW NIS card |
| 10 weeks | OPV (bOPV) | Dose 2 | Oral | 28 d | 1826 d |  | MoHFW NIS card; interval ACIP Table 3-1 |
| 14 weeks | OPV (bOPV) | Dose 3 | Oral | 28 d | 1826 d |  | MoHFW NIS card; interval ACIP Table 3-1 |
| 6 weeks | Pentavalent (DPT-HepB-Hib) | Dose 1 | IM (anterolateral thigh) |  | 365 d | Up to 1 year of age; after 1 y give DPT (see F6). | MoHFW NIS card **verify F6** |
| 10 weeks | Pentavalent (DPT-HepB-Hib) | Dose 2 | IM (anterolateral thigh) | 28 d | 365 d |  | MoHFW NIS card |
| 14 weeks | Pentavalent (DPT-HepB-Hib) | Dose 3 | IM (anterolateral thigh) | 28 d | 365 d |  | MoHFW NIS card |
| 6 weeks | Rotavirus (RVV) | Dose 1 | Oral |  | 365 d | NIS card: up to 1 year of age (differs from ACIP upper ages, F3). | MoHFW NIS card; PIB 2026 UIP table **verify F3** |
| 10 weeks | Rotavirus (RVV) | Dose 2 | Oral | 28 d | 365 d |  | MoHFW NIS card; PIB 2026 UIP table |
| 14 weeks | Rotavirus (RVV) | Dose 3 | Oral | 28 d | 365 d |  | MoHFW NIS card; PIB 2026 UIP table |
| 6 weeks | fIPV (fractional IPV) | Dose 1 | Intradermal 0.1 mL (right upper arm) |  |  |  | MoHFW NIS card; PIB 2026 UIP table |
| 14 weeks | fIPV (fractional IPV) | Dose 2 | Intradermal 0.1 mL (right upper arm) | 28 d |  |  | MoHFW NIS card; PIB 2026 UIP table |
| 9 months | fIPV (fractional IPV) | Dose 3 | Intradermal 0.1 mL |  |  | Third fIPV dose at 9 months with MR-1 (UIP 2023 change as described by IAP ACVIP 2023). Not on the older NIS card or the PIB 2026 table. | IAP ACVIP 2023 text ("three fIPV doses at 6 wk, 14 wk and 9 mo") **verify F5** |
| 6 weeks | PCV | Dose 1 | IM (anterolateral thigh) |  |  |  | MoHFW NIS card; PIB 2026 UIP table |
| 14 weeks | PCV | Dose 2 | IM (anterolateral thigh) | 28 d |  |  | MoHFW NIS card; PIB 2026 UIP table |
| 9–12 months | PCV | Booster | IM (anterolateral thigh) |  |  |  | MoHFW NIS card; PIB 2026 UIP table |
| 9–12 months | MR (measles-rubella) | Dose 1 | Subcutaneous (right upper arm) |  | 1826 d | 9 completed months; can be given up to 5 years. | MoHFW NIS card; PIB 2026 UIP table |
| 9–12 months | JE (endemic districts only) | Dose 1 | Subcutaneous (left upper arm) |  |  | Only in JE-endemic districts. | MoHFW NIS card; PIB 2026 UIP table |
| 9 months | Vitamin A | Dose 1 | Oral |  |  | With MR-1. Amount as on the NIS card (1 lakh IU); not computed by the app. | MoHFW NIS card |
| 16–24 months | DPT | Booster 1 | IM (anterolateral thigh) |  | 730 d |  | MoHFW NIS card; PIB 2026 UIP table |
| 16–24 months | MR (measles-rubella) | Dose 2 | Subcutaneous (right upper arm) | 28 d |  |  | MoHFW NIS card; PIB 2026 UIP table |
| 16–24 months | OPV | Booster | Oral |  |  |  | MoHFW NIS card; PIB 2026 UIP table |
| 16–24 months | JE (endemic districts only) | Dose 2 | Subcutaneous (left upper arm) |  |  | Only in JE-endemic districts. | MoHFW NIS card; PIB 2026 UIP table |
| 16–18 months, then every 6 months to 5 y | Vitamin A | Doses 2–9 | Oral |  | 1826 d | Dose 2 at 16–18 months, then one dose every 6 months until 5 years (biannual rounds). Amount as on the NIS card (2 lakh IU); not computed by the app. | MoHFW NIS card |
| 5–6 years | DPT | Booster 2 | IM (upper arm) |  |  |  | MoHFW NIS card; PIB 2026 UIP table |
| 10 years | Td | Dose (10 y) | IM (upper arm) |  |  | Td replaced TT in the UIP. | PIB 2026 UIP table (older NIS card says TT) |
| 16 years | Td | Dose (16 y) | IM (upper arm) |  |  |  | PIB 2026 UIP table (older NIS card says TT) |

## 3. Milestones


### Gross motor

| Milestone | Typical (mo) | Red flag if not by (mo) | Source |
|---|---|---|---|
| Lifts head when lying on tummy | 1 | 2 | Ghai 10th ed; CDC 2022 (2 mo: holds head up when on tummy) |
| Holds head steady when held upright (neck holding) | 3 | 4 | Ghai 10th ed; CDC 2022 (4 mo) |
| Pushes up on elbows / forearms when on tummy | 3 | 4 | Nelson 21st ed; CDC 2022 (4 mo) |
| Rolls from tummy to back | 4 | 6 | Nelson 21st ed; CDC 2022 (6 mo) **verify F7** |
| Sits without support | 8 | 9 | Ghai 10th ed (8 mo); CDC 2022 (9 mo) **verify F7** |
| Pulls to stand | 9 | 12 | Ghai 10th ed; CDC 2022 (12 mo) |
| Walks holding on to furniture (cruising) | 10 | 12 | Nelson 21st ed; CDC 2022 (12 mo) |
| Takes a few steps alone | 12 | 15 | Ghai 10th ed; CDC 2022 (15 mo) |
| Walks alone without holding on | 13 | 18 | Ghai 10th ed; Nelson 21st ed; CDC 2022 (18 mo) |
| Runs | 18 | 24 | Nelson 21st ed; CDC 2022 (24 mo) |
| Walks up a few stairs, with or without help | 18 | 24 | Nelson 21st ed; CDC 2022 (24 mo) **verify F7** |
| Jumps off the ground with both feet | 24 | 30 | Nelson 21st ed; CDC 2022 (30 mo) **verify F7** |
| Hops on one foot | 48 | 60 | Ghai 10th ed (4 y); CDC 2022 (5 y) |

### Fine motor

| Milestone | Typical (mo) | Red flag if not by (mo) | Source |
|---|---|---|---|
| Holds a toy put in the hand | 3 | 4 | Ghai 10th ed; CDC 2022 (4 mo) |
| Brings hands to mouth / midline | 3 | 4 | Nelson 21st ed; CDC 2022 (4 mo) |
| Reaches out and grabs a toy | 5 | 6 | Ghai 10th ed (bidextrous reach 4–5 mo); CDC 2022 (6 mo) **verify F7** |
| Moves an object from one hand to the other | 6 | 9 | Ghai 10th ed (6 mo); CDC 2022 (9 mo) |
| Picks up small things between thumb and index finger (pincer grasp) | 9 | 12 | Ghai 10th ed (immature pincer 9 mo); CDC 2022 (12 mo) |
| Scribbles | 15 | 18 | Nelson 21st ed; CDC 2022 (18 mo) |
| Eats with a spoon | 18 | 24 | Ghai 10th ed; CDC 2022 (24 mo) **verify F7** |
| Turns book pages one at a time | 24 | 30 | Ghai 10th ed (2 y); CDC 2022 (30 mo) |
| Copies / draws a circle when shown | 36 | 36 | Ghai 10th ed (3 y); CDC 2022 (3 y, cognitive checklist) |
| Holds a crayon between fingers and thumb (not in a fist) | 42 | 48 | CDC 2022 (4 y); typical age from Nelson 21st ed **verify F7** |

### Language

| Milestone | Typical (mo) | Red flag if not by (mo) | Source |
|---|---|---|---|
| Coos ("oooo", "aahh") | 3 | 4 | Ghai 10th ed; CDC 2022 (4 mo) |
| Laughs aloud | 4 | 6 | Ghai 10th ed (4 mo); CDC 2022 (6 mo) |
| Babbles with consonants ("mamama", "bababa") | 7 | 9 | Ghai 10th ed (monosyllables 6 mo, bisyllables 9 mo); CDC 2022 (9 mo). AAP 2007: no babbling by 12 mo needs evaluation. **verify F7** |
| Uses gestures — waves bye-bye, points | 9 | 12 | Ghai 10th ed; CDC 2022 (waves 12 mo); AAP 2007 (no gesturing by 12 mo = evaluate) |
| Says "mama" / "dada" (or a special name) with meaning | 10 | 12 | Nelson 21st ed; CDC 2022 (12 mo) **verify F7** |
| Says single words besides mama / dada | 12 | 16 | Ghai 10th ed; AAP 2007 (no single words by 16 mo = evaluate); CDC 2022 (1–2 words at 15 mo) |
| Follows a 1-step command without a gesture ("Give it to me") | 15 | 18 | Nelson 21st ed; CDC 2022 (18 mo) **verify F7** |
| Points to at least 2 body parts when asked | 18 | 24 | Nelson 21st ed; CDC 2022 (24 mo) **verify F7** |
| Says 2-word phrases on own ("more milk") | 18 | 24 | Nelson 21st ed; AAP 2007 (no spontaneous 2-word phrases by 24 mo = evaluate); CDC 2022 (24 mo) |
| Says about 50 words | 24 | 30 | Nelson 21st ed; CDC 2022 (30 mo) |
| Says own first name when asked; speech understood by others most of the time | 30 | 36 | Ghai 10th ed (3 y); CDC 2022 (3 y) **verify F7** |
| Speaks in sentences of 4 or more words; talks about the day | 42 | 48 | Nelson 21st ed; CDC 2022 (4 y) **verify F7** |
| Tells a simple story with at least 2 events | 54 | 60 | CDC 2022 (5 y); typical age Nelson 21st ed **verify F7** |

### Social / adaptive

| Milestone | Typical (mo) | Red flag if not by (mo) | Source |
|---|---|---|---|
| Social smile (smiles back when talked to) | 1.5 | 2 | Ghai 10th ed (6–8 wk); CDC 2022 (2 mo) |
| Recognises mother / familiar people | 3 | 6 | Ghai 10th ed (3 mo); CDC 2022 (6 mo) |
| Stranger anxiety (shy or clingy with strangers) | 6 | 9 | Ghai 10th ed; CDC 2022 (9 mo) |
| Looks when name is called | 7 | 9 | Nelson 21st ed; CDC 2022 (9 mo) **verify F7** |
| Plays simple games like peek-a-boo / pat-a-cake | 9 | 12 | Ghai 10th ed; CDC 2022 (pat-a-cake 12 mo) |
| Points to show you something interesting (shared attention) | 14 | 18 | CDC 2022 (18 mo); typical age Nelson 21st ed **verify F7** |
| Plays next to other children (parallel play) | 24 | 30 | Ghai 10th ed (2 y); CDC 2022 (30 mo) |
| Notices other children and joins them to play | 36 | 36 | Ghai 10th ed; CDC 2022 (3 y) **verify F7** |
| Follows rules / takes turns in games with other children | 48 | 60 | Ghai 10th ed (4 y); CDC 2022 (5 y) **verify F7** |

## 4. Vital-sign bands (highlight only)

| Band | Days (from–to, to not included) | HR /min | RR /min | SBP mmHg | SpO₂ min % | Source |
|---|---|---|---|---|---|---|
| Newborn (0–28 days) | 0–29 | 100–205 | 30–60 | 60–84 | none | HR, SBP: PALS (neonate; SBP 60–76 at 12 h for 3 kg, 67–84 at 96 h). RR upper 60: WHO IMNCI fast breathing ≥60/min under 2 mo; lower 30: PALS infant. **verify F9** |
| Infant (1–12 months) | 29–365 | 100–190 | 30–53 | 72–104 | 94 | PALS (infant 1–12 mo). SpO2 <94% on room air = hypoxaemia (PALS). **verify F8** |
| Toddler (1–2 years) | 365–1096 | 98–140 | 22–37 | 86–106 | 94 | PALS (toddler 1–2 y) |
| Preschool (3–5 years) | 1096–2192 | 80–120 | 20–28 | 89–112 | 94 | PALS (preschool 3–5 y) |
| School age (6–9 years) | 2192–3653 | 75–118 | 18–25 | 97–115 | 94 | PALS (school-age 6–11 y for HR/RR; 6–9 y for SBP) |
| Pre-adolescent (10–11 years) | 3653–4383 | 75–118 | 18–25 | 102–120 | 94 | PALS (school-age 6–11 y for HR/RR; preadolescent 10–11 y for SBP) |
| Adolescent (12–18 years) | 4383–6575 | 60–100 | 12–20 | 110–131 | 94 | PALS (adolescent 12–15 y, applied to 12–18 y) **verify F8** |

## 5. Flowsheet fields and plausibility limits

| Field | Unit | Lowest accepted | Highest accepted | Group |
|---|---|---|---|---|
| Heart rate | /min | 20 | 300 | vitals |
| Respiratory rate | /min | 0 | 150 | vitals |
| SpO₂ | % | 30 | 100 | vitals |
| Temperature | °C | 25 | 44 | vitals |
| Systolic BP | mmHg | 20 | 250 | vitals |
| Diastolic BP | mmHg | 10 | 200 | vitals |
| Mean arterial pressure (computed) | mmHg | 15 | 220 | vitals |
| Capillary refill time | s | 0 | 15 | vitals |
| Respiratory support |  | choice: Room air / Nasal prong / cannula / CPAP / HFNC / Ventilator |  | resp |
| FiO₂ | % | 21 | 100 | resp |
| PEEP / CPAP pressure | cmH₂O | 0 | 25 | resp |
| PIP | cmH₂O | 0 | 60 | resp |
| Intake (IV + enteral) this hour | mL | 0 | 2000 | fluids |
| Urine output this hour | mL | 0 | 2000 | fluids |
| Other output (drain, NG, stool, vomit) | mL | 0 | 2000 | fluids |
| Blood glucose (GRBS) | mg/dL | 10 | 1000 | fluids |
| Pain / sedation score (number on the unit's scale) | score | 0 | 30 | neuro |
| GCS (paediatric / modified) | /15 | 3 | 15 | neuro |
| Weight (daily) | g | 300 | 7000 | neonatal |
| Bilirubin (TcB / TSB) | mg/dL | 0 | 40 | neonatal |
| Feeds this hour | mL | 0 | 500 | neonatal |

## 6. Neonatal resuscitation record

| Group | Item | Entry |
|---|---|---|
| Before birth | Pre-birth questions asked and team briefed (gestational age, amniotic fluid, risk factors, cord plan) | check |
| Before birth | Equipment checked (warmer on, bag-mask, suction, oxygen, pulse oximeter) | check |
| Before birth | Delayed cord clamping done (≥30–60 s) — or reason not done | check |
| Initial steps | Rapid assessment: term? good tone? breathing or crying? | check |
| Initial steps | Warmth given (skin-to-skin or radiant warmer; plastic wrap/bag if very preterm) | check |
| Initial steps | Head positioned (sniffing), airway opened | check |
| Initial steps | Airway cleared — only if needed (secretions / obstruction) | check |
| Initial steps | Dried (wet linen removed) | check |
| Initial steps | Stimulated | check |
| Ventilation | PPV started — time (goal: within the first minute) | time |
| Ventilation | Pulse oximeter on right hand (pre-ductal); ECG monitor if needed | check |
| Ventilation | Heart rate checked after 15 s of PPV (rising?) | check |
| MR SOPA (if chest not moving) | M — Mask adjusted | check |
| MR SOPA (if chest not moving) | R — Reposition airway | check |
| MR SOPA (if chest not moving) | S — Suction mouth and nose | check |
| MR SOPA (if chest not moving) | O — Open mouth | check |
| MR SOPA (if chest not moving) | P — Pressure increased | check |
| MR SOPA (if chest not moving) | A — Alternative airway | check |
| Ventilation | Heart rate checked after 30 s of ventilation that moves the chest | check |
| Ventilation | CPAP given (laboured breathing / low SpO2 with HR ≥100) | check |
| Advanced airway and compressions | Advanced airway — ETT or laryngeal mask (size, depth, confirmed by CO2 detector) | time |
| Advanced airway and compressions | Chest compressions started (HR <60 after 30 s of effective ventilation) — time | time |
| Advanced airway and compressions | Oxygen increased to 100% when compressions began | check |
| Advanced airway and compressions | Emergency UVC / intraosseous access — time | time |
| Medications | Adrenaline (epinephrine) given — time, route, dose from formulary | time |
| Medications | Volume expander given — time | time |
| Times | Time of first cry / first breath | time |
| Times | Time heart rate above 100/min | time |
| APGAR | APGAR at 1 min (0–10) | number (0–10) |
| APGAR | APGAR at 5 min (0–10) | number (0–10) |
| APGAR | APGAR at 10 min (0–10; record if 5-min score <7) | number (0–10) |
| Times | Temperature after resuscitation / on admission | number (25–44) |

Outcome (pick one): Routine care with mother · Post-resuscitation care with close monitoring · NICU admission · Death.

**Notes on the flowsheet.**
- Limits catch typing mistakes only (for example 1200 instead of 120). They are not clinical alarm values.
- MAP is computed: MAP = DBP + (SBP − DBP) / 3. It is not typed in.
- Urine output: children, KDIGO 2012 AKI stage 1 is < 0.5 ml/kg/h for 6–12 h. Neonates (neonatal modified KDIGO, Jetton & Askenazi 2012) stage 1 is > 0.5 to ≤ 1 ml/kg/h over 24 h. See F12.
- Bilirubin: the app only records values. Phototherapy thresholds need the AAP 2022 hour-specific charts (Kemper AR et al. Pediatrics 2022;150:e2022058859, PMID 35927462). The app does NOT calculate them.

**Notes on temperature.** Fever ≥ 38.0 °C (NICE NG143). Newborn normal 36.5–37.5 °C. Newborn cold stress 36.0–36.4, moderate hypothermia 32.0–35.9, severe < 32.0 °C (WHO 1997). Older child hypothermia < 35.0 °C (F10).
**Hypotension (PALS):** term neonate < 60; infant < 70; 1–10 y < 70 + 2 × age in years; over 10 y < 90 mmHg.

**Notes on resuscitation.** Source: NRP 8th ed (AAP/AHA 2021); Aziz K et al. Circulation 2020;142:S524-50; IAP–NNF NRP India First Golden Minute. No doses are shown in the record. Adrenaline points to the formulary entry "Adrenaline (epinephrine)" (`p_adr`).

## 7. Open questions

1. **F1 — IAP 2015 charts for 5–18 y.** IAP recommends WHO standards under 5 y and the IAP 2015 charts for 5–18 y (Indian Pediatr 2015;52:47-55, PMID 25638185). I included the WHO 2007 reference for 5–19 y, not the IAP charts. The IAP LMS tables were not available as files to copy. Should we add them later (and make them the default for 5–18 y)? Until then, is it OK to show WHO 2007 for 5–19 y with a note?
2. **F2 — IAP 2025 schedule.** A newer ACVIP schedule exists: Shastri DD et al. Indian Pediatr 2026;63:311-324 (PMID 41954836). Its abstract says: trivalent influenza vaccine replaces quadrivalent; nirsevimab for high-risk babies; single-dose HPV allowed for girls 9–15 y; rabies PEP changes. I built the list on the 2023 schedule as asked. Should we move to the 2025 schedule? I could not read its full table.
3. **F3 — Rotavirus upper age.** IAP 2023 gives no upper age. I used ACIP (last dose by 8 months 0 days = 243 days) for the IAP list. The UIP card says "up to 1 year". Which should the app show?
4. **F4 — HPV.** IAP 2023: 2 doses (0, 6 months) at 9–14 y, boys and girls; 3 doses from 15 y. IAP 2025: single dose allowed for immunocompetent girls 9–15 y. UIP: an HPV campaign for 14-year-old girls started on 28 Feb 2026, but it is not yet on the UIP schedule table. How should the app show this?
5. **F5 — Third fIPV dose at 9 months (UIP).** IAP 2023 says the NIP now gives 3 fIPV doses (6 wk, 14 wk, 9 mo). The old NIS card and the PIB 2026 table list only 6 and 14 wk. Please confirm the 9-month dose is current.
6. **F6 — Pentavalent after 1 year.** The NIS card says Pentavalent up to 1 year of age. What does UIP give to a child who missed it and is over 1 year (DPT + Hep B?) — should the app say anything?
7. **F7 — Milestone typical ages.** Typical ages are the usual Ghai / Nelson ages. I could not check each page of Ghai 10th ed in this session. The rows marked verify are where textbooks differ by a month or more. Red-flag ages are from CDC 2022 (the age by which at least 75% of children have the skill) and AAP 2007 autism signs. Note: CDC 2022 moved some milestones later (walking alone to 18 mo). Is this set acceptable for Indian PG use, or should red flags follow a specific IAP / Ghai table?
8. **F8 — Vital-sign ranges.** The ranges are the PALS tables, taken from a university copy that cites PALS 2015. I could not open the PALS 2020 manual. One known difference: some copies give infant HR 100–180, this copy gives 100–190. I used 12–15 y values for 12–18 y. SpO₂ < 94% on room air as the highlight limit is from PALS. Please check against the PALS 2020 manual or APLS 6th ed, whichever the department uses.
9. **F9 — Newborn respiratory rate.** PALS gives 30–53 for all infants. I used 30–60 for newborns (upper limit 60 = WHO IMNCI fast breathing under 2 months). Many Indian NICUs use 40–60. Which range should we highlight?
10. **F10 — Hypothermia in older children.** I used < 35.0 °C core (usual textbook definition). Please confirm, or give the unit's value.
11. **F11 — Pain / sedation scales.** The flowsheet records a number only. If we later name scales (FLACC, NIPS, COMFORT-B, N-PASS), we need their licence status. COMFORT-B and N-PASS may need permission. Which scales does the unit use?
12. **F12 — Low urine output.** KDIGO: < 0.5 ml/kg/h (children). Neonatal modified KDIGO: ≤ 1 ml/kg/h over 24 h for stage 1. Many units call < 1 ml/kg/h "oliguria" in infants and children. Which one should the flowsheet highlight?
13. **F13 — Resuscitation record.** (a) Volume expander has no separate formulary entry (only Ringer's lactate `p_rl`). Should the record point to an entry, or stay "per unit protocol"? (b) Are these four outcomes right for the unit's register (routine care / monitoring / NICU / death), or add "referred out"? (c) Please check the labels against the IAP–NNF NRP FGM 2023 flow chart.

## Not sourced in this session
- IAP 2025 ACVIP full schedule table (only the abstract was read).
- PALS 2020 manual itself (values from a copy of the 2015 tables).
- Ghai 10th ed page numbers for milestone ages.
- IAP 2015 growth-chart LMS tables.
