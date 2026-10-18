import { google } from "googleapis";
import { JWT } from "google-auth-library";

export const REGISTRATION_HEADERS = [
  "Registration ID",
  "Timestamp",
  "Nama Lengkap",
  "Tempat Lahir",
  "Tanggal Lahir",
  "Usia",
  "Berat Badan (kg)",
  "Tinggi Badan (cm)",
  "Alamat Tempat Tinggal",
  "Asal Sekolah (SMA/SMK)",
  "Jurusan SMA/SMK",
  "Nomor WhatsApp",
  "Email",
  "Akun Instagram",
  "Nama Ayah",
  "Pekerjaan Ayah",
  "Nomor Handphone Ayah",
  "Nama Ibu",
  "Riwayat Penyakit Berat",
  "Patah Tulang dalam 2 Tahun",
  "Mengetahui Duta Persada dari",
  "Foto Diri — File ID",
  "Foto Diri — Link",
  "Persetujuan Pernyataan",
] as const;

export interface RegistrationRow {
  id: string;
  timestamp: string;
  fullName: string;
  birthPlace: string;
  birthDate: string;
  age: string;
  weight: string;
  height: string;
  address: string;
  school: string;
  schoolMajor: string;
  whatsapp: string;
  email: string;
  instagram: string;
  fatherName: string;
  fatherOccupation: string;
  fatherWhatsapp: string;
  motherName: string;
  seriousIllness: string;
  fractureRecent: string;
  discoverySource: string;
  photoFileId: string;
  photoUrl: string;
  consent: string;
}

export function getGoogleAuth(scopes: string[]) {
  const projectId = process.env.GOOGLE_PROJECT_ID;
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_PRIVATE_KEY || "";

  if (!projectId || !clientEmail || !privateKeyRaw) {
    throw new Error("Missing Google service account credentials in environment.");
  }

  return new JWT({
    email: clientEmail,
    key: privateKeyRaw.replace(/\\n/g, "\n"),
    scopes,
  });
}

export async function appendRegistration(row: RegistrationRow) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) throw new Error("GOOGLE_SHEET_ID not set.");

  const auth = getGoogleAuth(["https://www.googleapis.com/auth/spreadsheets"]);
  const sheets = google.sheets({ version: "v4", auth });
  const tab = process.env.GOOGLE_SHEET_TAB || "Sheet1";
  const headerRange = `${quoteSheetName(tab)}!A1:X1`;
  const headerResponse = await sheets.spreadsheets.values.get({ spreadsheetId, range: headerRange });
  const currentHeaders = headerResponse.data.values?.[0] || [];

  if (currentHeaders.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: headerRange,
      valueInputOption: "RAW",
      requestBody: { values: [REGISTRATION_HEADERS] },
    });
  } else if (currentHeaders.length === REGISTRATION_HEADERS.length - 1 && REGISTRATION_HEADERS.slice(0, -1).every((header, index) => currentHeaders[index] === header)) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${quoteSheetName(tab)}!X1`,
      valueInputOption: "RAW",
      requestBody: { values: [[REGISTRATION_HEADERS[REGISTRATION_HEADERS.length - 1]]] },
    });
  } else if (currentHeaders.length !== REGISTRATION_HEADERS.length || !REGISTRATION_HEADERS.every((header, index) => currentHeaders[index] === header)) {
    throw new Error(`The header row in ${tab} does not match the registration form schema.`);
  }

  const values = [
    row.id,
    row.timestamp,
    row.fullName,
    row.birthPlace,
    row.birthDate,
    row.age,
    row.weight,
    row.height,
    row.address,
    row.school,
    row.schoolMajor,
    row.whatsapp,
    row.email,
    row.instagram,
    row.fatherName,
    row.fatherOccupation,
    row.fatherWhatsapp,
    row.motherName,
    row.seriousIllness,
    row.fractureRecent,
    row.discoverySource,
    row.photoFileId,
    row.photoUrl,
    row.consent,
  ];

  const response = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${quoteSheetName(tab)}!A:X`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [values] },
  });
  return response.data;
}

function quoteSheetName(name: string) {
  return `'${name.replace(/'/g, "''")}'`;
}
