// Med Recon language switch (English / Italiano).
//
// How it works: the pages are written in English. This file watches the page
// and swaps any English text it knows for Italian when Italian is picked. It
// also covers text the app adds later (lists, messages, pop-outs), so the app
// code does not need to change. Text from the patient record, the user, or
// outside services (like FDA labels) is left as it is.
//
// To translate new text: add the English text and its Italian to IT below.
// For text with a changing part, add a line to IT_PATTERNS.
//
// The choice is saved on this device ("lang" in localStorage). Without a saved
// choice, the browser language decides.
(function () {
  "use strict";

  var STORAGE_KEY = "lang";
  var SUPPORTED = ["en", "it"];

  // English text -> Italian text. Keys must match the English exactly
  // (leading and trailing spaces are ignored).
  var IT = {
    // Page titles
    "Med Recon | My medicines": "Med Recon | I miei medicinali",
    "Sign in | Med Recon": "Accesso | Med Recon",

    // Top bar and language switch
    "Med Recon home": "Med Recon, pagina iniziale",
    "Main": "Menu principale",
    "Language": "Lingua",
    "Medications": "Medicinali",
    "Health summary": "Riepilogo salute",
    "Health link": "Link salute",
    "Sign out": "Esci",
    "Sign in": "Accedi",

    // Welcome and sign-in
    "Medication Tracking Made Easy": "Monitoraggio dei farmaci semplificato",
    "Please sign in": "Accedi, per favore",
    "See how it works": "Guarda come funziona",
    "These short videos use a made-up patient. No real health records are shown. Tap a video to see it bigger.": "Questi brevi video usano un paziente inventato. Non si vedono dati sanitari reali. Tocca un video per vederlo più grande.",
    "Open the official label for any medicine on your list. Pick the one that matches your bottle to see what it is for and how to take it.": "Apri il foglietto ufficiale di un medicinale del tuo elenco. Scegli quello che corrisponde alla tua confezione per vedere a cosa serve e come prenderlo.",
    "Type a few letters, tap your medicine and how strong it is, and add what it is for. It shows up under “Taking now” for your care team.": "Scrivi qualche lettera, tocca il tuo medicinale e il dosaggio, e aggiungi a cosa serve. Comparirà in “In uso ora” per il tuo team di cura.",
    "Tell your care team why you stopped and when. The medicine moves to “Stopped”. Your prescription does not change.": "Di’ al tuo team di cura perché hai smesso e quando. Il medicinale passa a “Sospesi”. La tua prescrizione non cambia.",
    "Walkthrough: tapping Read about this medicine on lisinopril, picking a label, and scrolling through what it is for and how to take it": "Dimostrazione: si tocca Leggi su questo medicinale per il lisinopril, si sceglie un foglietto e si scorre a cosa serve e come prenderlo",
    "Walkthrough: typing a medicine name, picking a strength, adding how to take it and a diagnosis, then saving it to the list": "Dimostrazione: si scrive il nome di un medicinale, si sceglie il dosaggio, si aggiungono come prenderlo e una diagnosi, poi lo si salva nell’elenco",
    "Walkthrough: tapping I stopped taking on atorvastatin, choosing a reason and a date, and seeing it move to Stopped": "Dimostrazione: si tocca Ho smesso di prenderlo per l’atorvastatina, si scelgono un motivo e una data, e il medicinale passa a Sospesi",
    "Sign in to see your medicines and health record.": "Accedi per vedere i tuoi medicinali e la tua cartella sanitaria.",
    "Check the site": "Controlla il sito",
    "Loading your record…": "Caricamento della tua cartella…",
    "Loading…": "Caricamento…",
    "Close all sections": "Chiudi tutte le sezioni",
    "Open all sections": "Apri tutte le sezioni",
    "Signing you in…": "Accesso in corso…",
    "We are taking you to the sign-in page. Sign in there. Then you will come back here.": "Ti stiamo portando alla pagina di accesso. Accedi lì. Poi tornerai qui.",
    "Sign-in did not start": "L’accesso non è partito",

    // Identity
    "Gender not recorded": "Sesso non registrato",
    "Sex not recorded": "Sesso non registrato",
    "Birth date not recorded": "Data di nascita non registrata",
    "Age not recorded": "Età non registrata",
    "Name not recorded": "Nome non registrato",
    "male": "maschio",
    "female": "femmina",
    "other": "altro",
    "unknown": "non noto",

    // Next visit
    "Next visit": "Prossima visita",
    "Checking your visits…": "Controllo delle tue visite…",
    "No visits coming up.": "Nessuna visita in programma.",

    // Medicines check
    "My medicines check": "Controllo dei miei medicinali",
    "Medication List": "Elenco dei farmaci",
    "Look over your medicines. Is anything missing or wrong? Tell your care team.": "Controlla i tuoi medicinali. Manca qualcosa o c’è un errore? Dillo al tuo team di cura.",
    "My health problems (diagnoses)": "I miei problemi di salute (diagnosi)",
    "Each one shows its ICD-10 code. A code is how doctors name a health problem.": "Ognuno mostra il suo codice ICD-10-IM, la classificazione italiana delle diagnosi. Il codice è il modo in cui i medici indicano un problema di salute.",
    "Taking now": "In uso ora",
    "Stopped": "Sospesi",
    "Finished": "Terminati",
    "Tap “Read about this medicine” to see its official label (DailyMed labels, from the FDA). Check that the strength and maker match your bottle.": "Tocca “Leggi su questo medicinale” per vedere il foglietto ufficiale (DailyMed, dalla FDA americana). Controlla che dosaggio e produttore corrispondano alla tua confezione.",
    "No current health problems recorded.": "Nessun problema di salute attuale registrato.",
    "* Codes with a dashed box were matched by name. Ask your care team to confirm them.": "* I codici con il bordo tratteggiato sono stati trovati in base al nome. Chiedi conferma al tuo team di cura.",
    "Health problem": "Problema di salute",
    "No ICD-10 code": "Nessun codice ICD-10",
    "(matched by name)": "(trovato in base al nome)",
    "No medicines you are taking now.": "Nessun medicinale in uso ora.",
    "No stopped medicines.": "Nessun medicinale sospeso.",
    "No finished medicines.": "Nessun medicinale terminato.",
    "Medication": "Medicinale",
    "Used for:": "Serve per:",
    "Not recorded. Ask your care team.": "Non registrato. Chiedi al tuo team di cura.",
    "Read about this medicine": "Leggi su questo medicinale",
    "Refills: not recorded": "Rinnovi: non registrati",
    "Refills: not available": "Rinnovi: non disponibili",
    "Ask for a refill": "Chiedi un rinnovo",
    "Sending…": "Invio in corso…",
    "Refill asked ✓": "Rinnovo richiesto ✓",
    "Please sign in again.": "Accedi di nuovo, per favore.",
    "We could not send the refill request. Please try again.": "Non siamo riusciti a inviare la richiesta di rinnovo. Riprova.",

    // "I stopped taking" pop-out
    "I stopped taking": "Ho smesso di prenderlo",
    "Tell your care team why you stopped and when. This does not change your prescription.": "Di’ al tuo team di cura perché hai smesso e quando. La tua ricetta non cambia.",
    "Why did you stop? *": "Perché hai smesso? *",
    "Choose a reason": "Scegli un motivo",
    "It gave me side effects": "Mi dava effetti collaterali",
    "It was not helping": "Non mi aiutava",
    "I feel better now": "Ora sto meglio",
    "My doctor told me to stop": "Il medico mi ha detto di smettere",
    "It costs too much": "Costa troppo",
    "It is hard to take": "È difficile da prendere",
    "Other reason": "Altro motivo",
    "Tell us more": "Raccontaci di più",
    "For example, what side effect you had": "Ad esempio, quale effetto collaterale hai avuto",
    "Date you stopped *": "Data in cui hai smesso *",
    "Save": "Salva",
    "Cancel": "Annulla",
    "Please choose why you stopped.": "Scegli perché hai smesso.",
    "Please tell us more about why you stopped.": "Raccontaci di più sul perché hai smesso.",
    "Please pick the date you stopped.": "Scegli la data in cui hai smesso.",
    "The date cannot be in the future.": "La data non può essere nel futuro.",
    "We could not save this. Please try again.": "Non siamo riusciti a salvare. Riprova.",

    // Add a medicine
    "Add a medicine": "Aggiungi un medicinale",
    "Add a medicine, vitamin or supplement you buy at the store, or a medicine from a doctor outside this clinic. Your care team will see it. It is not a prescription.": "Aggiungi un medicinale, una vitamina o un integratore che compri senza ricetta, o un medicinale prescritto da un medico esterno a questa struttura. Il tuo team di cura lo vedrà. Non è una ricetta.",
    "Scan barcode or QR code": "Scansiona codice a barre o QR",
    "Take a photo of the label": "Fotografa l’etichetta",
    "Medicine, vitamin or supplement name *": "Nome del medicinale, della vitamina o dell’integratore *",
    "Start typing, like “aspirin” or “vitamin D”": "Inizia a scrivere, ad esempio “aspirina” o “vitamina D”",
    "Type 2 or more letters. Then tap your medicine, vitamin or supplement in the list.": "Scrivi almeno 2 lettere. Poi tocca il tuo medicinale, vitamina o integratore nell’elenco.",
    "Medicine, vitamin and supplement matches": "Medicinali, vitamine e integratori trovati",
    "Vitamin": "Vitamina",
    "Mineral": "Minerale",
    "Supplement": "Integratore",
    "Herbal supplement": "Integratore a base di erbe",
    "Medicine matches": "Medicinali trovati",
    "How strong is it? (tap one)": "Che dosaggio ha? (toccane uno)",
    "Where did you get it? *": "Dove l’hai preso? *",
    "From the store (no prescription)": "Farmacia (medicina da banco)",
    "From a doctor outside this clinic": "Farmacia con ricetta",
    "How do you take it?": "Come lo prendi?",
    "Like “1 pill in the morning”": "Ad esempio “1 compressa al mattino”",
    "What is it for? (diagnosis)": "A cosa serve? (diagnosi)",
    "Like “headache” or “high blood pressure”": "Ad esempio “mal di testa” o “pressione alta”",
    "Type the health problem in your own words. Tap a match, or keep what you typed. You can add more than one.": "Scrivi il problema di salute con parole tue. Tocca un risultato, o tieni quello che hai scritto. Puoi aggiungerne più di uno.",

    // Possible interactions (warning sign in Add a medicine)
    "Possible interaction with a medicine on your list": "Possibile interazione con un medicinale del tuo elenco",
    "Possible interactions with medicines on your list": "Possibili interazioni con medicinali del tuo elenco",
    "Serious": "Grave",
    "Use care": "Attenzione",
    "Ask your pharmacist or doctor before taking them together. You can still add it to your list so your care team can check.": "Chiedi al farmacista o al medico prima di prenderli insieme. Puoi comunque aggiungerlo al tuo elenco, così il tuo team di cura potrà controllare.",
    "Together they can make you bleed more easily.": "Insieme possono farti sanguinare più facilmente.",
    "Both are blood thinners. Taking two together can cause serious bleeding.": "Sono entrambi anticoagulanti. Prenderne due insieme può causare emorragie gravi.",
    "St John’s wort can make the blood thinner work less well.": "L’iperico può ridurre l’effetto dell’anticoagulante.",
    "Vitamin K can make the blood thinner work less well.": "La vitamina K può ridurre l’effetto dell’anticoagulante.",
    "Together they raise the risk of stomach bleeding. Some pain relievers can also make aspirin protect your heart less well.": "Insieme aumentano il rischio di sanguinamento dello stomaco. Alcuni antidolorifici possono anche ridurre la protezione del cuore data dall’aspirina.",
    "Both are NSAID pain relievers. Taking two together raises the risk of stomach bleeding and kidney problems.": "Sono entrambi antinfiammatori (FANS). Prenderne due insieme aumenta il rischio di sanguinamento dello stomaco e di problemi ai reni.",
    "Together they can cause too much serotonin in the body (serotonin syndrome).": "Insieme possono causare un eccesso di serotonina nel corpo (sindrome serotoninergica).",
    "Together they can cause too much serotonin in the body (serotonin syndrome) or seizures.": "Insieme possono causare un eccesso di serotonina nel corpo (sindrome serotoninergica) o convulsioni.",
    "Together they can slow your breathing dangerously and make you very sleepy.": "Insieme possono rallentare pericolosamente il respiro e darti molta sonnolenza.",
    "Both are opioid pain medicines. Taking two together can slow your breathing dangerously.": "Sono entrambi antidolorifici oppioidi. Prenderne due insieme può rallentare pericolosamente il respiro.",
    "Both make you sleepy. Together they raise the risk of falls and slowed breathing.": "Entrambi danno sonnolenza. Insieme aumentano il rischio di cadute e di respiro rallentato.",
    "Together they can raise the potassium in your blood too high.": "Insieme possono alzare troppo il potassio nel sangue.",
    "The pain reliever can make the blood pressure medicine work less well and may harm the kidneys.": "L’antidolorifico può ridurre l’effetto del medicinale per la pressione e danneggiare i reni.",
    "This can raise the cholesterol medicine to high levels and cause muscle damage.": "Può alzare troppo i livelli del medicinale per il colesterolo e causare danni ai muscoli.",
    "Red yeast rice works like a cholesterol medicine (statin). Taking both adds up.": "Il riso rosso fermentato agisce come un medicinale per il colesterolo (statina). Prenderli entrambi ne somma l’effetto.",
    "Calcium, iron, magnesium or antacids can stop the thyroid medicine from working well. Take them at least 4 hours apart.": "Calcio, ferro, magnesio o antiacidi possono ridurre l’effetto del medicinale per la tiroide. Prendili ad almeno 4 ore di distanza.",
    "Calcium, iron, magnesium or zinc can stop the antibiotic from working. Take them a few hours apart.": "Calcio, ferro, magnesio o zinco possono ridurre l’effetto dell’antibiotico. Prendili a qualche ora di distanza.",
    "This can raise digoxin to unsafe levels.": "Può alzare la digossina a livelli pericolosi.",
    "Together they can make your blood pressure drop dangerously.": "Insieme possono far scendere pericolosamente la pressione.",
    "This can raise lithium to unsafe levels.": "Può alzare il litio a livelli pericolosi.",
    "This can raise methotrexate to unsafe levels.": "Può alzare il metotrexato a livelli pericolosi.",
    "This looks like the same medicine. Taking both could mean a double dose.": "Sembra lo stesso medicinale. Prenderli entrambi potrebbe voler dire una dose doppia.",
    "The official label of the new medicine lists this one in its drug interactions.": "Il foglietto ufficiale (FDA) del nuovo medicinale cita questo tra le interazioni.",
    "Diagnosis matches": "Diagnosi trovate",
    "Diagnoses added": "Diagnosi aggiunte",
    "When did you start?": "Quando hai iniziato?",
    "Anything else?": "Altro da aggiungere?",
    "Doctor, pharmacy, or other details": "Medico, farmacia o altri dettagli",
    "Photo of the medicine label": "Foto dell’etichetta del medicinale",
    "Remove photo": "Rimuovi foto",
    "Add to my list": "Aggiungi al mio elenco",
    "No match. Tap outside to keep what you typed.": "Nessun risultato. Tocca fuori per tenere quello che hai scritto.",
    "No match. Check the spelling, or keep what you typed.": "Nessun risultato. Controlla come hai scritto, o tieni quello che hai scritto.",
    "Looking…": "Ricerca in corso…",
    "Could not look that up right now. You can still type it.": "Al momento non è possibile cercarlo. Puoi comunque scriverlo.",
    "No code": "Nessun codice",
    "Saving…": "Salvataggio…",
    "Medicine added. The photo did not save.": "Medicinale aggiunto. La foto non è stata salvata.",
    "Medicine added. You can see it under “Taking now”.": "Medicinale aggiunto. Lo trovi in “In uso ora”.",
    "We could not save this medicine. Please try again.": "Non siamo riusciti a salvare questo medicinale. Riprova.",
    "Photo added. It will be saved with this medicine.": "Foto aggiunta. Verrà salvata con questo medicinale.",

    // Medicine forms in the suggestion list
    "Medicine (AIFA)": "Medicinale (AIFA)",
    "Active ingredient (AIFA)": "Principio attivo (AIFA)",
    "Pill you swallow": "Compressa da inghiottire",
    "Capsule you swallow": "Capsula da inghiottire",
    "Liquid you drink": "Liquido da bere",
    "Liquid you shake and drink": "Liquido da agitare e bere",
    "Pill you chew": "Compressa da masticare",
    "Melts under your tongue": "Si scioglie sotto la lingua",
    "Melts in your mouth": "Si scioglie in bocca",
    "Shot (injection)": "Iniezione",
    "Shot pen": "Penna per iniezione",
    "Cream or gel for your skin": "Crema o gel per la pelle",
    "Cream for your skin": "Crema per la pelle",
    "Ointment for your skin": "Pomata per la pelle",
    "Patch on your skin": "Cerotto sulla pelle",
    "Inhaler (breathe it in)": "Inalatore (da respirare)",
    "Breathing machine medicine": "Medicinale per aerosol",
    "Eye drops": "Gocce per gli occhi",
    "Ear drops": "Gocce per le orecchie",
    "Nose spray": "Spray nasale",
    "Goes in the bottom": "Uso rettale (supposta)",
    "Vaginal medicine": "Medicinale vaginale",
    "Mouth rinse": "Collutorio",
    "Shampoo": "Shampoo",
    "Powder": "Polvere",

    // Camera and barcode
    "Camera": "Fotocamera",
    "Scan your medicine": "Scansiona il tuo medicinale",
    "Take a photo": "Scatta una foto",
    "Take photo": "Scatta la foto",
    "Use a saved picture instead": "Usa invece una foto salvata",
    "Use a saved picture of the barcode": "Usa una foto salvata del codice a barre",
    "Starting the camera…": "Avvio della fotocamera…",
    "Hold the barcode or QR code inside the yellow box.": "Tieni il codice a barre o il QR dentro il riquadro giallo.",
    "Point at the medicine label. Then tap “Take photo”.": "Inquadra l’etichetta del medicinale. Poi tocca “Scatta la foto”.",
    "The camera only works on a secure (https) page.": "La fotocamera funziona solo su una pagina sicura (https).",
    "Your camera is blocked. To use it, allow the camera in your browser settings, then try again. Or use a saved picture.": "La fotocamera è bloccata. Per usarla, consenti la fotocamera nelle impostazioni del browser e riprova. Oppure usa una foto salvata.",
    "We could not find a camera on this device. You can use a saved picture instead.": "Non abbiamo trovato una fotocamera su questo dispositivo. Puoi usare invece una foto salvata.",
    "Another app is using the camera. Close it and try again.": "Un’altra app sta usando la fotocamera. Chiudila e riprova.",
    "The camera did not start. You can use a saved picture instead.": "La fotocamera non si è avviata. Puoi usare invece una foto salvata.",
    "The barcode reader did not load. Check your internet, or type the name.": "Il lettore di codici a barre non si è caricato. Controlla la connessione, o scrivi il nome.",
    "Reading the picture…": "Lettura della foto…",
    "We could not find a barcode in that picture. Try a closer, clearer picture.": "Non abbiamo trovato un codice a barre in quella foto. Prova con una foto più vicina e più nitida.",
    "We could not read that picture. Try another one.": "Non siamo riusciti a leggere quella foto. Prova con un’altra.",
    "That code is a web link, not a medicine code. Please type the medicine name.": "Quel codice è un link web, non il codice di un medicinale. Scrivi il nome del medicinale.",
    "Found a code. Looking up the medicine…": "Codice trovato. Ricerca del medicinale…",
    "We read the code but could not find the medicine. Please type the name.": "Abbiamo letto il codice ma non abbiamo trovato il medicinale. Scrivi il nome.",
    "Medicine": "Medicinale",

    // Message my care team
    "Message my care team": "Scrivi al mio team di cura",
    "Ask a question, ask for a refill, or tell us about a problem. You can add a photo.": "Fai una domanda, chiedi un rinnovo o segnalaci un problema. Puoi aggiungere una foto.",
    "Why are you writing? *": "Perché ci scrivi? *",
    "I have a question about a medicine": "Ho una domanda su un medicinale",
    "I need a refill": "Mi serve un rinnovo",
    "I have a side effect or I feel sick": "Ho un effetto collaterale o non mi sento bene",
    "My medicine costs too much": "Il mio medicinale costa troppo",
    "I need help with a visit": "Mi serve aiuto per una visita",
    "Something else (type it below)": "Altro (scrivilo sotto)",
    "Tell us your reason *": "Scrivi il motivo *",
    "Type your reason in your own words": "Scrivi il motivo con parole tue",
    "Which medicine? (if any)": "Quale medicinale? (se c’è)",
    "Start typing a medicine name": "Inizia a scrivere il nome di un medicinale",
    "Your message *": "Il tuo messaggio *",
    "Tell us what is going on": "Raccontaci cosa succede",
    "Photo (if you want)": "Foto (se vuoi)",
    "Choose a photo": "Scegli una foto",
    "JPEG, PNG, or WebP. Up to 5 MB.": "JPEG, PNG o WebP. Fino a 5 MB.",
    "Photo you added": "Foto che hai aggiunto",
    "Send message": "Invia messaggio",
    "Not for emergencies. In an emergency, call 911.": "Non per le emergenze. In caso di emergenza, chiama il 112.",
    "Please use a JPEG, PNG, or WebP picture that is 5 MB or smaller.": "Usa una foto JPEG, PNG o WebP di 5 MB o meno.",
    "Message sent. Your care team will get back to you.": "Messaggio inviato. Il tuo team di cura ti risponderà.",
    "We could not send your message. Please try again.": "Non siamo riusciti a inviare il tuo messaggio. Riprova.",

    // Health summary
    "Health problems": "Problemi di salute",
    "Allergies": "Allergie",
    "Shots (vaccines)": "Vaccinazioni",
    "Test results": "Risultati degli esami",
    "Procedures": "Procedure e interventi",
    "Procedure": "Procedura",
    "None recorded": "Nessun dato registrato",
    "Unnamed": "Senza nome",
    "Result": "Risultato",
    "Each test shows its latest result and its date. Results outside the range are marked in red with “High”, “Low” or “Abnormal”. A range marked “typical for adults” is a general guide, not your lab’s range. Ask your care team what your results mean.": "Per ogni esame sono mostrati il risultato più recente e la sua data. I risultati fuori dall’intervallo sono segnati in rosso con “Alto”, “Basso” o “Anomalo”. Un intervallo segnato “tipico per adulti” è un’indicazione generale, non l’intervallo del tuo laboratorio. Chiedi al tuo team di cura cosa significano i tuoi risultati.",
    "Test": "Esame",
    "Reference values": "Valori di riferimento",
    "typical for adults": "tipico per adulti",
    "High": "Alto",
    "Low": "Basso",
    "Abnormal": "Anomalo",
    "Date not recorded": "Data non registrata",
    "Not recorded": "Non registrato",
    "Yes": "Sì",
    "No": "No",

    // Health link
    "Make a safe link to share your health summary. A doctor can scan the code.": "Crea un link sicuro per condividere il tuo riepilogo salute. Un medico può scansionare il codice.",
    "Make a health link": "Crea un link salute",
    "Choose what to share": "Scegli cosa condividere",
    "Pick at least one item to share.": "Scegli almeno un elemento da condividere.",
    "SMART Health Link": "SMART Health Link",
    "QR code for the SMART Health Link": "Codice QR per lo SMART Health Link",
    "Locking your summary…": "Protezione del riepilogo…",
    "Saving the locked file…": "Salvataggio del file protetto…",
    "Scan this code, or copy the link.": "Scansiona questo codice o copia il link.",

    // Medicine label pop-out
    "About this medicine": "Informazioni sul medicinale",
    "Close": "Chiudi",
    "Looking for labels…": "Ricerca dei foglietti…",
    "We could not find a label for this medicine.": "Non abbiamo trovato un foglietto per questo medicinale.",
    "Search on the DailyMed website": "Cerca sul sito DailyMed",
    "Tap the label that matches your bottle.": "Tocca il foglietto che corrisponde alla tua confezione.",
    "Check the strength (like 10 mg), the type (pill or liquid), and the maker.": "Controlla il dosaggio (ad esempio 10 mg), la forma (compressa o liquido) e il produttore.",
    "Medicine label": "Foglietto del medicinale",
    "See all labels on DailyMed": "Vedi tutti i foglietti su DailyMed",
    "We could not load medicine labels right now. Please try again soon.": "Al momento non riusciamo a caricare i foglietti. Riprova tra poco.",
    "Try again": "Riprova",
    "← Back to the list": "← Torna all’elenco",
    "Opening the label…": "Apertura del foglietto…",
    "Full label on DailyMed": "Foglietto completo su DailyMed",
    "Printable label (PDF)": "Foglietto da stampare (PDF)",
    "This is the official drug label. Ask your pharmacist if something is not clear.": "Questo è il foglietto ufficiale del farmaco (in inglese). Chiedi al farmacista se qualcosa non è chiaro.",
    "We could not show this label here. Use a button below to open it.": "Non possiamo mostrare il foglietto qui. Usa un pulsante qui sotto per aprirlo.",
    "Read more": "Leggi di più",
    "What it is for": "A cosa serve",
    "Important warning": "Avvertenza importante",
    "How to take it": "Come prenderlo",
    "Do not use if": "Non usare se",
    "Warnings": "Avvertenze",
    "Ask a doctor first": "Chiedi prima al medico",
    "Stop and call a doctor if": "Smetti e chiama il medico se",
    "Side effects": "Effetti collaterali",

    // Footer
    "Patient-facing SMART on FHIR demo": "Demo SMART on FHIR per i pazienti",
    "Medicine labels: DailyMed and openFDA. Codes: NLM Clinical Tables.": "Foglietti dei medicinali: DailyMed e openFDA. Codici: NLM Clinical Tables.",
    "Medicine labels: DailyMed and openFDA. Italian medicines: AIFA. Codes: NLM Clinical Tables.": "Foglietti dei medicinali: DailyMed e openFDA. Medicinali italiani: AIFA. Codici: NLM Clinical Tables.",
    "Italian codes: ICD-10-IM and CIPI v. 2025 (Delta 1.0), Ministero della Salute. CC BY-NC-ND 4.0.": "Codici italiani: ICD-10-IM e CIPI v. 2025 (Delta 1.0), Ministero della Salute. CC BY-NC-ND 4.0.",
    "Developed by Lawrence Solmiano, MHA": "Sviluppato da Lawrence Solmiano, MHA",
    "Disclaimer:": "Avvertenza:",
    "For training, simulation and educational purposes only.": "Solo a scopo di formazione, simulazione e didattica.",
    "The patient profiles and health data displayed are artificially generated for demonstration purposes only and do not reflect real patient records or guaranteed clinical performance.": "I profili dei pazienti e i dati sanitari mostrati sono generati artificialmente solo a scopo dimostrativo e non rappresentano cartelle cliniche reali né prestazioni cliniche garantite.",

    // Italian medicine codes (AIC) and AIFA lookup
    "See this medicine on AIFA Medicinali": "Vedi questo medicinale su AIFA Medicinali",
    "Italian medicines: AIFA.": "Medicinali italiani: AIFA."
  };

  // Text with a changing part. Each entry is [English pattern, Italian].
  // $1, $2 in the Italian are the parts the pattern captured.
  var IT_PATTERNS = [
    [/^Born (.+)$/, "Nato/a il $1"],
    [/^Name: ([\s\S]+)$/, "Nome: $1"],
    [/^Sex: (.+)$/, function (all, sex) { return "Sesso: " + (Object.prototype.hasOwnProperty.call(IT, sex) ? IT[sex] : sex); }],
    // English shows YYYY-MM-DD; Italian shows DD-MM-YYYY (or MM-YYYY when only month and year are known).
    [/^(?:DOB|Date of birth): (\d{4})-(\d{2})-(\d{2})$/, "Data di nascita: $3-$2-$1"],
    [/^(?:DOB|Date of birth): (\d{4})-(\d{2})$/, "Data di nascita: $2-$1"],
    [/^(?:DOB|Date of birth): (.+)$/, "Data di nascita: $1"],
    [/^Age: (\d+)$/, "Età: $1"],
    [/^Earlier results \((\d+)\)$/, "Risultati precedenti ($1)"],
    [/^(\d+) years old$/, "$1 anni"],
    [/^You added this( · .*)?$/, "Aggiunto da te$1"],
    [/^From your doctor( · .*)?$/, "Dal tuo medico$1"],
    [/^Refills left: about (\d+)$/, "Rinnovi rimasti: circa $1"],
    [/^Stopped on (.+)$/, "Sospeso il $1"],
    [/^Why: ([\s\S]+)$/, function (all, reason) { return "Motivo: " + (Object.prototype.hasOwnProperty.call(IT, reason) ? IT[reason] : reason); }],
    [/^Saved\. ([\s\S]+) is now under “Stopped”\.$/, "Salvato. $1 ora è tra i “Sospesi”."],
    [/^Updated (.+)$/, "Aggiornato il $1"],
    [/^ICD-10 code (.+)$/, "Codice ICD-10 $1"],
    [/^Matched by name: ([\s\S]+)\. Ask your care team to confirm\.$/, "Trovato in base al nome: $1. Chiedi conferma al tuo team di cura."],
    [/^Remove (.+)$/, "Rimuovi $1"],
    [/^We read the code “([\s\S]*)” but it is not a medicine code\. Please type the name\.$/, "Abbiamo letto il codice “$1” ma non è il codice di un medicinale. Scrivi il nome."],
    [/^Found it: ([\s\S]+)\. Please check that it matches your bottle\.$/, "Trovato: $1. Controlla che corrisponda alla tua confezione."],
    [/^Found it: ([\s\S]+)\. Please check that it matches your box\.$/, "Trovato: $1. Controlla che corrisponda alla tua confezione."],
    [/^Found an Italian medicine code \(AIC ([^)]+)\)\. Looking it up in the AIFA database…$/, "Trovato un codice di medicinale italiano (AIC $1). Ricerca nella banca dati AIFA in corso…"],
    [/^We read the Italian medicine code \(AIC ([^)]+)\) but could not find it in the AIFA database\. Please type the name\.$/, "Abbiamo letto il codice del medicinale italiano (AIC $1) ma non lo abbiamo trovato nella banca dati AIFA. Scrivi il nome."],
    [/^Could not make a health link \((\d+)\)\.$/, "Non è stato possibile creare il link salute ($1)."],
    [/^Could not save the locked summary \((\d+)\)\.$/, "Non è stato possibile salvare il riepilogo protetto ($1)."],
    [/^Sign-in did not finish\. Please try again\. \(([\s\S]*)\)$/, "L’accesso non è stato completato. Riprova. ($1)"]
  ];

  var TRANSLATED_ATTRS = ["placeholder", "aria-label", "alt", "title"];
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };

  var lang = pickStartLanguage();
  // For each text node or attribute: the English source, and the last value we wrote.
  var textSource = new WeakMap(), textWritten = new WeakMap();
  var attrState = new WeakMap(); // element -> { attr: { source, written } }

  function pickStartLanguage() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (SUPPORTED.indexOf(saved) !== -1) return saved;
    var browser = String((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
    return browser.slice(0, 2) === "it" ? "it" : "en";
  }

  // English text -> text in the current language. Unknown text comes back as-is.
  function translate(text) {
    if (lang === "en" || !text) return text;
    var core = text.trim();
    if (!core) return text;
    var out = null;
    if (Object.prototype.hasOwnProperty.call(IT, core)) out = IT[core];
    else {
      for (var i = 0; i < IT_PATTERNS.length; i++) {
        if (IT_PATTERNS[i][0].test(core)) { out = core.replace(IT_PATTERNS[i][0], IT_PATTERNS[i][1]); break; }
      }
    }
    if (out == null) return text;
    var lead = text.match(/^\s*/)[0], trail = text.match(/\s*$/)[0];
    return lead + out + trail;
  }

  // Text inside these, or inside translate="no", is left alone. A textarea's
  // text is what the person typed, but its placeholder is still translated.
  function skipped(element, forAttr) {
    for (var node = element; node && node.nodeType === 1; node = node.parentNode) {
      if (node.getAttribute("translate") === "no") return true;
      if (SKIP_TAGS[node.tagName] && !(forAttr && node === element && node.tagName === "TEXTAREA")) return true;
    }
    return false;
  }

  function doText(node) {
    if (!node.parentNode || skipped(node.parentNode)) return;
    // If someone else changed the text since we last wrote it, that is the new English.
    if (!textSource.has(node) || node.data !== textWritten.get(node)) textSource.set(node, node.data);
    var out = translate(textSource.get(node));
    textWritten.set(node, out);
    if (node.data !== out) node.data = out;
  }

  function doAttr(element, attr) {
    if (!element.hasAttribute(attr) || skipped(element, true)) return;
    var all = attrState.get(element);
    if (!all) { all = {}; attrState.set(element, all); }
    var state = all[attr], value = element.getAttribute(attr);
    if (!state || value !== state.written) state = all[attr] = { source: value };
    state.written = translate(state.source);
    if (value !== state.written) element.setAttribute(attr, state.written);
  }

  function doTree(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1) {
      if (skipped(root, true)) return;
      TRANSLATED_ATTRS.forEach(function (a) { doAttr(root, a); });
    }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        return n.nodeType === 1 && SKIP_TAGS[n.tagName] && n.tagName !== "TEXTAREA" ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    for (var n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 3) doText(n);
      else TRANSLATED_ATTRS.forEach(function (a) { doAttr(n, a); });
    }
  }

  // Translate text as the page is built and whenever the app changes it.
  // Mutation callbacks run before the browser paints, so English does not flash.
  var observer = new MutationObserver(function (records) {
    records.forEach(function (r) {
      if (r.type === "characterData") doText(r.target);
      else if (r.type === "attributes") doAttr(r.target, r.attributeName);
      else r.addedNodes.forEach(doTree);
    });
  });
  observer.observe(document.documentElement, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: TRANSLATED_ATTRS
  });

  function updateSwitch() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang));
    });
  }

  function setLanguage(next) {
    if (SUPPORTED.indexOf(next) === -1 || next === lang) return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    doTree(document);
    updateSwitch();
    document.dispatchEvent(new CustomEvent("i18n:change", { detail: { lang: lang } }));
  }

  document.documentElement.lang = lang;
  document.addEventListener("DOMContentLoaded", function () {
    doTree(document);
    updateSwitch();
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.addEventListener("click", function () { setLanguage(b.getAttribute("data-set-lang")); });
    });
  });

  window.I18N = {
    t: translate,
    get lang() { return lang; },
    // Locale for dates and times shown on the page.
    locale: function () {
      if (lang === "it") return "it-IT";
      var browser = navigator.language || "";
      return browser.slice(0, 2) === "en" ? browser : "en-US";
    },
    setLanguage: setLanguage
  };
})();
