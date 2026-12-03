# GramSetu

A mobile-first Gram Panchayat demo for fictional Sonwadi in Satara district, Maharashtra. The initial register contains 800 properties and 3,216 residents across six wards.

**[Open the public village site](https://satyajitpatil2026.github.io/gramsetu-panchayat/)** · **[Open the resident demo for house 799](https://satyajitpatil2026.github.io/gramsetu-panchayat/#/resident/sw-799)**

Use the language selector in the header to switch between **English** and **मराठी** on any page. This browser remembers the choice. Forms, dates, amounts and downloaded PDFs follow the selected language. Residents can enter house numbers and PINs using either set of digits. Free-text entries, such as complaints, retain the submitted wording.

## Present the demo

1. Open **Super admin sign-in** on the public village page and use demo PIN **2026**. On the dashboard select **Add household**, then open the new record and use **Residents → Add resident**. The register, totals and ration allocation reflect edits.
2. Open **QR nameplates**. Select house **799**, download its 208 × 112 mm nameplate and scan the QR with a phone. **Test scan** opens the same resident journey in a new tab.
3. Enter resident demo PIN **1234**. Open **Taxes & receipts**, choose **Pay taxes**, select individual dues and confirm the simulated payment. Download the receipt or household statement.
4. Open **Ration & benefits** to see the house's card category, monthly foodgrain allocation and sample health scheme status.
5. Use **Document library** to download a Gram Sabha notice, minutes, development budget or ration guide. **Panchayat members** supports adding, editing and removing Sarpanch, Upa-Sarpanch, Gram Sevak and ward-member records.

The public page opens without signing in. It shows the village illustration, sample achievements, public Panchayat directory, documents and budget. Super admins can add, edit and remove honours from **Public village page**.

For the complaint walkthrough, open two tabs of the same browser. Sign in as a resident in one and a super admin in the other. Choose **Complaint** on the resident bar, submit an issue and open **Complaint inbox** in the admin dashboard. Change its status and check **My complaints** in the resident tab.

House **799** uses PIN **1234**. Other houses have individual demo PINs visible to the super admin in each property record. The local data layer scopes reads and writes to the signed-in role. The browser stores a separate session ticket for each sign-in. Older automatic administrator sessions are ignored.

## Persistence and sharing

Browser actions use an asynchronous local repository backed by IndexedDB. A write transaction recalculates payment balances against the most recent saved record. Tabs on the same origin receive updates via BroadcastChannel. Refreshing preserves the demonstration state. Clearing site storage restores the published snapshot on the next visit.

The QR encodes a stable household URL. It contains no resident roster or medical history. Renaming or renumbering a property preserves its link. Deleting the record makes the link unavailable. Keep the GitHub Pages URL serving when moving to Vercel if there are printed plates using that origin.

Each device starts with the published register. To share edited or newly added households with other devices:

1. In the admin sidebar, open **Demo workspace → Export demo register**.
2. Replace **public/register.json** in this repository with the exported file and commit to **main**.
3. Wait for the **Deploy village portal** workflow, then refresh the site on each device. Each export has a new revision. Loading it replaces earlier browser-local edits.

Use fictional names and assessments only. The example PINs and role views are presentation controls. Publishing the snapshot makes its contents public. All payments are simulated and the app does not call government, banking or payment APIs. Tax amounts are examples, and health enrolment is an illustrative record.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

`npm run build` produces the static site in `dist/`. Use `npm run preview` to serve the production build locally.

## Hosting

GitHub Actions builds and deploys each push to **main** through GitHub Pages. The repository is configured for a Vercel Git import with the Vite preset, `npm run build` and output directory `dist`. Hash-based household routes support a direct QR scan, page refresh and repository subpath hosting. The register and illustration are bundled site assets.

## Implementation

React, Vite, shadcn/ui components backed by Radix, Tailwind CSS, Lucide icons, qrcode and jsPDF. Fonts are self-hosted. Marathi text and generated documents use Noto Sans Devanagari. The village panorama is an original generated illustration.

- `src/lib/register.js` defines the synthetic seed, local data repository, assessments and payments.
- `src/lib/documents.js` generates nameplates, notices, receipts and household statements.
- `src/components/` contains the dashboard, registers, resident services, forms and shadcn components.
- `public/register.json` selects the published demo revision and its starting data.

## Maharashtra references

- [Maharashtra Village Panchayats Act, section 124](https://www.indiacode.nic.in/bitstream/123456789/19645/3/maharashtra_village_panchayats.pdf)
- [National Food Security Act entitlements, Maharashtra Food Department](https://mahafood.gov.in/en/national-food-security-act-2013/)
- [Mahatma Jyotirao Phule Jan Arogya Yojana](https://www.jeevandayee.gov.in/)
