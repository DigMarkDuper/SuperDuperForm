export default function SuccessScreen({ name, id }: { name: string; id: string }) {
  return (
    <section className="mx-auto w-full max-w-2xl rounded-[2rem] border border-white/70 bg-white px-6 py-12 text-center shadow-[0_28px_80px_rgba(6,59,121,0.16)] sm:px-12" role="status" aria-live="polite">
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-brand-blue shadow-inner">
        <span className="text-4xl" aria-hidden="true">✓</span>
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-blue">LPK Duta Persada</p>
      <h2 className="mt-2 font-display text-2xl font-extrabold text-brand-navy sm:text-3xl">Pendaftaran berhasil dikirim</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">Terima kasih, <strong className="text-brand-navy">{name || 'Calon Peserta'}</strong>. Tim kami akan menghubungi Anda melalui WhatsApp untuk informasi selanjutnya.</p>
      <div className="mx-auto mt-7 inline-flex flex-col items-center rounded-2xl bg-brand-navy px-7 py-4 text-white shadow-lg shadow-brand-navy/20">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">ID Pendaftaran</span>
        <span className="mt-1 font-display text-lg font-bold tracking-wide">{id}</span>
      </div>
      <p className="mt-7 text-xs text-slate-500">Simpan ID pendaftaran ini untuk referensi Anda.</p>
    </section>
  );
}
