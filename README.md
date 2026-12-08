# Med Recon

<img src="images/med-recon-logo.png" alt="Med Recon logo" width="360">


A patient-facing SMART on FHIR app for GitHub Pages. The patient signs in against the SMART Health IT R4 sandbox. The app builds an International Patient Summary from that record and can create a SMART Health Link for it.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App home and OAuth redirect target. Shows an International Patient Summary and can create a SMART Health Link. |
| `launch.html` | Patient standalone launch. Calls `FHIR.oauth2.authorize()`. |
| `i18n.js` | English / Italian language switch and the Italian translations. |
| `health.html` | Static hosting smoke check. |
| `images/` | Med Recon logos and app icons. |
| `manifest.webmanifest` | App name and icons for “Add to Home Screen”. |
| `.nojekyll` | Serves the files as-is on GitHub Pages. |
| `README.md` | Publishing instructions and how to sign in. |

## Features on `index.html`

- Forest green theme (`#184A45`), large text, and plain words for older adults. The top bar holds Medications, Health summary, Health link, and Sign out.
- Every section can be closed to save room. The app remembers which ones are closed on that device.
- **Read about this medicine** opens a pop-out with the official DailyMed labels, loaded from [openFDA](https://open.fda.gov/apis/drug/label/) because the DailyMed web service blocks calls from other websites. Picking one shows its main parts, with links to the full DailyMed label and PDF.
- Each medicine shows what it is used for with its ICD-10-CM code. Codes come from the record when present. Otherwise the closest code is looked up by name with the [NLM Clinical Tables ICD-10-CM API](https://clinicaltables.nlm.nih.gov/apiDoc/icd10cm/v3/doc.html) and marked with a dashed box and `*`.
- **Add a medicine** shows a live list of matches while typing ([NLM RxTerms](https://clinicaltables.nlm.nih.gov/apiDoc/rxterms/v3/doc.html)), then strength buttons. It also takes diagnoses with ICD-10 codes, a barcode or QR scan, and a label photo.
- Barcode scanning uses the browser `BarcodeDetector`, or the [`barcode-detector`](https://www.npmjs.com/package/barcode-detector) library (ZXing) when the browser lacks it. UPC, EAN-13, and GS1 DataMatrix codes are turned into an NDC and looked up in the [openFDA NDC directory](https://open.fda.gov/apis/drug/ndc/). If the camera is blocked, the app says so and offers a saved picture instead.
- **EN / IT** in the top right corner switches the page between English and Italian. The choice is saved on that device; without one, the browser language decides. Translations live in `i18n.js`: add the English text and its Italian there. Text from the record and from outside services (like FDA labels) stays as it is.
- **Message my care team** has more reasons, including "Something else" with a box to type your own reason, and can take a photo with the camera.

The camera needs HTTPS (GitHub Pages is HTTPS) or `localhost`.

## Publish and verify

1. Put these files, including `.nojekyll`, at the root of a GitHub project repository and push them to `main`.
2. In **Settings → Pages → Build and deployment**, select **Deploy from a branch**, then **main** and **/(root)**. Save.
3. After deployment, open `launch.html` and sign in as a patient. The app opens `index.html` and shows the summary sections. **Create health link** encrypts the summary, hosts it on the public [SHL demo API](https://api.vaxx.link), and shows a QR code you can scan right away.

| Page | Default GitHub Pages URL |
| --- | --- |
| App, after sign-in | `https://<owner>.github.io/<repo>/` |
| Health check | `https://<owner>.github.io/<repo>/health.html` |
| Patient sign-in | `https://<owner>.github.io/<repo>/launch.html` |

These URLs assume a project site with the default domain. A repository named `<owner>.github.io` publishes at `https://<owner>.github.io/`, with the file paths directly under that root. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Patient sign-in

`launch.html` starts a standalone launch at the [SMART Health IT R4 sandbox](https://launch.smarthealthit.org/). The scope includes `patient/Patient.read` plus the summary resources (AllergyIntolerance, Condition, MedicationRequest, Immunization, Observation). The sandbox does not implement `Patient/$summary`, so `index.html` assembles the [International Patient Summary](https://hl7.org/fhir/uv/ips/) in the browser. **Create health link** encrypts that document and hosts it on the public [SHL demo API](https://api.vaxx.link), then builds a [SMART Health Link](https://hl7.org/fhir/uv/smart-health-cards-and-links/links-specification.html) you can scan in the [viewer](https://viewer.tcpdev.org/). [HL7 SMART App Launch](https://hl7.org/fhir/smart-app-launch/app-launch.html)
