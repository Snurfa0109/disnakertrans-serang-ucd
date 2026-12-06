import React from 'react';
import Link from 'next/link';
import {
  UserPlus,
  FileCheck2,
  Search,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Compass,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

interface KemnakerTutorialSectionProps {
  mode: 'karirhub' | 'skillhub';
  sourceUrl?: string | null;
  title: string;
  companyOrOrganizer?: string;
}

const BANTEN_KARIRHUB_URL =
  'https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan?locations[0][id]=3165c146-2174-4ab7-91e9-948fc4ef97ea&locations[0][label]=Banten&locations[0][type]=province';

const BANTEN_SKILLHUB_URL =
  'https://skillhub.kemnaker.go.id/pelatihan?filters=locations:3165c146-2174-4ab7-91e9-948fc4ef97ea%23BANTEN%2Bprovince%7C';

const SIAPKERJA_REGISTER_URL = 'https://account.kemnaker.go.id/register';

export default function KemnakerTutorialSection({
  mode,
  sourceUrl,
  title,
  companyOrOrganizer,
}: KemnakerTutorialSectionProps) {
  const isKarirhub = mode === 'karirhub';
  const platformName = isKarirhub ? 'KarirHub Kemnaker' : 'Skillhub Kemnaker';
  const fallbackListUrl = isKarirhub ? BANTEN_KARIRHUB_URL : BANTEN_SKILLHUB_URL;
  const targetUrl = sourceUrl && sourceUrl.trim() ? sourceUrl : fallbackListUrl;

  const steps = isKarirhub
    ? [
        {
          no: '01',
          icon: <ClipboardList className="w-4 h-4 text-[#1E3A8A] dark:text-[#93C5FD]" />,
          judul: 'Siapkan Data Diri & Berkas Lamaran',
          isi: 'Siapkan KTP (NIK 16 digit), Kartu Keluarga, alamat email aktif, nomor WhatsApp aktif, serta file CV terbaru (PDF), ijazah/transkrip nilai, dan Kartu Kuning (AK-1) jika dipersyaratkan perusahaan.',
        },
        {
          no: '02',
          icon: <UserPlus className="w-4 h-4 text-[#1E3A8A] dark:text-[#93C5FD]" />,
          judul: 'Daftar / Aktivasi Akun SIAPkerja Kemnaker',
          isi: 'Buka account.kemnaker.go.id lalu klik "Daftar Sekarang". Masukkan NIK KTP, Nama Lengkap, dan Nama Ibu Kandung sesuai data Dukcapil, kemudian buat kata sandi dan verifikasi kode OTP melalui SMS/WhatsApp atau Email.',
        },
        {
          no: '03',
          icon: <FileCheck2 className="w-4 h-4 text-[#1E3A8A] dark:text-[#93C5FD]" />,
          judul: 'Lengkapi Profil, Keahlian & Unggah CV',
          isi: 'Setelah login ke dashboard SIAPkerja, lengkapi riwayat pendidikan, pengalaman kerja/magang, sertifikat keahlian (skill), dan unggah CV. Profil yang lengkap meningkatkan peluang lolos seleksi administrasi HRD.',
        },
        {
          no: '04',
          icon: <Search className="w-4 h-4 text-[#1E3A8A] dark:text-[#93C5FD]" />,
          judul: 'Lamar Lowongan di Portal KarirHub',
          isi: `Masuk ke portal KarirHub (karirhub.kemnaker.go.id), klik tombol "Lamar di KarirHub" di bawah ini atau cari posisi "${title}"${companyOrOrganizer ? ` (${companyOrOrganizer})` : ''}, periksa kualifikasi, lalu klik "Lamar Sekarang".`,
        },
      ]
    : [
        {
          no: '01',
          icon: <ClipboardList className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />,
          judul: 'Siapkan Data Diri & Dokumen Persyaratan',
          isi: 'Siapkan KTP (NIK 16 digit), Kartu Keluarga, Ijazah terakhir, email aktif, nomor WhatsApp aktif, dan pas foto terbaru untuk verifikasi peserta pelatihan BBPVP/BLK.',
        },
        {
          no: '02',
          icon: <UserPlus className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />,
          judul: 'Daftar / Login Akun SIAPkerja Kemnaker',
          isi: 'Buka account.kemnaker.go.id dan klik "Daftar Sekarang" jika belum memiliki akun. Isi NIK KTP, Nama Lengkap, dan Nama Ibu Kandung, lalu selesaikan verifikasi OTP melalui SMS/WhatsApp atau Email.',
        },
        {
          no: '03',
          icon: <FileCheck2 className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />,
          judul: 'Lengkapi Biodata & Minat Kejuruan',
          isi: 'Isi lengkap profil pencari kerja Anda di SIAPkerja termasuk pendidikan terakhir, domisili Kecamatan/Desa, serta minat pelatihan kerja sebelum mendaftar program vokasi.',
        },
        {
          no: '04',
          icon: <Search className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />,
          judul: 'Daftar Pelatihan di Portal Skillhub Kemnaker',
          isi: `Klik tombol "Daftar di Skillhub Kemnaker" di bawah ini atau cari program "${title}" pada filter wilayah Banten / BBPVP Serang, lalu klik "Daftar Pelatihan" dan pantau jadwal seleksi wawancara/tes.`,
        },
      ];

  return (
    <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 sm:p-8 border border-gray-100 dark:border-slate-700 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
            isKarirhub
              ? 'bg-blue-50 text-[#1E3A8A] border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          Panduan Pendaftaran Resmi Kemnaker
        </span>
        <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500">
          Gratis • Terintegrasi SIAPkerja
        </span>
      </div>

      <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
        <span className="w-1 h-5 bg-[#FBBF24] rounded-sm inline-block shrink-0" />
        Tutorial Daftar Akun SIAPkerja &amp; {platformName}
      </h2>
      <p className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm leading-relaxed mb-6">
        Pendaftaran dilakukan secara resmi melalui portal <strong>{platformName}</strong> menggunakan akun tunggal{' '}
        <strong>SIAPkerja Kemnaker RI</strong>. Ikuti 4 langkah mudah berikut agar proses pendaftaran Anda lancar:
      </p>

      <div className="space-y-4 mb-6">
        {steps.map((s) => (
          <div
            key={s.no}
            className="flex items-start gap-4 p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700/80"
          >
            <div
              className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center font-extrabold text-xs shrink-0 ${
                isKarirhub
                  ? 'bg-[#0A192F] text-[#FBBF24]'
                  : 'bg-emerald-700 text-white'
              }`}
            >
              {s.no}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                {s.icon}
                <h3 className="font-bold text-gray-900 dark:text-white text-sm">
                  {s.judul}
                </h3>
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-xs sm:text-[13px] leading-relaxed">
                {s.isi}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* AK-1 info */}
      <div className="mb-6 p-4 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1E3A8A] dark:text-[#93C5FD] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#1E3A8A] dark:text-blue-200">
              Belum punya Kartu Kuning (AK-1) Kabupaten Serang?
            </p>
            <p className="text-[11px] text-blue-800/80 dark:text-blue-300/80 mt-0.5 leading-relaxed">
              Pembuatan AK-1 resmi Disnakertrans Kabupaten Serang 100% GRATIS dan terhubung dengan akun SIAPkerja Anda.
            </p>
          </div>
        </div>
        <Link
          href="/layanan-publik"
          className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A] dark:text-blue-300 hover:underline bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-blue-200 dark:border-blue-700"
        >
          Panduan AK-1 <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 404 fallback notice */}
      <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
          <p className="font-bold mb-0.5">
            Catatan Jika Tautan Muncul &ldquo;404 Halaman Tidak Ditemukan&rdquo; di Portal Kemnaker:
          </p>
          <p className="text-amber-800/90 dark:text-amber-300/90">
            Data {isKarirhub ? 'lowongan kerja' : 'program pelatihan'} disinkronkan secara berkala dari server Kemnaker RI. Jika tautan spesifik sudah ditutup/kedaluwarsa di server pusat, silakan klik tombol{' '}
            <strong>
              &ldquo;Cari {isKarirhub ? 'Lowongan' : 'Pelatihan'} Aktif Banten&rdquo;
            </strong>{' '}
            di bawah untuk langsung menelusuri daftar terbaru yang masih dibuka.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center justify-center gap-2 font-bold px-5 py-3 rounded-xl text-xs sm:text-sm transition-colors shadow-sm ${
            isKarirhub
              ? 'bg-[#0A192F] hover:bg-[#1E3A8A] text-white'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          <span>{isKarirhub ? 'Lamar di KarirHub Kemnaker' : 'Daftar di Skillhub Kemnaker'}</span>
          <ExternalLink className="w-4 h-4" />
        </a>

        <a
          href={fallbackListUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0A192F] font-bold px-5 py-3 rounded-xl text-xs sm:text-sm transition-colors shadow-sm"
        >
          <span>Cari {isKarirhub ? 'Lowongan' : 'Pelatihan'} Aktif Banten</span>
          <ExternalLink className="w-4 h-4" />
        </a>

        <a
          href={SIAPKERJA_REGISTER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-800 dark:text-gray-200 font-semibold px-4 py-3 rounded-xl text-xs sm:text-sm transition-colors border border-gray-200 dark:border-slate-600"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Buat Akun SIAPkerja</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}
