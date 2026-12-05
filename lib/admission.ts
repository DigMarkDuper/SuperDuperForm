export const ENGLISH_CAMP_PACKAGES = [
  { id: "2-weeks", label: "2 minggu", priceEnv: "ADMISSION_PRICE_2_WEEKS" },
  { id: "1-month", label: "1 bulan", priceEnv: "ADMISSION_PRICE_1_MONTH" },
  { id: "2-months", label: "2 bulan", priceEnv: "ADMISSION_PRICE_2_MONTHS" },
  { id: "3-months", label: "3 bulan", priceEnv: "ADMISSION_PRICE_3_MONTHS" },
] as const;

const quiz = [
  { prompt: "She ___ to class every morning.", options: ["go", "goes", "going", "gone"], answer: 1 },
  { prompt: "We have lived in Yogyakarta ___ 2022.", options: ["for", "during", "since", "from"], answer: 2 },
  { prompt: "If I ___ more time, I would join the speaking club.", options: ["have", "had", "will have", "would have"], answer: 1 },
  { prompt: "The meeting was ___ because the teacher was ill.", options: ["called off", "taken after", "put out", "made up"], answer: 0 },
  { prompt: "Choose the clearest sentence.", options: ["I am interested to learn English.", "I am interested in learning English.", "I interested in learn English.", "I am interest learning English."], answer: 1 },
  { prompt: "By the time we arrived, the class ___.", options: ["starts", "has started", "had started", "will start"], answer: 2 },
  { prompt: "The new policy, ___ was announced yesterday, starts next month.", options: ["who", "where", "which", "whose"], answer: 2 },
  { prompt: "Choose the most natural response: ‘Would you mind opening the window?’", options: ["Yes, I would mind.", "Not at all.", "I don't mind to.", "Please, I open."], answer: 1 },
  { prompt: "If she had checked the address, she ___ the wrong bus.", options: ["wouldn't take", "didn't take", "wouldn't have taken", "won't take"], answer: 2 },
  { prompt: "The proposal was clear; ___, the team requested one small revision.", options: ["nevertheless", "for example", "in addition to", "as a result of"], answer: 0 },
] as const;

export const ADMISSION_QUESTIONS = quiz.map(({ prompt, options }) => ({ prompt, options }));
export type AdmissionDuration = (typeof ENGLISH_CAMP_PACKAGES)[number]["id"];

export function getAdmissionPrices() {
  return ENGLISH_CAMP_PACKAGES.map((item) => {
    const raw = process.env[item.priceEnv];
    const value = raw ? Number(raw) : NaN;
    return { id: item.id, label: item.label, amount: Number.isSafeInteger(value) && value > 0 ? value : null };
  });
}

export function isPaymentReady() {
  return Boolean(process.env.MIDTRANS_SERVER_KEY && process.env.MIDTRANS_SIGNATURE_SECRET && process.env.GOOGLE_PROJECT_ID && process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY);
}

export function scoreAdmission(answers: number[]) {
  const score = answers.reduce((total, answer, index) => total + (answer === quiz[index]?.answer ? 1 : 0), 0);
  const band = score <= 2 ? "Mulai dari dasar" : score <= 5 ? "Dasar berkembang" : score <= 8 ? "Menengah berkembang" : "Lanjut berkembang";
  return { score, band };
}

export function isAdmissionDuration(value: string): value is AdmissionDuration {
  return ENGLISH_CAMP_PACKAGES.some((item) => item.id === value);
}

export function getAdmissionAmount(duration: AdmissionDuration) {
  return getAdmissionPrices().find((item) => item.id === duration)?.amount ?? null;
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}
