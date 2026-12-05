import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdmissionPayment, updateAdmissionPayment } from "@/lib/googleSheets";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const signatureSecret = process.env.MIDTRANS_SIGNATURE_SECRET;
    if (!signatureSecret) return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
    const notification = await request.json();
    const { order_id: orderId, status_code: statusCode, gross_amount: grossAmount, signature_key: signature, transaction_status: transactionStatus, transaction_id: transactionId, payment_type: paymentType, fraud_status: fraudStatus } = notification;
    if (typeof orderId !== "string" || typeof signature !== "string" || typeof statusCode !== "string" || typeof grossAmount !== "string") return NextResponse.json({ error: "Invalid notification." }, { status: 400 });
    const expected = createHash("sha512").update(`${orderId}${statusCode}${grossAmount}${signatureSecret}`).digest("hex");
    const expectedBytes = Buffer.from(expected, "hex");
    const receivedBytes = Buffer.from(signature, "hex");
    if (expectedBytes.length !== receivedBytes.length || !timingSafeEqual(expectedBytes, receivedBytes)) return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
    const admission = await getAdmissionPayment(orderId);
    if (!admission || admission.amount !== Number(grossAmount)) return NextResponse.json({ error: "Notification does not match the admission order." }, { status: 400 });
    if (!["settlement", "capture", "pending", "expire", "cancel", "refund", "partial_refund", "deny"].includes(transactionStatus)) return NextResponse.json({ error: "Unknown transaction status." }, { status: 400 });
    const status = (transactionStatus === "settlement" || (transactionStatus === "capture" && fraudStatus === "accept")) && statusCode === "200" ? "paid" : transactionStatus === "pending" ? "pending" : transactionStatus === "expire" ? "expired" : transactionStatus === "cancel" ? "cancelled" : transactionStatus === "refund" || transactionStatus === "partial_refund" ? "refunded" : transactionStatus === "capture" && fraudStatus === "challenge" ? "review" : "failed";
    await updateAdmissionPayment(orderId, status, typeof transactionId === "string" ? transactionId : "", typeof paymentType === "string" ? paymentType : "");
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[API /api/admission webhook]", error);
    return NextResponse.json({ error: "Notification could not be processed." }, { status: 500 });
  }
}
