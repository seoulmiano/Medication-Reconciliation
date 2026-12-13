// Helpers for the "Add a medicine" form, in English and Italian:
//
//   - SUPPLEMENTS: common vitamins, minerals and supplements, so they show up as
//     you type a name. The U.S. (RxTerms) and Italian (AIFA) medicine lists
//     leave most of them out.
//   - DIAGNOSES: health problems in plain words ("headache", "mal di testa"),
//     so "What is it for?" can suggest them as you type. Each one keeps an
//     ICD-10-CM code for the care team's record, but the form does not show it.
//   - Interaction check: warns when the medicine being added may interact with
//     a medicine already on the list. A short hand-made list of well-known
//     interactions, written in plain words. It is not complete and it is not
//     medical advice: the warning always says to ask a pharmacist or doctor.
//
// The English text of the interaction messages is translated by i18n.js.
(function () {
  "use strict";

  // Lowercase, no accents, apostrophes as spaces.
  function fold(text) {
    return String(text || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’'`]/g, " ").replace(/\s+/g, " ").trim();
  }

  // ================= Vitamins, minerals and supplements =================
  // kind: vitamin | mineral | supplement | herbal
  var SUPPLEMENTS = [
    { en: "Vitamin D3 (cholecalciferol)", it: "Vitamina D3 (colecalciferolo)", kind: "vitamin", also: "vitamin d", strengths: ["400 IU", "1,000 IU", "2,000 IU", "5,000 IU"] },
    { en: "Vitamin B12 (cyanocobalamin)", it: "Vitamina B12 (cianocobalamina)", kind: "vitamin", also: "b12 cobalamin", strengths: ["500 mcg", "1,000 mcg"] },
    { en: "Vitamin B complex", it: "Vitamine del gruppo B", kind: "vitamin", also: "b complex" },
    { en: "Vitamin B6 (pyridoxine)", it: "Vitamina B6 (piridossina)", kind: "vitamin", also: "b6", strengths: ["25 mg", "50 mg", "100 mg"] },
    { en: "Niacin (vitamin B3)", it: "Niacina (vitamina B3)", kind: "vitamin", also: "b3 nicotinic", strengths: ["250 mg", "500 mg"] },
    { en: "Vitamin C (ascorbic acid)", it: "Vitamina C (acido ascorbico)", kind: "vitamin", strengths: ["250 mg", "500 mg", "1,000 mg"] },
    { en: "Vitamin E", it: "Vitamina E", kind: "vitamin", also: "tocopherol tocoferolo", strengths: ["200 IU", "400 IU"] },
    { en: "Vitamin K2", it: "Vitamina K2", kind: "vitamin", also: "vitamin k menaquinone", strengths: ["100 mcg"] },
    { en: "Vitamin A", it: "Vitamina A", kind: "vitamin", also: "retinol", strengths: ["8,000 IU", "10,000 IU"] },
    { en: "Folic acid", it: "Acido folico", kind: "vitamin", also: "folate folato vitamin b9", strengths: ["400 mcg", "800 mcg", "1 mg"] },
    { en: "Biotin", it: "Biotina", kind: "vitamin", also: "vitamin b7", strengths: ["1,000 mcg", "5,000 mcg"] },
    { en: "Multivitamin", it: "Multivitaminico", kind: "vitamin", also: "multivitamins multivitaminici" },
    { en: "Prenatal vitamins", it: "Vitamine prenatali", kind: "vitamin", also: "pregnancy gravidanza" },
    { en: "Calcium", it: "Calcio", kind: "mineral", also: "calcium carbonate carbonato di calcio", strengths: ["500 mg", "600 mg"] },
    { en: "Calcium with vitamin D", it: "Calcio con vitamina D", kind: "mineral", strengths: ["600 mg / 400 IU", "600 mg / 800 IU"] },
    { en: "Iron (ferrous sulfate)", it: "Ferro (solfato ferroso)", kind: "mineral", also: "ferrous", strengths: ["325 mg (65 mg iron)"] },
    { en: "Magnesium", it: "Magnesio", kind: "mineral", also: "magnesium oxide citrate", strengths: ["250 mg", "400 mg"] },
    { en: "Zinc", it: "Zinco", kind: "mineral", strengths: ["25 mg", "50 mg"] },
    { en: "Potassium", it: "Potassio", kind: "mineral", strengths: ["99 mg"] },
    { en: "Selenium", it: "Selenio", kind: "mineral", strengths: ["100 mcg", "200 mcg"] },
    { en: "Fish oil (omega-3)", it: "Olio di pesce (omega-3)", kind: "supplement", also: "omega 3 epa dha", strengths: ["1,000 mg", "1,200 mg"] },
    { en: "Melatonin", it: "Melatonina", kind: "supplement", strengths: ["1 mg", "3 mg", "5 mg", "10 mg"] },
    { en: "Probiotic", it: "Probiotici (fermenti lattici)", kind: "supplement", also: "probiotics lactobacillus" },
    { en: "Glucosamine", it: "Glucosamina", kind: "supplement", strengths: ["1,500 mg"] },
    { en: "Glucosamine and chondroitin", it: "Glucosamina e condroitina", kind: "supplement" },
    { en: "Coenzyme Q10", it: "Coenzima Q10", kind: "supplement", also: "coq10 ubiquinone", strengths: ["100 mg", "200 mg"] },
    { en: "Collagen", it: "Collagene", kind: "supplement" },
    { en: "Psyllium fiber", it: "Psillio (fibre)", kind: "supplement", also: "fibre fiber metamucil" },
    { en: "Lutein", it: "Luteina", kind: "supplement", strengths: ["10 mg", "20 mg"] },
    { en: "Red yeast rice", it: "Riso rosso fermentato", kind: "supplement", also: "monacolin monacolina" },
    { en: "Turmeric (curcumin)", it: "Curcuma (curcumina)", kind: "herbal", strengths: ["500 mg"] },
    { en: "Ginkgo biloba", it: "Ginkgo biloba", kind: "herbal", strengths: ["120 mg"] },
    { en: "St John’s wort", it: "Iperico (erba di San Giovanni)", kind: "herbal", also: "hypericum saint johns wort" },
    { en: "Garlic", it: "Aglio", kind: "herbal" },
    { en: "Ginseng", it: "Ginseng", kind: "herbal" },
    { en: "Ginger", it: "Zenzero", kind: "herbal" },
    { en: "Echinacea", it: "Echinacea", kind: "herbal" },
    { en: "Valerian", it: "Valeriana", kind: "herbal" },
    { en: "Ashwagandha", it: "Ashwagandha", kind: "herbal" },
    { en: "Saw palmetto", it: "Serenoa repens (saw palmetto)", kind: "herbal" },
    { en: "Milk thistle", it: "Cardo mariano", kind: "herbal", also: "silymarin silimarina" },
    { en: "Cranberry", it: "Mirtillo rosso", kind: "herbal" },
    { en: "Elderberry", it: "Sambuco", kind: "herbal" },
    { en: "Green tea extract", it: "Estratto di tè verde", kind: "herbal" }
  ];

  var KIND_LABEL = { vitamin: "Vitamin", mineral: "Mineral", supplement: "Supplement", herbal: "Herbal supplement" };

  // Ranks an entry for a query: 0 the name starts with it, 1 every word starts a
  // word, -1 no match.
  function rank(query, names) {
    var q = fold(query);
    if (!q) return -1;
    var words = q.split(" ");
    var best = -1;
    names.forEach(function (n) {
      var hay = fold(n);
      if (hay.indexOf(q) === 0) { best = 0; return; }
      var hayWords = hay.split(/[\s()\/,-]+/);
      var all = words.every(function (w) { return hayWords.some(function (h) { return h.indexOf(w) === 0; }); });
      if (all && best !== 0) best = 1;
    });
    return best;
  }

  function search(list, query, max, names) {
    var hits = [];
    list.forEach(function (item, i) {
      var r = rank(query, names(item));
      if (r >= 0) hits.push({ item: item, r: r, i: i });
    });
    hits.sort(function (a, b) { return a.r - b.r || a.i - b.i; });
    return hits.slice(0, max).map(function (h) { return h.item; });
  }

  // Vitamins and supplements matching what was typed, in the page language.
  function searchSupplements(query, lang, max) {
    return search(SUPPLEMENTS, query, max || 5, function (s) { return [s.en, s.it, s.also || ""]; }).map(function (s) {
      return { name: lang === "it" ? s.it : s.en, kind: s.kind, kindLabel: KIND_LABEL[s.kind], strengths: (s.strengths || []).slice() };
    });
  }

  // ================= Diagnoses in plain words =================
  // code: ICD-10-CM, kept for the record only ("" when there is no good code).
  var DIAGNOSES = [
    { en: "Headache", it: "Mal di testa (cefalea)", code: "R51.9", also: "head pain" },
    { en: "Migraine", it: "Emicrania", code: "G43.909" },
    { en: "Tension headache", it: "Cefalea tensiva", code: "G44.209" },
    { en: "High blood pressure (hypertension)", it: "Pressione alta (ipertensione)", code: "I10" },
    { en: "Low blood pressure", it: "Pressione bassa (ipotensione)", code: "I95.9", also: "hypotension" },
    { en: "High cholesterol", it: "Colesterolo alto", code: "E78.5", also: "hyperlipidemia lipids ipercolesterolemia" },
    { en: "Type 2 diabetes", it: "Diabete di tipo 2", code: "E11.9", also: "sugar diabetes" },
    { en: "Type 1 diabetes", it: "Diabete di tipo 1", code: "E10.9" },
    { en: "Prediabetes", it: "Prediabete", code: "R73.03" },
    { en: "Heartburn or acid reflux (GERD)", it: "Bruciore di stomaco o reflusso", code: "K21.9", also: "gerd reflux acid indigestion mrge" },
    { en: "Upset stomach (indigestion)", it: "Mal di stomaco (indigestione)", code: "K30", also: "dyspepsia dispepsia stomach ache" },
    { en: "Stomach ulcer", it: "Ulcera allo stomaco", code: "K25.9", also: "gastric ulcer ulcera gastrica" },
    { en: "Nausea", it: "Nausea", code: "R11.0" },
    { en: "Vomiting", it: "Vomito", code: "R11.10" },
    { en: "Diarrhea", it: "Diarrea", code: "R19.7", also: "diarrhoea" },
    { en: "Constipation", it: "Stitichezza", code: "K59.00", also: "stipsi" },
    { en: "Gas and bloating", it: "Gonfiore addominale (meteorismo)", code: "R14.0", also: "bloating flatulence" },
    { en: "Irritable bowel syndrome (IBS)", it: "Colon irritabile", code: "K58.9", also: "ibs sindrome dell intestino irritabile" },
    { en: "Hemorrhoids", it: "Emorroidi", code: "K64.9", also: "piles haemorrhoids" },
    { en: "Back pain", it: "Mal di schiena", code: "M54.50", also: "low back pain lombalgia" },
    { en: "Neck pain", it: "Dolore al collo (cervicalgia)", code: "M54.2" },
    { en: "Joint pain", it: "Dolore alle articolazioni", code: "M25.50", also: "dolori articolari" },
    { en: "Arthritis (osteoarthritis)", it: "Artrosi", code: "M19.90", also: "osteoarthritis artrite" },
    { en: "Rheumatoid arthritis", it: "Artrite reumatoide", code: "M06.9" },
    { en: "Gout", it: "Gotta", code: "M10.9" },
    { en: "Muscle pain", it: "Dolore muscolare", code: "M79.10", also: "muscle ache mialgia" },
    { en: "Muscle cramps", it: "Crampi muscolari", code: "R25.2", also: "leg cramps" },
    { en: "Fibromyalgia", it: "Fibromialgia", code: "M79.7" },
    { en: "Osteoporosis (weak bones)", it: "Osteoporosi", code: "M81.0" },
    { en: "Bone health", it: "Salute delle ossa", code: "" },
    { en: "Pain", it: "Dolore", code: "R52" },
    { en: "Toothache", it: "Mal di denti", code: "K08.89" },
    { en: "Fever", it: "Febbre", code: "R50.9" },
    { en: "Common cold", it: "Raffreddore", code: "J00" },
    { en: "Flu (influenza)", it: "Influenza", code: "J11.1" },
    { en: "Cough", it: "Tosse", code: "R05.9" },
    { en: "Sore throat", it: "Mal di gola", code: "J02.9" },
    { en: "Sinus infection (sinusitis)", it: "Sinusite", code: "J01.90" },
    { en: "Seasonal allergies (hay fever)", it: "Allergia stagionale (raffreddore da fieno)", code: "J30.2", also: "allergic rhinitis rinite allergica pollen polline" },
    { en: "Allergy", it: "Allergia", code: "T78.40XA", also: "allergies allergie" },
    { en: "Asthma", it: "Asma", code: "J45.909" },
    { en: "COPD (emphysema or chronic bronchitis)", it: "BPCO (broncopneumopatia cronica)", code: "J44.9", also: "emphysema enfisema" },
    { en: "Bronchitis", it: "Bronchite", code: "J40" },
    { en: "Pneumonia", it: "Polmonite", code: "J18.9" },
    { en: "Shortness of breath", it: "Fiato corto", code: "R06.02", also: "breathless dispnea" },
    { en: "Urinary tract infection (UTI)", it: "Infezione urinaria (cistite)", code: "N39.0", also: "bladder infection uti" },
    { en: "Enlarged prostate", it: "Prostata ingrossata (ipertrofia prostatica)", code: "N40.0", also: "bph" },
    { en: "Overactive bladder", it: "Vescica iperattiva", code: "N32.81", also: "incontinence incontinenza" },
    { en: "Erectile dysfunction", it: "Disfunzione erettile", code: "N52.9" },
    { en: "Menopause symptoms", it: "Sintomi della menopausa", code: "N95.1", also: "hot flashes vampate" },
    { en: "Painful periods", it: "Mestruazioni dolorose", code: "N94.6", also: "menstrual cramps dismenorrea" },
    { en: "Birth control", it: "Contraccezione", code: "Z30.9", also: "contraception contraccettivo" },
    { en: "Pregnancy", it: "Gravidanza", code: "Z33.1" },
    { en: "Depression", it: "Depressione", code: "F32.A" },
    { en: "Anxiety", it: "Ansia", code: "F41.9" },
    { en: "Trouble sleeping (insomnia)", it: "Insonnia (difficoltà a dormire)", code: "G47.00", also: "sleep sonno" },
    { en: "ADHD", it: "ADHD (disturbo da deficit di attenzione)", code: "F90.9" },
    { en: "Memory problems", it: "Problemi di memoria", code: "R41.3", also: "forgetful" },
    { en: "Dementia", it: "Demenza", code: "F03.90", also: "alzheimer" },
    { en: "Parkinson’s disease", it: "Morbo di Parkinson", code: "G20.A1" },
    { en: "Seizures (epilepsy)", it: "Epilessia (convulsioni)", code: "G40.909", also: "convulsions" },
    { en: "Nerve pain (neuropathy)", it: "Dolore ai nervi (neuropatia)", code: "G62.9" },
    { en: "Restless legs", it: "Sindrome delle gambe senza riposo", code: "G25.81" },
    { en: "Dizziness", it: "Capogiri (vertigini)", code: "R42", also: "vertigo giramenti" },
    { en: "Tiredness (fatigue)", it: "Stanchezza", code: "R53.83", also: "fatigue low energy affaticamento" },
    { en: "Heart failure", it: "Scompenso cardiaco", code: "I50.9", also: "insufficienza cardiaca" },
    { en: "Atrial fibrillation (AFib)", it: "Fibrillazione atriale", code: "I48.91", also: "afib irregular heartbeat aritmia" },
    { en: "Chest pain (angina)", it: "Dolore al petto (angina)", code: "I20.9" },
    { en: "Heart disease", it: "Malattia delle coronarie", code: "I25.10", also: "coronary cardiopatia" },
    { en: "Past heart attack", it: "Infarto in passato", code: "I25.2", also: "myocardial infarction infarto" },
    { en: "Past stroke", it: "Ictus in passato", code: "Z86.73", also: "stroke ictus" },
    { en: "Blood clots (DVT)", it: "Trombosi venosa (coaguli di sangue)", code: "I82.409", also: "thrombosis trombosi" },
    { en: "Leg swelling", it: "Gonfiore alle gambe", code: "R60.0", also: "edema edema" },
    { en: "Anemia", it: "Anemia", code: "D64.9", also: "anaemia" },
    { en: "Low iron (iron deficiency anemia)", it: "Carenza di ferro (anemia sideropenica)", code: "D50.9", also: "iron deficiency" },
    { en: "Low vitamin D", it: "Carenza di vitamina D", code: "E55.9", also: "vitamin d deficiency" },
    { en: "Low vitamin B12", it: "Carenza di vitamina B12", code: "E53.8", also: "b12 deficiency" },
    { en: "Underactive thyroid (hypothyroidism)", it: "Tiroide lenta (ipotiroidismo)", code: "E03.9", also: "low thyroid" },
    { en: "Overactive thyroid (hyperthyroidism)", it: "Ipertiroidismo", code: "E05.90", also: "high thyroid" },
    { en: "Kidney disease", it: "Malattia renale cronica", code: "N18.9", also: "renal reni" },
    { en: "Kidney stones", it: "Calcoli renali", code: "N20.0" },
    { en: "Overweight (obesity)", it: "Sovrappeso (obesità)", code: "E66.9", also: "obesity weight loss peso" },
    { en: "Eczema", it: "Eczema", code: "L30.9", also: "dermatitis dermatite" },
    { en: "Psoriasis", it: "Psoriasi", code: "L40.9" },
    { en: "Acne", it: "Acne", code: "L70.0" },
    { en: "Itching", it: "Prurito", code: "L29.9", also: "itchy skin" },
    { en: "Skin rash", it: "Eruzione cutanea", code: "R21", also: "rash" },
    { en: "Dry skin", it: "Pelle secca", code: "L85.3" },
    { en: "Athlete’s foot", it: "Piede d’atleta", code: "B35.3", also: "fungal fungo micosi" },
    { en: "Cold sores", it: "Herpes labiale", code: "B00.1" },
    { en: "Shingles", it: "Herpes zoster (fuoco di Sant’Antonio)", code: "B02.9" },
    { en: "Hair loss", it: "Perdita di capelli", code: "L65.9", also: "caduta" },
    { en: "Dry eyes", it: "Occhio secco", code: "H04.129" },
    { en: "Glaucoma", it: "Glaucoma", code: "H40.9" },
    { en: "Pink eye (conjunctivitis)", it: "Congiuntivite", code: "H10.9" },
    { en: "Ear infection", it: "Otite", code: "H66.90" },
    { en: "Motion sickness", it: "Mal d’auto (cinetosi)", code: "T75.3XXA", also: "travel sickness mal di mare" },
    { en: "Quitting smoking", it: "Smettere di fumare", code: "F17.200", also: "smoking fumo nicotine" }
  ];

  // Plain-language health problems matching what was typed, in the page language.
  function searchDiagnoses(query, lang, max) {
    return search(DIAGNOSES, query, max || 8, function (d) { return [d.en, d.it, d.also || ""]; }).map(function (d) {
      return { name: lang === "it" ? d.it : d.en, code: d.code };
    });
  }

  // ================= Interaction check =================
  // Each group lists name stems (English and Italian, generic and common brand
  // names; a stem matches the start of a word) and ATC code prefixes.
  var GROUPS = {
    anticoagulant: { label: "blood thinner", terms: ["warfarin", "coumadin", "jantoven", "apixaban", "eliquis", "rivaroxaban", "xarelto", "dabigatran", "pradaxa", "edoxaban", "lixiana", "savaysa", "heparin", "eparina", "enoxaparin", "clexane", "lovenox", "acenocumarolo", "sintrom"], atc: ["B01AA", "B01AB", "B01AE", "B01AF"] },
    antiplatelet: { terms: ["clopidogrel", "plavix", "prasugrel", "efient", "ticagrelor", "brilinta", "brilique"], atc: ["B01AC04", "B01AC22", "B01AC24"] },
    aspirin: { terms: ["aspirin", "acetylsalicylic", "acido acetilsalicilico", "cardioaspirin", "ecotrin", "bufferin"], atc: ["B01AC06", "N02BA01"] },
    nsaid: { terms: ["ibuprof", "advil", "motrin", "brufen", "moment", "naproxen", "aleve", "momendol", "diclofenac", "voltaren", "ketoprof", "oki", "celecoxib", "celebrex", "meloxicam", "mobic", "indomet", "ketorolac", "toradol", "nimesulide", "aulin", "etoricoxib", "arcoxia"], atc: ["M01A"] },
    ssri: { terms: ["sertralin", "zoloft", "fluoxetin", "prozac", "paroxetin", "paxil", "seroxat", "citalopram", "celexa", "escitalopram", "lexapro", "cipralex", "venlafaxin", "effexor", "duloxetin", "cymbalta", "trazodon"], atc: ["N06AB", "N06AX16", "N06AX21", "N06AX05"] },
    triptan: { terms: ["sumatriptan", "imitrex", "imigran", "rizatriptan", "maxalt", "zolmitriptan", "eletriptan", "relpax", "almotriptan", "frovatriptan"], atc: ["N02CC"] },
    tramadol: { terms: ["tramadol", "ultram", "contramal"], atc: ["N02AX02"] },
    opioid: { terms: ["oxycodon", "oxycontin", "percocet", "hydrocodon", "vicodin", "norco", "morphin", "morfina", "codein", "tapentadol", "fentanyl", "fentanil", "methadon", "metadone", "hydromorphon", "buprenorphin", "buprenorfina", "tramadol"], atc: ["N02A", "R05DA04"] },
    sedative: { terms: ["alprazolam", "xanax", "lorazepam", "ativan", "tavor", "diazepam", "valium", "clonazepam", "klonopin", "rivotril", "lormetazepam", "minias", "temazepam", "triazolam", "zolpidem", "ambien", "stilnox", "eszopiclon", "zopiclon"], atc: ["N05BA", "N05CD", "N05CF"] },
    stjohns: { terms: ["st john s wort", "saint john s wort", "st johns wort", "hypericum", "iperico", "erba di san giovanni"], atc: [] },
    fishoil: { terms: ["fish oil", "omega 3", "omega-3", "olio di pesce", "omacor", "lovaza"], atc: ["C10AX06"] },
    ginkgo: { terms: ["ginkgo"], atc: [] },
    vitamine: { terms: ["vitamin e", "vitamina e", "tocopherol", "tocoferolo"], atc: ["A11HA03"] },
    turmeric: { terms: ["turmeric", "curcum"], atc: [] },
    vitamink: { terms: ["vitamin k", "vitamina k", "phytonadion", "fitomenadion", "menaquinon"], atc: ["B02BA"] },
    aceArb: { terms: ["lisinopril", "zestril", "prinivil", "enalapril", "vasotec", "ramipril", "altace", "triatec", "perindopril", "captopril", "benazepril", "quinapril", "fosinopril", "zofenopril", "losartan", "cozaar", "valsartan", "diovan", "irbesartan", "avapro", "candesartan", "atacand", "olmesartan", "benicar", "telmisartan", "micardis", "sacubitril", "entresto"], atc: ["C09"] },
    potassium: { terms: ["potassium", "potassio", "k-dur", "klor-con", "kaleorid", "potassium chloride"], atc: ["A12BA"] },
    kSparing: { terms: ["spironolact", "aldactone", "eplerenon", "inspra", "amilorid", "triamteren"], atc: ["C03DA", "C03DB"] },
    statin: { terms: ["simvastatin", "zocor", "atorvastatin", "lipitor", "torvast", "lovastatin", "rosuvastatin", "crestor", "pravastatin", "pitavastatin", "fluvastatin"], atc: ["C10AA", "C10BA", "C10BX"] },
    azoleMacrolide: { terms: ["clarithromycin", "claritromicina", "klacid", "biaxin", "erythromycin", "eritromicina", "itraconazol", "ketoconazol", "chetoconazolo", "fluconazol", "posaconazol", "voriconazol"], atc: ["J01FA09", "J01FA01", "J02AC"] },
    redYeast: { terms: ["red yeast rice", "riso rosso fermentato", "monacolin"], atc: [] },
    thyroid: { terms: ["levothyrox", "levotiroxina", "synthroid", "levoxyl", "eutirox", "tirosint", "liothyronin", "liotironina"], atc: ["H03AA"] },
    binders: { terms: ["calcium", "calcio", "iron", "ferro", "ferrous", "ferroso", "magnesium", "magnesio", "zinc", "zinco", "antacid", "antiacido", "tums", "maalox", "gaviscon", "multivitamin", "multivitaminico", "prenatal vitamins", "vitamine prenatali"], atc: ["A12AA", "A12CB", "A12CC", "B03A", "A02A", "A11A"] },
    quinoloneTetra: { terms: ["ciprofloxacin", "cipro", "levofloxacin", "levaquin", "tavanic", "moxifloxacin", "avelox", "doxycyclin", "doxiciclina", "bassado", "minocyclin", "minociclina", "tetracyclin", "tetraciclina"], atc: ["J01MA", "J01AA"] },
    digoxin: { terms: ["digoxin", "digossina", "lanoxin"], atc: ["C01AA05"] },
    amiodarone: { terms: ["amiodaron", "cordarone", "pacerone"], atc: ["C01BD01"] },
    pde5: { terms: ["sildenafil", "viagra", "revatio", "tadalafil", "cialis", "vardenafil", "levitra", "avanafil"], atc: ["G04BE"] },
    nitrate: { terms: ["nitroglycerin", "nitroglicerina", "trinitrina", "isosorbide", "nitrostat"], atc: ["C01DA"] },
    lithium: { terms: ["lithium", "litio", "carbolithium"], atc: ["N05AN"] },
    methotrexate: { terms: ["methotrexat", "metotrexato", "trexall", "otrexup"], atc: ["L01BA01", "L04AX03"] }
  };

  // Pairs of groups and what can happen, in plain words. level: "serious" or "caution".
  var BLEEDING = "Together they can make you bleed more easily.";
  var RULES = [
    ["anticoagulant", "anticoagulant", "serious", "Both are blood thinners. Taking two together can cause serious bleeding."],
    ["anticoagulant", "nsaid", "serious", BLEEDING],
    ["anticoagulant", "aspirin", "serious", BLEEDING],
    ["anticoagulant", "antiplatelet", "serious", BLEEDING],
    ["anticoagulant", "stjohns", "serious", "St John’s wort can make the blood thinner work less well."],
    ["anticoagulant", "fishoil", "caution", BLEEDING],
    ["anticoagulant", "ginkgo", "caution", BLEEDING],
    ["anticoagulant", "vitamine", "caution", BLEEDING],
    ["anticoagulant", "turmeric", "caution", BLEEDING],
    ["anticoagulant", "vitamink", "caution", "Vitamin K can make the blood thinner work less well."],
    ["antiplatelet", "nsaid", "caution", BLEEDING],
    ["aspirin", "nsaid", "caution", "Together they raise the risk of stomach bleeding. Some pain relievers can also make aspirin protect your heart less well."],
    ["nsaid", "nsaid", "caution", "Both are NSAID pain relievers. Taking two together raises the risk of stomach bleeding and kidney problems."],
    ["ssri", "nsaid", "caution", BLEEDING],
    ["ssri", "aspirin", "caution", BLEEDING],
    ["ssri", "anticoagulant", "caution", BLEEDING],
    ["ssri", "stjohns", "serious", "Together they can cause too much serotonin in the body (serotonin syndrome)."],
    ["ssri", "tramadol", "serious", "Together they can cause too much serotonin in the body (serotonin syndrome) or seizures."],
    ["ssri", "triptan", "caution", "Together they can cause too much serotonin in the body (serotonin syndrome)."],
    ["opioid", "sedative", "serious", "Together they can slow your breathing dangerously and make you very sleepy."],
    ["opioid", "opioid", "serious", "Both are opioid pain medicines. Taking two together can slow your breathing dangerously."],
    ["sedative", "sedative", "caution", "Both make you sleepy. Together they raise the risk of falls and slowed breathing."],
    ["aceArb", "potassium", "caution", "Together they can raise the potassium in your blood too high."],
    ["aceArb", "kSparing", "caution", "Together they can raise the potassium in your blood too high."],
    ["aceArb", "nsaid", "caution", "The pain reliever can make the blood pressure medicine work less well and may harm the kidneys."],
    ["statin", "azoleMacrolide", "serious", "This can raise the cholesterol medicine to high levels and cause muscle damage."],
    ["statin", "redYeast", "caution", "Red yeast rice works like a cholesterol medicine (statin). Taking both adds up."],
    ["thyroid", "binders", "caution", "Calcium, iron, magnesium or antacids can stop the thyroid medicine from working well. Take them at least 4 hours apart."],
    ["quinoloneTetra", "binders", "caution", "Calcium, iron, magnesium or zinc can stop the antibiotic from working. Take them a few hours apart."],
    ["digoxin", "amiodarone", "serious", "This can raise digoxin to unsafe levels."],
    ["pde5", "nitrate", "serious", "Together they can make your blood pressure drop dangerously."],
    ["lithium", "nsaid", "caution", "This can raise lithium to unsafe levels."],
    ["lithium", "aceArb", "caution", "This can raise lithium to unsafe levels."],
    ["methotrexate", "nsaid", "caution", "This can raise methotrexate to unsafe levels."]
  ];

  // Salt words dropped when they follow the medicine's own name, so that
  // "Losartan Potassium" is not taken for a potassium supplement.
  var SALTS = /\b(potassium|sodium|calcium|magnesium|hydrochloride|hcl|potassic[oa]|sodic[oa]|calcic[oa]|magnesiac[oa])\b/g;

  function cleanName(name) {
    var f = fold(name).replace(/[\[\]()]/g, " ");
    var first = f.split(" ")[0] || "";
    // Keep the first word: "Potassium Chloride" and "Calcium" are the medicine itself.
    var rest = f.slice(first.length).replace(SALTS, " ");
    return (" " + first + rest + " ").replace(/\s+/g, " ");
  }

  function hasTerm(clean, term) {
    var t = fold(term);
    var i = clean.indexOf(" " + t);
    return i !== -1;
  }

  // The groups a medicine belongs to. med: { name, atc: [codes] }
  function groupsOf(med) {
    var clean = cleanName(med.name);
    var atc = (med.atc || []).map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean);
    return Object.keys(GROUPS).filter(function (g) {
      var def = GROUPS[g];
      if (def.atc.some(function (p) { return atc.some(function (c) { return c.indexOf(p) === 0; }); })) return true;
      return def.terms.some(function (t) { return hasTerm(clean, t); });
    });
  }

  // The first word of a medicine name, without salts: a rough "same medicine" check.
  // Words that do not name a medicine on their own ("Vitamin D3" and "Vitamin B12"
  // are different), so the next word is added.
  var GENERIC_WORDS = { vitamin: 1, vitamina: 1, vitamine: 1, acid: 1, acido: 1, extended: 1, release: 1 };
  function mainWord(name) {
    var words = cleanName(name).trim().split(" ").filter(function (w) { return /^[a-z][a-z0-9-]*$/.test(w) && !/^(hr|mg|mcg|ml|iu|oral|tablet|capsule)$/.test(w); });
    var w = words[0] || "";
    if (GENERIC_WORDS[w]) return words[1] ? w + " " + words[1] : "";
    return w.length >= 4 ? w : "";
  }

  // Checks a new medicine against the medicines on the list.
  // newMed: { name, atc: [] }; current: [{ name, atc: [] }]
  // Returns [{ other, level, message }], serious first, one per medicine on the list.
  function checkInteractions(newMed, current) {
    if (!newMed || !fold(newMed.name)) return [];
    var mine = groupsOf(newMed);
    var mineWord = mainWord(newMed.name);
    var found = [];
    var seen = {};
    (current || []).forEach(function (other) {
      var key = fold(other.name);
      if (!key || seen[key]) return;
      var theirs = groupsOf(other);
      var hit = null;
      RULES.forEach(function (rule) {
        var a = rule[0], b = rule[1];
        var match = (mine.indexOf(a) !== -1 && theirs.indexOf(b) !== -1) || (mine.indexOf(b) !== -1 && theirs.indexOf(a) !== -1);
        if (!match) return;
        if (!hit || (hit.level !== "serious" && rule[2] === "serious")) hit = { other: other.name, level: rule[2], message: rule[3] };
      });
      // The same medicine twice is a double dose, not an interaction.
      if (mineWord && mineWord === mainWord(other.name)) hit = { other: other.name, level: "caution", message: "This looks like the same medicine. Taking both could mean a double dose.", same: true };
      if (hit) { seen[key] = true; found.push(hit); }
    });
    found.sort(function (x, y) { return (x.level === "serious" ? 0 : 1) - (y.level === "serious" ? 0 : 1); });
    return found;
  }

  window.AddMedicine = {
    fold: fold,
    searchSupplements: searchSupplements,
    searchDiagnoses: searchDiagnoses,
    checkInteractions: checkInteractions,
    groupsOf: groupsOf,
    _data: { SUPPLEMENTS: SUPPLEMENTS, DIAGNOSES: DIAGNOSES, GROUPS: GROUPS, RULES: RULES }
  };
})();
