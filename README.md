# Super Duper Language Center — Registration Frontend

Production-ready registration form for Super Duper Language Center (Yogyakarta).

## Stack
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS v4 (brand theme inline)
- Google Sheets API (service account — server-only)
- Deployed via Vercel

## Brand
- Blue: #034E9E  ·  Yellow: #F9D024  ·  Font: Poppins + Inter
- Assets from `E:/1. Working/2. Super Duper/FINAL ARTWORK/`

## Setup (local)
```bash
npm install
# Copy .env.example to .env.local and fill credentials
cp .env.example .env.local
npm run dev
```

## Required environment (Vercel / local)
| Variable | Value (example) |
|---|---|
| GOOGLE_PROJECT_ID | digmark-dahsboard |
| GOOGLE_CLIENT_EMAIL | admin-55@digmark-dahsboard.iam.gserviceaccount.com |
| GOOGLE_PRIVATE_KEY | Service account private key (full PEM with \n) |

> Never commit `.env`, `service-account.json`, or any `*.json` credentials file.

## Google Sheets Setup
1. Open spreadsheet `1901JKzWoZdc_wwfE1B5Z7850wWYpwLnXuU8iMDwGhIM`
2. Use the existing sheet named `Sheet1`
3. Share with editor access to `admin-55@digmark-dahsboard.iam.gserviceaccount.com`
4. The app creates the expected header row in `Sheet1` when it receives the first registration, then appends rows from row 2.

## Form Flow
- 3 steps: Kenalan → Perjalanan → Program
- Client validation per step; server-side validation + sanitization on POST
- Multi-select goals max 2 (with conditional "Lainnya" text)
- Registration ID: `SDLC-YYYYMMDD-XXXX`
- Prevents double-submission (button disabled + ref guard)

## Admission Flow
- Landing-page Admission CTA opens `/admission`.
- The admission page collects name and WhatsApp, a consent checkbox (including guardian permission for under-18 applicants), a 10-question preliminary written diagnostic, and one of four English Camp durations.
- Quiz output is a preliminary diagnostic band only. It is not a CEFR certificate or a final admission decision.
- A server-created Midtrans Snap checkout offers bank transfer/virtual account and QRIS when those methods are activated on the merchant account.
- The transaction result page reads the server-side registration record. A browser return is never treated as proof of payment.
- Midtrans notifications are signature-checked at `POST /api/admission/webhook`; signed amount and order ID are matched against the Admission sheet row before status update.
- Admission orders and payment updates are written to the `Admission` tab in the configured spreadsheet; existing registration fields in `Sheet1` are left as-is.

### Admission configuration
Set these in local `.env.local` and the Vercel project environment. Do not commit real keys.

| Variable | Purpose |
|---|---|
| `MIDTRANS_SERVER_KEY` | Private server-side Snap API key |
| `MIDTRANS_SIGNATURE_SECRET` | Private key used to verify notification signatures |
| `MIDTRANS_ENV` | `sandbox` until verified; set `production` only after Midtrans production activation |
| `ADMISSION_PRICE_2_WEEKS` | Confirmed price in IDR for the 2-week English Camp |
| `ADMISSION_PRICE_1_MONTH` | Confirmed price in IDR for the 1-month English Camp |
| `ADMISSION_PRICE_2_MONTHS` | Confirmed price in IDR for the 2-month English Camp |
| `ADMISSION_PRICE_3_MONTHS` | Confirmed price in IDR for the 3-month English Camp |

The online checkout remains disabled if a price, the Midtrans Server Key or Signature Secret Key, or Google Sheets credentials is missing. The hosted redirect flow does not use the Client Key. Configure the Midtrans notification URL to `https://<production-domain>/api/admission/webhook`, then enable QRIS and bank transfer/virtual-account methods in the merchant dashboard. No amounts are prefilled because official English Camp prices have not been confirmed in the project knowledge available to this build.

## Security
- Credentials only in server route (`app/api/register/route.ts`)
- No `NEXT_PUBLIC_*` variables for secrets
- Input normalized; allowed values validated; max lengths enforced
- Error messages to user are generic; technical details logged server-side

## Deploy to Vercel
```bash
vercel --prod
# Add Environment Variables in Vercel Dashboard → Project Settings → Environment Variables
```

## Verification Checklist (before production)
- [ ] Form loads on mobile (360px — 430px)
- [ ] All 11 core fields submit correctly
- [ ] Max 2 goals enforced
- [ ] Conditional "Lainnya" fields work
- [ ] Google Sheets receives new row with timestamp + ID
- [ ] `.env` / `service-account.json` not in repo
- [ ] API returns `{ success: true, registrationId }`
- [ ] Success screen displays correct name + ID
