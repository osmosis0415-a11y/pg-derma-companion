/* ===== Learning objective, source, NMC competency and photo for each built-in study item =====
   Row: id | objective (completes "You should now be able to ...") | source (only for items that had none).
   A source with a PMID was matched in PubMed. Every other source here is a suggested textbook chapter that Sriram still has
   to check (docs/review/study-sources.md); the app labels those "Suggested reading".
   The objective is shown only after the answer, because it can give the answer away. */
const STUDY_META = {};
`
m001|name the MDT drug that darkens the skin and counsel the patient about it
m002|state the length of WHO MDT for multibacillary and paucibacillary leprosy
m003|interpret a lepromin test and explain why it is not diagnostic
m004|recognise Lucio phenomenon and the type of leprosy it occurs in
m005|choose treatment for severe recurrent ENL and state its main contraindication
m006|tell Munro microabscesses from the spongiform pustules of Kogoj
m007|calculate PASI and state its maximum score
m008|treat methotrexate toxicity with the right rescue drug
m009|match each psoriasis biologic to its target cytokine
m010|list the histological features of lichen planus
m011|link the desmoglein profile to the clinical type of pemphigus
m012|use salt-split skin to separate roof-binding from floor-binding diseases
m013|interpret direct immunofluorescence in dermatitis herpetiformis
m014|use the Nikolsky sign to separate intraepidermal from subepidermal blistering
m015|interpret acantholytic cells on a Tzanck smear
m016|link Wood's lamp fluorescence in tinea capitis to the organism
m017|identify pityriasis versicolor on a KOH mount
m018|recognise erythrasma under Wood's lamp
m019|treat crusted scabies
m020|identify molluscum contagiosum from its inclusion bodies
m021|prescribe first-line treatment for early syphilis
m022|diagnose chancroid from the ulcer and the Gram stain
m023|identify donovanosis from a tissue smear
m024|recognise lymphogranuloma venereum from the groove sign
m025|classify SJS, SJS/TEN overlap and TEN by body surface area
m026|decide when to screen for HLA-B*15:02
m027|use drug latency to separate DRESS from other drug eruptions
m028|calculate a cumulative isotretinoin dose
m029|use Wood's lamp to separate depigmentation from hypopigmentation
m030|classify vitiligo into its main clinical types
m031|name the strongest prognostic factor in primary melanoma
m032|elicit and interpret the Darier sign
m033|name the virus behind Kaposi sarcoma
m034|recognise pellagra from its skin signs
m035|explain the defect in acrodermatitis enteropathica
m036|recognise exclamation-mark hairs and what they mean
m037|date the trigger of telogen effluvium from the history
m038|classify erythema nodosum among the panniculitides
m039|decide when Sweet syndrome needs a search for malignancy
m040|explain the role of filaggrin in atopic dermatitis
m041|recognise Gottron papules and what they mean
m042|counsel a pregnant woman with anti-Ro antibodies about fetal risk
c001|diagnose leprosy using the WHO cardinal signs|WHO Guidelines for leprosy (2018); IADVL: Leprosy
c002|separate type 1 from type 2 lepra reactions and treat each|IADVL: Lepra reactions; Rook: Leprosy
c003|grade a slit-skin smear on the Ridley scale|IADVL: Leprosy, slit-skin smear
c004|explain the Auspitz sign from the histology of psoriasis|Rook: Psoriasis; Lever: Psoriasis
c005|list the diseases with a true Koebner response|Rook: Psoriasis; Bolognia: Psoriasis
c006|diagnose pityriasis rosea and rule out secondary syphilis|Rook: Pityriasis rosea; Bolognia: Other papulosquamous disorders
c007|describe the morphology of lichen planus|Rook: Lichen planus
c008|read a DIF report in the common immunobullous diseases|Rook: Immunobullous diseases; Lever: Vesiculobullous diseases
c009|suspect paraneoplastic pemphigus and plan the tumour search|Rook: Immunobullous diseases; Bolognia: Pemphigus
c010|choose first-line treatment for moderate to severe pemphigus vulgaris|Joly et al., JEADV 2020;34:1900 (PMID 32830877)
c011|separate endothrix, ectothrix and favus|Rook: Fungal infections
c012|recognise a kerion and treat it without incision|Rook: Fungal infections
c013|prescribe permethrin correctly to a patient and the household|Rook: Arthropods; IADVL: Scabies
c014|arrange the forms of cutaneous tuberculosis by host immunity|IADVL: Cutaneous tuberculosis; Rook: Mycobacterial infections
c015|perform diascopy and interpret apple-jelly nodules|Rook: Mycobacterial infections
c016|interpret treponemal and non-treponemal tests together|NACO National Technical Guidelines on STI and RTI (2024); IADVL: Syphilis
c017|recognise the skin signs of secondary syphilis|Rook: Syphilis; IADVL: Syphilis
c018|choose the correct NACO kit for a genital ulcer|NACO National Technical Guidelines on STI and RTI (2024)
c019|calculate SCORTEN and time it correctly|Bastuji-Garin et al., J Invest Dermatol 2000;115:149 (PMID 10951229)
c020|diagnose fixed drug eruption and name the likely culprits|Rook: Drug eruptions; IADVL: Drug eruptions
c021|recognise AGEP and separate it from pustular psoriasis|Sidoroff et al., J Cutan Pathol 2001;28:113 (PMID 11168761)
c022|monitor a patient on isotretinoin safely|Rook: Acne; IADVL: Acne
c023|explain the four steps in acne pathogenesis|Bolognia: Acne vulgaris
c024|use Wood's lamp in melasma and state its limits in darker skin|Rook: Acquired pigmentary disorders; IADVL: Melasma
c025|score vitiligo activity with VIDA before planning surgery|Njoo et al., Arch Dermatol 1999;135:407 (PMID 10206047)
c026|recognise basal cell carcinoma clinically and on histology|Rook: Basal cell carcinoma; Lever: Tumours of the epidermis
c027|screen a pigmented lesion for melanoma, including acral sites|Bolognia: Melanoma
c028|separate the Hutchinson sign from pseudo-Hutchinson pigmentation|Bolognia: Nail disorders; Baran and Dawber: Nail tumours
c029|grade male and female pattern hair loss|Rook: Hair disorders; Bolognia: Alopecias
c030|classify an alopecia as scarring or non-scarring|Bolognia: Alopecias
c031|localise nail psoriasis to matrix or bed and score it|Rich and Scher, J Am Acad Dermatol 2003;49:206 (PMID 12894066)
c032|separate Beau, Mees and Muehrcke lines|Rook: Nail disorders
c033|apply the Hanifin and Rajka criteria|Hanifin and Rajka, Acta Derm Venereol 1980; Rook: Atopic eczema
c034|time and grade patch-test readings|Rook: Allergic contact dermatitis
c035|separate discoid from subacute cutaneous lupus|Rook: Lupus erythematosus
c036|separate limited from diffuse systemic sclerosis and predict organ risk|Rook: Systemic sclerosis; Bolognia: Systemic sclerosis
c037|step up treatment in chronic spontaneous urticaria|Zuberbier et al., Allergy 2022;77:734 (PMID 34536239)
c038|recognise the skin signs of tuberous sclerosis|Rook: Genetic disorders; Bolognia: Neurofibromatosis and tuberous sclerosis
c039|apply the diagnostic criteria for NF1|Legius et al., Genet Med 2021;23:1506 (PMID 34012067)
c040|match a chemical peel to the depth required|IADVL Textbook of Dermatosurgery: Chemical peels
c041|prescribe narrowband UVB for the right indications|Rook: Phototherapy; IADVL: Phototherapy
c042|choose a surgical technique for stable vitiligo|IADVL Textbook of Dermatosurgery: Vitiligo surgery
s001|diagnose tuberculoid leprosy at the bedside|IADVL: Leprosy
s002|recognise ENL during MDT and manage it without stopping MDT|IADVL: Lepra reactions
s003|diagnose pemphigus vulgaris and choose confirmatory tests|Rook: Immunobullous diseases; Joly et al., JEADV 2020 (PMID 32830877)
s004|diagnose bullous pemphigoid and check for a drug trigger|Rook: Immunobullous diseases; Benzaquen et al., JAAD 2018 (PMID 29274348)
s005|diagnose dermatitis herpetiformis and start treatment safely|Rook: Immunobullous diseases
s006|diagnose chronic plaque psoriasis and assess its severity|Rook: Psoriasis
s007|diagnose lichen planus and look for oral disease and triggers|Rook: Lichen planus
s008|diagnose pityriasis rosea and know when to test for syphilis|Rook: Pityriasis rosea
s009|diagnose zoophilic tinea capitis and treat patient and contacts|Rook: Fungal infections
s010|diagnose scabies in a family and treat all contacts together|Rook: Arthropods; IADVL: Scabies
s011|diagnose molluscum contagiosum and discuss the options|Rook: Viral infections
s012|diagnose pityriasis versicolor and confirm it at the bedside|Rook: Fungal infections
s013|diagnose primary syphilis when serology may still be negative|IADVL: Syphilis; NACO STI and RTI Guidelines (2024)
s014|diagnose chancroid and manage a bubo correctly|IADVL: Chancroid; NACO STI and RTI Guidelines (2024)
s015|recognise DRESS and plan follow-up for late complications|Rook: Severe cutaneous adverse reactions to drugs
s016|diagnose fixed drug eruption from the history|Rook: Drug eruptions
s017|recognise active vitiligo and stabilise it before surgery|Rook: Acquired pigmentary disorders; IADVL: Vitiligo
s018|diagnose melasma and build a treatment plan around photoprotection|IADVL: Melasma; Rook: Acquired pigmentary disorders
s019|recognise a high-risk basal cell carcinoma and choose the treatment|Rook: Basal cell carcinoma
s020|recognise dermatomyositis and screen for malignancy and lung disease|Rook: Dermatomyositis
p001|name the nerves to palpate in every leprosy patient|IADVL: Leprosy, nerve involvement
p002|identify globi on a slit-skin smear|IADVL: Leprosy, slit-skin smear
p003|recognise histoid leprosy|IADVL: Leprosy; Rook: Leprosy
p004|screen for silent neuritis at each visit|IADVL: Leprosy, nerve damage
p005|list the drugs that trigger or worsen psoriasis|Rook: Psoriasis
p006|link guttate psoriasis to its usual trigger|Rook: Psoriasis
p007|recognise pustular psoriasis of pregnancy and its metabolic risk|Rook: Pregnancy dermatoses; Rook: Psoriasis
p008|recognise lichen planus pigmentosus in Indian skin|IADVL: Lichen planus; Rook: Lichen planus
p009|recognise the tombstone pattern and name the level of the split|Lever: Vesiculobullous diseases
p010|explain mucosal sparing in pemphigus foliaceus|Bolognia: Pemphigus
p011|name the drugs that induce pemphigus|Rook: Immunobullous diseases
p012|ask about gliptins in every new case of bullous pemphigoid|Benzaquen et al., J Am Acad Dermatol 2018;78:1090 (PMID 29274348)
p013|recognise steroid-modified tinea|IADVL: Fungal infections; Rook: Fungal infections
p014|approach dermatophytosis that does not respond to terbinafine|IADVL: Fungal infections
p015|recognise ecthyma gangrenosum as an emergency|Rook: Bacterial infections
p016|decide when zoster needs an eye referral|Rook: Viral infections
p017|recognise and manage the Jarisch-Herxheimer reaction|IADVL: Syphilis; Rook: Syphilis
p018|decide when to order syphilis serology for a rash|Rook: Syphilis
p019|include HIV testing and partner care in every STI visit|NACO STI and RTI Guidelines (2024)
p020|start and monitor dapsone safely|Rook: Systemic therapy
p021|date the culprit drug in SJS/TEN and stop it early|Rook: Severe cutaneous adverse reactions to drugs
p022|choose the right causality tool for a drug reaction|Sassolas et al., Clin Pharmacol Ther 2010 (PMID 20375998); Naranjo et al., 1981 (PMID 7249508)
p023|avoid combining isotretinoin with tetracyclines|Rook: Acne
p024|decide when acne needs a hormonal work-up|Rook: Acne; IADVL: Acne
p025|prescribe topical antibiotics in acne without driving resistance|Bolognia: Acne vulgaris
p026|recognise exogenous ochronosis|IADVL: Pigmentary disorders; Rook: Acquired pigmentary disorders
p027|recognise topical steroid-damaged face and counsel on withdrawal|Saraswat et al., IJDVL 2011;77:160 (PMID 21393945)
p028|use leukotrichia to predict repigmentation in vitiligo|IADVL: Vitiligo
p029|suspect Marjolin ulcer in a changing scar|Rook: Squamous cell carcinoma
p030|recognise the sign of Leser-Trelat|Bolognia: Dermatologic signs of internal malignancy
p031|recognise mycosis fungoides on histology|Lever: Cutaneous lymphomas
p032|separate trichotillomania from alopecia areata on trichoscopy|Rook: Hair disorders
p033|recognise the ophiasis pattern and its prognosis|Rook: Alopecia areata
p034|name the JAK inhibitors approved for severe alopecia areata|King et al., N Engl J Med 2022;386:1687 (PMID 35334197), baricitinib only
p035|recognise koilonychia and look for iron deficiency|Rook: Nail disorders
p036|decide when longitudinal melanonychia needs a biopsy|Baran and Dawber: Nail tumours; Bolognia: Nail disorders
p037|recognise eczema herpeticum and start treatment at once|Rook: Atopic eczema
p038|recognise parthenium dermatitis from its pattern|IADVL: Contact dermatitis
p039|explain how dupilumab works and its commonest side effect|Bolognia: Atopic dermatitis
p040|recognise anti-MDA5 dermatomyositis and its lung risk|Fiorentino et al., J Am Acad Dermatol 2011;65:25 (PMID 21531040)
p041|recognise active morphoea|Rook: Morphoea
p042|decide when a wheal needs a biopsy|Rook: Urticaria; Zuberbier et al., Allergy 2022 (PMID 34536239)
p043|investigate angio-oedema without wheals|Rook: Angio-oedema
p044|name the defect and split level in EB simplex|Rook: Genetic blistering diseases
p045|recognise X-linked recessive ichthyosis and its associations|Rook: Inherited disorders of cornification
p046|prime Indian skin before a chemical peel|IADVL Textbook of Dermatosurgery: Chemical peels
p047|recognise and treat vascular occlusion after filler|IADVL Textbook of Dermatosurgery: Fillers
p048|choose the laser for dermal pigment in darker skin|IADVL Textbook of Dermatosurgery: Lasers
p049|recognise phrynoderma and assess nutrition|IADVL: Nutritional disorders
p050|recognise scurvy|Rook: Nutritional disorders
md001|separate EBA from pemphigoid with serration analysis
md002|explain mucosal sparing with desmoglein compensation
md003|name the antigen in subcorneal pustular type IgA pemphigus
md004|separate the causes of floor binding on salt-split skin
md005|complete the screening needed before rituximab
md006|manage a type 1 reaction with new nerve function loss
md007|state the HLA risk marker for dapsone hypersensitivity
md008|interpret the BI and MI during MDT
md009|recognise histoid leprosy clinically and on histology
md010|offer post-exposure prophylaxis to leprosy contacts
md011|explain the target of spesolimab
md012|explain how TYK2 inhibition differs from JAK inhibition
md013|recognise pityriasis rubra pilaris on histology
md014|choose a psoriasis biologic safely in inflammatory bowel disease
md015|recognise anti-MDA5 dermatomyositis
md016|avoid the drug that precipitates scleroderma renal crisis
md017|dose hydroxychloroquine and plan eye screening
md018|recognise bullous SLE and choose its treatment
md019|name the main mediator of keratinocyte death in SJS/TEN
md020|look for late autoimmune complications after DRESS
md021|prevent the acneiform rash of EGFR inhibitors
md022|explain terbinafine resistance in dermatophytes
md023|separate PKDL from leprosy
md024|identify chromoblastomycosis on KOH
md025|request the right culture for Mycobacterium marinum
md026|manage a Jarisch-Herxheimer reaction
md027|treat ocular syphilis
md028|treat syphilis in a pregnant woman allergic to penicillin
md029|treat LGV proctitis
md030|manage dupilumab conjunctivitis
md031|separate irritant from allergic patch-test reactions
md032|name the allergen in parthenium dermatitis
md033|state the approved topical JAK inhibitor for vitiligo
md034|screen a patient before oral tranexamic acid
md035|recognise exogenous ochronosis on histology
md036|recognise frontal fibrosing alopecia on trichoscopy
md037|explain the targets of ritlecitinib
md038|compare finasteride with dutasteride
md039|choose the biopsy site for longitudinal melanonychia
md040|recognise irreversible nail lichen planus
md041|separate early mycosis fungoides from eczema on histology
md042|define B2 blood involvement in Sezary syndrome
md043|select a basal cell carcinoma for Mohs surgery
md044|diagnose dermatofibrosarcoma protuberans with markers and its fusion gene
md045|confirm Merkel cell carcinoma with immunostains
md046|diagnose severe EB simplex on electron microscopy
md047|recognise Netherton syndrome and name its gene
md048|name the repair defect in xeroderma pigmentosum
md049|recognise incontinentia pigmenti and name its gene
md050|screen for hereditary angio-oedema
md051|separate urticarial vasculitis from chronic urticaria
md052|choose a laser for tattoo removal in dark skin
md053|treat filler-induced vascular occlusion at once
md054|choose a technique for ice-pick scars
md055|time and site a biopsy for IgA vasculitis
md056|recognise livedoid vasculopathy
md057|manage pyoderma gangrenosum without debridement
md058|separate necrobiosis lipoidica from granuloma annulare on histology
md059|treat acne fulminans in the right order
md060|stage hidradenitis suppurativa with Hurley
`.trim().split('\n').forEach(l => { const [id, lo, r] = l.split('|'); STUDY_META[id] = { lo, r }; });
const studyMetaApply = list => { for (const x of list) { const m = STUDY_META[x.id]; if (!m) continue; x.lo = m.lo; if (!x.r && m.r) { x.r = m.r; if (m.r.split('; ').some(p => !/PMID/.test(p))) x.rs = 1; } } return list; };   /* rs: source not checked yet */

/* ---------- Topic -> NMC competency (ids from COMPETENCIES.derma in depts/compliance.js) ---------- */
const COMP_TOPIC = { Leprosy: 'dvl-c14', Papulosquamous: 'dvl-c6', Bullous: 'dvl-c6', Infections: 'dvl-c5', STI: 'dvl-c13', 'Drug reactions': 'dvl-c11', Acne: 'dvl-c7', Hair: 'dvl-c7', Nails: 'dvl-c7',
  Pigmentary: 'dvl-c15', Eczema: 'dvl-c15', Urticaria: 'dvl-c15', Tumours: 'dvl-c17', Nutritional: 'dvl-c9', Genodermatoses: 'dvl-c9', Panniculitis: 'dvl-c8', Neutrophilic: 'dvl-c8', Granulomatous: 'dvl-c8',
  'Connective tissue': 'dvl-c12', Vasculitis: 'dvl-c12', Procedures: 'dvl-p8' };
const COMP_ITEM = { c041: 'dvl-c10', p020: 'dvl-c10', p047: 'dvl-p3', md053: 'dvl-p3', p048: 'dvl-c19', md052: 'dvl-c19',
  th101: 'dvl-c2', th102: 'dvl-c1', th103: 'dvl-c1', th104: 'dvl-c1', th105: 'dvl-c1', th106: 'dvl-c1', th107: 'dvl-c4', th108: 'dvl-c1', th109: 'dvl-c10', th110: 'dvl-c1' };
/* Free-text topics (content bot, theory papers): first match wins. */
const COMP_WORDS = [[/lepr|lepra|multidrug|nerve damage|relapse/, 'dvl-c14'], [/syphil|syndromic|genital|\bsti\b|\bhiv\b|chancroid|donovan|lgv|gonor|herpes genit/, 'dvl-c13'], [/drug (react|erupt)|sjs|\bten\b|dress|agep|adverse/, 'dvl-c11'],
  [/melanoma|carcinoma|lymphoma|mycosis fungoides|tumou?r|paraneoplas|mastocyt/, 'dvl-c17'], [/laser/, 'dvl-c19'], [/peel|dermatosurg|surgery|cosmet/, 'dvl-p8'], [/immunofluor|stain|patholog/, 'dvl-c4'],
  [/pemphig|bullous|herpetiformis|psoria|lichen|pityriasis r/, 'dvl-c6'], [/fung|dermatophyt|tinea|bacteri|viral|scabies|pedicul|tubercul|mycobac|infect|arthropod/, 'dvl-c5'], [/acne|rosacea|hidraden|hair|alopecia|nail/, 'dvl-c7'],
  [/ichthyos|geno|nutrit|metabol|porphyr/, 'dvl-c9'], [/lupus|dermatomyos|sclero|vasculit|diabet|connective|pregnan/, 'dvl-c12'], [/panniculit|granulom|sarcoid|neutrophil/, 'dvl-c8'], [/photother|systemic therapy|jak|biologic|checkpoint/, 'dvl-c10'],
  [/eczema|dermatitis|urticaria|vitiligo|melasma|pigment|erythroderma|skin failure|pediatric|paediatric/, 'dvl-c15']];
const studyComp = x => { if (COMP_ITEM[x.id]) return COMP_ITEM[x.id]; if (COMP_TOPIC[x.top]) return COMP_TOPIC[x.top]; const t = String(x.top || '').toLowerCase(), w = COMP_WORDS.find(([re]) => re.test(t)); return w ? w[1] : null; };

/* ---------- Clinical photos for spot diagnoses (Wikimedia Commons, open licence, no recognisable person) ----------
   Each photo stays hidden from residents until the admin approves it in QBank -> Review -> Photos (config/qbank, key img_<id>).
   Loaded from Commons when online; without a connection the written case is shown alone. */
const LIC = { 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/' };
const SPOT_IMGS = [
  ['s006', 'Papulosquamous', 'An Arm Covered With Plaque Type Psoriasis.jpg', 'MediaJet', 'CC BY-SA 3.0', 'Forearm and elbow with a large scaly plaque'],
  ['s007', 'Papulosquamous', 'Lichen Planus (2).JPG', 'James Heilman, MD', 'CC BY-SA 3.0', 'Both shins with several purple flat lesions'],
  ['s010', 'Infections', 'Scabies-burrow.jpg', 'Michael Geary', 'Public domain', 'Close-up of a thin wavy scaly line in the skin'],
  ['s011', 'Infections', 'Molluscaklein.jpg', 'E van Herk', 'CC BY-SA 3.0', 'Close-up of three dome-shaped papules'],
  ['s012', 'Infections', 'Tinea versicolor1.jpg', 'Sarahrosenau on Flickr', 'CC BY-SA 2.0', 'Trunk with many pale round macules that merge in the centre'],
  ['s020', 'Connective tissue', 'Dermatomyositis2.jpg', 'Dugan, Huber, Miller and Rider (IMACS)', 'CC BY-SA 3.0', 'Backs of both hands with red papules and plaques over the finger joints']
].map(([sid, top, f, by, lic, alt]) => ({ id: 'img_' + sid, t: 'img', v: 1, sid, top, by, lic, alt, url: 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(f.replace(/ /g, '_')) + '?width=500', page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.replace(/ /g, '_')) }));
if (typeof module !== 'undefined') module.exports = { STUDY_META, studyMetaApply, studyComp, COMP_TOPIC, COMP_ITEM, SPOT_IMGS, LIC };
