# What's new in PG Derma Companion

Updates install automatically: when a new version is deployed, the app shows **"✨ New version available — tap to update"**.

## 2027-01-02 — Paediatrics (Beta) and safer birth details in prints
- **Paediatrics, behind More → Settings → Beta departments** (pick **Paediatrics**, then open the new **Paeds** tile in More):
  - **Paeds pack:** 99 diagnoses, 54 investigations, 55 drugs, 11 calculators, 7 pick-lists and 17 thesis scales. For the MD Paediatrics logbook: 39 NMC competencies, 56 procedures with the expected role (Performed / Assisted / Observed) and 9 postings including DRP. Sriram has not checked the clinical content yet.
  - **Child profile:** date of birth, sex, weeks of gestation at birth and birth weight. For a baby born before 37 weeks, the app uses the corrected age until 24 months.
  - **NICU/PICU flowsheet:** hourly vitals with MAP worked out for you. Values outside the usual range for the child's age are marked, and clear typos are refused. Intake, output and fluid balance add up as you go, and urine output shows in ml/kg/h from the first charted row.
  - **WHO growth charts:** weight, length/height, BMI and head size (head size up to 5 years) as z-scores and centiles, worked out from the child's date of birth and sex. WHO 2006 standards are used up to 5 years and the WHO 2007 reference from 5 to 19 years. Weight-for-height is not shown after 5 years. The charts show the −3 to +3 SD lines.
  - **Immunisation:** choose the IAP 2023 schedule (42 doses) or the government UIP (29 doses). Each dose shows as given, due, overdue or upcoming, with the next visit date.
  - **Milestones:** 45 milestones in 4 areas (gross motor, fine motor, language, social). Red flags and loss of skills already gained are highlighted.
  - **Neonatal resuscitation record:** NRP 8th edition / IAP-NNF steps, APGAR scores and outcome. Each record writes one logbook entry with your role; once your supervisor signs it, those fields are locked.
  - **Calculators and formulary:** children's doses by weight. Newborn doses are shown as text only and never calculated. Check every dose with your unit.
  - Paeds records are encrypted on your phone, sync between your own phones, and are deleted when you delete the patient. Prints leave out name, UHID and full date of birth unless you ask for identifiers for that one print.
- **Obstetrics & Gynaecology:** the de-identified delivery print now shows the month of birth only, not the full date.
- **Fixed:** when you delete a patient, the time of birth and birth weight are now cleared from the delivery and resuscitation records that stay in your logbook.
- **Faster:** in Paediatrics, OBG and Surgery, the app tidies the tag it adds to logbook notes more quickly, so a very long note no longer slows the phone.
- **Still to decide:** IAP published a 2025 schedule. The app uses the 2023 schedule until Sriram decides. IAP 2015 growth charts for 5–18 years are not included yet.

## 2026-12-27 — Study: real micro-learning
- **The daily goal and streak now count only what you answer:** MCQs, flashcards and spot diagnoses. One-liners are still in the feed, but scrolling past them no longer earns the goal, streak or XP. Streaks you already have are kept.
- **MCQs and spot diagnoses now come back for review** on the same schedule as flashcards (about 1, 3, 8, 20 and 50 days when right, tomorrow when wrong). **Study → Review due today** shows everything waiting. Questions you answered earlier get review dates spread over two weeks.
- **Mistakes** now includes missed spot diagnoses. A question leaves Mistakes only after you get it right on two later days, so one lucky guess no longer clears it.
- **After each answer** you see the learning objective, the source, the NMC competency and, for MCQs, the next review date. Sources marked **Suggested reading** still have to be checked by the admin.
- **Study → NMC syllabus coverage** shows how much of each competency you have practised and which ones have no items yet.
- **Photos for spot diagnoses:** six openly licensed photos wait in **QBank → Review questions → Photos** (admin only). Residents see a photo only after it is approved. They need internet; without it the written case is shown.
- **Fixed:** using the app on two phones could replace one phone's study progress with the other's. Answers from both are now kept.
- **Fixed:** the flashcard on genital ulcers named the wrong NACO kits. It now says kits 3, 4 and 5.

## 2026-12-27 — Safer dose calculators
- **Formulary:** if the weight is a typo (for example "-5" or "650" instead of 65.0), the app now shows **"Check the weight"** and no dose lines. Before, it showed negative or very large doses. Doses are shown for 1–250 kg.
- **Isotretinoin calculator** now shows **how much the patient has taken so far in mg/kg and as a % of the target**, with a progress bar, so you can tell the patient where they are in the course. A negative "already taken" or daily dose counts as 0 and no longer adds to the remaining dose.
- **Fixed:** saving a score (PASI, EASI, GAGS and others) no longer fails if that score was deleted on your other phone while the screen was open. It is saved as a new score instead.

## 2026-12-26 — Obstetrics & Gynaecology (Beta) and safer logbook exports
- **Logbook exports leave out UHIDs by default.** Tick **Include UHIDs in this export** if you need them; it unticks itself after each export. MTP and family-planning entries (sterilisation, IUCD, D&C, suction evacuation, DMPA and similar, also when only the indication or notes mention them) never show UHID, indication or notes in the Excel or PDF, because the MTP Act s.5A protects these women's identity.
- **Batch hub:** the "share my procedure counts" text now says plainly that batch members and the admin can read your counts by procedure name. The median and highest count are shown only when at least 3 residents share.
- **WhatsApp care messages** for the Beta departments use the patient's first name only, with a **Remove name** button.
- **The More profile card** shows your active department (for example "MS Obstetrics & Gynaecology").
- **Obstetrics & Gynaecology, behind More → Settings → Beta departments:**
  - **ANC:** register a pregnancy from LMP or a dating-scan EDD, see GA and which visits are done, due or overdue (India 4-visit or WHO 8-contact schedule), record each visit with the checks due at that GA and danger signs. BP ≥140/90 and Hb below 11 are flagged.
  - **Labour Care Guide (WHO 2020):** timed observations in the WHO layout with alert cells, the cervix alert by hours at the same dilatation, the second-stage alert and a cervix-vs-time plot.
  - **Labour room log:** each delivery (mode, outcome, birth weight, APGAR, AMTSL, perineal tear, blood loss, Robson group) writes one logbook entry with your role; once your supervisor signs it, those fields are locked.
  - **PPH tracker:** time since birth, cumulative blood loss with severity, vitals with shock index, and the E-MOTIVE bundle steps with the time each was done (tranexamic acid flagged after 3 hours).
  - **Calculators and formulary:** EDD with a date picker, CRL, shock index, Ganzoni, methotrexate, Robson and more. Modified Bishop stays hidden until Sriram confirms its cut-offs.
  - Prints are de-identified unless you ask for identifiers for that one print.

## 2026-12-23 — Study mentor
- **Study → Study mentor** looks at your own answers and tells you what to do today: redo mistakes, your weakest topic, a new topic, flashcards that are due and one theory answer. Tap **Start** on each; it ticks itself off.
- New users begin with a 15-question baseline test across topics.
- **Topic check** sorts every topic into Weak, Needs work, Not started or Good. A topic with fewer than 3 answers is not judged.
- Set your **exam date** to see how many new questions a day you need, keeping the last 2 weeks for revision.
- It works offline from fixed rules, not AI, and your results stay on your phone and in your own encrypted backup.

## 2026-12-23 — QBank and theory papers for MD residents
- **Study → QBank** (replaces the MCQs tile): questions by topic, with your accuracy for each. Make a custom module by topic, level, number, and "not attempted / got wrong / bookmarked".
- **After you answer an MD question, every option is explained**, not just the right one. The heart bookmarks a question, **Redo mistakes** brings back the ones you got wrong, and the end of a module offers the ones you just missed.
- **Theory papers:** Papers I to IV, 10 questions of 10 marks each. Write your answer, open the model answer, tick the points you covered and save your marks.
- **Nothing new reaches residents without approval.** 60 MD-level MCQs and 40 theory answers wait in **QBank → Review questions** (admin only). Approve, or mark "Needs a fix" with a note. If an approved item is edited later, it needs approval again.
- **Fixed:** in the Bento, X Dark and Obsidian themes, the text on marked right and wrong answers could be almost invisible, depending on the phone's light or dark setting.

## 2026-12-20 — Thesis visits, care-card dates and report count fixed
- **Thesis visits now go into the right week.** If a patient missed W4 and came at week 8, the app saved that visit as W4, so the PASI/VASI and CRF values landed in the W4 column of your SPSS export. Now:
  - A new visit is matched to the scheduled visit **closest to today's date**. For an enrolled patient, "+ Visit" shows a **Thesis visit** choice with due dates, so you can change it before saving.
  - A visit that was skipped shows as **"missed"** on the patient's schedule. It stays blank in the export and stops appearing as overdue. You can still tap *record* to fill it in.
  - **Please check visits you have already saved.** If a patient missed a visit before this update, later visits may carry the wrong week. Open the visit and correct **Visit label** and the export will follow.
- **WhatsApp care cards pick the right date.** The biopsy card now uses only the patient's *Suture removal* reminder, and the report card only an *HPE report* or *Lab report* reminder. Before, they took whichever reminder came next, so a review date could be sent as the suture removal date. Overdue dates are never used. If there is no matching reminder, the date stays blank and a note asks you to fill it in.
- **Today → "Reports to trace"** now goes down when you mark a report as correlated. Before, it kept counting finished reports.
- **Investigations:** tapping Cancel when asked for the final report no longer marks it as correlated.

## 2026-12-19 — General Surgery (Beta)
Turn on **More → Settings → Beta departments**, then pick **General Surgery**. Dermatology and Medicine screens stay the same.
- **Surgery pack:** 86 diagnoses with ICD-10 codes, 41 investigations, 37 adult drugs with sources, 23 NMC competencies and 66 logbook procedures with the expected role. The clinical content has not been checked by a surgeon yet, and the NMC lists are marked "verify with curriculum".
- **Surgery hub (More → Surgery):**
  - **OT log:** role, ASA, wound class, urgency, anaesthesia, times, blood loss and Clavien-Dindo complications. **Each operation also goes into your logbook automatically**, and edits on either side stay in step. Once your supervisor signs the entry, its procedure, role, date and supervisor are locked.
  - **WHO surgical safety checklist:** Sign In, Time Out and Sign Out for each operation. It shows the patient's recorded allergies and warns if you answer "no known allergy" when one is recorded. This is your training record, not the hospital's form.
  - **Operation note:** you write it, and the header fills in from the OT log. It prints without name or UHID unless you tick "include identifiers" for that one print.
  - **Calculators:** Alvarado, ASA, BISAP, Glasgow-Imrie, Glasgow-Blatchford, burns %TBSA and Parkland (both burns tools are for adults only). An unfinished score says "Incomplete", not 0.
  - **Excel export** of the OT log has no name or UHID columns, and warns if the linked patient's name or UHID is typed in the procedure or diagnosis.
- **Privacy fixes for everyone:**
  - Procedure names you type under "Other" now count as "Other" in the shared Batch comparison, so a patient detail typed there isn't shared.
  - If you delete a patient on one phone, Medicine or Surgery records added for them on your other phone are now removed at the next sync.
  - The delete-patient message now says that logbook and OT log entries stay as your training record.

## 2026-12-14 — Daily knowledge feed on Today
- **Today now shows the newest journal digests inline**, with a "new" count and *See all* to open the full digest.
- **Filter chips:** All, your most common topics (for example Dermatopathology or Vesiculobullous) and **Saved**.
- **Key exam pearl:** tap it on any post to reveal the paper's top key point for revision.
- **Save with the heart.** Saved posts stay on your phone for exam revision. An empty Saved list explains how to add posts.

## 2026-12-14 — Clinical is now everyone's look
- **Everyone now gets the Clinical theme automatically** after tapping update. Nobody needs to change a setting.
- The admin can still pick a different theme in Admin → Designs. A new deploy from there replaces Clinical for everyone.

## 2026-12-14 — New "Clinical" theme (designed in Google Stitch)
- **Admin → Designs now has a sixth theme, Clinical:** warm clinical-paper background, deep teal, a soft skin-tone accent and slate text, with Inter for the interface and Source Serif for long reading text (study cards, explanations, feed posts). It follows each phone's light/dark setting.
- **Calm sign-in screens:** under Clinical, the welcome, approval and PIN screens drop the moving gradient for a plain card, matching the Stitch design.
- Nothing changes for anyone until the admin previews and deploys it. Roll back from Deploy history as usual.

## 2026-12-13 — Allergy and G6PD flags are kept on repeat visits
- **Quick add no longer erases safety flags.** If you typed the UHID of an existing patient straight into Quick add (without tapping "Load details"), saving the new visit wiped their safety flags (G6PD deficient, Pregnant, Diabetic…) and drug allergies. Now anything you tick is **added** to what was already recorded, and the "Existing patient" note shows what is already flagged. To remove a flag, open the patient with "Load details" (or + Visit from their page) and untick it. Check any patients you added repeat visits for this way, in case a flag was lost before this fix.
- **A diagnosis you typed but didn't tap "Add" for is now saved.** Before, it was quietly dropped when you hit Save.
- **Slit-skin smear:** a site grading typed above 6 (e.g. "10") or below 0 is now held to the 0–6 scale, so the bacteriological index can't come out impossible.
- **Isotretinoin calculator:** when the dose already taken reaches the target, it now says **"Target cumulative dose reached"** with the mg/kg taken, instead of "0 days (— months)".

## 2026-12-12 — General Medicine (Beta)
Turn on **More → Settings → Beta departments**, then pick **General Medicine**. Dermatology users see no change.
- **Medicine pack:** 83 diagnoses with ICD-10 codes, 38 investigations, a 39-drug formulary and 11 calculators (each drug and calculator shows its source), 48 NMC competencies and 32 logbook procedures with the expected role (Performed / Assisted / Observed), and 13 thesis scales (copyrighted ones are flagged as needing a licence). The competency and procedure lists are marked "verify with curriculum" until checked against the official NMC document.
- **Medicine hub (More → Medicine):**
  - **Calculators:** qSOFA, CURB-65, CHA2DS2-VASc, HAS-BLED, Child-Pugh, MELD, MELD-Na, GCS, NIHSS, Wells PE and DVT. GCS has an **Intubated (VT)** option, and lab inputs warn you if a value looks like the wrong unit.
  - **Formulary** for Medicine drugs, with sources.
  - **Ward round notes** in SOAP format, with an ICD-10 diagnosis picker.
  - **ICU flowsheet:** works out MAP, the 24-hour fluid balance and urine output in ml/kg/h.
  - **Drug chart:** active, scheduled and stopped orders. "Given" times you tick on two phones are merged, not overwritten.
  - **Discharge summary:** prints without name or UHID by default. Tick "include identifiers" for one print only. You get a warning if you type a name or UHID into the text.
- When Medicine is active, the **logbook, targets, export and Home progress** use the Medicine procedures. Adding a logbook entry shows the expected role for that procedure, and the printed logbook is headed "MD General Medicine" with a Head of Department signature column.
- **Also fixed for everyone:**
  - The formulary now shows a single weight-based value as one number (e.g. "0.2 mg/kg") instead of "0.2–0.2".
  - Deleting a patient now also deletes their Medicine notes, flowsheet, drug chart and discharge summaries.
  - The print area is cleared when the app locks.
- **Privacy:** all Medicine records stay encrypted on your phone. Nothing goes to any server.

## 2026-12-09 — Thesis Studio (Beta)
Turn on **More → Settings → Beta departments** to try it. Nothing changes for anyone who leaves Beta off.
- **Thesis Studio** walks your thesis from protocol to bound copy:
  - **Protocol builder** and **sample-size calculators** (single proportion, single mean, two proportions, two means, correlation). Each one shows its formula and source, so your guide or statistician can check it.
  - **Questionnaire / CRF builder:** Likert, multiple choice, numbers, dates, body-map and photo fields, skip logic and auto-scoring. A form is frozen as a version once data entry starts.
  - **Scale library:** free scales are built in. Copyrighted ones (e.g. DLQI, SF-36) appear only as "permission needed".
  - **Consent form and patient information sheet** in English, Telugu and Hindi (get the Telugu and Hindi checked by a native speaker / your IEC), plus IEC and CTRI checklists.
  - **Data entry on the phone, offline**, and printable paper forms with the same field codes.
  - **Master chart and statistics:** descriptive stats, chi-square / Fisher, t-tests, Mann-Whitney, Wilcoxon, ANOVA / Kruskal-Wallis, Pearson / Spearman. The p-values were checked against SciPy. Tables, charts and a plain-sentence Results draft come from your numbers.
  - **Thesis assembly** in university chapter order with Vancouver references, exported to **Word (.docx)** and **PDF**, and a thesis timeline with your university's deadlines.
- **Privacy:** thesis data stays encrypted on your phone. Exports leave out names, UHID and phone unless you tick "include identifiers" for that one export.

## 2026-12-06 — Correct dates for after-midnight work
- **Dates no longer slip back a day between midnight and 5:30 am.** A few places worked out the date in UK time (UTC) instead of Indian time, so anything done in the early hours got yesterday's date. Fixed in:
  - **Thesis:** patients auto-enrolled when you save Thesis setup now get the day they were registered as their enrolment date. Before, a patient registered at 1 am on 6 Dec was enrolled on 5 Dec, which shifted their follow-up visit dates and the Enrol_date column in the SPSS export. Patients already enrolled keep their dates, so check any you registered after midnight.
  - **Batch chat:** messages sent after midnight now appear under today's date heading, not yesterday's.
  - **NMC logbook export:** the "Entered by resident on" and "Reopened on" dates for supervisor sign-offs now show the Indian date.
- **VASI:** a hand-unit value typed as a negative number is now treated as 0, and the total can't go over 100.

## 2026-12-02 — Admin dashboards and a cheaper Batch hub
- **Admin → Analytics / Storage / Health** (admin only):
  - **Analytics:** approved / pending / rejected, sign-ups per week, by residency year, and batches with members and messages this week.
  - **Storage:** document counts per collection, and estimated storage and daily reads/writes against the free Firebase limits. The gauges turn yellow at 70% and red at 90%.
  - **Health:** errors in the last 24 h and 7 days by message and version, the approval bot's last run, the latest GitHub deploy and PR-check status, and a 🟢 / 🟡 / 🔴 summary at the top.
  - Sections that need per-user usage counts (active users, platforms, Drive, sync, version adoption) say so. Those counts are built but **switched off** until the consent wording is agreed (PR #25).
- **Approval bot heartbeat:** the bot records each run, so Health turns red if it stops for more than 10 minutes.
- **Batch hub is about 100× cheaper to reopen:**
  - Chat, calendar, members and shared counts are kept, encrypted, on your phone. Reopening fetches only what's new: about 2 reads instead of about 240.
  - Older chat loads when you scroll up or tap "Load older messages".
  - Deletes by other members can take up to a day to disappear from your phone.
- **Security rules tightened:** monthly call-relay totals can only be written to month-named records. The new system status record is admin-only.

## 2026-11-29 — Safer dose display and clearer score progress
- **Formulary:** the weight-based dose now shows how often to give it, e.g. methotrexate at 60 kg reads **"12–25 mg/WEEK"** (before it said just "12–25 mg", which could be misread as daily). Other examples: "300 mg/day" for hydroxychloroquine, "12 mg single dose" for ivermectin.
  - When the weight-based dose goes over the drug's maximum, a **"capped at max"** tag now shows, so you know the number was limited (e.g. griseofulvin at 60 kg → 1000 mg/day).
- **Score calculators:**
  - The PASI and EASI screens now say when a response milestone is reached, e.g. "77.8% improvement · **PASI 75 reached**" (PASI 50/75/90/100, EASI 50/75/90).
  - If the score is higher than baseline, it now says "**50% worse**" instead of "-50% improvement".
  - Objective SCORAD now shows its severity band too: mild <15, moderate 15–40, severe >40.
- **Compounding:** if the ingredient percentages add up to 100% or more, you now get a warning instead of a negative amount of base.

## 2026-11-26 — Decluttered screens
- **Today:**
  - "Scroll the feed" moved off Today (it's one tap away in Study).
  - Only one backup reminder shows at a time.
  - Quick actions are one row of four (Reports and Checklists stay in Profile; on the Bento home, Reports replaces New case because the grid has its own Quick add).
  - The empty "Recent cases" card is now one line, and the footer counts are gone.
- **Community:** the extra "New post" icon in the top bar is gone (post from the composer box or the + button).
- **Study:** the topic list shows 6 topics with an "All topics" button instead of a 22-row list.

## 2026-11-26 — Unified themes for every page
- **Admin → Designs → Theme** now styles the whole app, not just Today: top bar, navigation, cards, buttons, chips, forms, Patients, Study, Community, Profile, the swipe feed and the admin console.
  - **Classic** — teal and white; follows each phone's light/dark setting.
  - **Bento** — white and stone, pastel tiles, black pill buttons, red accent.
  - **Glass** — dark navy with glowing colour behind frosted cards.
  - **X Dark** — OLED black, hairline borders, blue accent.
  - **Obsidian** — soft dark, indigo and emerald.
- Picking a theme also picks the layouts that suit it (Bento grid home, X-style or Instagram Community feed, micro-learning study deck); you can still fine-tune each one.
- With any theme other than Classic, everyone sees the same look whatever their phone's dark-mode setting, so only the admin decides how the app looks.
- Text contrast was checked on every page in every theme (at least 4.5:1). Older "Bento Glass" deploys carry over as the Glass theme.

## 2026-11-26 — Bots switched on, bot script secured
- The bots are live. They check every 15 minutes and make at most one post per check, so a run never hits Google's 6-minute limit. A bot never posts twice in one day.
- The admin bot script in the repo now matches the one running in Google Apps Script, including the owner-only guard (only the admin or the script's own schedule can run its functions — not visitors to its web link). This fix had been live since 20 Nov but was never merged.

## 2026-11-26 — Community bots (clearly labelled)
- **Four AI bot accounts keep the Community lively.** Each name ends in "Bot", each post and reply carries a **BOT** badge, and every post ends with an "AI-generated — verify with your faculty" line. Bot profiles say "Automated account".
  - **Case of the Day Bot** — 9 am: a teaching case (no real patients) asking for your diagnosis. The answer with clues and first-line management appears in the thread that evening.
  - **Basics & SOP Bot** — 1 pm: a basics lesson or a step-by-step procedure SOP (KOH mount, Tzanck, slit-skin smear, punch biopsy, peels, cryotherapy, patch testing and more), with its source. It also answers a resident's Question if nobody has replied within an hour.
  - **Thesis Coach Bot** — 6 pm on Mon/Wed/Fri: one research-method tip (PICO, sample size, CTRI, consent, statistics). It never writes thesis text or invents data.
  - **Journal Club Bot** — 8 pm: opens a discussion on a real paper from the live Journal digest, with the link.
- Bots post automatically. **Admin → Bots** switches each one, or all of them, on or off. Any bot post can be deleted from its ⋯ menu.
- Setup: paste the latest `tools/admin-bot.gs` into the admin bot script and run `setupBots()` once (it uses the same free Gemini key as the study bot). Done on 26 Nov.

## 2026-11-26 — Admin can deploy new designs
- **Admin console → Designs:** pick the look for everyone, preview it on your own phone first, then deploy. A deploy history lets you roll back in one tap.
  - **Home screen:** Classic (teal hero), **Bento** (light bento grid — a case/study carousel, daily goal, streak, quick quiz and what's due) or **Bento Glass** (the same grid on dark frosted glass).
  - **Community feed:** X-style timeline or Instagram feed (the old quick switch is still on the Pending tab).
  - **Study feed:** Classic swipe feed or the new **Micro-learning deck** — obsidian cards, monospace topic pills, indigo and emerald accents, and a compact thumb rail at the bottom right.
- "Preview on this phone" changes only the admin's own phone; residents keep seeing what is live until you press **Deploy to everyone**.

## 2026-11-26 — Score and dose accuracy fixes
- **SALT (alopecia areata) grading corrected.** The band under the score now shows the standard subclass — S0 none, S1 <25%, S2 25–49%, S3 50–74%, S4a 75–95%, S4b 96–99%, S5 100% (Olsen 2004) — together with the 2022 severity grade (limited ≤20%, moderate 21–49%, severe ≥50%). Before, a 22% loss was shown as "S2", and 0% as "S1".
- **Isotretinoin calculator:** the current dose now shows two decimals, so low-dose regimens read correctly (15 mg/day at 60 kg = 0.25 mg/kg/day, not 0.3).
- **SCORAD and SALT:** a negative or over-100% entry by mistake can no longer push the score below 0 or above the maximum.

## 2026-11-20 — Journal digest
- **New: Journal digest** (Home card, Profile → Journal, and mixed into the swipe Feed). New dermatology papers — reviews, trials, meta-analyses and guidelines from JAAD, BJD, JAMA Dermatology, JEADV, IJDVL, IDOJ and more — summarised for residents: headline, short summary, key points, and "what it means for you", with a link to the paper.
- **Pictures with credit:** a figure from the paper only when the paper is open access under a Creative Commons licence; otherwise an openly licensed illustrative image, or none. Every picture shows its credit and licence.
- Save posts, filter by topic, share to WhatsApp. Read posts stop showing as "new". Works offline once loaded.
- **Admin console → Journal digest:** the bot drafts papers every morning; review, edit, publish now or schedule. Add any paper by PMID or DOI and the bot writes it within a minute or two, or write a post yourself with your own picture. Optional auto-publish and papers-per-day setting.

## 2026-11-20 — Website look in the app; PIN-only login on a new phone
- **The app now looks like the website:**
  - Teal hero on Today with your greeting, what's due and your study streak, plus a coral "Scroll the feed" button.
  - Gradient icon tiles, rounder cards, bolder headings, a blurred top bar and gentle fade-in animations on every screen.
  - The Study hub's streak card is now a teal hero too.
- **One Gmail = one account.** Signing in with the same Google account anywhere always opens the same account; nobody can create a second one with that email.
- **New phone? Just your PIN.** If your encrypted backup is on in Google Drive, a new phone shows "Welcome back, Dr. Name — enter your PIN". Your data comes back, with no new account and no new PIN. "Start fresh" is still there if you want an empty phone.
- **Backup reminder on Today:** "Log in on any phone with just your PIN — Turn on backup" (one tap, or Later).

## 2026-11-20 — Public website
- **Landing page:** https://osmosis0415-a11y.github.io/pg-derma-companion/site/ — designed in Canva, built as a fast real page.
  - Teal hero, real app screenshots, features, how it works, privacy and invite sections.
  - **Join PG Derma** buttons open the app sign-up.
- Invite links now open this page first, so friends see what PG Derma is, and the referral code still carries through to sign-up.

## 2026-11-20 — Find people, Twitter/X look by default
- **Find people:** a 🔍 search icon on Community (and a search bar on Explore). Search residents by name, college or level, with "Suggested for you" (your college first, then the most active) and Follow buttons in the list.
- **Every resident gets a public profile** as soon as they sign in, so everyone can find, view, follow and message each other.
- **Followers / Following lists:** tap the counts on any profile.
- **Twitter / X look is now the default:** compact timeline with @handles, X-style tabs, a "What's happening in your OPD?" composer and a floating ＋ post button. The admin can still switch to Instagram style.
- "Show me on the leaderboard" off now only hides you from the leaderboard; your profile stays visible.

## 2026-11-20 — New sign-up, log-in and invites
- **Welcome screen:** an animated brand background, a swipeable tour of the app (Swipe to learn, Community, Logbook, Streaks), and separate **Create account** and **Log in with Google** buttons. Still no passwords.
- **Sign-up details:** name, college and level (JR1/JR2/JR3, Senior resident, Faculty, PG aspirant), an optional referral code, and the community rules to accept.
- **Live approval tracker:** steps from Google to Details, Approval and Ready. The app opens by itself the moment you're approved, and there's an Ask-the-admin-on-WhatsApp button.
- **Invites and referrals:** everyone has an invite code and link (Profile → Invite batchmates). Opening someone's link fills in their code at sign-up. When the admin approves the new person, the inviter gets a "joined with your invite 🎉" notification.
- **Admin** sees each request's college, level and who referred them, in the app and in the admin console.
- **PIN screen** redesigned: "Welcome back, Dr. Name", PIN dots that fill as you type, and a shake on a wrong PIN. Your sign-up name and college carry into the app.

## 2026-11-20 — Follow, messages, notifications, profile photos, story polls & quizzes
- **Profile photos:** tap your avatar on your profile to add one. It shows on posts, comments, stories, messages and the leaderboard.
- **Follow / followers:** follow anyone from their profile, see follower and following counts, and use the new **Following** feed filter.
- **Messages (DMs):** private 1:1 chats from any profile (Message button), with unread counts. Inbox is the paper-plane icon on Community.
- **Notifications page** (heart icon on Community): likes, comments, new followers, messages, missed calls and story answers, with a red badge.
- **Your story:** share a photo, text, **poll** or **quiz** for 24 hours from "Your story" (the + circle). Batchmates vote and see live results; quizzes show right or wrong.
- **Admin: app style switch.** Admin → App style lets you choose **Instagram style** or **Twitter / X style** (compact text timeline) for everyone. It's also in the admin console.
- **Push notifications:** built in, switching on once the web push key is added.

## 2026-11-20 — Community, new brand, admin console, admin calls
- **New look:** a teal-to-coral brand, a new logo (a dermoscope lens over skin layers), new app icons, gradient story rings and gold streak flames.
- **Community tab** (bottom bar) for every approved resident, no batch needed:
  - Post cases, questions and pearls, with a de-identified photo if you want.
  - Like (double-tap works), comment, share and report.
  - **Stories** of anyone who posted in the last 48 hours.
  - **Explore** grid that mixes peer cases with study cards.
  - **Leaderboard** for this week, all time and streaks, plus public **profiles** with a photo grid and badges.
- **"For you" ranking:** the app learns from what you spend time on, like, save, comment on and get wrong, and puts those topics first. Your Feed now mixes in peer cases. All of this is worked out on your phone.
- **Discuss** button on every Feed card.
- **Admin console:** a separate page at /admin.html. Sign in with the admin Google account, no PIN needed. Overview, users, study content, reports, posts, batches, study reminders, errors and links.
- **Admin can call anyone** (voice or video) from Users, no batch needed. Residents with calling switched on can call each other from profiles.
- The batch is optional; everything except batch chat and calendar works without one.

## 2026-11-19 — Study: daily streak, swipe feed and content bot
- **New Study tab** (bottom bar). It comes with 154 dermatology PG items written from standard texts: 42 MCQs with explanations, 42 flashcards, 20 spot-diagnosis vignettes and 50 high-yield one-liners, across 20 topics.
- **Feed**: an endless full-screen swipe-up feed, like Reels but all dermatology. Answer MCQs inline, tap to reveal flashcards and diagnoses, double-tap to save, share to WhatsApp, and see a checkpoint every 15 cards.
- **Streak and daily goal** (5/10/20/30 a day): a flame counter, a 7-day row and a celebration when you hit the goal. It shows on the Today screen too.
- **Flashcards use spaced repetition**: Again, Hard, Good or Easy decides when a card comes back.
- **Mistakes** and **Saved** lists for revision; topic-wise progress.
- **Daily reminder**: an optional email at your chosen time, sent only on days you haven't studied, plus a one-tap Google Calendar reminder.
- **Content bot**: every morning it drafts new items with free Gemini AI on a rotating topic and emails the admin to Publish or Discard each one. The admin can also edit them in Admin → Content. Nothing reaches residents until approved.
- Bottom bar: Today · Patients · Study · Batch · Profile. New case stays first in Today's quick actions.

## 2026-11-19 — Today dashboard and group calls
- **New home: Today.** Opens with what's due today (follow-ups, thesis visits, reports to trace, overdue in red), your logbook and thesis progress bars, six quick actions, your batch (who's online, new messages) and your four latest cases.
- Bottom bar is now Today · Patients · Add case · Batch · Profile. Photos moved to quick actions and Profile.
- **Group calls (up to 4, voice or video).** Batch hub → Members → Group call: pick up to 3 online batchmates. They get a ringing screen and join with voice or video. Same rules as 1:1 calls: only people the admin switched calling on for can start or join, and nothing is recorded. Uses the same free relay.
- Deleting a batch also deletes its group-call rooms.

## 19 Nov 2026 (familiar layout)
- **Layout people already know:** a quick-access row of circles at the top of Home (New case, Follow-ups, Thesis, Reports, Logbook, Photos, Formulary, and batchmates online), then **Recent cases** with each case's photo, scores and quick actions.
- **Profile tab** replaces "More": your counts (patients, photos, procedures), Edit profile, circles for every tool, and a grid of your clinical photos.
- The top bar has a 🔔 for due reminders and 💬 for batch discussion, each with a count. The bottom bar is Home · Patients · Add case · Photos · Profile.
- Kept clean and clinical: one teal accent, no social-media styling.
- **Calls:** fixed a timing issue that could stop a call from connecting on the receiver's side. Call problems now show up in Admin → Errors.

## 19 Nov 2026 (calls)
- **1:1 voice & video calls** between batchmates: Batch hub → Members. A green dot shows who has the app open; tap 📞 or 🎥 to call. The call screen has ringing, answer (voice or video), mute, camera on/off, switch camera and a timer.
- **Calling is off by default.** The admin switches it on per person in Access requests → Approved ("Calls on/off"), and the database rules enforce it.
- Calls go phone-to-phone; across blocked networks they relay through ExpressTURN's free tier (1 TB a month, no card). Nothing is recorded or stored.
- The app won't auto-lock in the middle of a call.

## 19 Nov 2026 (fix)
- **Fixed: "Delete batch" did nothing** in some browsers and installed apps. The browser's pop-up box was blocked. All confirmations (delete, clear chat, PIN change, erase, remove member…) now use the app's own dialog, which works everywhere.

## 19 Nov 2026 (admin tools)
- **Admin → Access requests → Batches:** see every batch with its members and message count. Remove members, clear a batch's chat, or delete the whole batch (chat, calendar, shared counts and members). You must type DELETE to confirm.
- **Batch creators** can clear the chat or delete their batch from Batch hub → Members.
- The app admin can delete any chat message or event inside a batch.
- **Rejected requests** now have a Remove button to clear old records.

## 19 Nov 2026 (batch chat)
- **Batch group chat:** Batch hub → **Chat**. Message your whole batch inside the app. Unread messages show as a red count on the Chat tab. Delete your own messages; the batch admin can delete any.
- A reminder sits above the chat, and you're asked to confirm before sending anything that looks like a UHID, OPD number or phone number.

## 19 Nov 2026 (new look)
- **Cleaner, more professional design** (from the Canva "UI v3" mockup): white cards with thin borders, one teal accent, quieter chips and tags, and outline icons instead of emoji in the menus, tiles and sign-in screen.
- Dark mode updated to match.

## 19 Nov 2026 (admin bot, Drive stays connected, error reports)
- **Google Drive stays connected.** No more "reconnect" bar every hour; the app renews access silently in the background.
- **Sign-in fixed for the installed app** (home-screen icon): Google sign-in now uses a popup that works inside installed apps.
- **Approval bot for the admin:** an email (optionally Telegram) arrives for every new sign-up, with one-tap Approve / Reject.
- **Error reports:** if something breaks, a short, scrubbed report (no names, emails, UHIDs or notes) reaches the admin under More → Access requests → Errors.

## 19 Nov 2026 (Google sign-in & approval)
- **Sign in with Google** is now required to open the app. New accounts wait for **approval by the admin (Dr. Sriram)**; the screen unlocks automatically once approved. There's a button to ask for approval on WhatsApp.
- Admin: **More → Access requests** to approve, reject or revoke. Revoked accounts are locked out the next time the app goes online.
- Once approved, the app still works offline. Google Drive sync uses the same Google account.
- Fixed: the very first visit could reload the page once while the offline cache installed.

## 19 Nov 2026 (Google Drive)
- **Cloud sync now uses your own Google Drive.** Settings → Cloud sync → **Connect Google Drive**. Records and photos are saved, encrypted with your PIN, in a hidden PG Derma folder in *your* Drive (your own 15 GB, not a shared limit). The app can't see any of your other Drive files.
- **Restore from Google Drive** on a new phone from the first screen.
- If Google's 1-hour access expires, a blue **"Tap to reconnect Google Drive"** bar appears — one tap and syncing continues.
- The email/password login is now only for the Batch hub.

## 19 Nov 2026 (accounts)
- **Email verification:** new email accounts get a verification link; Cloud sync and the Batch hub unlock once it's clicked (Google accounts are verified automatically).
- **Account section** in Settings: sign out, change password, and delete your account and cloud data (data on your phone is never touched).

## 19 Nov 2026 (later)
- **Email sign-in for Cloud sync:** create an account, sign in or reset your password with email, right in Settings → Cloud sync (Google sign-in still works).

## 19 Nov 2026
- **Cloud sync (end-to-end encrypted):** patients, visits, scores, logbook, thesis data and photos stay in sync across your phone, iPad and laptop. Everything is encrypted with your PIN before upload. (Settings → Cloud sync)
- **Restore on a new phone:** "Restore from cloud" on the first screen.
- **Refresh no longer locks the app.** It stays unlocked until your auto-lock time (default 15 min; change it in Settings).
- **Over-the-air updates** with an in-app update bar.
- **Batch hub (Firebase):** shared batch calendar and anonymous logbook comparison with your batchmates.
- Fixed: PIN field not accepting typing; Enter key reloading Quick add; WhatsApp templates losing placeholders.
- New: UHID barcode/QR scan (Android), memory-safe encrypted backups, Android notifications, correlation reminders for traced reports.

## 19 Nov 2026 — v1.0
- First release: OPD quick-add, encrypted photo vault with ghost overlay, compare and Conference-mode de-identification, body/face/mucosa/nerve mapper, PASI/EASI/SCORAD/SALT/MASI/VASI/GAGS/DLQI, investigations board, NMC logbook export, thesis CRF builder with SPSS export, formulary and calculators, OT checklists, analytics.
