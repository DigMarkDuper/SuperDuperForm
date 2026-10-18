import { NextRequest, NextResponse } from "next/server";
import { validateRegistration } from "@/lib/validation";
import { generateId, normalizeWhatsApp, timestampJakarta } from "@/lib/registration";
import { appendRegistration } from "@/lib/googleSheets";
import { uploadRegistrationPhoto } from "@/lib/googleDrive";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
      return failure("Permintaan pendaftaran tidak valid.", 400);
    }

    const form = await request.formData();
    if (String(form.get("website") || "").trim()) return failure("Pendaftaran tidak dapat diproses.", 400);

    const loadedAt = Number(form.get("loadTime"));
    if (Number.isFinite(loadedAt) && loadedAt > 0 && Date.now() - loadedAt < 2500) {
      return failure("Pendaftaran tidak dapat diproses.", 400);
    }

    const field = (name: string, maxLength: number) => String(form.get(name) || "").trim().slice(0, maxLength);
    const photoField = form.get("photo");
    const photo = photoField instanceof File && photoField.size > 0 ? photoField : null;
    const data = {
      fullName: field("fullName", 120),
      birthPlace: field("birthPlace", 100),
      birthDate: field("birthDate", 10),
      age: field("age", 3),
      weight: field("weight", 6),
      height: field("height", 6),
      address: field("address", 500),
      school: field("school", 150),
      schoolMajor: field("schoolMajor", 150),
      whatsapp: field("whatsapp", 24),
      email: field("email", 150),
      instagram: field("instagram", 100),
      fatherName: field("fatherName", 120),
      fatherOccupation: field("fatherOccupation", 120),
      fatherWhatsapp: field("fatherWhatsapp", 24),
      motherName: field("motherName", 120),
      seriousIllness: field("seriousIllness", 5),
      fractureRecent: field("fractureRecent", 5),
      discoverySource: field("discoverySource", 100),
      photo,
      consent: field("consent", 5) === "true",
    };

    const validation = validateRegistration(data);
    if (!validation.ok) {
      return NextResponse.json({ success: false, error: "Periksa kembali data pendaftaran Anda.", fields: validation.errors }, { status: 400 });
    }

    if (!isRealDate(data.birthDate)) {
      return NextResponse.json({ success: false, error: "Periksa kembali data pendaftaran Anda.", fields: { birthDate: "Tanggal lahir tidak valid." } }, { status: 400 });
    }

    const registrationId = generateId();
    const uploadedPhoto = await uploadRegistrationPhoto({ registrationId, file: data.photo! });

    await appendRegistration({
      id: registrationId,
      timestamp: timestampJakarta(),
      fullName: data.fullName!,
      birthPlace: data.birthPlace!,
      birthDate: data.birthDate,
      age: data.age!,
      weight: data.weight!,
      height: data.height!,
      address: data.address!,
      school: data.school,
      schoolMajor: data.schoolMajor,
      whatsapp: normalizeWhatsApp(data.whatsapp!),
      email: data.email!,
      instagram: data.instagram!,
      fatherName: data.fatherName!,
      fatherOccupation: data.fatherOccupation!,
      fatherWhatsapp: normalizeWhatsApp(data.fatherWhatsapp!),
      motherName: data.motherName!,
      seriousIllness: data.seriousIllness!,
      fractureRecent: data.fractureRecent!,
      discoverySource: data.discoverySource!,
      photoFileId: uploadedPhoto.id,
      photoUrl: uploadedPhoto.webViewLink,
      consent: data.consent ? "Ya" : "Tidak",
    });

    return NextResponse.json({ success: true, registrationId }, { status: 200 });
  } catch (error) {
    console.error("[API /api/register] submission failed:", error instanceof Error ? error.message : "Unknown error");
    return failure("Pendaftaran belum berhasil dikirim. Silakan coba kembali beberapa saat lagi.", 500);
  }
}

function failure(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

function isRealDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  const parsed = new Date(0);
  parsed.setUTCHours(0, 0, 0, 0);
  parsed.setUTCFullYear(year, month - 1, day);
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}
