'use client';

import { useEffect, useMemo, useState } from 'react';

type Question = { prompt: string; options: string[] };
type Package = { id: string; label: string; amount: number | null };
type AdmissionConfig = { questions: Question[]; packages: Package[]; checkoutReady: boolean };

export default function AdmissionForm() {
  const [config, setConfig] = useState<AdmissionConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [duration, setDuration] = useState('');
  const [diagnostic, setDiagnostic] = useState<{ score: number; band: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admission', { cache: 'no-store' })
      .then(async (response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then(setConfig)
      .catch(() => setError('Informasi admission belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.'))
      .finally(() => setLoadingConfig(false));
  }, []);

  const selectedPackage = useMemo(() => config?.packages.find((item) => item.id === duration), [config, duration]);
  const readyForPayment = Boolean(config?.checkoutReady && selectedPackage?.amount);

  function continueToTest() {
    setError('');
    if (fullName.trim().length < 2 || whatsapp.replace(/\D/g, '').length < 8 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || !consent) {
      setError('Lengkapi nama, nomor WhatsApp, dan persetujuan terlebih dahulu.');
      return;
    }
    setStep(2);
  }

  async function continueToProgram() {
    setError('');
    if (!config || answers.length !== config.questions.length || answers.some((answer) => answer < 0)) {
      setError('Jawab semua pertanyaan tes awal untuk melanjutkan.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/admission/diagnostic', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Tes belum dapat diproses.');
      setDiagnostic(result);
      setStep(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tes belum dapat diproses. Coba kembali.');
    } finally { setBusy(false); }
  }

  async function startCheckout() {
    if (!duration || !readyForPayment || busy) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, whatsapp, email, consent, answers, duration }),
      });
      const data = await response.json();
      if (!response.ok || !data.redirectUrl) throw new Error(data.error || 'Checkout belum dapat dimulai.');
      window.location.assign(data.redirectUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Checkout belum dapat dimulai. Coba kembali.');
      setBusy(false);
    }
  }

  return (
    <section id="admission-card" className="w-full max-w-3xl mx-auto overflow-hidden rounded-3xl border border-brand-blue-soft/70 bg-white shadow-2xl shadow-brand-dark/10" aria-label="Form admission English Camp">
      <header className="bg-gradient-to-br from-brand-blue-deep via-brand-blue to-brand-blue-deep px-6 py-8 text-white sm:px-10 sm:py-10">
        <a href="/" className="mb-5 inline-flex items-center rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20">← Super Duper</a>
        <p className="mb-2 text-xs font-bold tracking-[.16em] text-brand-yellow">ADMISSION · ENGLISH CAMP</p>
        <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Discover the new you.</h1>
        <p className="mt-2 text-base text-white/90">Speak better. Dream bigger.</p>
      </header>
      <div className="px-5 py-6 sm:px-10 sm:py-8">
        <nav className="mb-7 grid grid-cols-3 gap-2" aria-label="Langkah admission">
          {[['1', 'Data diri'], ['2', 'Tes awal'], ['3', 'Program']].map(([number, label], index) => (
            <div key={number} className={`rounded-xl px-3 py-3 text-center text-sm font-semibold ${step === index + 1 ? 'bg-brand-blue text-white' : step > index + 1 ? 'bg-brand-yellow-soft text-brand-blue-deep' : 'bg-brand-blue-soft text-brand-slate'}`} aria-current={step === index + 1 ? 'step' : undefined}>
              <span className="mr-1.5">{step > index + 1 ? '✓' : number}</span>{label}
            </div>
          ))}
        </nav>

        {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</div>}
        {loadingConfig && <p className="text-brand-slate">Memuat pilihan admission…</p>}

        {!loadingConfig && step === 1 && <div className="space-y-5">
          <div><h2 className="font-display text-xl font-bold text-brand-dark">Kenalan dulu</h2><p className="mt-1 text-sm text-brand-slate">Kami memakai data ini untuk menghubungi dan memproses pendaftaranmu.</p></div>
          <label className="block text-sm font-semibold text-brand-ink">Nama lengkap<input className={inputClass} autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Nama sesuai identitas" /></label>
          <label className="block text-sm font-semibold text-brand-ink">Nomor WhatsApp<input className={inputClass} type="tel" autoComplete="tel" value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} placeholder="08xx xxxx xxxx" /></label>
          <label className="block text-sm font-semibold text-brand-ink">Email <span className="font-normal text-brand-slate">(opsional)</span><input className={inputClass} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com" /></label>
          <label className="flex items-start gap-3 rounded-xl bg-brand-stone p-4 text-sm leading-relaxed text-brand-slate"><input type="checkbox" className="mt-1 h-4 w-4 accent-brand-blue" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>Saya setuju data ini digunakan untuk proses admission. Jika saya belum berusia 18 tahun, saya sudah mendapat izin orang tua/wali.</span></label>
          <button className={primaryClass} type="button" onClick={continueToTest}>Lanjut ke tes awal <span aria-hidden="true">→</span></button>
        </div>}

        {!loadingConfig && step === 2 && config && <div className="space-y-5">
          <div><h2 className="font-display text-xl font-bold text-brand-dark">Tes kemampuan awal</h2><p className="mt-1 text-sm leading-relaxed text-brand-slate">10 soal pilihan ganda, sekitar 5 menit. Hasilnya hanya diagnostik awal untuk membantu konsultasi program, bukan sertifikat atau penilaian resmi.</p></div>
          <div className="space-y-4">
            {config.questions.map((question, index) => <fieldset key={question.prompt} className="rounded-2xl border border-brand-blue-soft p-4 sm:p-5">
              <legend className="px-1 text-sm font-bold leading-relaxed text-brand-ink">{index + 1}. {question.prompt}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {question.options.map((option, optionIndex) => <label key={option} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm ${answers[index] === optionIndex ? 'border-brand-blue bg-brand-blue-soft text-brand-blue-deep' : 'border-brand-blue-soft/60 hover:bg-brand-stone'}`}><input type="radio" name={`question-${index}`} checked={answers[index] === optionIndex} onChange={() => setAnswers((prev) => { const next = [...prev]; next[index] = optionIndex; return next; })} className="accent-brand-blue" />{option}</label>)}
              </div>
            </fieldset>)}
          </div>
          <div className="flex justify-between gap-3"><button className={secondaryClass} type="button" onClick={() => setStep(1)}>Kembali</button><button className={primaryClass} type="button" disabled={busy} onClick={continueToProgram}>{busy ? 'Menghitung hasil…' : 'Lihat program'} <span aria-hidden="true">→</span></button></div>
        </div>}

        {!loadingConfig && step === 3 && config && <div className="space-y-5">
          <div><h2 className="font-display text-xl font-bold text-brand-dark">Pilih durasi English Camp</h2><p className="mt-1 text-sm text-brand-slate">Pilih durasi yang sesuai. Setelah itu, checkout aman akan menampilkan metode pembayaran yang aktif.</p></div>
          {diagnostic && <div className="rounded-2xl border border-brand-blue-soft bg-brand-blue-soft/50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-brand-blue">Hasil tes diagnostik awal</p><p className="mt-1 font-display text-lg font-bold text-brand-dark">{diagnostic.band}</p><p className="mt-1 text-sm text-brand-slate">{diagnostic.score} dari {config.questions.length} jawaban tepat · hasil awal untuk membantu diskusi penempatan.</p></div>}
          <div className="grid gap-3 sm:grid-cols-2">
            {config.packages.map((item) => <button key={item.id} type="button" onClick={() => setDuration(item.id)} aria-pressed={duration === item.id} className={`rounded-2xl border p-4 text-left transition ${duration === item.id ? 'border-brand-blue bg-brand-blue-soft ring-2 ring-brand-blue/15' : 'border-brand-blue-soft hover:border-brand-blue/50'}`}><span className="block font-display text-lg font-bold text-brand-dark">{item.label}</span><span className="mt-1 block text-sm text-brand-slate">{item.amount ? formatRupiah(item.amount) : 'Harga dikonfirmasi tim'}</span></button>)}
          </div>
          {duration && selectedPackage?.amount && <div className="rounded-2xl bg-brand-stone p-4 text-sm text-brand-slate"><p><strong className="text-brand-ink">Transfer bank / virtual account</strong> atau <strong className="text-brand-ink">QRIS</strong> tersedia jika sudah diaktifkan pada akun pembayaran.</p><p className="mt-2">Pembayaran diverifikasi otomatis; status akhir tampil setelah konfirmasi provider.</p></div>}
          {!config.checkoutReady && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">Checkout online belum aktif karena harga paket atau akun pembayaran belum dikonfigurasi. Data admission belum tersimpan; hubungi tim Super Duper untuk mendaftarkan pilihan programmu.</div>}
          <div className="flex flex-wrap justify-between gap-3 border-t border-brand-blue-soft pt-5"><button className={secondaryClass} type="button" onClick={() => setStep(2)}>Kembali ke tes</button><button className={primaryClass} type="button" disabled={!readyForPayment || busy} onClick={startCheckout}>{busy ? 'Menyiapkan checkout…' : 'Lanjut ke pembayaran'} <span aria-hidden="true">→</span></button></div>
        </div>}
        <p className="mt-7 border-t border-brand-blue-soft pt-4 text-xs leading-relaxed text-brand-slate">Hasil tes bukan sertifikasi CEFR atau keputusan penerimaan final. Tim Super Duper dapat melakukan asesmen lanjutan sebelum penempatan kelas.</p>
      </div>
    </section>
  );
}

const inputClass = 'mt-2 w-full rounded-xl border border-brand-blue-soft bg-brand-stone px-4 py-3 text-base font-normal text-brand-ink outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20';
const primaryClass = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-brand-yellow px-6 py-3 text-sm font-extrabold text-brand-dark shadow-lg shadow-brand-yellow/20 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50';
const secondaryClass = 'inline-flex min-h-12 items-center justify-center rounded-full bg-brand-blue-soft px-6 py-3 text-sm font-semibold text-brand-blue-deep transition hover:bg-brand-blue-soft/70';
function formatRupiah(value: number) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value); }
