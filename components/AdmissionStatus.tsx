'use client';

import { useEffect, useState } from 'react';
type PaymentStatus = { paymentStatus: string; duration: string; amount: number };
function formatRupiah(value: number) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value); }

export default function AdmissionStatus({ orderId }: { orderId: string }) {
  const [data, setData] = useState<PaymentStatus | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    if (!orderId) return;
    setRefreshing(true);
    setError('');
    try {
      const response = await fetch(`/api/admission?order_id=${encodeURIComponent(orderId)}`, { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Status belum dapat dimuat.');
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Status belum dapat dimuat.');
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => { void refresh(); }, [orderId]);

  const paid = data?.paymentStatus === 'paid';
  const ended = ['expired', 'cancelled', 'failed', 'refunded'].includes(data?.paymentStatus || '');
  return (
    <section className="mx-auto w-full max-w-xl rounded-3xl border border-brand-blue-soft/70 bg-white p-7 text-center shadow-2xl shadow-brand-dark/10 sm:p-10" aria-live="polite">
      <a href="/" className="mb-7 inline-flex rounded-full bg-brand-blue-soft px-4 py-2 text-sm font-semibold text-brand-blue-deep">← Super Duper</a>
      <p className="mb-2 text-xs font-bold tracking-[.16em] text-brand-blue">ADMISSION · ENGLISH CAMP</p>
      <h1 className="font-display text-3xl font-extrabold text-brand-dark">{paid ? 'Pembayaran terkonfirmasi' : ended ? 'Pembayaran belum selesai' : 'Memeriksa pembayaran'}</h1>
      {data && <p className="mt-3 text-brand-slate">{data.duration} · {formatRupiah(data.amount)}</p>}
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-brand-slate">
        {paid ? 'Terima kasih! Status ini sudah dikonfirmasi oleh penyedia pembayaran. Tim Super Duper akan menghubungimu untuk langkah berikutnya.' : ended ? 'Transaksi ini belum berhasil diselesaikan. Silakan mulai admission kembali atau hubungi tim Super Duper.' : 'Status akhir mengikuti notifikasi resmi dari penyedia pembayaran. Jika baru membayar, konfirmasi mungkin perlu beberapa saat.'}
      </p>
      {error && <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</p>}
      {orderId && <p className="mt-5 text-xs text-brand-slate">ID admission: <span className="font-mono font-semibold">{orderId}</span></p>}
      {!paid && <button type="button" disabled={refreshing} onClick={() => void refresh()} className="mt-6 rounded-full bg-brand-yellow px-6 py-3 text-sm font-bold text-brand-dark disabled:opacity-60">{refreshing ? 'Memeriksa…' : 'Periksa status lagi'}</button>}
    </section>
  );
}
