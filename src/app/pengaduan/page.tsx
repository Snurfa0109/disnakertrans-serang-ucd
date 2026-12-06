"use client";

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, CheckCircle2, AlertCircle, Mail, Shield, Clock, ChevronDown, ChevronUp, Paperclip, X, FileImage, FileVideo, FileText, Search, Phone, UserCheck, Copy, Check } from 'lucide-react';
import VisualCaptcha from '@/components/VisualCaptcha';
import ComplaintTracker from '@/components/ComplaintTracker';

const PENGADUAN_TYPES = [
  { group: 'Layanan Ketenagakerjaan', items: [
    { value: 'kartu_kuning_ak1',   label: 'Kartu Kuning (AK-1) & Pencari Kerja' },
    { value: 'penempatan_kerja',   label: 'Penempatan & Info Lowongan Kerja' },
    { value: 'pelatihan_kerja',    label: 'Pelatihan & Peningkatan Kompetensi' },
    { value: 'bpjs',               label: 'BPJS Ketenagakerjaan' },
  ]},
  { group: 'Hubungan Industrial', items: [
    { value: 'hubungan_industrial', label: 'Hubungan Industrial & Sengketa Kerja' },
    { value: 'pengupahan_umk',      label: 'Pengupahan & UMK (Upah Minimum)' },
    { value: 'phk',                 label: 'Pemutusan Hubungan Kerja (PHK)' },
    { value: 'k3',                  label: 'K3 – Keselamatan & Kesehatan Kerja' },
  ]},
  { group: 'Pengawasan Ketenagakerjaan', items: [
    { value: 'pengawasan',          label: 'Pengawasan Ketenagakerjaan' },
    { value: 'pelanggaran_norma',   label: 'Pelanggaran Norma Kerja' },
  ]},
  { group: 'Transmigrasi', items: [
    { value: 'transmigrasi',        label: 'Program Transmigrasi' },
    { value: 'bantuan_transmigrasi', label: 'Bantuan & Fasilitas Transmigrasi' },
  ]},
  { group: 'Umum & Lainnya', items: [
    { value: 'layanan_administrasi', label: 'Layanan Administrasi & Birokrasi' },
    { value: 'saran_masukan',        label: 'Saran & Masukan' },
    { value: 'umum',                 label: 'Lainnya / Tidak Termasuk di Atas' },
  ]},
];

function PengaduanForm() {
    const searchParams = useSearchParams();
    const typeParam = searchParams.get('type');
    const tabParam = searchParams.get('tab');
    const ticketParam = searchParams.get('ticket');
    const qParam = searchParams.get('q');

    const [activeTab, setActiveTab] = useState<'form' | 'tracking'>(
        tabParam === 'tracking' || Boolean(ticketParam) || Boolean(qParam) ? 'tracking' : 'form'
    );

    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', nik: '', subject: '', message: '',
        type: '' as string,
        is_confidential: false,
    });
    const [attachments, setAttachments] = useState<{ name: string; type: string; data: string }[]>([]);
    const [captchaInput, setCaptchaInput] = useState<string>('');
    const [captchaToken, setCaptchaToken] = useState<string>('');
    const [resetCaptchaSignal, setResetCaptchaSignal] = useState<number>(0);
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [errorMsg, setErrorMsg] = useState('');
    const [ticketId, setTicketId] = useState<string>('');
    const [copiedTicket, setCopiedTicket] = useState(false);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const handleCopyTicket = async () => {
        if (!ticketId) return;
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(ticketId);
            } else {
                throw new Error('Clipboard API unavailable');
            }
        } catch {
            const textarea = document.createElement('textarea');
            textarea.value = ticketId;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        }
        setCopiedTicket(true);
        setTimeout(() => setCopiedTicket(false), 2500);
    };

    const handleCaptchaVerify = useCallback((val: string, token: string) => {
        setCaptchaInput(val);
        setCaptchaToken(token);
    }, []);

    useEffect(() => {
        if (tabParam === 'tracking' || ticketParam || qParam) {
            setActiveTab('tracking');
        }
    }, [tabParam, ticketParam, qParam]);

    useEffect(() => {
        if (typeParam) {
            const allTypes = PENGADUAN_TYPES.flatMap(g => g.items.map(i => i.value));
            if (allTypes.includes(typeParam)) {
                setFormData(prev => ({ ...prev, type: typeParam }));
            }
        }
    }, [typeParam]);

    const faqs = [
        { q: "Apakah identitas saya akan dirahasiakan?", a: "Ya, kami menjamin kerahasiaan identitas pelapor. Anda juga dapat memilih opsi 'Anonim' jika diperlukan, namun kami menyarankan menyertakan data valid untuk kemudahan koordinasi." },
        { q: "Berapa lama laporan saya akan diproses?", a: "Laporan yang masuk akan diverifikasi dalam waktu maksimal 3x24 jam hari kerja. Tindak lanjut setelah verifikasi tergantung pada kompleksitas masalah yang dilaporkan." },
        { q: "Jenis pengaduan apa saja yang dilayani?", a: "Kami melayani pengaduan umum terkait layanan publik, serta pengaduan khusus hubungan industrial seperti pelanggaran hak pekerja, sengketa ketenagakerjaan, K3, dan masalah pengupahan." },
        { q: "Bagaimana cara memantau status laporan?", a: "Anda akan menerima email konfirmasi beserta nomor tiket saat laporan berhasil dikirim. Anda dapat membalas email tersebut untuk menanyakan progres tindak lanjut dari laporan Anda." },
        { q: "Apakah bisa melampirkan bukti foto atau dokumen?", a: "Ya, Anda dapat melampirkan foto, video, dan dokumen sebagai bukti pendukung laporan pengaduan. Format yang didukung antara lain JPG, PNG, PDF, MP4, dan lainnya." }
    ];

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;
        Array.from(files).forEach(file => {
            if (file.size > 5 * 1024 * 1024) { setErrorMsg('Ukuran file maksimal 5MB per file'); return; }
            if (attachments.length >= 5) { setErrorMsg('Maksimal 5 lampiran'); return; }
            const reader = new FileReader();
            reader.onload = () => {
                setAttachments(prev => [...prev, { name: file.name, type: file.type, data: reader.result as string }]);
            };
            reader.readAsDataURL(file);
        });
        e.target.value = '';
    };

    const removeAttachment = (idx: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== idx));
    };

    const getFileIcon = (type: string) => {
        if (type.startsWith('image/')) return <FileImage className="w-4 h-4 text-blue-500" />;
        if (type.startsWith('video/')) return <FileVideo className="w-4 h-4 text-purple-500" />;
        return <FileText className="w-4 h-4 text-gray-500" />;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');

        if (!formData.is_confidential) {
            setStatus('error');
            setErrorMsg('Silakan centang persetujuan Mode Rahasia (Perlindungan Whistleblower UU PDP No. 27/2022) terlebih dahulu.');
            return;
        }

        if (!captchaInput.trim() || !captchaToken) {
            setErrorMsg('Silakan masukkan 6 kode keamanan CAPTCHA.');
            return;
        }

        setStatus('loading');
        try {
            const res = await fetch('/api/complaints', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    nik: formData.nik,
                    subject: formData.subject,
                    message: formData.message,
                    type: formData.type,
                    is_confidential: formData.is_confidential,
                    attachments: attachments.map(a => ({ name: a.name, type: a.type, data: a.data })),
                    captchaInput: captchaInput.trim(),
                    captchaToken,
                }),
            });

            // Read as text first to avoid JSON parse crash on empty responses
            const text = await res.text();
            let data: any = null;
            try {
                data = text ? JSON.parse(text) : null;
            } catch {
                data = null;
            }

            if (!res.ok) {
                if (res.status === 413) {
                    throw new Error('Ukuran lampiran atau data pengaduan terlalu besar.');
                }
                if (res.status === 504 || res.status === 408) {
                    throw new Error('Koneksi ke server timeout. Silakan periksa koneksi dan coba beberapa saat lagi.');
                }
                throw new Error(data?.message || data?.error || `Gagal mengirim pengaduan (Status: ${res.status}).`);
            }

            if (!data || (data.status !== 'success' && !data.success)) {
                throw new Error(data?.message || 'Gagal memproses pengaduan. Silakan periksa kembali data Anda.');
            }

            const ticket = data.ticketNumber || data.data?.ticketNumber || `#PKD-${String(data.id || data.data?.id || Date.now()).slice(-5)}`;
            setTicketId(ticket);
            setStatus('success');
            setFormData({ name: '', email: '', phone: '', nik: '', subject: '', message: '', type: 'umum', is_confidential: false });
            setAttachments([]);
            setCaptchaInput('');
            setResetCaptchaSignal(prev => prev + 1);
        } catch (err: any) {
            setStatus('error');
            setErrorMsg(err.message || 'Gagal mengirim pengaduan. Silakan coba lagi nanti.');
            setResetCaptchaSignal(prev => prev + 1);
        }
    };

    return (
        <div className="min-h-screen pb-0 w-full flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
            {/* Hero */}
            <section className="relative pt-[104px] pb-10 sm:pt-28 sm:pb-12 lg:pt-30 lg:pb-14 bg-[#0A192F] overflow-hidden text-white border-b border-white/10">
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <img
                        src="/images/banner-pengaduan.jpg"
                        alt="Gerbang Pelindung dan Integritas Pengaduan"
                        className="w-full h-full object-cover opacity-25 mix-blend-luminosity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0A192F] via-[#0A192F]/90 to-[#0A192F]/60"></div>
                </div>
                <div className="container mx-auto px-4 xl:px-12 relative z-10">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/15 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-semibold text-white/85 tracking-wide uppercase mb-2 sm:mb-3 bg-white/5 backdrop-blur-xs whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FBBF24]"></span>
                            <span>{PENGADUAN_TYPES.flatMap(g => g.items).find(i => i.value === formData.type)?.label || 'Pemkab Serang • Layanan Pengaduan'}</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight mb-1.5 sm:mb-2 leading-tight">
                            Layanan Pengaduan & Aspirasi Ketenagakerjaan
                        </h1>
                        <p className="text-white/75 max-w-2xl text-[11px] sm:text-xs md:text-sm leading-relaxed mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-none">
                            Saluran resmi pelaporan perselisihan hubungan industrial, PHK, sengketa upah UMK, dan norma kerja dengan jaminan kerahasiaan identitas pelapor.
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-0.5 text-[10px] sm:text-xs text-white/80">
                            <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-white/10 px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg border border-white/15 whitespace-nowrap">
                                <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FBBF24]" /> Mode Rahasia
                            </span>
                            <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-white/10 px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg border border-white/15 whitespace-nowrap">
                                <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FBBF24]" /> Respon 3×24 Jam
                            </span>
                            <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-white/10 px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg border border-white/15 whitespace-nowrap">
                                <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FBBF24]" /> Tiket Resmi
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Form & tracking */}
            <section className="relative z-20 container mx-auto px-4 xl:px-12 -mt-6 sm:-mt-8 max-w-4xl pb-24">
                <div className="flex items-center justify-center mb-6">
                    <div className="w-full sm:w-auto bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-md p-1.5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl flex sm:inline-flex gap-1.5">
                        <button
                            type="button"
                            onClick={() => setActiveTab('form')}
                            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                                activeTab === 'form'
                                    ? 'bg-[#0A192F] text-white shadow-md'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white'
                            }`}
                        >
                            <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                            <span className="truncate">Ajukan Pengaduan</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('tracking')}
                            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                                activeTab === 'tracking'
                                    ? 'bg-[#0A192F] text-white shadow-md'
                                    : 'text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white'
                            }`}
                        >
                            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FBBF24] shrink-0" />
                            <span className="truncate">Lacak Status</span>
                            <span className="hidden md:inline-block px-1.5 py-0.5 rounded-full text-[10px] bg-[#FBBF24] text-[#0A192F] font-extrabold uppercase shrink-0">
                                Realtime
                            </span>
                        </button>
                    </div>
                </div>

                {activeTab === 'tracking' ? (
                    <ComplaintTracker
                        initialQuery={ticketId}
                        onSwitchToForm={() => setActiveTab('form')}
                    />
                ) : (
                    <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-6 sm:p-8 lg:p-12">
                        <div className="text-center mb-10">
                            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2">Formulir Pengaduan Online</h2>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Pengaduan Anda akan dikirim langsung ke sistem resmi Disnakertrans Kab. Serang</p>
                        </div>

                        {status === 'success' ? (
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                transition={{ type: 'spring', duration: 0.5 }}
                                className="py-6"
                            >
                                <div className="flex justify-center mb-6">
                                    <div className="relative">
                                        <div className="w-24 h-24 rounded-full bg-green-50 flex items-center justify-center ring-8 ring-green-100">
                                            <CheckCircle2 className="w-12 h-12 text-green-500" />
                                        </div>
                                        <motion.div
                                            animate={{ scale: [1, 1.4, 1] }}
                                            transition={{ repeat: 2, duration: 0.5 }}
                                            className="absolute inset-0 rounded-full border-2 border-green-400 opacity-50"
                                        />
                                    </div>
                                </div>

                                <div className="text-center mb-6">
                                    <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2">Pengaduan Berhasil Dikirim!</h3>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mx-auto">
                                        Terima kasih. Pengaduan Anda telah kami terima dan akan diproses dalam <strong>3×24 jam kerja</strong>.
                                    </p>
                                </div>

                                {/* Ticket number */}
                                {ticketId && (
                                    <div className="bg-[#0A192F] rounded-2xl p-6 mb-6 max-w-md mx-auto text-center">
                                        <p className="text-white/50 text-xs uppercase tracking-widest font-bold mb-2">Nomor Tiket Pengaduan Anda</p>
                                        <p className="text-3xl font-extrabold text-[#FBBF24] tracking-wider mb-3 font-mono">{ticketId}</p>
                                        <p className="text-white/60 text-xs mb-4">Simpan nomor ini, atau gunakan nomor HP / NIK Anda untuk melacak status</p>
                                        <div className="flex flex-wrap gap-2 justify-center">
                                            <button
                                                type="button"
                                                onClick={handleCopyTicket}
                                                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer"
                                            >
                                                {copiedTicket ? (
                                                    <>
                                                        <Check className="w-4 h-4 text-green-400" />
                                                        Tersalin!
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-4 h-4" />
                                                        Salin Nomor Tiket
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-800 rounded-xl p-5 mb-6 max-w-md mx-auto">
                                    <p className="text-amber-800 dark:text-amber-300 font-bold text-sm mb-3 flex items-center gap-2">
                                        <Mail className="w-4 h-4 shrink-0" />
                                        Apa yang terjadi selanjutnya?
                                    </p>
                                    <ol className="space-y-2">
                                        {[
                                            'Email konfirmasi dikirim ke alamat email Anda',
                                            'Tim kami memverifikasi laporan dalam 1×24 jam',
                                            'Balasan resmi dikirim dan terhubung langsung di pelacak online',
                                        ].map((step, i) => (
                                            <li key={i} className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
                                                <span className="w-5 h-5 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">{i + 1}</span>
                                                {step}
                                            </li>
                                        ))}
                                    </ol>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
                                    <button
                                        onClick={() => {
                                            setActiveTab('tracking');
                                        }}
                                        className="flex-1 bg-[#1E3A8A] hover:bg-blue-900 text-white px-5 py-3 rounded-xl font-bold transition-colors text-sm flex items-center justify-center gap-2 shadow-sm"
                                    >
                                        <Search className="w-4 h-4" />
                                        Lacak Status Laporan Ini
                                    </button>
                                    <button
                                        onClick={() => { setStatus('idle'); setTicketId(''); }}
                                        className="border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 px-5 py-3 rounded-xl font-semibold transition-colors text-sm text-center"
                                    >
                                        Kirim Laporan Lain
                                    </button>
                                </div>
                            </motion.div>

                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {(status === 'error' || errorMsg) && (
                                    <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 border border-red-100">
                                        <AlertCircle className="w-4 h-4 shrink-0" />
                                        <p className="text-xs font-semibold">{errorMsg || 'Gagal mengirim pengaduan.'}</p>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300">
                                        Jenis Pengaduan <span className="text-red-400">*</span>
                                    </label>
                                    <div className="relative">
                                        <select
                                            required
                                            value={formData.type}
                                            onChange={e => setFormData({ ...formData, type: e.target.value })}
                                            className={`w-full bg-[#E2E8F0]/30 dark:bg-[#0F172A] border rounded-lg px-4 py-3.5 outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F]/30 transition-all text-sm dark:text-white appearance-none pr-10 ${
                                                formData.type ? 'border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white' : 'border-gray-200 dark:border-gray-600 text-gray-400'
                                            }`}
                                        >
                                            <option value="" disabled>-- Pilih kategori pengaduan --</option>
                                            {PENGADUAN_TYPES.map(group => (
                                                <optgroup key={group.group} label={`── ${group.group}`}>
                                                    {group.items.map(item => (
                                                        <option key={item.value} value={item.value}>{item.label}</option>
                                                    ))}
                                                </optgroup>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>
                                    {formData.type && (
                                        <p className="text-[10px] text-[#1E3A8A] dark:text-[#93C5FD] font-medium flex items-center gap-1">
                                            ✓ Kategori dipilih: <span className="font-bold">{PENGADUAN_TYPES.flatMap(g => g.items).find(i => i.value === formData.type)?.label}</span>
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300">Nama Lengkap <span className="text-red-400">*</span></label>
                                        <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-[#E2E8F0]/30 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-3 sm:py-3.5 outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F]/30 transition-all text-sm dark:text-white" placeholder="Masukkan nama sesuai KTP" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300">Alamat Email <span className="text-red-400">*</span></label>
                                        <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full bg-[#E2E8F0]/30 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-3 sm:py-3.5 outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F]/30 transition-all text-sm dark:text-white" placeholder="contoh@gmail.com" />
                                        <p className="text-[10px] text-gray-400">Balasan pengaduan akan dikirim ke email ini</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 flex items-center justify-between">
                                            <span>No. WhatsApp / Telepon <span className="text-red-400">*</span></span>
                                            <span className="text-[10px] text-[#1E3A8A] dark:text-[#93C5FD] font-semibold">Bisa dipakai lacak status</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="tel"
                                                required
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full bg-[#E2E8F0]/30 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-600 rounded-lg pl-10 pr-4 py-3 sm:py-3.5 outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F]/30 transition-all text-sm dark:text-white font-mono"
                                                placeholder="Contoh: 08123456789"
                                            />
                                            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        </div>
                                        <p className="text-[10px] text-gray-400">Untuk kemudahan tracking dan konfirmasi cepat</p>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 flex items-center justify-between">
                                            <span>NIK KTP (16 Digit) <span className="text-gray-400 font-normal">(opsional)</span></span>
                                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Privasi disensor</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                maxLength={16}
                                                value={formData.nik}
                                                onChange={(e) => setFormData({ ...formData, nik: e.target.value.replace(/[^0-9]/g, '') })}
                                                className="w-full bg-[#E2E8F0]/30 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-600 rounded-lg pl-10 pr-4 py-3 sm:py-3.5 outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F]/30 transition-all text-sm dark:text-white font-mono"
                                                placeholder="360401xxxxxxxxxx"
                                            />
                                            <UserCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        </div>
                                        <p className="text-[10px] text-gray-400">Memungkinkan Anda melacak seluruh riwayat pengaduan via NIK</p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300">Subjek Pengaduan <span className="text-red-400">*</span></label>
                                    <input type="text" required value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="w-full bg-[#E2E8F0]/30 dark:bg-[#0F172A] border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-3 sm:py-3.5 outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F]/30 transition-all text-sm dark:text-white" placeholder="Judul singkat laporan Anda" />
                                </div>

                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-gray-700">Isi Laporan <span className="text-red-400">*</span></label>
                                <textarea required rows={6} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    className="w-full bg-[#E2E8F0]/30 border border-gray-200 rounded-lg px-4 py-3 sm:py-3.5 outline-none focus:ring-2 focus:ring-[#0A192F]/20 focus:border-[#0A192F]/30 transition-all text-sm resize-none" placeholder="Ceritakan detail kejadian atau keluhan Anda secara lengkap..." />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-gray-700">Lampiran Bukti <span className="text-gray-400 font-normal">(opsional, maks 5 file, 5MB/file)</span></label>
                                <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 sm:p-6 hover:border-[#1E3A8A]/30 transition-colors bg-gray-50/50">
                                    <label className="cursor-pointer flex flex-col items-center gap-2">
                                        <Paperclip className="w-6 h-6 text-gray-400" />
                                        <span className="text-xs text-gray-500 font-medium text-center">Klik untuk upload foto, video, atau dokumen</span>
                                        <span className="text-[10px] text-gray-400">JPG, PNG, PDF, MP4, DOC — maks 5MB per file</span>
                                        <input type="file" multiple accept="image/*,video/*,.pdf,.doc,.docx" onChange={handleFileUpload} className="hidden" />
                                    </label>
                                </div>
                                {attachments.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {attachments.map((file, idx) => (
                                            <div key={idx} className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 text-xs">
                                                {getFileIcon(file.type)}
                                                <span className="truncate max-w-[120px] sm:max-w-[180px] font-medium text-gray-700">{file.name}</span>
                                                <button type="button" onClick={() => removeAttachment(idx)} className="text-gray-400 hover:text-red-500">
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Whistleblower protection toggle */}
                            <div className={`rounded-2xl p-4 sm:p-5 border transition-all ${
                                formData.is_confidential 
                                  ? 'bg-gradient-to-r from-emerald-50/80 via-teal-50/40 to-slate-50 dark:from-emerald-950/30 dark:via-gray-900 dark:to-gray-900 border-emerald-300 dark:border-emerald-800 ring-2 ring-emerald-400/20 shadow-sm'
                                  : 'bg-gray-50/70 dark:bg-[#0B1120] border-gray-200 dark:border-gray-700'
                            }`}>
                                <div className="flex items-start gap-3">
                                    <input
                                        type="checkbox"
                                        id="is_confidential"
                                        required
                                        checked={formData.is_confidential}
                                        onChange={(e) => setFormData({ ...formData, is_confidential: e.target.checked })}
                                        className="mt-1 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 dark:border-gray-600 cursor-pointer"
                                    />
                                    <label htmlFor="is_confidential" className="cursor-pointer select-none space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                                                <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                                Aktifkan Mode Rahasia (Perlindungan Whistleblower) <span className="text-red-500">*</span>
                                            </span>
                                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                UU PDP No. 27/2022
                                            </span>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800">
                                                Wajib
                                            </span>
                                        </div>
                                        <p className="text-[11px] sm:text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                                            Identitas Anda (Nama, HP, NIK) <strong>dijamin kerahasiaannya secara hukum</strong>. Nama Anda akan disembunyikan dari publik dan <strong>TIDAK AKAN DIBERIKAN</strong> kepada perusahaan terlapor selama proses klarifikasi dinas.
                                        </p>
                                    </label>
                                </div>
                            </div>

                            {/* Security CAPTCHA */}
                            <div className="space-y-2.5 bg-gray-50 dark:bg-[#0B1120] rounded-2xl p-4 sm:p-5 border border-gray-200 dark:border-gray-700">
                                <label className="text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                                    <Shield className="w-4 h-4 text-[#1E3A8A] dark:text-[#93C5FD]" />
                                    Verifikasi Kode Keamanan <span className="text-red-500">*</span>
                                </label>
                                <VisualCaptcha
                                    onVerify={handleCaptchaVerify}
                                    resetSignal={resetCaptchaSignal}
                                />
                            </div>

                            <button type="submit" disabled={status === 'loading'}
                                className="w-full bg-[#0A192F] text-white px-8 py-4 rounded-lg font-bold hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed group">
                                {status === 'loading' ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Mengirim Pengaduan...
                                    </span>
                                ) : (
                                    <><Send className="w-4 h-4" /> Kirim Pengaduan</>
                                )}
                            </button>
                            </form>
                        )}
                    </div>
                )}
            </section>

            {/* FAQ */}
            <section className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-[#111827] border-t border-gray-100 dark:border-gray-800">
                <div className="container mx-auto px-4 xl:px-12 max-w-6xl">
                    <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-start">
                        <div className="w-full lg:w-5/12 lg:sticky lg:top-24">
                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0A192F] dark:text-white mb-4 leading-tight">
                                Pertanyaan yang Sering Diajukan
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-6 lg:mb-8">
                                Punya pertanyaan seputar proses pengaduan? Temukan jawabannya di sini.
                            </p>
                            <div className="bg-[#0A192F] rounded-xl p-5 sm:p-6 text-white">
                                <h3 className="font-bold text-sm mb-2 flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-[#FBBF24] shrink-0" />
                                    Kontak Langsung
                                </h3>
                                <p className="text-white/70 text-xs leading-relaxed mb-3">Anda juga bisa mengirim pengaduan langsung melalui email.</p>
                                <a href="mailto:disnakertrans@serangkab.go.id" className="text-[#FBBF24] font-bold text-xs hover:underline break-all">
                                    disnakertrans@serangkab.go.id
                                </a>
                            </div>
                        </div>

                        <div className="w-full lg:w-7/12 flex flex-col gap-3">
                            {faqs.map((faq, idx) => (
                                <div key={idx} className="bg-white dark:bg-[#1E293B] border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                                    <button
                                        className="w-full px-4 sm:px-6 py-4 sm:py-5 flex items-start sm:items-center justify-between text-left focus:outline-none bg-white gap-3"
                                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                    >
                                        <span className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white flex-1">{faq.q}</span>
                                        {openFaq === idx ? (
                                            <ChevronUp className="w-4 h-4 text-gray-400 shrink-0 mt-0.5 sm:mt-0" />
                                        ) : (
                                            <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 mt-0.5 sm:mt-0" />
                                        )}
                                    </button>
                                    <AnimatePresence>
                                        {openFaq === idx && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.2 }}
                                                className="overflow-hidden bg-gray-50 border-t border-gray-100"
                                            >
                                                <div className="px-4 sm:px-6 py-4 sm:py-5">
                                                    <p className="text-xs text-gray-600 leading-relaxed">{faq.a}</p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default function PengaduanPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 rounded-full border-3 border-[#1E3A8A] border-t-transparent animate-spin" />
            </div>
        }>
            <PengaduanForm />
        </Suspense>
    );
}
