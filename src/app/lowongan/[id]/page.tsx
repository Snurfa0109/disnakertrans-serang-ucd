import sql from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import React from 'react';
import {
  Briefcase,
  Building2,
  MapPin,
  Clock,
  GraduationCap,
  Banknote,
  ChevronRight,
  Home,
  ExternalLink,
  CheckCircle2,
  TrendingUp,
  Phone,
  Mail,
  ArrowLeft,
  ArrowRight,
  Globe2,
} from 'lucide-react';
import lowonganBackup from '@/data/lowongan-backup.json';
import KemnakerTutorialSection from '@/components/KemnakerTutorialSection';

export const revalidate = 60;

const BANTEN_KARIRHUB_URL =
  'https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan?locations[0][id]=3165c146-2174-4ab7-91e9-948fc4ef97ea&locations[0][label]=Banten&locations[0][type]=province';

function formatDeadline(dateStr?: string) {
  if (!dateStr) return 'Sesuai Ketentuan Perusahaan';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  try {
    const id = (await params).id;
    let job: any = null;
    try {
      const rows = await sql`SELECT * FROM lowongan WHERE id = ${parseInt(id)}`;
      job = rows[0] as any;
    } catch {}

    if (!job) {
      job = (lowonganBackup as any[]).find((j) => String(j.id) === String(id)) || null;
    }

    if (!job) return { title: 'Lowongan Tidak Ditemukan | Disnakertrans Serang' };

    return {
      title: `${job.title} - ${job.company} | Lowongan Disnakertrans Serang`,
      description: `Informasi lowongan kerja ${job.title} di ${job.company} (${job.location}), kualifikasi ${job.education}, serta panduan cara daftar akun SIAPkerja dan KarirHub Kemnaker.`,
    };
  } catch {
    return { title: 'Detail Lowongan Kerja | Disnakertrans Serang' };
  }
}

export default async function LowonganDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  let job: any = null;
  let related: any[] = [];

  try {
    const rows = await sql`SELECT * FROM lowongan WHERE id = ${parseInt(id)}`;
    job = rows[0] as any;
    related = (await sql`
      SELECT * FROM lowongan WHERE id != ${parseInt(id)} AND is_active = TRUE ORDER BY id DESC LIMIT 3
    `) as any[];
  } catch (err) {
    console.error('[LowonganDetailPage] DB error:', err);
  }

  if (!job) {
    job = (lowonganBackup as any[]).find((j) => String(j.id) === String(id)) || null;
  }
  if (!related || related.length === 0) {
    related = (lowonganBackup as any[]).filter((j) => String(j.id) !== String(id)).slice(0, 3);
  }

  if (!job) notFound();

  const isLuarNegeri = job.category === 'Luar Negeri';
  const targetUrl = job.source_url && job.source_url.trim() ? job.source_url : BANTEN_KARIRHUB_URL;

  const persiapanChecklist = [
    'Curriculum Vitae (CV) terbaru dalam format PDF yang rapi dan mencantumkan kontak aktif.',
    `Dokumen pendidikan terakhir sesuai syarat (${job.education || 'SMA/SMK/D3/S1'}) beserta transkrip nilai.`,
    'Kartu Tanda Penduduk (KTP) untuk verifikasi NIK pada portal SIAPkerja Kemnaker.',
    'Kartu Pencari Kerja (AK-1 / Kartu Kuning) Disnakertrans yang masih berlaku (Gratis di portal kami).',
    'Sertifikat pendukung keahlian/pelatihan vokasi atau pengalaman kerja relevan (jika ada).',
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120]">
      {/* Breadcrumb */}
      <div className="bg-white dark:bg-[#111827] border-b border-gray-100 dark:border-gray-800 pt-20 lg:pt-24">
        <div className="container mx-auto px-4 xl:px-12 py-3">
          <nav className="flex items-center gap-1.5 text-xs text-gray-400 flex-wrap">
            <Link href="/" className="hover:text-gray-700 dark:hover:text-gray-200 flex items-center gap-1 transition-colors">
              <Home className="w-3 h-3" />Beranda
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <Link href="/peluang#lowongan" className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
              Peluang &amp; Lowongan
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <span className="text-gray-600 dark:text-gray-300 font-medium truncate max-w-[240px]">
              {job.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Header hero */}
      <div className="bg-white dark:bg-[#111827] border-b border-gray-100 dark:border-gray-800">
        <div className="container mx-auto px-4 xl:px-12 py-8">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-2.5 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
              {job.logo_url ? (
                <img
                  src={job.logo_url}
                  alt={job.company}
                  className="w-full h-full object-contain"
                />
              ) : (
                <Briefcase className="w-8 h-8 text-[#1E3A8A] dark:text-blue-400" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span
                  className={`inline-block text-[10px] font-extrabold tracking-widest uppercase px-3 py-1 rounded-full ${
                    isLuarNegeri
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800'
                      : 'bg-blue-50 text-[#1E3A8A] border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800'
                  }`}
                >
                  {isLuarNegeri ? 'Lowongan Luar Negeri' : 'Lowongan Dalam Negeri'}
                </span>
                <span className="inline-block bg-[#FEF3C7] text-[#92400E] text-[10px] font-extrabold tracking-wider uppercase px-3 py-1 rounded-full">
                  Terintegrasi KarirHub Kemnaker
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-white leading-tight mb-2">
                {job.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-600 dark:text-gray-300">
                <span className="flex items-center gap-1.5 font-semibold text-[#1E3A8A] dark:text-blue-300">
                  <Building2 className="w-4 h-4 text-[#FBBF24]" />
                  {job.company}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#FBBF24]" />
                  {job.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#FBBF24]" />
                  Batas: {formatDeadline(job.deadline)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content & sidebar */}
      <div className="container mx-auto px-4 xl:px-12 py-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 min-w-0 space-y-8">
            <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 sm:p-8 border border-gray-100 dark:border-slate-700 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                <span className="w-1 h-5 bg-[#FBBF24] rounded-sm inline-block" />
                Detail Informasi Lowongan Kerja
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700">
                  <p className="text-[11px] text-gray-400 uppercase tracking-wider font-bold mb-1">Perusahaan / Pemberi Kerja</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    {job.company}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700">
                  <p className="text-[11px] text-gray-400 uppercase tracking-wider font-bold mb-1">Lokasi Penempatan</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    {job.location}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700">
                  <p className="text-[11px] text-gray-400 uppercase tracking-wider font-bold mb-1">Tipe Pekerjaan</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    {job.job_type || 'Full time'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700">
                  <p className="text-[11px] text-gray-400 uppercase tracking-wider font-bold mb-1">Kualifikasi Pendidikan</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    {job.education || 'SMA/SMK/D3/S1'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 uppercase tracking-wider font-bold mb-1">Estimasi Gaji / Kompensasi</p>
                  <p className="text-sm font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                    <Banknote className="w-4 h-4 shrink-0" />
                    {job.salary || 'Sesuai Kebijakan Perusahaan'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700">
                  <p className="text-[11px] text-gray-400 uppercase tracking-wider font-bold mb-1">Batas Akhir Lamaran</p>
                  <p className="text-sm font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" />
                    {formatDeadline(job.deadline)}
                  </p>
                </div>
              </div>

              <div className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-3">
                <p>
                  Lowongan kerja untuk posisi <strong>{job.title}</strong> di <strong>{job.company}</strong> ini merupakan bagian dari data bursa kerja resmi yang terhubung dengan ekosistem{' '}
                  <strong>KarirHub / SIAPkerja Kementerian Ketenagakerjaan RI</strong>.
                </p>
                <p>
                  Untuk menjaga keaslian proses rekrutmen dan menghindari penipuan lowongan kerja (calo/pungli), pengiriman lamaran dan seleksi administrasi dilakukan langsung melalui portal resmi <strong>KarirHub Kemnaker</strong>. Pastikan Anda membaca panduan langkah demi langkah di bawah sebelum melamar.
                </p>
              </div>
            </section>

            {/* Application checklist */}
            <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 sm:p-8 border border-gray-100 dark:border-slate-700 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-[#FBBF24] rounded-sm inline-block" />
                Checklist Persiapan Berkas Lamaran
              </h2>
              <div className="space-y-3">
                {persiapanChecklist.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-[#EFF6FF] dark:bg-blue-900/30 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-300" />
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Kemnaker tutorial */}
            <KemnakerTutorialSection
              mode="karirhub"
              sourceUrl={job.source_url}
              title={job.title}
              companyOrOrganizer={job.company}
            />

            <div>
              <Link
                href="/peluang#lowongan"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#1E3A8A] dark:text-blue-300 hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Daftar Semua Lowongan
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-[320px] shrink-0 space-y-5 lg:sticky lg:top-28">
            {/* Apply CTA */}
            <div className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm">
              <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-3">
                Portal Pendaftaran Resmi
              </p>
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white mb-2">
                Siap Melamar Posisi Ini?
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-5">
                Pendaftaran dan pengiriman CV tetap dilakukan melalui situs resmi KarirHub Kemnaker RI menggunakan akun SIAPkerja Anda.
              </p>

              <div className="space-y-2.5">
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#0A192F] hover:bg-[#1E3A8A] text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <span>Buka Lowongan di KarirHub</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href={BANTEN_KARIRHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0A192F] font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Cari Loker Aktif Banten</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* UMK Serang 2026 */}
            <div className="bg-[#0A192F] rounded-2xl p-6 text-white">
              <div className="flex items-center gap-2 text-[#FBBF24] text-[10px] font-bold tracking-widest uppercase mb-3">
                <TrendingUp className="w-3.5 h-3.5" />
                Acuan Upah Kab. Serang
              </div>
              <p className="text-xs text-white/70 mb-1">UMK Kabupaten Serang 2026:</p>
              <p className="text-2xl font-extrabold text-[#FBBF24] mb-2">
                Rp 5.178.521 <span className="text-xs font-normal text-white/60">/ bln</span>
              </p>
              <p className="text-[11px] text-white/60 leading-relaxed mb-4">
                Berdasarkan SK Gubernur Banten. Gunakan sebagai acuan wajar saat mengevaluasi penawaran kerja di wilayah Kabupaten Serang.
              </p>
              <Link
                href="/informasi-publik#statistik-daerah"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FBBF24] hover:underline"
              >
                Lihat Statistik Daerah <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Support contact */}
            <div className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm">
              <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-3">
                Layanan Bantuan Disnakertrans
              </p>
              <div className="space-y-3 text-xs text-gray-600 dark:text-gray-300 mb-4">
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#FBBF24] shrink-0" />
                  <span>+62 (0254) 200513</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#FBBF24] shrink-0" />
                  <span className="break-all">disnakertrans@serangkab.go.id</span>
                </div>
              </div>
              <Link
                href="/pengaduan"
                className="block w-full text-center py-2.5 px-4 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 font-semibold text-xs transition-colors"
              >
                Laporkan Dugaan Penipuan / Calo
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Related jobs */}
      {related.length > 0 && (
        <section className="bg-white dark:bg-[#111827] border-t border-gray-100 dark:border-gray-800 py-14">
          <div className="container mx-auto px-4 xl:px-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Lowongan Kerja Lainnya</h2>
              <Link href="/peluang#lowongan" className="text-sm font-semibold text-[#1E3A8A] dark:text-blue-400 hover:underline">
                Lihat Semua Lowongan →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((r: any) => (
                <Link
                  href={`/lowongan/${r.id}`}
                  key={r.id}
                  className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-gray-100 dark:border-slate-700 p-5 hover:border-blue-300 dark:hover:border-slate-600 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block text-[10px] font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded mb-2">
                      {r.category || 'Dalam Negeri'}
                    </span>
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-1 line-clamp-2 group-hover:text-[#1E3A8A] dark:group-hover:text-blue-300">
                      {r.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-3">{r.company}</p>
                  </div>
                  <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span className="truncate max-w-[170px]">{r.location}</span>
                    <span className="font-bold text-[#1E3A8A] dark:text-blue-300 shrink-0">Detail →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
