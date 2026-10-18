# LPK Duta Persada — Online Registration

A mobile-friendly Indonesian registration flow based on the current “Online Registration System Duta Persada” Google Form. It collects applicant identity, contact and guardian details, health declarations, referral source, and a verification photo.

## Stack

- Next.js App Router + TypeScript
- Google Sheets API for registration responses
- Google Drive API for private photo storage
- Work Sans with the Duta Persada blue and gold palette

## Local setup

1. Install packages with `npm install`.
2. Copy `.env.example` to `.env.local` and configure the Google service account values.
3. Set `GOOGLE_SHEET_ID` to the new response spreadsheet and `GOOGLE_SHEET_TAB=Sheet1`.
4. Set `DUTA_UPLOAD_FOLDER_ID` to a private Drive folder dedicated to registration photos.
5. Start the app with `npm run dev`.

The application can initialize the header row in an empty response tab when the first registration is accepted. The expected columns are:

`Registration ID | Timestamp | Nama Lengkap | Tempat Lahir | Tanggal Lahir | Usia | Berat Badan (kg) | Tinggi Badan (cm) | Alamat Tempat Tinggal | Asal Sekolah (SMA/SMK) | Jurusan SMA/SMK | Nomor WhatsApp | Email | Akun Instagram | Nama Ayah | Pekerjaan Ayah | Nomor Handphone Ayah | Nama Ibu | Riwayat Penyakit Berat | Patah Tulang dalam 2 Tahun | Mengetahui Duta Persada dari | Foto Diri — File ID | Foto Diri — Link | Persetujuan Pernyataan`

## Google access setup

- Give the service account Editor access to the new response spreadsheet.
- Create a private Drive folder for submitted photos, then share that folder with the service account as Editor. The uploaded files inherit the folder's access; the app does not make them public.
- Enable the Google Drive API for the service account's project.
- Keep the service account private key out of source control and browser code.

## Form behavior

- Four steps: identity, contact, parent/guardian, and health/referral/photo.
- School and major are optional, matching the current Google Form.
- Applicants can select a JPG, PNG, or WebP photo up to 4 MB from their device or capture one directly with the front camera on supported phones.
- Applicants must check the consent box before submitting; consent is saved with each response.
- Submissions receive a `DUTA-YYYYMMDD-XXXX` registration ID and are appended to the response sheet.
- Server-side validation and honeypot/timing checks run before storing data.

## Data handling

The form collects contact details and health declarations. Keep the response spreadsheet and photo folder access limited to staff who need them. The old response spreadsheet is not accessed by this application.
