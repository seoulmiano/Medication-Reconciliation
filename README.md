# <img src="images/med-recon-logo.png" alt="Med Recon" width="360">

A patient-facing SMART on FHIR app for medication reconciliation. Patients review every medicine in their record, see what each one is for, read its official label, add medicines their doctor may not know about, tell their care team what they stopped, and share their health summary as a SMART Health Link QR code. It runs as static files on GitHub Pages against the SMART Health IT R4 sandbox, which holds **synthetic patients only**.

- **App:** https://seoulmiano.github.io/Medication-Reconciliation/launch.html
- **Repository:** https://github.com/seoulmiano/Medication-Reconciliation

## Launch instructions

| Item | Value |
| --- | --- |
| First URL to open | `https://seoulmiano.github.io/Medication-Reconciliation/launch.html` |
| Sandbox | SMART Health IT R4 sandbox (`launch.smarthealthit.org`). No launcher setup is needed: `launch.html` already contains the sandbox settings. |
| Launch mode | Patient standalone launch (sandbox launch type `3`) |
| Settings to enter | None. All configuration is public and already in `launch.html` (see Requirement 3). |

Steps:

1. Open the first URL above. The page shows "Signing you in…" and redirects to the sandbox.
2. On **Patient Login**, choose any patient from the **Patient** list and select **Login**. The sandbox accepts any password for its demo users.
3. On **Authorize App Launch**, review the requested permissions and select **Approve**.
4. The browser returns to `index.html`. **Success:** the page shows the patient's name, gender, birth date and age, then **Next visit**, **Medication List** (Taking now, Stopped, Finished), **Add a medicine**, **Message my care team**, **Health summary** and **Health link**, with **Sign out** and **EN / IT** in the top bar.
5. On any medicine, select **Read about this medicine** to open its DailyMed label.
6. In **Add a medicine**, type a few letters (for example `ibuprofen`), pick a match and a strength, and select **Add to my list**. It appears under **Taking now**. If it may interact with a medicine already on the list, a warning appears before saving.
7. In **Health link**, keep or untick the parts to share, select **Make a health link**, and scan the QR code with a phone (or open the link shown under it).

`health.html` confirms the site is being served. If sign-in shows an error, close the tab and start again from step 1. To choose a patient from the full sandbox patient browser instead, start at `launch/launch.html`.

## Requirement 1: Working app and clear purpose

**Who it is for:** patients, especially older adults, who take several prescription and over-the-counter medicines.
**Problem:** the medication list in the chart is often out of date. Patients take things the doctor does not know about, stop medicines without the record changing, and have to re-list everything on a paper form at each new visit.
**What the user can do:**

- See every medicine grouped as **Taking now**, **Stopped** and **Finished**, with the dose, **what it is used for** (with an ICD-10-CM code), and whether it came from the doctor or the patient.
- **Read about this medicine:** the official DailyMed label, loaded from openFDA, to check strength and maker against the bottle.
- **Add a medicine** by typing (NLM RxTerms suggestions), scanning a U.S. or Italian barcode or QR code, or taking a photo of the label, with a **possible-interaction warning** against medicines already under Taking now.
- **I stopped taking** a medicine (with a reason and date), **Ask for a refill**, or **Message my care team** with an optional photo.
- Review a **Health summary** (problems, allergies, vaccines, test results with ranges, procedures) and the **Next visit**.
- **Make a health link:** choose what to share and get a SMART Health Link QR code (Requirement 6).
- Switch the whole page between **English and Italian**.

**Changes from the starter app:** the starter was a patient standalone app that showed one signed-in patient's demographics, then observations and a health link. This version keeps the patient standalone launch and adds the medication list built from MedicationRequest, MedicationStatement and MedicationDispense, medication reasons linked to Conditions with ICD-10 codes, FDA labels, adding medicines (search, barcode, photo) with interaction warnings, writing back to the record (MedicationStatement, Communication, DocumentReference), the health summary with flagged results, a choose-what-to-share health link, an Italian version, and a large-text layout for older adults.

## Requirement 2: FHIR data retrieval and use

**Sandbox:** `https://launch.smarthealthit.org/v/r4/sim/…/fhir` (FHIR R4, synthetic data).

| Resource | Request | Used for |
| --- | --- | --- |
| Patient | `Patient/{id}` (`client.patient.read()`) | Name, gender, birth date and age in the header; IPS subject |
| MedicationRequest | `GET MedicationRequest?patient=Patient/{id}&_count=100` | Prescribed medicines on the Medication List; IPS Medications |
| MedicationStatement | `GET MedicationStatement?patient=Patient/{id}&_count=100` | Patient-reported medicines and "stopped" notes |
| MedicationDispense | `GET MedicationDispense?patient=Patient/{id}&_count=100` | Estimating refills left |
| Condition | `GET Condition?patient=Patient/{id}&_count=100` | "Used for" on each medicine; Health problems; IPS Problems |
| AllergyIntolerance | `GET AllergyIntolerance?patient=Patient/{id}&_count=100` | Allergies; IPS Allergies |
| Observation | `GET Observation?patient=Patient/{id}&_count=100` | Test results table with ranges; IPS Results |
| Immunization | `GET Immunization?patient=Patient/{id}&_count=100` | Shots (vaccines); IPS Immunizations |
| Procedure | `GET Procedure?patient=Patient/{id}&_count=100` | Procedures |
| Appointment | `GET Appointment?actor=Patient/{id}&_count=100` | Next visit |
| MedicationStatement | `POST MedicationStatement` | **Add a medicine** (`status: active`) and **I stopped taking** (`status: stopped`) |
| Communication | `POST Communication` | **Ask for a refill**, **Message my care team**, and the note sent when a medicine is stopped |
| DocumentReference | `POST DocumentReference` | Label or message photos |

**How the resources relate:** every resource points to the patient through `subject` or `patient` (`"Patient/{id}"`), and `{id}` comes from the token response's patient context, so every request is for the signed-in patient only. A MedicationRequest's `reasonReference` points to a Condition, which the app follows to show "Used for". A MedicationDispense's `authorizingPrescription` points to its MedicationRequest, so completed fills are counted against `dispenseRequest.numberOfRepeatsAllowed`. A "stopped" MedicationStatement points back to the original prescription or statement with `derivedFrom`, which moves that medicine from Taking now to Stopped. A photo's DocumentReference is linked from the MedicationStatement (`context.related`) or the Communication (`payload.contentReference`).

**Code:** all FHIR requests are in `index.html`. `FHIR.oauth2.ready()` returns the client. `loadSummary()` runs the ten reads in parallel. `search()` builds each search and records whether it succeeded. `showSummary()`, `renderMedicationBoard()`, `medicationCard()`, `medicationReasons()` and `renderResults()` turn the responses into the page. `client.create()` in the Add, Stop, Refill and Message handlers and `savePhoto()` write back. `ipsBundle()` and `createHealthLink()` build and share the summary.

**Other public services (no patient identifiers sent):** openFDA (labels, NDC lookup), NLM Clinical Tables (RxTerms, ICD-10-CM), AIFA (Italian medicines), and the SHL demo API `api.vaxx.link` (encrypted file only).

## Requirement 3: SMART workflow and settings

Library: [`fhirclient.js` 3.0.1](https://docs.smarthealthit.org/client-js/), loaded from jsDelivr.

| Component | In this app |
| --- | --- |
| Launch type | **Patient standalone**, started by the user opening `launch.html`. The sandbox launch type is `3` (patient standalone), encoded in the `launchOptions` list. Launch context comes from the `launch/patient` scope: the sandbox shows **Patient Login**, the user picks a patient, and that patient's ID is returned with the access token. |
| FHIR server base URL (`iss`) | `sandboxIss`, built as `https://launch.smarthealthit.org/v/r4/sim/{encoded launchOptions}/fhir`. `authorize()` reads `{iss}/.well-known/smart-configuration` to find the authorization and token endpoints. An `iss` on the page's query string takes precedence, so the SMART Launcher can also start the page. |
| Client ID | `my_web_app`: identifies Med Recon to the authorization server. It is public, not a secret. The app is a public client with **no client secret**; PKCE (`S256`) protects the code exchange instead. An access token is different again: a temporary credential issued only after the patient signs in and approves. |
| Scopes | `launch/patient` asks for a patient to be chosen at sign-in and returned as context. `openid fhirUser` ask for an ID token naming the signed-in user. `patient/Patient.read`, `patient/MedicationRequest.read`, `patient/MedicationStatement.read`, `patient/MedicationDispense.read`, `patient/Condition.read`, `patient/AllergyIntolerance.read`, `patient/Observation.read`, `patient/Immunization.read`, `patient/Procedure.read` and `patient/Appointment.read` allow reading only this patient's data, each needed by a section of the page. `patient/MedicationStatement.write`, `patient/Communication.write` and `patient/DocumentReference.write` allow adding or stopping a medicine, messaging the care team, and attaching a photo. The server may grant fewer scopes than requested; a refused read is recorded as unavailable and the rest of the page still loads, and a refused write shows "We could not save… Please try again." |
| Redirect URI | `index.html`, resolved by the library to `https://seoulmiano.github.io/Medication-Reconciliation/index.html`. The authorization server sends the browser here with the authorization code; it must match the app's registered redirect so codes are only delivered to this app. |
| Starting authorization | `launch.html` calls `FHIR.oauth2.authorize({ clientId, scope, redirectUri, iss })`. The library performs discovery, creates the PKCE `code_verifier` and `code_challenge` and a `state` value, saves them in `sessionStorage`, and redirects the browser to the authorization endpoint. |
| Completing authorization | `index.html` calls `FHIR.oauth2.ready()`. It checks `state`, sends the authorization code and `code_verifier` to the token endpoint, receives the access token and the patient ID, and returns a `client`. Every `client.request()` and `client.create()` then sends `Authorization: Bearer {access token}` to the FHIR server, scoped to `client.patient.id`. |

Flow: `launch.html` → sandbox Patient Login and approval → redirect to `index.html?code=…&state=…` → code exchanged for an access token and patient ID → FHIR requests with the token. See the diagram below.

## Requirement 4: Accurate and understandable information

- Written for older adults: large text, high contrast, plain words ("Taking now", "Used for", "Shots (vaccines)"), and sections that can be closed.
- Missing values show **"not recorded"**, never a guess: "Name not recorded", "Birth date not recorded", "Date not recorded", and **"Used for: Not recorded. Ask your care team."**
- An empty list shows **"None recorded"**. For allergies this means no allergy records were returned; the app never shows "No known allergies", because missing data does not mean the patient has none.
- Refills distinguish two cases: **"Refills: not recorded"** when the prescription has no refill count, and **"Refills: not available"** when the MedicationDispense search was refused.
- ICD-10-CM codes come from the record when present. A code looked up by name is shown with a **dashed box and `*`** so it is not mistaken for a recorded code.
- Test results show the latest value with earlier values folded underneath. Out-of-range values are marked **High**, **Low** or **Abnormal** in red. A note explains that a "typical range for adults" is a general guide, not the patient's lab range, and to ask the care team what results mean.
- Interaction warnings say the list is not complete and to ask a pharmacist or doctor. They never block adding a medicine.
- In the shared IPS, a section with no entries carries `emptyReason: "No information available"`.
- **Limitations shown to the user:** "Refills left: about …" is an estimate; codes marked `*` were matched by name; label pop-outs show the FDA's text as published.

## Requirement 5: Responsible development

- **Synthetic data:** the app connects only to the SMART Health IT sandbox, whose patients are synthetic. Every page footer says the data is artificially generated. It must not be used with real patient data.
- **Secret protection:** the repository contains no passwords, tokens or client secrets. The app is a public client with no secret. The access token exists only in the browser tab's `sessionStorage` (managed by `fhirclient.js`), is never written to the repository, logs or shared files, and is cleared by **Sign out**. The SHL management token is held only in memory. The Health Link's decryption key is generated in the browser and kept in the part of the link after `#`, which browsers do not send to servers. The demo recording does not show token values.
- **Limitations:**
  - Sandbox and synthetic data only; the sandbox can reset, so added medicines and messages may disappear.
  - If a search fails, its list shows "None recorded", the same as a truly empty list (only Refills tells the two apart).
  - The app does not read the granted-scope list after sign-in; it learns a scope was refused only when a request fails. `openid` and `fhirUser` are requested but not yet used.
  - The health link's Medications section includes prescriptions (MedicationRequest) only; medicines the patient added are not yet included.
  - The Health Link uses the public demonstration server `api.vaxx.link` with no passcode, expiry or revoke (a real deployment would host its own encrypted files).
  - Interaction checking uses a short hand-made list plus FDA label text; it is not a complete interaction database.
  - ICD-10 codes matched by name and the Italian ICD-10-IM and CIPI mappings are for this demo only, not real coding.
  - Searches read up to 100 results per resource and do not follow further pages.

## Requirement 6: "Kill the Clipboard" feature

**Applies:** the app is patient-facing and includes an IPS summary shared as a SMART Health Link QR code.

- **What it shares:** an International Patient Summary for the signed-in patient: the Patient plus the sections the patient chooses under **Choose what to share** (Health problems, Allergies, Medications, Test results). Immunizations are always included.
- **How it works:** the sandbox does not implement `Patient/$summary`, so `ipsBundle()` assembles a FHIR document Bundle in the browser, with a Composition (LOINC `60591-5`) and one section per part. `createHealthLink()` encrypts it as a JWE (`alg: dir`, `enc: A256GCM`) with a random 32-byte key, creates a link on `api.vaxx.link`, and uploads only the encrypted file. It then builds `shlink:/` + base64url(`{ url, key, label }`), puts it after `https://viewer.tcpdev.org/shlink.html#`, and draws it as a QR code.
- **What the recipient opens:** scanning the QR code opens the SHL viewer, which downloads the encrypted file, decrypts it with the key from the link, and shows the summary.
- **How it reduces repeated entry:** instead of writing medicines, allergies and conditions on a paper form at each visit, the patient shows one QR code and the clinic reads the same coded data from the record.
- **Works now:** building the IPS, choosing sections, encryption, hosting, the QR code and the viewer.
- **Planned:** a passcode and expiry date, revoking a link, including patient-added medicines (MedicationStatement), and hosting on the app's own server instead of the public demo service.

## Files

| File | Purpose |
| --- | --- |
| `launch.html` | Starts patient standalone sign-in with `FHIR.oauth2.authorize()`. |
| `index.html` | Redirect target and the whole app: medication list, add/stop/refill/message, health summary, health link. |
| `add-medicine.js` | Vitamins and supplements list, plain-language diagnoses, and the interaction list for **Add a medicine**. |
| `i18n.js` | English / Italian switch and the Italian translations. |
| `italian-codes.js` | ICD-10-IM and CIPI codes used in the Italian version (Ministero della Salute). |
| `launch/launch.html` | Optional: pick any patient in the SMART patient browser, then sign in as that patient. |
| `health.html` | Static hosting check. |
| `images/` | Logos, app icons and walkthrough animations. |
| `manifest.webmanifest` | App name and icons for "Add to Home Screen". |
| `prompts/` | The AI prompts used to build features. |
| `docs/screenshots/` | Screenshots. |
| `.nojekyll` | Serves files as they are on GitHub Pages. |

## Diagram
```mermaid
sequenceDiagram
  autonumber
  actor U as Patient
  participant L as launch.html (GitHub Pages)
  participant A as SMART sandbox (auth)
  participant I as index.html (GitHub Pages)
  participant F as SMART Health IT R4 FHIR
  participant O as openFDA / NLM
  participant J as jose (CDN)
  participant V as api.vaxx.link
  participant W as SHL viewer

  U->>L: Open launch.html
  L->>A: authorize(), launch type 3, launch/patient + patient/* scopes, PKCE
  A-->>U: Patient Login + approve scopes
  A->>I: Redirect to index.html with ?code & state
  I->>A: ready(): exchange code + code_verifier for token
  A-->>I: access_token + patient id

  Note over U,F: Load the record
  I->>F: Patient/{id}
  I->>F: MedicationRequest, MedicationStatement, MedicationDispense ?patient=id
  I->>F: Condition, AllergyIntolerance, Observation, Immunization, Procedure ?patient=id
  I->>F: Appointment ?actor=id
  F-->>I: Bundles (refused search = unavailable, page still loads)
  I->>I: Link reasonReference → Condition, dispenses → prescription, derivedFrom → stopped
  I-->>U: Medication List, Health summary, Next visit

  Note over U,O: Review and update medicines
  U->>I: Read about this medicine
  I->>O: openFDA drug label
  O-->>I: DailyMed label
  U->>I: Add a medicine
  I->>O: RxTerms suggestions, label text for interaction check
  I->>F: POST MedicationStatement (status active)
  U->>I: I stopped taking / Ask for a refill / Message
  I->>F: POST MedicationStatement (stopped, derivedFrom) and Communication

  Note over U,W: SMART Health Link
  U->>I: Choose what to share, Make a health link
  I->>I: Assemble IPS document Bundle
  I->>J: CompactEncrypt(Bundle), alg=dir, enc=A256GCM
  J-->>I: JWE (random 32-byte key)
  I->>V: POST /api/shl {}
  V-->>I: { id, managementToken }
  I->>V: POST /api/shl/{id}/file, Bearer managementToken, body: JWE
  I->>I: shlink:/ { url, key, label }
  I-->>U: Viewer link + QR code
  U->>W: Clinic scans QR
  W->>V: Fetch encrypted file
  W-->>U: Decrypted patient summary
```

## Publishing your own copy

1. Fork this repository, keeping `.nojekyll`.
2. In **Settings → Pages**, choose **Deploy from a branch**, **main**, **/(root)**, and save.
3. After a minute or two, open `https://<owner>.github.io/<repo>/health.html`, then `launch.html`.

Camera features need HTTPS (GitHub Pages) or `localhost`. This is a demo against public sandbox data: do not enter real patient information.

References: [SMART App Launch](https://hl7.org/fhir/smart-app-launch/) · [FHIR R4](https://hl7.org/fhir/R4/) · [International Patient Summary](https://hl7.org/fhir/uv/ips/) · [SMART Health Links](https://hl7.org/fhir/uv/smart-health-cards-and-links/links-specification.html) · [openFDA](https://open.fda.gov/) · [NLM Clinical Tables](https://clinicaltables.nlm.nih.gov/)
