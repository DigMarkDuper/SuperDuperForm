import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { appendAdmission, getAdmissionPayment, updateAdmissionPayment } from "@/lib/googleSheets";
import { ADMISSION_QUESTIONS, getAdmissionAmount, getAdmissionPrices, isAdmissionDuration, isPaymentReady, scoreAdmission } from "@/lib/admission";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get("order_id");
  if (orderId) {
    if (!/^SDLC-AD-[A-Za-z0-9-]{10,80}$/.test(orderId)) return NextResponse.json({ error: "ID admission tidak valid." }, { status: 400 });
    try {
      const admission = await getAdmissionPayment(orderId);
      return admission ? NextResponse.json(admission) : NextResponse.json({ error: "Data admission tidak ditemukan." }, { status: 404 });
    } catch (error) {
      console.error("[API /api/admission status]", error);
      return NextResponse.json({ error: "Status belum dapat dimuat." }, { status: 503 });
    }
  }
  return NextResponse.json({
    questions: ADMISSION_QUESTIONS,
    packages: getAdmissionPrices(),
    checkoutReady: isPaymentReady() && getAdmissionPrices().every((item) => item.amount !== null),
  });
}

export async function POST(request: NextRequest) {
  try {
    if (!request.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
    const body = await request.json();
    const fullName = String(body.fullName || "").trim().slice(0, 120);
    const whatsappRaw = String(body.whatsapp || "").trim().slice(0, 30);
    const email = String(body.email || "").trim().slice(0, 100);
    const duration = String(body.duration || "");
    const answers: unknown[] = Array.isArray(body.answers) ? body.answers : [];
    const consent = body.consent === true;
    if (fullName.length < 2 || whatsappRaw.replace(/\D/g, "").length < 8 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || !isAdmissionDuration(duration) || answers.length !== ADMISSION_QUESTIONS.length || answers.some((answer) => !Number.isInteger(answer) || Number(answer) < 0 || Number(answer) > 3) || !consent) {
      return NextResponse.json({ error: "Periksa kembali data, jawaban tes, pilihan program, dan persetujuan." }, { status: 400 });
    }
    const amount = getAdmissionAmount(duration);
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!amount || !serverKey || !isPaymentReady()) {
      return NextResponse.json({ error: "Checkout admission belum aktif. Silakan hubungi tim Super Duper untuk melanjutkan." }, { status: 503 });
    }
    const packageInfo = getAdmissionPrices().find((item) => item.id === duration)!;
    const digits = whatsappRaw.replace(/\D/g, "");
    const whatsapp = digits.startsWith("0") ? `62${digits.slice(1)}` : digits.startsWith("62") ? digits : `62${digits}`;
    const orderId = `SDLC-AD-${Date.now()}-${randomUUID().slice(0, 8)}`;
    const { score, band } = scoreAdmission(answers as number[]);
    const sandbox = process.env.MIDTRANS_ENV !== "production";
    const apiBase = sandbox ? "https://app.sandbox.midtrans.com" : "https://app.midtrans.com";
    const basicAuth = Buffer.from(`${serverKey}:`).toString("base64");

    await appendAdmission({
      orderId,
      timestamp: new Date().toISOString(),
      fullName,
      whatsapp,
      email,
      duration: packageInfo.label,
      amount,
      answers: JSON.stringify(answers),
      diagnosticBand: band,
      score,
      paymentStatus: "checkout_created",
    });

    const response = await fetch(`${apiBase}/snap/v1/transactions`, {
      method: "POST",
      headers: { Authorization: `Basic ${basicAuth}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: amount },
        item_details: [{ id: duration, price: amount, quantity: 1, name: `English Camp ${packageInfo.label}` }],
        customer_details: { first_name: fullName, email: email || undefined, phone: whatsapp },
        enabled_payments: ["bank_transfer", "qris"],
        callbacks: { finish: `${request.nextUrl.origin}/admission/status?order_id=${encodeURIComponent(orderId)}` },
      }),
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok || typeof result.redirect_url !== "string") {
      console.error("[Midtrans Snap] transaction creation failed", response.status, result.status_message || result.error_messages);
      await updateAdmissionPayment(orderId, "checkout_error", "", "");
      return NextResponse.json({ error: "Checkout belum dapat dibuat. Coba lagi atau hubungi tim Super Duper." }, { status: 502 });
    }
    return NextResponse.json({ orderId, redirectUrl: result.redirect_url, amount, duration: packageInfo.label });
  } catch (error) {
    console.error("[API /api/admission]", error);
    return NextResponse.json({ error: "Admission belum dapat diproses. Coba lagi sebentar." }, { status: 500 });
  }
}

