# <img src="images/med-recon-logo.png" alt="Med Recon" width="360">

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-184A45)](https://seoulmiano.github.io/Medication-Reconciliation/)
[![SMART on FHIR](https://img.shields.io/badge/SMART%20on%20FHIR-R4-184A45)](https://hl7.org/fhir/smart-app-launch/app-launch.html)

> *Medication Tracking Made Easy*


## 🌟 Highlights

- **Sign in as a patient** against the [SMART Health IT R4 sandbox](https://launch.smarthealthit.org/) with a standalone SMART on FHIR launch.
- **Review every medicine** grouped as Taking now, Stopped, and Finished, each with what it is used for and its ICD-10-CM code.
- **Read the official label** for any medicine, from DailyMed via [openFDA](https://open.fda.gov/apis/drug/label/).
- **Add a medicine** by typing, by scanning a U.S. or Italian barcode or a QR code, or by taking a photo of the label.
- **Message your care team** to ask a question, ask for a refill, or report a problem, with an optional photo.
- **Share your record** as an [International Patient Summary](https://hl7.org/fhir/uv/ips/) inside a [SMART Health Link](https://hl7.org/fhir/uv/smart-health-cards-and-links/links-specification.html) QR code.
- **English or Italian.** An **EN / IT** switch in the top bar changes the whole page.
- **Plain static files.** No framework, no build step, no backend. It runs on GitHub Pages.


## ℹ️ Overview

Med Recon is a patient-facing app for reviewing and updating over-the-counter and prescription medicines. The patient signs in against the SMART Health IT R4 sandbox. The app then builds an International Patient Summary from that record and can create a SMART Health Link for it.

It is designed for older adults: a forest green theme (`#184A45`), large text, and plain words. The top bar holds Medications, Health summary, Health link, Sign out, and an EN / IT language switch. Every section can be closed to save room, and the app remembers which ones are closed on that device.

### How it works

- **Sign-in.** `launch.html` starts a patient standalone launch with [`fhirclient`](https://github.com/smart-on-fhir/client-js) (`FHIR.oauth2.authorize()`). The scope includes `patient/Patient.read` plus the summary and medication resources (AllergyIntolerance, Condition, MedicationRequest, MedicationStatement, MedicationDispense, Appointment, Immunization, Observation, Procedure), and write access for MedicationStatement, Communication, and DocumentReference.
- **Health summary.** The sandbox does not implement `Patient/$summary`, so `index.html` assembles the International Patient Summary in the browser.
- **Health link.** **Create health link** encrypts the summary, hosts it on the public [SHL demo API](https://api.vaxx.link), and shows a QR code you can scan right away in the [SHL viewer](https://viewer.tcpdev.org/).
- **Diagnosis codes.** ICD-10-CM codes come from the record when present. Otherwise the closest code is looked up by name with the [NLM Clinical Tables ICD-10-CM API](https://clinicaltables.nlm.nih.gov/apiDoc/icd10cm/v3/doc.html) and marked with a dashed box and `*`.
- **Italian codes.** In Italian, diagnoses show [ICD-10-IM](https://www.salute.gov.it/new/it/tema/assistenza-ospedaliera-sdo/la-classificazione-delle-diagnosi-icd-10-im/) codes and the Health summary lists procedures with [CIPI](https://www.salute.gov.it/new/it/tema/assistenza-ospedaliera-sdo/la-classificazione-delle-procedure-cipi/) codes. Both are the Ministero della Salute classifications (version 2025, Delta 1.0), official from 1 January 2027. The full lists are published as spreadsheets on the Ministry's [Documentazione tecnica](https://www.salute.gov.it/new/it/tema/assistenza-ospedaliera-sdo/documentazione-tecnica/) page under CC BY-NC-ND 4.0, so the app does not bundle them. `italian-codes.js` holds only the codes this demo needs, with their official Italian titles: a hand-made mapping from the SNOMED CT and ICD-10-CM codes found in the SMART sandbox. Any other ICD-10-CM code shows only its 3-character ICD-10-IM category, with a dashed box and `*`. Lab tests, visits and screenings have no CIPI code. The mappings are for this demo only, not for real coding.
- **Medicine labels.** **Read about this medicine** opens a pop-out with the official DailyMed labels, loaded from openFDA because the DailyMed web service blocks calls from other websites. Picking one shows its main parts, with links to the full DailyMed label and PDF.
- **Adding medicines.** **Add a medicine** shows a live list of matches while typing ([NLM RxTerms](https://clinicaltables.nlm.nih.gov/apiDoc/rxterms/v3/doc.html), or AIFA in Italian), then strength buttons. Common vitamins, minerals and supplements (like vitamin D, fish oil or melatonin) come from `add-medicine.js` and show first, in English or Italian. It also takes a barcode or QR scan and a label photo.
- **What is it for?** The diagnosis box suggests health problems in plain words as you type, like "Headache" or "Migraine" ("Mal di testa", "Emicrania" in Italian), from `add-medicine.js`. In English, [MedlinePlus consumer names](https://clinicaltables.nlm.nih.gov/apiDoc/conditions/v3/doc.html) add more matches. No codes are shown; a picked suggestion still saves its ICD-10-CM code (plus the ICD-10-IM code in Italian, when known) for the care team.
- **Interaction warning.** When the medicine being added may interact with one under "Taking now", a warning sign appears under its name, marked **Serious** or **Use care**, with what can happen in plain words. The check uses a short hand-made list of well-known interactions in `add-medicine.js` (blood thinners with pain relievers or fish oil, St John's wort with antidepressants, calcium or iron with thyroid medicine, and more), plus the new medicine's official U.S. label from openFDA. It is not complete and does not block saving; the warnings shown are saved in a note for the care team.
- **Barcode scanning.** Uses the browser `BarcodeDetector`, or the [`barcode-detector`](https://www.npmjs.com/package/barcode-detector) library (ZXing) when the browser lacks it. UPC, EAN-13, and GS1 DataMatrix codes are turned into an NDC and looked up in the [openFDA NDC directory](https://open.fda.gov/apis/drug/ndc/). Italian packs are recognized by their AIC code, from the Code 32 *bollino* barcode or GS1 DataMatrix AI (716). The app checks the AIC check digit and looks the pack up in the [AIFA medicines database](https://medicinali.aifa.gov.it/), then saves the AIC and ATC codes on the MedicationStatement. If the camera is blocked, the app says so and offers a saved picture instead.
- **Language.** **EN / IT** switches the page between English and Italian. The choice is saved on that device; without one, the browser language decides. Translations live in `i18n.js`: add the English text and its Italian there. Text from the record and from outside services (like FDA labels) stays as it is.
- **Messaging.** **Message my care team** offers several reasons, including "Something else" with a box to type your own, and can take a photo with the camera.

### Files

| File | Purpose |
| --- | --- |
| `index.html` | App home and OAuth redirect target. Shows the medicines, the International Patient Summary, and the health link. |
| `launch.html` | Patient standalone launch. Calls `FHIR.oauth2.authorize()`. |
| `i18n.js` | English / Italian language switch and the Italian translations. |
| `add-medicine.js` | Vitamins and supplements, plain-language diagnoses, and the interaction check for **Add a medicine**, in English and Italian. |
| `italian-codes.js` | ICD-10-IM and CIPI codes used in the Italian version, from the Ministero della Salute. |
| `launch/launch.html` | Optional patient picker. Opens the [SMART patient browser](https://patient-browser.smarthealthit.org) to choose any sandbox patient, then signs in as that patient. |
| `health.html` | Static hosting smoke check. |
| `images/` | Med Recon logos and app icons. |
| `manifest.webmanifest` | App name and icons for “Add to Home Screen”. |
| `prompts/` | Prompts used to build features with an AI coding assistant. |
| `docs/screenshots/` | Screenshots used in this README. |
| `.nojekyll` | Serves the files as-is on GitHub Pages. |

### ✍️ Authors

Built by [@seoulmiano](https://github.com/seoulmiano).


## 🚀 Usage

Open the [live demo](https://seoulmiano.github.io/Medication-Reconciliation/launch.html), sign in as a sandbox patient, and the app opens your medicines and health summary.

| Home (desktop) | Signing in (phone) |
| --- | --- |
| <img src="docs/screenshots/home-desktop.png" alt="Med Recon home page with patient details, next visit, and the medicines check" width="520"> | <img src="docs/screenshots/sign-in-mobile.png" alt="Med Recon sign-in screen on a phone" width="200"> |

**Read about this medicine** shows the matching DailyMed labels so the patient can check the strength and maker against their bottle:

<img src="docs/screenshots/medicine-label-popout.png" alt="Pop-out listing the DailyMed label for lisinopril 10 MG Oral Tablet" width="640">

| Page | URL |
| --- | --- |
| Patient sign-in | <https://seoulmiano.github.io/Medication-Reconciliation/launch.html> |
| App, after sign-in | <https://seoulmiano.github.io/Medication-Reconciliation/> |
| Health check | <https://seoulmiano.github.io/Medication-Reconciliation/health.html> |


## ⬇️ Installation

Med Recon is static HTML, so there is nothing to install or build. To publish your own copy:

1. Put these files, including `.nojekyll`, at the root of a GitHub repository and push them to `main`.
2. In **Settings → Pages → Build and deployment**, select **Deploy from a branch**, then **main** and **/(root)**. Save. ([GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site))
3. After deployment, open `https://<owner>.github.io/<repo>/health.html` to confirm hosting works, then open `launch.html` and sign in as a patient.

A repository named `<owner>.github.io` publishes at `https://<owner>.github.io/`, with the file paths directly under that root.

Requirements:

- A modern browser. The camera features need HTTPS (GitHub Pages is HTTPS) or `localhost`.
- Network access to the SMART Health IT sandbox, openFDA, AIFA, NLM Clinical Tables, and the SHL demo API.


## 💭 Feedback and Contributing

Suggestions and fixes are welcome as [pull requests](https://github.com/seoulmiano/Medication-Reconciliation/pulls). This is a demo against public sandbox data, so please do not enter real patient information.
