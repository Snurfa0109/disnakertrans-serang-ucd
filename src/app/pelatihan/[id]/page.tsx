import sql from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import React from 'react';
import {
  MapPin,
  Calendar,
  ChevronRight,
  Home,
  CheckCircle2,
  Phone,
  Mail,
  ExternalLink,
  Clock,
  Award,
  ArrowLeft,
  Globe2,
  GraduationCap,
} from 'lucide-react';
import pelatihanBackup from '@/data/pelatihan-backup.json';
import KemnakerTutorialSection from '@/components/KemnakerTutorialSection';

export const revalidate = 60;

const BANTEN_SKILLHUB_URL =
  'https://skillhub.kemnaker.go.id/pelatihan?filters=locations:3165c146-2174-4ab7-91e9-948fc4ef97ea%23BANTEN%2Bprovince%7C';

function formatDate(dateStr?: string): string {
  if (!dateStr) return 'Tahun 2026';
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
    let item: any = null;
    try {
      const rows = await sql`SELECT * FROM jadwal_pelatihan WHERE id = ${parseInt(id)}`;
      item = rows[0] as any;
    } catch {}

    if (!item) {
      item = (pelatihanBackup as any[]).find((p) => String(p.id) === String(id)) || null;
    }

    if (!item) return { title: 'Pelatihan Tidak Ditemukan | Disnakertrans Serang' };

    return {
      title: `${item.title} | Pelatihan Vokasi – Disnakertrans Serang`,
      description: `Informasi program pelatihan kerja gratis ${item.title} (${item.location}) serta panduan cara daftar akun SIAPkerja dan Skillhub Kemnaker.`,
    };
  } catch {
    return { title: 'Detail Pelatihan | Disnakertrans Serang' };
  }
}

export default async function PelatihanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  let item: any = null;
  let others: any[] = [];

  try {
    const rows = await sql`SELECT * FROM jadwal_pelatihan WHERE id = ${parseInt(id)}`;
    item = rows[0] as any;
    others = (await sql`
      SELECT * FROM jadwal_pelatihan WHERE id != ${parseInt(id)} AND is_active = TRUE ORDER BY date ASC LIMIT 3
    `) as any[];
  } catch (err) {
    console.error('[PelatihanDetailPage] DB error:', err);
  }

  if (!item) {
    item = (pelatihanBackup as any[]).find((p) => String(p.id) === String(id)) || null;
  }
  if (!others || others.length === 0) {
    others = (pelatihanBackup as any[]).filter((p) => String(p.id) !== String(id)).slice(0, 3);
  }

  if (!item) notFound();

  const isActive = item.is_active !== 0 && item.is_active !== false;
  const targetUrl = item.source_url && item.source_url.trim() ? item.source_url : BANTEN_SKILLHUB_URL;

  const persyaratan = [
    'Warga Negara Indonesia (diutamakan ber-KTP Kabupaten Serang / Provinsi Banten)',
    'Memiliki akun SIAPkerja Kemnaker yang sudah terverifikasi NIK',
    'Usia produktif (umumnya 18 – 45 tahun) dan sehat jasmani/rohani',
    'Tidak sedang mengikuti program pelatihan vokasi lain pada periode yang sama',
    'Berkomitmen mengikuti pelatihan, praktik, dan uji kompetensi hingga selesai',
  ];

  const fasilitas = [
    'Gratis Biaya Pelatihan (100%)',
    'Sertifikat Pelatihan / Uji Kompetensi BNSP',
    'Modul & Perlengkapan Praktik Bengkel',
    'Bimbingan Instruktur Bersertifikat',
    'Akses Penyaluran Kerja via KarirHub',
    'Lingkungan Belajar Standar Industri',
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120]">
      {/* Hero */}
      <section className="bg-white dark:bg-[#111827] border-b border-gray-100 dark:border-gray-800 pt-20 lg:pt-24">
        {item.cover_image ? (
          <div className="w-full h-64 lg:h-80 overflow-hidden bg-slate-900 relative">
            <img src={item.cover_image} alt={item.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
          </div>
        ) : (
          <div className="w-full h-48 lg:h-60 bg-gradient-to-br from-[#0A192F] via-[#065F46] to-slate-900 relative flex items-end">
            <div className="container mx-auto px-4 xl:px-12 pb-6">
              <span className="inline-flex items-center gap-2 text-xs font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 rounded-full">
                <GraduationCap className="w-4 h-4" />
                Program Pelatihan Vokasi Gratis • BBPVP / BLK
              </span>
            </div>
          </div>
        )}

        <div className="container mx-auto px-4 xl:px-12 py-6">
          <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-5 flex-wrap">
            <Link href="/" className="hover:text-gray-700 dark:hover:text-gray-200 flex items-center gap-1">
              <Home className="w-3 h-3" />Beranda
            </Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/pelatihan" className="hover:text-gray-700 dark:hover:text-gray-200">
              Pelatihan
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-600 dark:text-gray-300 font-medium truncate max-w-[220px]">
              {item.title}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span
              className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-full ${
                isActive
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              {isActive ? 'Pendaftaran Dibuka' : 'Ditutup'}
            </span>
            <span className="inline-block bg-[#FEF3C7] text-[#92400E] text-[10px] font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-full">
              Terintegrasi Skillhub Kemnaker
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-white leading-tight mb-5 max-w-3xl">
            {item.title}
          </h1>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600 dark:text-gray-300 mb-6">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#FBBF24]" />
              {item.location}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#FBBF24]" />
              {formatDate(item.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#FBBF24]" />
              {item.time_start || '08:00'} – {item.time_end || '15:00'} WIB
            </span>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#EFF6FF] dark:bg-blue-950/30 border border-[#BFDBFE] dark:border-blue-800/60 rounded-xl px-4 py-2.5">
            <Award className="w-4 h-4 text-[#1E3A8A] dark:text-blue-300" />
            <p className="text-xs font-bold text-[#1E3A8A] dark:text-blue-200">
              Program Vokasi Resmi Pemerintah • Bebas Biaya Pendaftaran (GRATIS)
            </p>
          </div>
        </div>
      </section>

      {/* Main content & sidebar */}
      <div className="container mx-auto px-4 xl:px-12 py-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 min-w-0 space-y-8">
            <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 sm:p-8 border border-gray-100 dark:border-slate-700 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-[#FBBF24] rounded-sm inline-block" />
                Tentang Program Pelatihan
              </h2>
              <div className="space-y-3 text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                <p>
                  Program pelatihan <strong>{item.title}</strong> diselenggarakan di{' '}
                  <strong>{item.location}</strong> untuk membekali pencari kerja dan masyarakat Kabupaten Serang serta Provinsi Banten dengan keterampilan teknis siap kerja sesuai kebutuhan industri.
                </p>
                <p>
                  Pelatihan ini terintegrasi dengan platform <strong>Skillhub / SIAPkerja Kementerian Ketenagakerjaan RI</strong>. Peserta yang memenuhi syarat dan lolos seleksi berkesempatan mengikuti pembelajaran berbasis kompetensi praktik langsung dan sertifikasi keahlian tanpa dipungut biaya.
                </p>
              </div>
            </section>

            {/* Facilities */}
            <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 sm:p-8 border border-gray-100 dark:border-slate-700 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                <span className="w-1 h-5 bg-[#FBBF24] rounded-sm inline-block" />
                Manfaat &amp; Fasilitas Peserta
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {fasilitas.map((f, i) => (
                  <div
                    key={i}
                    className="bg-[#F8FAFC] dark:bg-slate-800/70 rounded-xl p-4 border border-gray-100 dark:border-slate-700 flex items-center gap-3"
                  >
                    <div className="w-9 h-9 bg-[#FEF3C7] rounded-xl flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-[#92400E]" />
                    </div>
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-200 leading-snug">{f}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Kemnaker tutorial */}
            <KemnakerTutorialSection
              mode="skillhub"
              sourceUrl={item.source_url}
              title={item.title}
              companyOrOrganizer={item.location}
            />

            <div>
              <Link
                href="/pelatihan"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#1E3A8A] dark:text-blue-300 hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Daftar Semua Pelatihan
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-[320px] shrink-0 space-y-5 lg:sticky lg:top-28">
            {/* Requirements & CTA */}
            <div className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm">
              <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-4">
                Persyaratan Umum Peserta
              </p>
              <ul className="space-y-2.5">
                {persyaratan.map((p, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-xs text-gray-700 dark:text-gray-300 leading-snug">{p}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-5 border-t border-gray-100 dark:border-slate-700">
                <p className="text-xs text-gray-400 mb-1">Biaya Pelatihan</p>
                <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">GRATIS (100%)</p>
                <p className="text-[10px] text-gray-400">Program Resmi Kemnaker / Disnakertrans</p>
              </div>

              <div className="mt-5 space-y-2.5">
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl text-center text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <span>Daftar di Skillhub Kemnaker</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={BANTEN_SKILLHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0A192F] font-bold py-3 px-4 rounded-xl text-center text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Cari Pelatihan Aktif Banten</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Contact info */}
            <div className="bg-[#0A192F] rounded-2xl p-6 text-white">
              <p className="text-[10px] font-bold tracking-widest uppercase text-[#FBBF24] mb-4">
                Informasi Kontak
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] text-white/40 mb-0.5">Telepon</p>
                    <p className="text-sm text-white font-medium">+62 (0254) 200513</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] text-white/40 mb-0.5">Email Pelatihan</p>
                    <p className="text-xs text-white font-medium break-all">disnakertrans@serangkab.go.id</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] text-white/40 mb-0.5">Lokasi Penyelenggaraan</p>
                    <p className="text-xs text-white/80 leading-relaxed">{item.location}</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Similar trainings */}
      {others.length > 0 && (
        <section className="bg-white dark:bg-[#111827] border-t border-gray-100 dark:border-gray-800 py-14">
          <div className="container mx-auto px-4 xl:px-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Pelatihan Lainnya</h2>
              <Link href="/pelatihan" className="text-sm font-semibold text-[#1E3A8A] dark:text-blue-400 hover:underline">
                Lihat Semua Pelatihan →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {others.map((p: any) => (
                <Link
                  href={`/pelatihan/${p.id}`}
                  key={p.id}
                  className="group bg-white dark:bg-[#1E293B] rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    {p.cover_image ? (
                      <div className="h-40 overflow-hidden bg-slate-900">
                        <img
                          src={p.cover_image}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="h-32 bg-gradient-to-br from-[#0A192F] to-[#065F46] p-4 flex items-end">
                        <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                          Pelatihan Vokasi
                        </span>
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-2 line-clamp-2 leading-snug">
                        {p.title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate mb-3">{p.location}</p>
                      <span className="inline-block text-xs font-bold text-emerald-700 dark:text-emerald-400 group-hover:underline">
                        Detail &amp; Cara Daftar →
                      </span>
                    </div>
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
