import type { Metadata } from "next";
import AdmissionForm from "@/components/AdmissionForm";

export const metadata: Metadata = {
  title: "Admission English Camp — Super Duper",
  description: "Lengkapi data singkat, tes kemampuan awal, pilih durasi English Camp, lalu lanjutkan ke pembayaran.",
};

export default function AdmissionPage() {
  return (
    <main className="relative min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none fixed -left-40 -top-40 h-96 w-96 rounded-full bg-brand-yellow/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none fixed -bottom-40 -right-40 h-[32rem] w-[32rem] rounded-full bg-brand-blue-soft blur-3xl" />
      <div className="relative z-10"><AdmissionForm /></div>
    </main>
  );
}
