import { NextRequest, NextResponse } from "next/server";
import { ADMISSION_QUESTIONS, scoreAdmission } from "@/lib/admission";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const answers: unknown[] = Array.isArray(body.answers) ? body.answers : [];
    if (answers.length !== ADMISSION_QUESTIONS.length || answers.some((answer) => !Number.isInteger(answer) || Number(answer) < 0 || Number(answer) > 3)) {
      return NextResponse.json({ error: "Jawab semua soal untuk melihat hasil tes awal." }, { status: 400 });
    }
    return NextResponse.json(scoreAdmission(answers as number[]));
  } catch {
    return NextResponse.json({ error: "Tes belum dapat diproses." }, { status: 400 });
  }
}
