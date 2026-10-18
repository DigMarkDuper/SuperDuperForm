export default function ProgressIndicator({ step }: { step: number }) {
  const steps = [
    { n: 1, label: "Identitas" },
    { n: 2, label: "Kontak" },
    { n: 3, label: "Wali" },
    { n: 4, label: "Akhir" },
  ];
  return (
    <div className="mb-6 flex w-full items-center gap-1.5" aria-label="Progres pendaftaran">
      {steps.map((s, i) => {
        const active = step === s.n;
        const done = step > s.n;
        return (
          <div key={s.n} className="flex min-w-0 flex-1 items-center gap-1.5">
            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold font-display transition sm:h-8 sm:w-8 sm:text-sm ${
              active ? "bg-brand-blue text-white shadow-lg shadow-brand-blue/20" :
              done ? "bg-brand-gold text-brand-navy" : "bg-white/60 text-brand-slate border border-brand-blue-soft"
            }`} aria-current={active ? "step" : undefined}>
              {done ? "✓" : s.n}
            </div>
            <span className={`hidden truncate text-[11px] font-medium font-display sm:inline ${active ? "text-brand-ink" : done ? "text-brand-slate" : "text-brand-slate/60"}`}>{s.label}</span>
            {i < steps.length - 1 && <div className={`h-0.5 min-w-2 flex-1 rounded-full ${done ? "bg-brand-gold" : "bg-brand-blue-soft"}`} />}
          </div>
        );
      })}
    </div>
  );
}
