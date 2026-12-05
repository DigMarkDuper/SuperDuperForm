import type { Metadata } from "next";
import AdmissionStatus from "@/components/AdmissionStatus";

export const metadata: Metadata = { title: "Status Pembayaran — Super Duper" };

export default async function AdmissionStatusPage({ searchParams }: { searchParams: Promise<{ order_id?: string }> }) {
  const { order_id: orderId = "" } = await searchParams;
  return <main className="relative grid min-h-screen place-items-center px-4 py-8"><div aria-hidden="true" className="pointer-events-none fixed -left-40 -top-40 h-96 w-96 rounded-full bg-brand-yellow/20 blur-3xl" /><div className="relative z-10 w-full"><AdmissionStatus orderId={orderId} /></div></main>;
}
