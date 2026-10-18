'use client';

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import ProgressIndicator from './ProgressIndicator';
import SuccessScreen from './SuccessScreen';
import { SOURCES, validateRegistration, type RegistrationErrors, type RegistrationValues } from '@/lib/validation';

type FormValues = RegistrationValues & { website: string; loadTime: string };
const STEP_NAMES = ['Identitas Diri', 'Kontak', 'Orang Tua / Wali', 'Kesehatan & Sumber'];
const FIELD_STEPS: Partial<Record<keyof RegistrationValues, number>> = {
  fullName: 1, birthPlace: 1, birthDate: 1, age: 1, weight: 1, height: 1, address: 1,
  whatsapp: 2, email: 2, instagram: 2,
  fatherName: 3, fatherOccupation: 3, fatherWhatsapp: 3, motherName: 3,
  seriousIllness: 4, fractureRecent: 4, discoverySource: 4, photo: 4, consent: 4,
};

const initialValues: FormValues = {
  fullName: '', birthPlace: '', birthDate: '', age: '', weight: '', height: '', address: '',
  school: '', schoolMajor: '', whatsapp: '', email: '', instagram: '',
  fatherName: '', fatherOccupation: '', fatherWhatsapp: '', motherName: '',
  seriousIllness: '', fractureRecent: '', discoverySource: '', photo: null,
  consent: false,
  website: '', loadTime: '',
};

export default function RegistrationForm() {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [registrationId, setRegistrationId] = useState('');
  const [serverError, setServerError] = useState('');
  const submitRef = useRef(false);
  const photoUploadRef = useRef<HTMLInputElement>(null);
  const photoCameraRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValues((current) => ({ ...current, loadTime: String(Date.now()) }));
  }, []);

  const update = useCallback(<K extends keyof RegistrationValues>(key: K, value: RegistrationValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }, []);

  const goNext = useCallback(() => {
    const result = validateRegistration(values, step);
    if (!result.ok) { setErrors(result.errors); return; }
    setErrors({});
    setServerError('');
    setStep((current) => Math.min(current + 1, STEP_NAMES.length));
  }, [step, values]);

  const goBack = useCallback(() => {
    setErrors({});
    setServerError('');
    setStep((current) => Math.max(1, current - 1));
  }, []);

  const handleSubmit = useCallback(async () => {
    setServerError('');
    const result = validateRegistration(values);
    if (!result.ok) {
      setErrors(result.errors);
      const firstInvalidField = Object.keys(result.errors)[0] as keyof RegistrationValues | undefined;
      setStep(firstInvalidField ? FIELD_STEPS[firstInvalidField] || 1 : 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (submitRef.current) return;
    submitRef.current = true;
    setStatus('loading');
    setServerError('');
    try {
      const payload = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (value instanceof File) payload.append(key, value);
        else if (value !== null) payload.append(key, String(value));
      });
      const response = await fetch('/api/register', { method: 'POST', body: payload });
      const data = await response.json();
      if (data.success && data.registrationId) {
        setRegistrationId(data.registrationId);
        setStatus('success');
      } else {
        setServerError(data.error || 'Pendaftaran belum berhasil dikirim.');
        const fieldErrors = data.fields || {};
        setErrors(fieldErrors);
        const firstInvalidField = Object.keys(fieldErrors)[0] as keyof RegistrationValues | undefined;
        if (firstInvalidField) setStep(FIELD_STEPS[firstInvalidField] || 4);
        setStatus('error');
      }
    } catch {
      setServerError('Koneksi terganggu. Periksa koneksi internet, lalu coba kembali.');
      setStatus('error');
    } finally {
      submitRef.current = false;
    }
  }, [values]);

  useEffect(() => {
    document.getElementById('registration-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [step]);

  if (status === 'success') return <SuccessScreen name={values.fullName} id={registrationId} />;

  return (
    <section id="registration-card" className="mx-auto w-full max-w-2xl overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-[0_28px_80px_rgba(6,59,121,0.16)]" aria-label="Formulir pendaftaran LPK Duta Persada">
      <header className="relative overflow-hidden border-b-4 border-brand-gold bg-gradient-to-br from-brand-blue via-brand-blue to-brand-navy px-6 pb-9 pt-7 text-white sm:px-10 sm:pb-10 sm:pt-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand-gold/20 blur-2xl" aria-hidden="true" />
        <div className="absolute -bottom-24 left-20 h-44 w-44 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="relative z-10 flex items-center gap-3">
          <img src="/assets/duta-persada-logo-white.png" alt="Logo LPK Duta Persada" className="h-16 w-16 shrink-0 object-contain" />
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.12em]">LPK Duta Persada</p>
            <p className="text-xs text-white/75">Yogyakarta · Formulir Pendaftaran</p>
          </div>
        </div>
        <div className="relative z-10 mt-6 max-w-xl">
          <p className="mb-2 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">ONLINE REGISTRATION</p>
          <h1 className="max-w-xl font-display text-[2rem] font-extrabold leading-[1.12] tracking-tight sm:text-[2.125rem]">Mulai langkahmu menuju karier hospitality.</h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/85 sm:text-[0.95rem]">Isi data dengan benar untuk mendaftar sebagai calon peserta program Perhotelan Duta Persada Yogyakarta</p>
        </div>
      </header>

      <div className="relative z-10 px-6 pb-8 pt-5 sm:px-10 sm:pb-9 sm:pt-6">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[10000px] h-px w-px" value={values.website} onChange={(event) => setValues((current) => ({ ...current, website: event.target.value }))} />
          <input type="hidden" name="loadTime" value={values.loadTime} readOnly />

          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-blue">Bagian {step} dari {STEP_NAMES.length}</p>
              <h2 className="mt-1 font-display text-xl font-bold text-brand-navy sm:text-2xl">{STEP_NAMES[step - 1]}</h2>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-brand-blue">{Math.round(step / STEP_NAMES.length * 100)}%</span>
          </div>
          <ProgressIndicator step={step} />

          {serverError && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{serverError}</div>}
          {status === 'loading' && <div className="mb-5 rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium text-brand-blue" role="status">Mengirim pendaftaran dan foto Anda…</div>}

          {step === 1 && <div className="space-y-4">
            <TextField label="Nama Lengkap" required error={errors.fullName}><input autoComplete="name" value={values.fullName} onChange={(e) => update('fullName', e.target.value)} className={inputClass(errors.fullName)} placeholder="Sesuai identitas" /></TextField>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Tempat Lahir" required error={errors.birthPlace}><input value={values.birthPlace} onChange={(e) => update('birthPlace', e.target.value)} className={inputClass(errors.birthPlace)} placeholder="Contoh: Yogyakarta" /></TextField>
              <TextField label="Tanggal Lahir" required error={errors.birthDate}><input type="date" value={values.birthDate} onChange={(e) => update('birthDate', e.target.value)} className={inputClass(errors.birthDate)} /></TextField>
              <TextField label="Usia (tahun)" required error={errors.age}><input type="number" min="15" max="80" inputMode="numeric" value={values.age} onChange={(e) => update('age', e.target.value)} className={inputClass(errors.age)} placeholder="Contoh: 20" /></TextField>
              <TextField label="Berat Badan (kg)" required error={errors.weight}><input type="number" min="25" max="250" step="0.1" inputMode="decimal" value={values.weight} onChange={(e) => update('weight', e.target.value)} className={inputClass(errors.weight)} placeholder="Contoh: 55" /></TextField>
              <TextField label="Tinggi Badan (cm)" required error={errors.height}><input type="number" min="100" max="230" step="0.1" inputMode="decimal" value={values.height} onChange={(e) => update('height', e.target.value)} className={inputClass(errors.height)} placeholder="Contoh: 165" /></TextField>
            </div>
            <TextField label="Alamat Tempat Tinggal" required error={errors.address}><textarea rows={3} autoComplete="street-address" value={values.address} onChange={(e) => update('address', e.target.value)} className={`${inputClass(errors.address)} resize-y`} placeholder="Alamat lengkap saat ini" /></TextField>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Asal Sekolah (SMA/SMK)"><input value={values.school} onChange={(e) => update('school', e.target.value)} className={inputClass()} placeholder="Opsional" /></TextField>
              <TextField label="Jurusan di SMA/SMK"><input value={values.schoolMajor} onChange={(e) => update('schoolMajor', e.target.value)} className={inputClass()} placeholder="Opsional" /></TextField>
            </div>
          </div>}

          {step === 2 && <div className="space-y-4">
            <p className="mb-1 text-sm leading-relaxed text-slate-600">Pastikan kontak yang dicantumkan aktif agar tim kami dapat mengirimkan informasi penting.</p>
            <TextField label="Nomor WhatsApp" required error={errors.whatsapp}><input type="tel" autoComplete="tel" value={values.whatsapp} onChange={(e) => update('whatsapp', e.target.value)} className={inputClass(errors.whatsapp)} placeholder="08xxxxxxxxxx" /></TextField>
            <TextField label="Email" required error={errors.email}><input type="email" autoComplete="email" value={values.email} onChange={(e) => update('email', e.target.value)} className={inputClass(errors.email)} placeholder="nama@email.com" /></TextField>
            <TextField label="Akun Instagram" required error={errors.instagram}><input value={values.instagram} onChange={(e) => update('instagram', e.target.value)} className={inputClass(errors.instagram)} placeholder="@namaakun" /></TextField>
          </div>}

          {step === 3 && <div className="space-y-4">
            <TextField label="Nama Ayah" required error={errors.fatherName}><input autoComplete="off" value={values.fatherName} onChange={(e) => update('fatherName', e.target.value)} className={inputClass(errors.fatherName)} /></TextField>
            <TextField label="Pekerjaan Ayah" required error={errors.fatherOccupation}><input value={values.fatherOccupation} onChange={(e) => update('fatherOccupation', e.target.value)} className={inputClass(errors.fatherOccupation)} placeholder="Pekerjaan saat ini" /></TextField>
            <TextField label="Nomor Handphone Ayah" required error={errors.fatherWhatsapp}><input type="tel" autoComplete="off" value={values.fatherWhatsapp} onChange={(e) => update('fatherWhatsapp', e.target.value)} className={inputClass(errors.fatherWhatsapp)} placeholder="08xxxxxxxxxx" /></TextField>
            <TextField label="Nama Ibu" required error={errors.motherName}><input autoComplete="off" value={values.motherName} onChange={(e) => update('motherName', e.target.value)} className={inputClass(errors.motherName)} /></TextField>
          </div>}

          {step === 4 && <div className="space-y-5">
            <RadioField label="Apakah Anda pernah memiliki penyakit berat seperti hepatitis, TBC, jantung, ginjal, buta warna, atau lainnya?" value={values.seriousIllness} onChange={(value) => update('seriousIllness', value)} error={errors.seriousIllness} />
            <RadioField label="Apakah Anda pernah patah tulang dalam 2 tahun terakhir?" value={values.fractureRecent} onChange={(value) => update('fractureRecent', value)} error={errors.fractureRecent} />
            <TextField label="Mengetahui Duta Persada dari" required error={errors.discoverySource}>
              <select value={values.discoverySource} onChange={(e) => update('discoverySource', e.target.value)} className={inputClass(errors.discoverySource)}>
                <option value="">Pilih sumber informasi</option>
                {SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
              </select>
            </TextField>
            <TextField label="Foto Diri" required error={errors.photo}>
              <input ref={photoUploadRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e: ChangeEvent<HTMLInputElement>) => { update('photo', e.target.files?.[0] || null); e.target.value = ''; }} className="sr-only" aria-label="Pilih foto dari perangkat" />
              <input ref={photoCameraRef} type="file" accept="image/jpeg,image/png,image/webp" capture="user" onChange={(e: ChangeEvent<HTMLInputElement>) => { update('photo', e.target.files?.[0] || null); e.target.value = ''; }} className="sr-only" aria-label="Ambil foto dengan kamera" />
              <div className="grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => photoUploadRef.current?.click()} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-brand-blue transition hover:border-brand-blue hover:bg-blue-50">Pilih dari perangkat</button>
                <button type="button" onClick={() => photoCameraRef.current?.click()} className="rounded-xl border border-brand-blue/20 bg-blue-50 px-4 py-3 text-sm font-semibold text-brand-blue transition hover:border-brand-blue hover:bg-blue-100">Ambil foto sekarang</button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">Untuk verifikasi keaslian. Format JPG, PNG, atau WebP · maksimal 4 MB. Di ponsel, tombol ambil foto akan membuka kamera depan.</p>
              {values.photo && <p className="mt-2 truncate text-xs font-medium text-brand-blue">Foto dipilih: {values.photo.name}</p>}
            </TextField>
            <div>
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed transition ${errors.consent ? 'border-red-300 bg-red-50/50' : 'border-blue-100 bg-blue-50/70 hover:border-blue-200'}`}>
                <input type="checkbox" checked={values.consent} onChange={(e) => update('consent', e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-brand-blue" />
                <span className="text-slate-700">Dengan mengirim formulir ini, Anda menyatakan data yang diberikan benar dan memahami bahwa data digunakan untuk proses pendaftaran program LPK Duta Persada.<span className="ml-1 text-red-600" aria-label="wajib disetujui">*</span></span>
              </label>
              {errors.consent && <p className="mt-1 text-xs text-red-600" role="alert">{errors.consent}</p>}
            </div>
          </div>}

          <div className="mt-7 flex items-center justify-between gap-3 border-t border-blue-100 pt-5">
            {step > 1 ? <button type="button" onClick={goBack} disabled={status === 'loading'} className="rounded-full px-5 py-3 text-sm font-bold text-brand-blue transition hover:bg-blue-50 disabled:opacity-50">Kembali</button> : <span />}
            {step < 4 ? <button type="button" onClick={goNext} className="ml-auto rounded-full bg-brand-blue px-7 py-3 text-sm font-bold text-white shadow-lg shadow-brand-blue/20 transition hover:bg-brand-navy">Lanjut</button> : <button type="button" onClick={handleSubmit} disabled={status === 'loading'} className="ml-auto rounded-full bg-brand-gold px-7 py-3 text-sm font-extrabold text-brand-navy shadow-lg shadow-brand-gold/25 transition hover:brightness-95 disabled:opacity-60">{status === 'loading' ? 'MENGIRIM…' : 'KIRIM PENDAFTARAN'}</button>}
          </div>
        <p className="mt-5 text-center text-xs text-slate-500">LPK Duta Persada Yogyakarta <span className="mx-1 text-brand-gold">•</span> Jika ada pertanyaan, hubungi <a href="https://wa.me/6285169767209" className="font-semibold text-brand-blue underline decoration-blue-200 underline-offset-2">0851 6976 7209</a></p>
      </div>
    </section>
  );
}

function TextField({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
  return <div>
    <label className="mb-1.5 block text-sm font-semibold text-slate-800">{label}{required && <span className="ml-1 text-red-600" aria-label="wajib diisi">*</span>}</label>
    {children}
    {error && <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>}
  </div>;
}

function RadioField({ label, value, onChange, error }: { label: string; value: string; onChange: (value: string) => void; error?: string }) {
  return <fieldset>
    <legend className="mb-2 text-sm font-semibold leading-relaxed text-slate-800">{label}<span className="ml-1 text-red-600" aria-label="wajib diisi">*</span></legend>
    <div className="grid grid-cols-2 gap-3">
      {['Ya', 'Tidak'].map((option) => <label key={option} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${value === option ? 'border-brand-blue bg-blue-50 text-brand-navy' : 'border-slate-200 bg-white text-slate-700 hover:border-blue-200'}`}>
        <input type="radio" name={label} value={option} checked={value === option} onChange={() => onChange(option)} className="accent-brand-blue" />{option}
      </label>)}
    </div>
    {error && <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>}
  </fieldset>;
}

function inputClass(error?: string) {
  return `w-full rounded-xl border bg-slate-50 px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-blue focus:bg-white focus:ring-4 focus:ring-brand-blue/10 ${error ? 'border-red-300 bg-red-50/40' : 'border-slate-200 hover:border-blue-200'}`;
}
