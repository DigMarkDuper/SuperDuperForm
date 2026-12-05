import { google } from "googleapis";

const REGISTRATION_SPREADSHEET_ID = "1901JKzWoZdc_wwfE1B5Z7850wWYpwLnXuU8iMDwGhIM";
const REGISTRATION_SHEET_TAB = "Sheet1";
const REGISTRATION_HEADERS = [
  "Registration ID",
  "Timestamp",
  "Nama Lengkap",
  "Nama Panggilan",
  "WhatsApp",
  "Email",
  "Tahun Lahir",
  "Domisili",
  "Status",
  "Tujuan Belajar",
  "Level English",
  "Program",
  "Source",
  "Lead Status",
  "Notes",
] as const;
const ADMISSION_SHEET_TAB = "Admission";
const ADMISSION_HEADERS = [
  "Order ID", "Timestamp", "Nama Lengkap", "WhatsApp", "Email", "Durasi English Camp",
  "Nominal (IDR)", "Jawaban Tes", "Hasil Diagnostik Awal", "Skor Tes", "Status Pembayaran",
  "Midtrans Transaction ID", "Metode Pembayaran", "Waktu Update Pembayaran",
] as const;

export interface AdmissionRow {
  orderId: string;
  timestamp: string;
  fullName: string;
  whatsapp: string;
  email: string;
  duration: string;
  amount: number;
  answers: string;
  diagnosticBand: string;
  score: number;
  paymentStatus: string;
}

export interface RegistrationRow {
  id: string;
  timestamp: string;
  fullName: string;
  nickname: string;
  whatsapp: string;
  email: string;
  birthDate: string;
  domicile: string;
  status: string;
  learningGoals: string;
  englishLevel: string;
  program: string;
  source: string;
  leadStatus: string;
  notes: string;
}

function getAuth() {
  const projectId = process.env.GOOGLE_PROJECT_ID;
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_PRIVATE_KEY || "";

  if (!projectId || !clientEmail || !privateKeyRaw) {
    throw new Error("Missing Google service account credentials in environment.");
  }

  const privateKey = privateKeyRaw.replace(/\\n/g, "\n");

  return new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

export async function appendRegistration(row: RegistrationRow) {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const headerRange = `${REGISTRATION_SHEET_TAB}!A1:O1`;
  const headerResponse = await sheets.spreadsheets.values.get({
    spreadsheetId: REGISTRATION_SPREADSHEET_ID,
    range: headerRange,
  });
  const currentHeaders = headerResponse.data.values?.[0] || [];

  if (currentHeaders.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: REGISTRATION_SPREADSHEET_ID,
      range: headerRange,
      valueInputOption: "RAW",
      requestBody: { values: [[...REGISTRATION_HEADERS]] },
    });
  } else if (
    currentHeaders.length !== REGISTRATION_HEADERS.length ||
    !REGISTRATION_HEADERS.every((header, index) => currentHeaders[index] === header)
  ) {
    throw new Error(`The header row in ${REGISTRATION_SHEET_TAB} does not match the registration form schema.`);
  }

  const values = [
    row.id,
    row.timestamp,
    row.fullName,
    row.nickname,
    row.whatsapp,
    row.email,
    row.birthDate,
    row.domicile,
    row.status,
    row.learningGoals,
    row.englishLevel,
    row.program,
    row.source,
    row.leadStatus,
    row.notes,
  ];

  const res = await sheets.spreadsheets.values.append({
    spreadsheetId: REGISTRATION_SPREADSHEET_ID,
    range: `${REGISTRATION_SHEET_TAB}!A2:O`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [values] },
  });

  return res.data;
}

async function getAdmissionSheet() {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId: REGISTRATION_SPREADSHEET_ID });
  const exists = spreadsheet.data.sheets?.some((sheet) => sheet.properties?.title === ADMISSION_SHEET_TAB);
  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: REGISTRATION_SPREADSHEET_ID,
      requestBody: { requests: [{ addSheet: { properties: { title: ADMISSION_SHEET_TAB } } }] },
    });
  }
  const headerRange = `${ADMISSION_SHEET_TAB}!A1:N1`;
  const headerResponse = await sheets.spreadsheets.values.get({ spreadsheetId: REGISTRATION_SPREADSHEET_ID, range: headerRange });
  const headers = headerResponse.data.values?.[0] || [];
  if (headers.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: REGISTRATION_SPREADSHEET_ID,
      range: headerRange,
      valueInputOption: "RAW",
      requestBody: { values: [[...ADMISSION_HEADERS]] },
    });
  } else if (headers.length !== ADMISSION_HEADERS.length || !ADMISSION_HEADERS.every((header, index) => headers[index] === header)) {
    throw new Error(`The header row in ${ADMISSION_SHEET_TAB} does not match the admission schema.`);
  }
  return sheets;
}

export async function appendAdmission(row: AdmissionRow) {
  const sheets = await getAdmissionSheet();
  return sheets.spreadsheets.values.append({
    spreadsheetId: REGISTRATION_SPREADSHEET_ID,
    range: `${ADMISSION_SHEET_TAB}!A2:N`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [[row.orderId, row.timestamp, row.fullName, row.whatsapp, row.email, row.duration, row.amount, row.answers, row.diagnosticBand, row.score, row.paymentStatus, "", "", ""]] },
  });
}

export async function updateAdmissionPayment(orderId: string, status: string, transactionId: string, paymentType: string) {
  const sheets = await getAdmissionSheet();
  const response = await sheets.spreadsheets.values.get({ spreadsheetId: REGISTRATION_SPREADSHEET_ID, range: `${ADMISSION_SHEET_TAB}!A2:N` });
  const index = response.data.values?.findIndex((row) => row[0] === orderId) ?? -1;
  if (index < 0) throw new Error("Admission order was not found in the sheet.");
  const existing = response.data.values?.[index] || [];
  if (existing[10] === "refunded" || (existing[10] === "paid" && status !== "refunded")) return { data: { updated: false, reason: "terminal_status" } };
  const rowNumber = index + 2;
  return sheets.spreadsheets.values.update({
    spreadsheetId: REGISTRATION_SPREADSHEET_ID,
    range: `${ADMISSION_SHEET_TAB}!K${rowNumber}:N${rowNumber}`,
    valueInputOption: "RAW",
    requestBody: { values: [[status, transactionId, paymentType, new Date().toISOString()]] },
  });
}

export async function getAdmissionPayment(orderId: string) {
  const sheets = await getAdmissionSheet();
  const response = await sheets.spreadsheets.values.get({ spreadsheetId: REGISTRATION_SPREADSHEET_ID, range: `${ADMISSION_SHEET_TAB}!A2:M` });
  const row = response.data.values?.find((values) => values[0] === orderId);
  if (!row) return null;
  return { paymentStatus: row[10] || "pending", duration: row[5] || "", amount: Number(row[6] || 0) };
}
