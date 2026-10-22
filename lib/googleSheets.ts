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
      requestBody: { values: [REGISTRATION_HEADERS] },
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
