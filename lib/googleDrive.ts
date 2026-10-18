import { google } from "googleapis";
import { Readable } from "node:stream";
import { getGoogleAuth } from "@/lib/googleSheets";

export async function uploadRegistrationPhoto(input: {
  registrationId: string;
  file: File;
}): Promise<{ id: string; webViewLink: string }> {
  const folderId = process.env.DUTA_UPLOAD_FOLDER_ID;
  if (!folderId) throw new Error("DUTA_UPLOAD_FOLDER_ID is not set.");

  const auth = getGoogleAuth([
    "https://www.googleapis.com/auth/drive.file",
  ]);
  const drive = google.drive({ version: "v3", auth });
  const buffer = Buffer.from(await input.file.arrayBuffer());
  const extension = extensionFor(input.file.type);
  const result = await drive.files.create({
    requestBody: {
      name: `${input.registrationId}-foto.${extension}`,
      mimeType: input.file.type,
      parents: [folderId],
    },
    media: {
      mimeType: input.file.type,
      body: Readable.from(buffer),
    },
    fields: "id,webViewLink",
    supportsAllDrives: true,
  });

  if (!result.data.id || !result.data.webViewLink) {
    throw new Error("Google Drive did not return the uploaded photo reference.");
  }
  return { id: result.data.id, webViewLink: result.data.webViewLink };
}

function extensionFor(mimeType: string) {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  return "jpg";
}
