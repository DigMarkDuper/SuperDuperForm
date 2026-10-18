export interface RegistrationValues {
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
  photo: File | null;
  consent: boolean;
}

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

export const SOURCES = [
  "INSTAGRAM",
  "WHATSAPP",
  "TIKTOK",
  "WEBSITE",
  "REKOMENDASI TEMAN/ KELUARGA / ALUMNI",
  "BROSUR",
  "PRESENTASI / SOSIALISASI DI SEKOLAH",
  "GURU SEKOLAH",
  "PERWAKILAN MARKETING",
] as const;

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateRegistration(
  data: Partial<RegistrationValues>,
  step?: number,
): { ok: boolean; errors: RegistrationErrors } {
  const errors: RegistrationErrors = {};

  if (!step || step === 1) {
    if (!data.fullName?.trim()) errors.fullName = "Masukkan nama lengkap.";
    if (!data.birthPlace?.trim()) errors.birthPlace = "Masukkan tempat lahir.";
    if (!data.birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(data.birthDate)) errors.birthDate = "Pilih tanggal lahir.";
    if (!isNumberInRange(data.age, 15, 80)) errors.age = "Masukkan usia 15–80 tahun.";
    if (!isNumberInRange(data.weight, 25, 250)) errors.weight = "Masukkan berat badan dalam kg.";
    if (!isNumberInRange(data.height, 100, 230)) errors.height = "Masukkan tinggi badan dalam cm.";
    if (!data.address?.trim()) errors.address = "Masukkan alamat tempat tinggal.";
  }

  if (!step || step === 2) {
    if (!data.whatsapp?.trim() || !isPhone(data.whatsapp)) errors.whatsapp = "Masukkan nomor WhatsApp yang aktif.";
    if (!data.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errors.email = "Masukkan alamat email yang valid.";
    if (!data.instagram?.trim()) errors.instagram = "Masukkan akun Instagram (gunakan @ jika ada).";
  }

  if (!step || step === 3) {
    if (!data.fatherName?.trim()) errors.fatherName = "Masukkan nama ayah.";
    if (!data.fatherOccupation?.trim()) errors.fatherOccupation = "Masukkan pekerjaan ayah.";
    if (!data.fatherWhatsapp?.trim() || !isPhone(data.fatherWhatsapp)) errors.fatherWhatsapp = "Masukkan nomor handphone ayah yang valid.";
    if (!data.motherName?.trim()) errors.motherName = "Masukkan nama ibu.";
  }

  if (!step || step === 4) {
    if (!["Ya", "Tidak"].includes(data.seriousIllness || "")) errors.seriousIllness = "Pilih salah satu jawaban.";
    if (!["Ya", "Tidak"].includes(data.fractureRecent || "")) errors.fractureRecent = "Pilih salah satu jawaban.";
    if (!SOURCES.includes(data.discoverySource as (typeof SOURCES)[number])) errors.discoverySource = "Pilih sumber informasi.";
    const photo = data.photo;
    if (!photo) errors.photo = "Unggah foto diri untuk verifikasi.";
    else if (!PHOTO_TYPES.includes(photo.type)) errors.photo = "Gunakan foto JPG, PNG, atau WebP.";
    else if (photo.size > MAX_PHOTO_BYTES) errors.photo = "Ukuran foto maksimal 4 MB.";
    if (data.consent !== true) errors.consent = "Centang persetujuan sebelum mengirim formulir.";
  }

  return { ok: Object.keys(errors).length === 0, errors };
}

function isNumberInRange(value: string | undefined, min: number, max: number) {
  if (!value || !/^\d+(\.\d{1,2})?$/.test(value)) return false;
  const number = Number(value);
  return Number.isFinite(number) && number >= min && number <= max;
}

function isPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15;
}

export { MAX_PHOTO_BYTES, PHOTO_TYPES };
